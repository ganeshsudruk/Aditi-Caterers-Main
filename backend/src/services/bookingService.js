const Booking = require('../models/Booking');
const Customer = require('../models/Customer');
const Package = require('../models/Package');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');
const { generateBookingNumber } = require('../utils/bookingNumber');
const { normalizePhone, parsePaginationAndSort, isValidObjectId } = require('../utils/pagination');
const { VALID_TRANSITIONS } = require('../constants/bookingStatus');

/**
 * Handle public booking enquiry submission
 */
const submitPublicBooking = async (submissionData, clientInfo = {}) => {
  // 1. Extract customer fields supporting both shapes (nested customer.* or flat)
  const fullName =
    submissionData.customer?.fullName ||
    submissionData.customer?.name ||
    submissionData.customerName ||
    submissionData.fullName ||
    '';
  const phoneNumber =
    submissionData.customer?.phoneNumber ||
    submissionData.customer?.phone ||
    submissionData.mobile ||
    submissionData.phoneNumber ||
    '';
  const email =
    submissionData.customer?.email ||
    submissionData.email ||
    '';
  const address =
    submissionData.customer?.address ||
    submissionData.address ||
    submissionData.event?.venueAddress ||
    submissionData.venueAddress ||
    '';
  const preferredContactMethod =
    submissionData.customer?.preferredContactMethod ||
    submissionData.preferredContactMethod ||
    'phone';

  if (!fullName.trim()) {
    throw ApiError.badRequest('Full name is required');
  }
  if (!phoneNumber.trim()) {
    throw ApiError.badRequest('Phone number is required');
  }

  // 2. Extract event fields
  const eventType =
    submissionData.event?.eventType ||
    submissionData.eventType ||
    'wedding';
  const otherType =
    submissionData.event?.otherType ||
    submissionData.otherEventType ||
    '';
  const eventDate =
    submissionData.event?.eventDate ||
    submissionData.eventDate ||
    null;
  const dateNotDecided = !!(
    submissionData.event?.dateNotDecided ||
    submissionData.dateNotDecided
  );
  const eventTime =
    submissionData.event?.eventTime ||
    submissionData.event?.startTime ||
    submissionData.eventTime ||
    submissionData.mealType ||
    '';
  const startTime =
    submissionData.event?.startTime ||
    submissionData.startTime ||
    '';
  const endTime =
    submissionData.event?.endTime ||
    submissionData.endTime ||
    '';
  const venue =
    submissionData.event?.venueName ||
    submissionData.event?.venue ||
    submissionData.venueName ||
    submissionData.venueAddress ||
    '';
  const city =
    submissionData.event?.city ||
    submissionData.city ||
    submissionData.eventCity ||
    'Maharashtra';
  const guestCount = parseInt(
    submissionData.event?.guestCount ||
    submissionData.guestCount ||
    0,
    10
  );

  const serviceType =
    submissionData.serviceType ||
    submissionData.cateringType ||
    'with_material';

  const requestedMenu =
    submissionData.requestedMenu ||
    (submissionData.selectedDishes ? [submissionData.selectedDishes] : []);

  const customerMessage =
    submissionData.customerMessage ||
    submissionData.message ||
    submissionData.notes ||
    '';

  // 3. Duplicate check within a short window (10 minutes) for exact phone & event date
  const cleanPhone = normalizePhone(phoneNumber);
  if (cleanPhone) {
    const duplicateQuery = {
      'customerSnapshot.phone': { $regex: cleanPhone },
      createdAt: { $gte: new Date(Date.now() - 10 * 60 * 1000) },
    };
    if (eventDate) {
      duplicateQuery['eventDetails.eventDate'] = new Date(eventDate);
    }
    const recentDuplicate = await Booking.findOne(duplicateQuery).lean();
    if (recentDuplicate) {
      // Return existing reference to prevent flood / double charging
      const dupEventDate = recentDuplicate.eventDetails?.eventDate
        ? recentDuplicate.eventDetails.eventDate.toISOString().split('T')[0]
        : (eventDate || '');

      return {
        id: recentDuplicate._id,
        bookingNumber: recentDuplicate.bookingNumber || recentDuplicate.bookingReference,
        enquiryNumber: recentDuplicate.bookingNumber || recentDuplicate.bookingReference,
        referenceId: recentDuplicate.bookingNumber || recentDuplicate.bookingReference,
        customerName: recentDuplicate.customerSnapshot?.name || recentDuplicate.customerSnapshot?.fullName || fullName,
        mobile: recentDuplicate.customerSnapshot?.phone || recentDuplicate.customerSnapshot?.phoneNumber || phoneNumber,
        email: recentDuplicate.customerSnapshot?.email || email,
        eventType: recentDuplicate.eventDetails?.eventType || eventType,
        otherEventType: recentDuplicate.eventDetails?.otherType || otherType,
        eventDate: dupEventDate,
        eventTime: recentDuplicate.eventDetails?.eventTime || eventTime,
        guestCount: recentDuplicate.eventDetails?.guestCount || guestCount,
        venueAddress: recentDuplicate.eventDetails?.venueAddress || address,
        city: recentDuplicate.eventDetails?.city || city,
        cateringType: recentDuplicate.serviceType || serviceType,
        serviceType: recentDuplicate.serviceType || serviceType,
        status: recentDuplicate.status,
        alreadySubmitted: true,
      };
    }
  }

  // 4. Customer Association / Creation
  // Check whether customer exists by phone, normalizedPhone, email, or exact name
  let matchedCustomer = null;
  const matchConditions = [];

  if (cleanPhone) {
    matchConditions.push({ normalizedPhone: cleanPhone });
    matchConditions.push({ phone: phoneNumber.trim() });
    matchConditions.push({ phone: cleanPhone });
  }
  if (email && email.trim()) {
    matchConditions.push({ email: email.trim().toLowerCase() });
  }

  // Look up existing customer by phone or email first (strongest identifiers)
  if (matchConditions.length > 0) {
    matchedCustomer = await Customer.findOne({ $or: matchConditions });
  }

  // If not found by phone/email, check exact name as secondary match
  if (!matchedCustomer && fullName && fullName.trim()) {
    matchedCustomer = await Customer.findOne({
      name: new RegExp(`^${fullName.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    });
  }

  if (!matchedCustomer) {
    // Create new customer record
    matchedCustomer = await Customer.create({
      name: fullName.trim(),
      phone: phoneNumber.trim(),
      normalizedPhone: cleanPhone || normalizePhone(phoneNumber),
      email: email.trim().toLowerCase(),
      address: address.trim(),
      preferredLanguage: 'mr',
      source: 'website',
    }).catch(() => null);
  } else {
    // Keep existing customer record up to date if new details provided
    let updated = false;
    if (email && email.trim() && !matchedCustomer.email) {
      matchedCustomer.email = email.trim().toLowerCase();
      updated = true;
    }
    if (address && address.trim() && !matchedCustomer.address) {
      matchedCustomer.address = address.trim();
      updated = true;
    }
    if (cleanPhone && !matchedCustomer.normalizedPhone) {
      matchedCustomer.normalizedPhone = cleanPhone;
      updated = true;
    }
    if (phoneNumber && !matchedCustomer.phone) {
      matchedCustomer.phone = phoneNumber.trim();
      updated = true;
    }
    if (updated) {
      await matchedCustomer.save().catch(() => { });
    }
  }

  // 5. Generate human-readable booking number
  const bookingNumber = await generateBookingNumber();

  // 5b. Validate optional packageId and build server-authoritative package snapshot (Section 13)
  const rawPackageId = submissionData.packageId || submissionData.package || '';
  let packageSnapshot;
  if (rawPackageId && String(rawPackageId).trim()) {
    const cleanPkgId = String(rawPackageId).trim();
    if (!isValidObjectId(cleanPkgId)) {
      throw ApiError.badRequest('Invalid package ID');
    }
    const pkgDoc = await Package.findOne({
      _id: cleanPkgId,
      status: 'published',
      isActive: true,
      deletedAt: null,
    }).lean();
    if (!pkgDoc) {
      throw ApiError.badRequest('Selected package is not available for enquiry');
    }
    packageSnapshot = {
      id: String(pkgDoc._id),
      name: pkgDoc.name?.en || '',
      nameMr: pkgDoc.name?.mr || '',
      pricePerPlate: pkgDoc.pricing?.amount ?? pkgDoc.price?.amount ?? null,
      currency: pkgDoc.pricing?.currency || pkgDoc.price?.currency || 'INR',
      priceType: pkgDoc.pricing?.priceType || 'fixed',
    };
  }

  // 6. Create booking document with status "new"
  const newBooking = await Booking.create({
    bookingNumber,
    bookingReference: bookingNumber,
    customer: matchedCustomer ? matchedCustomer._id : null,
    ...(packageSnapshot ? { packageSnapshot } : {}),
    customerSnapshot: {
      name: fullName.trim(),
      fullName: fullName.trim(),
      phone: phoneNumber.trim(),
      phoneNumber: phoneNumber.trim(),
      email: email.trim().toLowerCase(),
      address: address.trim(),
      preferredContactMethod,
    },
    eventDetails: {
      eventType,
      otherType,
      eventDate: eventDate ? new Date(eventDate) : undefined,
      dateNotDecided,
      eventTime,
      startTime,
      endTime,
      venue,
      venueName: venue,
      venueAddress: address || venue,
      city,
      guestCount: isNaN(guestCount) ? 0 : guestCount,
      notes: customerMessage,
    },
    serviceType,
    requestedMenu,
    cateringDetails: {
      packageId: submissionData.packageId || submissionData.package || '',
      selectedDishes: submissionData.selectedDishes || '',
      specialDietary: submissionData.specialDietary || '',
      budgetRange: submissionData.budgetRange || '',
    },
    customerMessage,
    status: 'new',
    statusHistory: [
      {
        status: 'new',
        changedByName: 'Customer (Website)',
        note: 'Initial booking request submitted from public website',
        changedAt: new Date(),
      },
    ],
    communicationLogs: [
      {
        channel: 'Website Form',
        summary: 'Customer submitted initial catering request on website.',
        author: 'System',
        createdAt: new Date(),
      },
    ],
    source: 'website',
    isEnquiry: false,
  });

  // 7. Audit Log
  await AuditLog.create({
    action: 'booking.created_public',
    entityType: 'Booking',
    entityId: newBooking._id,
    details: { bookingNumber, phone: cleanPhone, eventType },
    ipAddress: clientInfo.ipAddress || '',
    userAgent: clientInfo.userAgent || '',
  }).catch(() => { });

  const formattedEventDate = newBooking.eventDetails?.eventDate
    ? newBooking.eventDetails.eventDate.toISOString().split('T')[0]
    : '';

  return {
    id: newBooking._id,
    bookingNumber: newBooking.bookingNumber,
    enquiryNumber: newBooking.bookingNumber,
    referenceId: newBooking.bookingNumber,
    customerName: newBooking.customerSnapshot?.name || newBooking.customerSnapshot?.fullName || fullName,
    mobile: newBooking.customerSnapshot?.phone || newBooking.customerSnapshot?.phoneNumber || phoneNumber,
    email: newBooking.customerSnapshot?.email || email,
    eventType: newBooking.eventDetails?.eventType || eventType,
    otherEventType: newBooking.eventDetails?.otherType || otherType,
    eventDate: formattedEventDate || eventDate,
    eventTime: newBooking.eventDetails?.eventTime || eventTime,
    guestCount: newBooking.eventDetails?.guestCount || guestCount,
    venueAddress: newBooking.eventDetails?.venueAddress || address || venue,
    city: newBooking.eventDetails?.city || city,
    cateringType: newBooking.serviceType || serviceType,
    serviceType: newBooking.serviceType || serviceType,
    foodPreference: submissionData.foodPreference || 'pure-veg',
    mealType: submissionData.mealType || '',
    selectedDishes: submissionData.selectedDishes || '',
    specialDietary: submissionData.specialDietary || '',
    budget: submissionData.budget || '',
    additionalNotes: customerMessage,
    status: newBooking.status,
    customerSnapshot: newBooking.customerSnapshot,
    eventDetails: newBooking.eventDetails,
    submittedAt: newBooking.createdAt,
  };
};

/**
 * Admin: List bookings with filters, search, sorting, pagination
 */
const getAdminBookings = async (queryParams) => {
  const {
    search,
    status,
    eventType,
    serviceType,
    cateringType,
    fromDate,
    toDate,
    archived,
  } = queryParams;

  const filter = {};

  // Default: exclude archived unless explicitly requested
  if (archived === 'true' || archived === true) {
    filter.isArchived = true;
  } else {
    filter.isArchived = { $ne: true };
  }

  // Status Filter
  if (status && status !== 'all') {
    if (status === 'new' || status === 'pending_review') {
      filter.status = { $in: ['new', 'pending_review'] };
    } else if (status === 'completed' || status === 'event_completed') {
      filter.status = { $in: ['completed', 'event_completed'] };
    } else {
      filter.status = status;
    }
  }

  // Event Type Filter
  if (eventType && eventType !== 'all') {
    filter['eventDetails.eventType'] = { $regex: new RegExp(`^${eventType}$`, 'i') };
  }

  // Service / Catering Type Filter
  const sType = serviceType || cateringType;
  if (sType && sType !== 'all') {
    filter.serviceType = { $regex: new RegExp(`^${sType}$`, 'i') };
  }

  // Date Range Filters (Event Date)
  if (fromDate || toDate) {
    filter['eventDetails.eventDate'] = {};
    if (fromDate) filter['eventDetails.eventDate'].$gte = new Date(fromDate);
    if (toDate) filter['eventDetails.eventDate'].$lte = new Date(toDate);
  }

  // Search Filter: bookingNumber, customer name, phone, city
  if (search && search.trim()) {
    const q = search.trim();
    filter.$or = [
      { bookingNumber: { $regex: q, $options: 'i' } },
      { bookingReference: { $regex: q, $options: 'i' } },
      { 'customerSnapshot.name': { $regex: q, $options: 'i' } },
      { 'customerSnapshot.fullName': { $regex: q, $options: 'i' } },
      { 'customerSnapshot.phone': { $regex: q, $options: 'i' } },
      { 'eventDetails.city': { $regex: q, $options: 'i' } },
    ];
  }

  const { page, limit, skip, sort } = parsePaginationAndSort(
    queryParams,
    ['createdAt', 'updatedAt', 'eventDetails.eventDate', 'status'],
    'createdAt'
  );

  const [items, totalRecords] = await Promise.all([
    Booking.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('customer', 'name phone email preferredLanguage')
      .lean(),
    Booking.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalRecords / limit) || 1;

  return {
    items,
    pagination: {
      page,
      limit,
      totalRecords,
      total: totalRecords,
      totalPages,
    },
  };
};

/**
 * Admin: Get single booking details by ObjectId or bookingNumber
 */
const getBookingById = async (idOrNumber) => {
  const query = isValidObjectId(idOrNumber)
    ? { $or: [{ _id: idOrNumber }, { bookingNumber: idOrNumber }, { bookingReference: idOrNumber }] }
    : { $or: [{ bookingNumber: idOrNumber }, { bookingReference: idOrNumber }] };

  const booking = await Booking.findOne(query)
    .populate('customer')
    .populate('statusHistory.changedBy', 'name fullName email role')
    .lean();

  if (!booking) {
    throw ApiError.notFound(`Booking not found with reference: ${idOrNumber}`);
  }

  return booking;
};

/**
 * Admin: Create manual booking
 */
const createManualBooking = async (formData, adminUser) => {
  const bookingNumber = await generateBookingNumber();
  const customerName = (formData.customerName || formData.customer?.name || 'Customer').trim();
  const phone = (formData.mobile || formData.phone || formData.customer?.phone || '').trim();
  const email = (formData.email || formData.customer?.email || '').trim().toLowerCase();
  const cleanPhone = normalizePhone(phone);
  const address = (formData.venueAddress || formData.customer?.address || '').trim();

  // Match or create customer
  let matchedCustomer = null;
  const matchConditions = [];
  if (cleanPhone) {
    matchConditions.push({ normalizedPhone: cleanPhone });
    matchConditions.push({ phone });
    matchConditions.push({ phone: cleanPhone });
  }
  if (email) {
    matchConditions.push({ email });
  }

  if (matchConditions.length > 0) {
    matchedCustomer = await Customer.findOne({ $or: matchConditions });
  }

  if (!matchedCustomer && customerName && customerName !== 'Customer') {
    matchedCustomer = await Customer.findOne({
      name: new RegExp(`^${customerName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    });
  }

  if (!matchedCustomer && (customerName || phone)) {
    matchedCustomer = await Customer.create({
      name: customerName || 'Customer',
      phone: phone || '',
      normalizedPhone: cleanPhone,
      email,
      address,
      preferredLanguage: 'mr',
      source: 'admin',
    }).catch(() => null);
  }

  const newBooking = await Booking.create({
    bookingNumber,
    bookingReference: bookingNumber,
    customer: matchedCustomer ? matchedCustomer._id : null,
    customerSnapshot: {
      name: customerName,
      fullName: customerName,
      phone,
      phoneNumber: phone,
      email,
      address,
      preferredContactMethod: formData.preferredContactMethod || 'phone',
    },
    eventDetails: {
      eventType: formData.eventType || 'wedding',
      otherType: formData.otherEventType || '',
      eventDate: formData.eventDate ? new Date(formData.eventDate) : undefined,
      dateNotDecided: !!formData.dateNotDecided,
      eventTime: formData.timeSlot || formData.eventTime || '',
      venue: formData.venueAddress || '',
      city: formData.city || 'Maharashtra',
      guestCount: parseInt(formData.guestCount, 10) || 0,
      notes: formData.notes || '',
    },
    serviceType: formData.cateringType || formData.serviceType || 'with_material',
    status: formData.status || 'pending_review',
    source: 'Admin Created',
    statusHistory: [
      {
        status: formData.status || 'pending_review',
        changedBy: adminUser?.id || null,
        changedByName: adminUser?.name || 'Administrator',
        note: 'Manual booking created by admin',
        changedAt: new Date(),
      },
    ],
    internalNotes: formData.initialNote
      ? [
        {
          message: formData.initialNote,
          author: adminUser?.name || 'Administrator',
          createdBy: adminUser?.id || null,
          createdAt: new Date(),
        },
      ]
      : [],
  });

  return newBooking;
};

/**
 * Admin: Update allowed booking details
 */
const updateBookingDetails = async (idOrNumber, updatePayload, adminUser) => {
  const booking = await Booking.findOne(
    isValidObjectId(idOrNumber)
      ? { $or: [{ _id: idOrNumber }, { bookingNumber: idOrNumber }] }
      : { bookingNumber: idOrNumber }
  );

  if (!booking) {
    throw ApiError.notFound(`Booking not found: ${idOrNumber}`);
  }

  // Allowlist of editable fields
  if (updatePayload.customer) {
    if (updatePayload.customer.name) booking.customerSnapshot.name = updatePayload.customer.name;
    if (updatePayload.customer.phone) booking.customerSnapshot.phone = updatePayload.customer.phone;
    if (updatePayload.customer.email !== undefined) booking.customerSnapshot.email = updatePayload.customer.email;
    if (updatePayload.customer.address !== undefined) booking.customerSnapshot.address = updatePayload.customer.address;
  }

  if (updatePayload.event) {
    if (updatePayload.event.type || updatePayload.event.eventType) {
      booking.eventDetails.eventType = updatePayload.event.type || updatePayload.event.eventType;
    }
    if (updatePayload.event.date || updatePayload.event.eventDate) {
      booking.eventDetails.eventDate = new Date(updatePayload.event.date || updatePayload.event.eventDate);
    }
    if (updatePayload.event.guestCount !== undefined) {
      booking.eventDetails.guestCount = parseInt(updatePayload.event.guestCount, 10);
    }
    if (updatePayload.event.venueAddress !== undefined) {
      booking.eventDetails.venueAddress = updatePayload.event.venueAddress;
      booking.eventDetails.venue = updatePayload.event.venueAddress;
    }
    if (updatePayload.event.city !== undefined) {
      booking.eventDetails.city = updatePayload.event.city;
    }
    if (updatePayload.event.notes !== undefined) {
      booking.eventDetails.notes = updatePayload.event.notes;
    }
  }

  if (updatePayload.catering) {
    if (updatePayload.catering.type) booking.serviceType = updatePayload.catering.type;
    if (updatePayload.catering.packageId !== undefined) {
      booking.cateringDetails.packageId = updatePayload.catering.packageId;
    }
    if (updatePayload.catering.selectedDishes !== undefined) {
      booking.cateringDetails.selectedDishes = updatePayload.catering.selectedDishes;
    }
  }

  if (updatePayload.estimatedAmount !== undefined) {
    booking.estimatedAmount = Number(updatePayload.estimatedAmount) || 0;
  }

  await booking.save();

  await AuditLog.create({
    actorId: adminUser?.id || null,
    action: 'booking.updated',
    entityType: 'Booking',
    entityId: booking._id,
    details: { bookingNumber: booking.bookingNumber },
  }).catch(() => {});

  return booking;
};

/**
 * Admin: Update booking status with state transition check
 */
const updateBookingStatus = async (idOrNumber, newStatus, note, reason, adminUser) => {
  const booking = await Booking.findOne(
    isValidObjectId(idOrNumber)
      ? { $or: [{ _id: idOrNumber }, { bookingNumber: idOrNumber }] }
      : { bookingNumber: idOrNumber }
  );

  if (!booking) {
    throw ApiError.notFound(`Booking not found: ${idOrNumber}`);
  }

  const currentStatus = booking.status || 'new';

  // Check valid transition (unless current and new are identical)
  if (currentStatus !== newStatus) {
    const allowedNext = VALID_TRANSITIONS[currentStatus] || [];
    if (!allowedNext.includes(newStatus)) {
      throw ApiError.badRequest(
        `Invalid status transition from '${currentStatus}' to '${newStatus}'. Allowed: ${allowedNext.join(', ') || 'None'}`
      );
    }
  }

  booking.status = newStatus;
  if (newStatus === 'cancelled' && reason) {
    booking.cancellationReason = reason;
  }

  booking.statusHistory.push({
    status: newStatus,
    changedBy: adminUser?.id || null,
    changedByName: adminUser?.name || 'Administrator',
    note: note || reason || `Status changed from ${currentStatus} to ${newStatus}`,
    changedAt: new Date(),
  });

  await booking.save();

  await AuditLog.create({
    actorId: adminUser?.id || null,
    action: 'booking.status_changed',
    entityType: 'Booking',
    entityId: booking._id,
    details: {
      bookingNumber: booking.bookingNumber,
      fromStatus: currentStatus,
      toStatus: newStatus,
      note,
    },
  }).catch(() => {});

  return booking;
};

      /**
       * Admin: Add internal note
       */
      const addInternalNote = async (idOrNumber, noteText, adminUser) => {
        const booking = await Booking.findOne(
          isValidObjectId(idOrNumber)
            ? { $or: [{ _id: idOrNumber }, { bookingNumber: idOrNumber }] }
            : { bookingNumber: idOrNumber }
        );

        if (!booking) {
          throw ApiError.notFound(`Booking not found: ${idOrNumber}`);
        }

        const newNote = {
          message: noteText.trim(),
          author: adminUser?.name || 'Administrator',
          createdBy: adminUser?.id || null,
          createdAt: new Date(),
        };

        booking.internalNotes.unshift(newNote);
        await booking.save();

        return newNote;
      };

      /**
       * Admin: Add communication log
       */
      const addCommunicationLog = async (idOrNumber, logData, adminUser) => {
        const booking = await Booking.findOne(
          isValidObjectId(idOrNumber)
            ? { $or: [{ _id: idOrNumber }, { bookingNumber: idOrNumber }] }
            : { bookingNumber: idOrNumber }
        );

        if (!booking) {
          throw ApiError.notFound(`Booking not found: ${idOrNumber}`);
        }

        const channel = logData.channel || 'Phone';
        const summary = (logData.summary || logData.message || logData.notes || '').trim();
        const followUpAt = logData.followUpAt ? new Date(logData.followUpAt) : null;
        const author = adminUser?.name || 'Administrator';

        const newLog = {
          channel,
          summary,
          followUpAt,
          author,
          createdAt: new Date(),
        };

        booking.communicationLogs.unshift(newLog);
        await booking.save();

        return newLog;
      };

      /**
       * Admin: Archive booking
       */
      const archiveBooking = async (idOrNumber, adminUser) => {
        const booking = await Booking.findOne(
          isValidObjectId(idOrNumber)
            ? { $or: [{ _id: idOrNumber }, { bookingNumber: idOrNumber }] }
            : { bookingNumber: idOrNumber }
        );

        if (!booking) {
          throw ApiError.notFound(`Booking not found: ${idOrNumber}`);
        }

        booking.isArchived = true;
        await booking.save();

        await AuditLog.create({
          actorId: adminUser?.id || null,
          action: 'booking.archived',
          entityType: 'Booking',
          entityId: booking._id,
          details: { bookingNumber: booking.bookingNumber },
        }).catch(() => { });

        return { message: `Booking ${booking.bookingNumber} archived successfully` };
      };

      module.exports = {
        submitPublicBooking,
        getAdminBookings,
        getBookingById,
        createManualBooking,
        updateBookingDetails,
        updateBookingStatus,
        addInternalNote,
        addCommunicationLog,
        archiveBooking,
      };
