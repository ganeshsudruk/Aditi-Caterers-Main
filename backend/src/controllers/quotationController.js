const mongoose = require('mongoose');
const Quotation = require('../models/Quotation');
const QuotationResponse = require('../models/QuotationResponse');
const Booking = require('../models/Booking');
const AuditLog = require('../models/AuditLog');
const { generateNextQuotationNumber } = require('../services/quotationNumberService');
const { calculateTotals } = require('../services/quotationCalculationService');

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function logQuotationAudit({ adminId, action, targetId, previousValue = null, newValue = null, details = '' }) {
  try {
    await AuditLog.create({
      admin: adminId || null,
      action,
      targetModel: 'Quotation',
      targetId,
      previousValue,
      newValue,
      details,
    });
  } catch (err) {
    console.error('[AuditLog] Failed to record quotation audit:', err.message);
  }
}

/**
 * GET /api/admin/quotations/stats
 */
exports.getQuotationStats = async (req, res, next) => {
  try {
    const baseQuery = { isDeleted: { $ne: true } };
    const [total, draft, issued, accepted, revision_requested, rejected, cancelled] = await Promise.all([
      Quotation.countDocuments(baseQuery),
      Quotation.countDocuments({ ...baseQuery, status: 'draft' }),
      Quotation.countDocuments({ ...baseQuery, status: 'issued' }),
      Quotation.countDocuments({ ...baseQuery, status: 'accepted' }),
      Quotation.countDocuments({ ...baseQuery, status: 'revision_requested' }),
      Quotation.countDocuments({ ...baseQuery, status: 'rejected' }),
      Quotation.countDocuments({ ...baseQuery, status: 'cancelled' }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        total,
        draft,
        issued,
        accepted,
        revision_requested,
        rejected,
        cancelled,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/admin/quotations
 */
exports.getAdminQuotations = async (req, res, next) => {
  try {
    const {
      search = '',
      status,
      statusFilter,
      serviceType,
      serviceTypeFilter,
      sort,
      sortBy,
      fromDate,
      toDate,
      page = 1,
      limit = 20,
    } = req.query;

    const effectiveStatus = status || statusFilter || 'all';
    const effectiveServiceType = serviceType || serviceTypeFilter || 'all';
    const effectiveSort = sort || sortBy || 'newest';

    const query = { isDeleted: { $ne: true } };

    if (effectiveStatus !== 'all') query.status = effectiveStatus;
    if (effectiveServiceType !== 'all') query.serviceType = effectiveServiceType;

    if (fromDate || toDate) {
      query.createdAt = {};
      if (fromDate) query.createdAt.$gte = new Date(fromDate);
      if (toDate) query.createdAt.$lte = new Date(toDate);
    }

    if (search && search.trim()) {
      const q = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [
        { quotationNumber: q },
        { 'customerSnapshot.name': q },
        { 'customerSnapshot.mobile': q },
        { 'customerSnapshot.email': q },
        { 'eventSnapshot.eventType': q },
        { 'eventSnapshot.venue': q },
      ];
    }

    let sortQuery = { createdAt: -1 };
    if (effectiveSort === 'oldest') sortQuery = { createdAt: 1 };
    else if (effectiveSort === 'quotation_asc') sortQuery = { quotationNumber: 1 };
    else if (effectiveSort === 'quotation_desc') sortQuery = { quotationNumber: -1 };
    else if (effectiveSort === 'amount_high' || effectiveSort === 'amount_desc') sortQuery = { grandTotal: -1 };
    else if (effectiveSort === 'amount_low' || effectiveSort === 'amount_asc') sortQuery = { grandTotal: 1 };
    else if (effectiveSort === 'event_date_asc') sortQuery = { 'eventSnapshot.eventDate': 1 };
    else if (effectiveSort === 'event_date_desc') sortQuery = { 'eventSnapshot.eventDate': -1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [quotations, total] = await Promise.all([
      Quotation.find(query).sort(sortQuery).skip(skip).limit(limitNum).lean(),
      Quotation.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: quotations,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/admin/quotations/:id
 */
exports.getQuotationById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid quotation ID.' });
    }

    const quotation = await Quotation.findOne({ _id: req.params.id, isDeleted: { $ne: true } })
      .populate('parentQuotation', 'quotationNumber revisionNumber status grandTotal')
      .lean();
    if (!quotation) {
      return res.status(404).json({ success: false, message: 'Quotation not found.' });
    }

    const responses = await QuotationResponse.find({ quotationId: quotation._id })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: {
        ...quotation,
        responseHistory: responses,
      },
    });
  } catch (err) {
    next(err);
  }
};

function normalizeQuotationInput(body = {}) {
  const rawCustomer = body.customerSnapshot || body.customer || {};
  const rawEvent = body.eventSnapshot || body.eventDetails || {};
  const rawPricing = body.pricing || {};

  const customerSnapshot = {
    name: String(rawCustomer.name || '').trim(),
    mobile: String(rawCustomer.mobile || rawCustomer.phone || '').trim(),
    email: String(rawCustomer.email || '').trim(),
    address: String(rawCustomer.address || '').trim(),
  };

  const eventSnapshot = {
    eventType: String(rawEvent.eventType || 'Wedding Reception').trim(),
    eventDate: rawEvent.eventDate ? new Date(rawEvent.eventDate) : null,
    eventTime: String(rawEvent.eventTime || '').trim(),
    venue: String(rawEvent.venue || '').trim(),
    guestCount: Math.max(1, parseInt(rawEvent.guestCount, 10) || 1),
  };

  const rawDiscount = rawPricing.discount || body.discount || {};
  const discount = {
    type: rawDiscount.type || 'none',
    value: Number(rawDiscount.value ?? rawDiscount.rate ?? rawDiscount.amount ?? 0) || 0,
    reason: String(rawDiscount.reason || '').trim(),
  };

  const additionalCharges = rawPricing.additionalCharges || body.additionalCharges || [];

  let taxDetails = body.taxDetails || {};
  if (rawPricing.tax) {
    taxDetails = {
      label: 'GST',
      rate: rawPricing.tax.isTaxable ? Number(rawPricing.tax.gstRate) || 0 : 0,
    };
  }

  return {
    customerSnapshot,
    eventSnapshot,
    totalsPayload: {
      lineItems: body.lineItems || [],
      discount,
      additionalCharges,
      taxDetails,
    },
    termsSnapshot: String(body.termsSnapshot ?? body.termsAndConditions ?? '').trim(),
  };
}

/**
 * POST /api/admin/quotations
 */
exports.createQuotation = async (req, res, next) => {
  try {
    const {
      serviceType,
      documentLanguage,
      notes,
      validUntil,
      enquiryId,
      customerId,
    } = req.body;

    const { customerSnapshot, eventSnapshot, totalsPayload, termsSnapshot } = normalizeQuotationInput(req.body);

    if (!customerSnapshot.name || !customerSnapshot.mobile) {
      return res.status(400).json({
        success: false,
        message: 'Customer name and mobile number are required.',
      });
    }

    const totals = calculateTotals(totalsPayload);
    const quotationNumber = await generateNextQuotationNumber();
    const adminId = req.admin?._id || req.user?.id || null;

    const quotation = await Quotation.create({
      quotationNumber,
      revisionNumber: 0,
      customer: customerId || null,
      enquiry: enquiryId || null,
      customerSnapshot,
      eventSnapshot,
      serviceType: serviceType || 'with_material',
      documentLanguage: documentLanguage || 'en',
      ...totals,
      notes: (notes || '').trim(),
      termsSnapshot,
      validUntil: validUntil ? new Date(validUntil) : null,
      status: 'draft',
      quotationDate: new Date(),
      createdBy: adminId,
      updatedBy: adminId,
    });

    await logQuotationAudit({
      adminId,
      action: 'quotation.create',
      targetId: quotation._id,
      newValue: { quotationNumber: quotation.quotationNumber, status: 'draft', grandTotal: quotation.grandTotal },
      details: `Created draft quotation ${quotation.quotationNumber}`,
    });

    res.status(201).json({ success: true, data: quotation });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/admin/quotations/from-enquiry/:enquiryId
 */
exports.createFromEnquiry = async (req, res, next) => {
  try {
    const enquiryId = req.params.enquiryId || req.body.enquiryId;
    if (!enquiryId || !mongoose.Types.ObjectId.isValid(enquiryId)) {
      return res.status(400).json({ success: false, message: 'Valid enquiry ID is required.' });
    }

    const booking = await Booking.findById(enquiryId).lean();
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking enquiry not found.' });
    }

    const quotationNumber = await generateNextQuotationNumber();
    const adminId = req.admin?._id || req.user?.id || null;

    const customerSnapshot = {
      name: booking.customer?.name || '',
      mobile: booking.customer?.mobile || '',
      email: booking.customer?.email || '',
      address: booking.customer?.address || '',
    };

    const eventSnapshot = {
      eventType: booking.eventDetails?.eventType || 'wedding',
      eventDate: booking.eventDetails?.eventDate || new Date(),
      eventTime: booking.eventDetails?.eventTime || '',
      venue: booking.eventDetails?.venue || '',
      guestCount: booking.eventDetails?.guestCount || 100,
    };

    const serviceType = booking.serviceType || 'with_material';
    const totals = calculateTotals({ lineItems: req.body.lineItems || [] });

    const quotation = await Quotation.create({
      quotationNumber,
      revisionNumber: 0,
      customer: booking.customer?._id || null,
      enquiry: booking._id,
      customerSnapshot,
      eventSnapshot,
      serviceType,
      documentLanguage: 'en',
      ...totals,
      notes: booking.specialRequests || '',
      status: 'draft',
      quotationDate: new Date(),
      createdBy: adminId,
      updatedBy: adminId,
    });

    await logQuotationAudit({
      adminId,
      action: 'quotation.create_from_enquiry',
      targetId: quotation._id,
      newValue: { quotationNumber: quotation.quotationNumber, enquiryId: booking._id },
      details: `Created draft quotation ${quotation.quotationNumber} from enquiry`,
    });

    res.status(201).json({ success: true, data: quotation });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/admin/quotations/:id
 */
exports.updateQuotation = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid quotation ID.' });
    }

    const quotation = await Quotation.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
    if (!quotation) {
      return res.status(404).json({ success: false, message: 'Quotation not found.' });
    }

    const {
      serviceType,
      documentLanguage,
      notes,
      validUntil,
    } = req.body;

    const { customerSnapshot, eventSnapshot, totalsPayload, termsSnapshot } = normalizeQuotationInput(req.body);

    if (customerSnapshot.name) quotation.customerSnapshot.name = customerSnapshot.name;
    if (customerSnapshot.mobile) quotation.customerSnapshot.mobile = customerSnapshot.mobile;
    quotation.customerSnapshot.email = customerSnapshot.email;
    quotation.customerSnapshot.address = customerSnapshot.address;

    if (eventSnapshot.eventType) quotation.eventSnapshot.eventType = eventSnapshot.eventType;
    if (req.body.eventSnapshot?.eventDate !== undefined || req.body.eventDetails?.eventDate !== undefined) {
      quotation.eventSnapshot.eventDate = eventSnapshot.eventDate;
    }
    quotation.eventSnapshot.eventTime = eventSnapshot.eventTime;
    quotation.eventSnapshot.venue = eventSnapshot.venue;
    quotation.eventSnapshot.guestCount = eventSnapshot.guestCount;

    if (serviceType) quotation.serviceType = serviceType;
    if (documentLanguage) quotation.documentLanguage = documentLanguage;
    if (notes !== undefined) quotation.notes = notes.trim();
    if (req.body.termsSnapshot !== undefined || req.body.termsAndConditions !== undefined) {
      quotation.termsSnapshot = termsSnapshot;
    }
    if (validUntil !== undefined) quotation.validUntil = validUntil ? new Date(validUntil) : null;

    const totals = calculateTotals(totalsPayload);
    quotation.lineItems = totals.lineItems;
    quotation.subtotal = totals.subtotal;
    quotation.discount = totals.discount;
    quotation.additionalCharges = totals.additionalCharges;
    quotation.taxDetails = totals.taxDetails;
    quotation.grandTotal = totals.grandTotal;
    quotation.updatedBy = req.admin?._id || req.user?.id || null;

    await quotation.save();

    await logQuotationAudit({
      adminId: quotation.updatedBy,
      action: 'quotation.update',
      targetId: quotation._id,
      newValue: { grandTotal: quotation.grandTotal },
      details: `Updated draft quotation ${quotation.quotationNumber}`,
    });

    res.status(200).json({ success: true, data: quotation });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/admin/quotations/:id/issue
 */
exports.issueQuotation = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid quotation ID.' });
    }

    const quotation = await Quotation.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
    if (!quotation) {
      return res.status(404).json({ success: false, message: 'Quotation not found.' });
    }

    if (quotation.status !== 'draft') {
      return res.status(400).json({
        success: false,
        code: 'INVALID_QUOTATION_TRANSITION',
        message: `Quotation cannot be issued in '${quotation.status}' status.`,
      });
    }

    if (!quotation.lineItems || quotation.lineItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one line item is required before issuing a quotation.',
      });
    }

    const adminId = req.admin?._id || req.user?.id || null;
    const issueDate = new Date();

    if (req.body.language) quotation.documentLanguage = req.body.language;
    const validUntilInput = req.body.validUntil || req.body.validUntilDate;
    if (validUntilInput) quotation.validUntil = new Date(validUntilInput);
    if (req.body.notes !== undefined) quotation.notes = String(req.body.notes).trim();

    quotation.status = 'issued';
    quotation.issuedAt = issueDate;
    quotation.issuedBy = adminId;
    quotation.updatedBy = adminId;

    // Preserve immutable issued snapshot
    quotation.issuedSnapshot = {
      quotationNumber: quotation.quotationNumber,
      revisionNumber: quotation.revisionNumber,
      customerSnapshot: quotation.customerSnapshot,
      eventSnapshot: quotation.eventSnapshot,
      serviceType: quotation.serviceType,
      documentLanguage: quotation.documentLanguage,
      lineItems: quotation.lineItems,
      subtotal: quotation.subtotal,
      discount: quotation.discount,
      additionalCharges: quotation.additionalCharges,
      taxDetails: quotation.taxDetails,
      grandTotal: quotation.grandTotal,
      notes: quotation.notes,
      termsSnapshot: quotation.termsSnapshot,
      validUntil: quotation.validUntil,
      issuedAt: issueDate,
    };

    await quotation.save();

    await logQuotationAudit({
      adminId,
      action: 'quotation.issue',
      targetId: quotation._id,
      previousValue: { status: 'draft' },
      newValue: { status: 'issued', issuedAt: issueDate, grandTotal: quotation.grandTotal },
      details: `Issued quotation ${quotation.quotationNumber}`,
    });

    res.status(200).json({ success: true, data: quotation, message: 'Quotation issued successfully.' });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/admin/quotations/:id/revisions (and /:id/revision)
 */
exports.createRevision = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid quotation ID.' });
    }

    const parent = await Quotation.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
    if (!parent) {
      return res.status(404).json({ success: false, message: 'Parent quotation not found.' });
    }

    if (!['issued', 'revision_requested'].includes(parent.status)) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_QUOTATION_TRANSITION',
        message: `Cannot create revision from '${parent.status}' status.`,
      });
    }

    const adminId = req.admin?._id || req.user?.id || null;
    const reason = String(req.body?.reason || req.body?.revisionNotes || '').trim();

    // Mark previous quotation as superseded while preserving its issuedSnapshot
    parent.status = 'superseded';
    parent.updatedBy = adminId;
    await parent.save();

    const nextRevisionNum = (parent.revisionNumber || 0) + 1;
    const baseNumber = parent.quotationNumber.split('-R')[0];
    const newQuotationNumber = `${baseNumber}-R${nextRevisionNum}`;

    const newRevision = await Quotation.create({
      quotationNumber: newQuotationNumber,
      revisionNumber: nextRevisionNum,
      parentQuotation: parent._id,
      revisionReason: reason,
      customer: parent.customer,
      enquiry: parent.enquiry,
      customerSnapshot: parent.customerSnapshot,
      eventSnapshot: parent.eventSnapshot,
      serviceType: parent.serviceType,
      documentLanguage: parent.documentLanguage,
      lineItems: parent.lineItems,
      subtotal: parent.subtotal,
      discount: parent.discount,
      additionalCharges: parent.additionalCharges,
      taxDetails: parent.taxDetails,
      grandTotal: parent.grandTotal,
      notes: parent.notes,
      termsSnapshot: parent.termsSnapshot,
      validUntil: null,
      status: 'draft',
      quotationDate: new Date(),
      createdBy: adminId,
      updatedBy: adminId,
    });

    await logQuotationAudit({
      adminId,
      action: 'quotation.revise',
      targetId: newRevision._id,
      previousValue: { parentId: parent._id, parentNumber: parent.quotationNumber },
      newValue: { quotationNumber: newQuotationNumber, revisionNumber: nextRevisionNum },
      details: reason || `Created revision ${nextRevisionNum} from ${parent.quotationNumber}`,
    });

    res.status(201).json({
      success: true,
      data: newRevision,
      message: `Revision ${nextRevisionNum} created as draft.`,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/admin/quotations/:id/status
 */
exports.updateQuotationStatus = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid quotation ID.' });
    }

    const { status, reason = '', notes = '' } = req.body;
    const allowed = ['draft', 'issued', 'accepted', 'rejected', 'revision_requested', 'expired', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_QUOTATION_TRANSITION',
        message: `Status must be one of: ${allowed.join(', ')}.`,
      });
    }

    const quotation = await Quotation.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
    if (!quotation) {
      return res.status(404).json({ success: false, message: 'Quotation not found.' });
    }

    const prevStatus = quotation.status;
    const adminId = req.admin?._id || req.user?.id || null;
    const now = new Date();

    quotation.status = status;
    quotation.updatedBy = adminId;
    if (status === 'issued' && !quotation.issuedAt) {
      quotation.issuedAt = now;
      quotation.issuedBy = adminId;
    }
    if (status === 'cancelled') {
      quotation.cancelledAt = now;
      quotation.cancellationReason = String(reason || notes || '').trim();
    }
    if (['accepted', 'rejected', 'revision_requested'].includes(status)) {
      quotation.responseDate = now;
      if (notes || reason) quotation.responseNotes = String(notes || reason).trim();
    }

    await quotation.save();

    await logQuotationAudit({
      adminId,
      action: `quotation.${status}`,
      targetId: quotation._id,
      previousValue: { status: prevStatus },
      newValue: { status },
      details: quotation.cancellationReason || `Updated status to ${status}`,
    });

    res.status(200).json({ success: true, data: quotation });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/admin/quotations/:id/response
 */
exports.recordCustomerResponse = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid quotation ID.' });
    }

    const responseStatus = req.body.status || req.body.response;
    const notes = req.body.notes ?? req.body.responseNotes ?? '';
    const source = req.body.source || 'other';

    const validResponses = ['accepted', 'rejected', 'revision_requested'];
    if (!validResponses.includes(responseStatus)) {
      return res.status(400).json({
        success: false,
        message: `Response status must be one of: ${validResponses.join(', ')}`,
      });
    }

    const quotation = await Quotation.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
    if (!quotation) {
      return res.status(404).json({ success: false, message: 'Quotation not found.' });
    }

    if (quotation.status !== 'issued') {
      return res.status(400).json({
        success: false,
        code: 'INVALID_QUOTATION_TRANSITION',
        message: `Customer responses can only be recorded for issued quotations (current status: '${quotation.status}').`,
      });
    }

    const adminId = req.admin?._id || req.user?.id || null;
    const now = new Date();

    const responseRecord = await QuotationResponse.create({
      quotationId: quotation._id,
      revisionNumber: quotation.revisionNumber || 0,
      status: responseStatus,
      notes: String(notes).trim(),
      source,
      respondedAt: now,
      recordedBy: adminId,
    });

    quotation.status = responseStatus;
    quotation.responseDate = now;
    quotation.responseNotes = String(notes).trim();
    quotation.updatedBy = adminId;

    await quotation.save();

    await logQuotationAudit({
      adminId,
      action: 'quotation.customer_response',
      targetId: quotation._id,
      previousValue: { status: 'issued' },
      newValue: { status: responseStatus, responseId: responseRecord._id },
      details: String(notes).trim() || `Recorded customer response: ${responseStatus}`,
    });

    const responseHistory = await QuotationResponse.find({ quotationId: quotation._id })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: {
        ...quotation.toObject(),
        responseHistory,
      },
      message: 'Customer response recorded.',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/admin/quotations/:id
 */
exports.deleteQuotation = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid quotation ID.' });
    }

    const quotation = await Quotation.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
    if (!quotation) {
      return res.status(404).json({ success: false, message: 'Quotation not found.' });
    }

    const adminId = req.admin?._id || req.user?.id || null;
    await QuotationResponse.deleteMany({ quotationId: quotation._id });
    await Quotation.findByIdAndDelete(quotation._id);

    await logQuotationAudit({
      adminId,
      action: 'quotation.delete',
      targetId: quotation._id,
      previousValue: { status: quotation.status, quotationNumber: quotation.quotationNumber },
      newValue: { deleted: true },
      details: `Permanently deleted quotation ${quotation.quotationNumber}`,
    });

    res.status(200).json({ success: true, message: 'Quotation deleted permanently.' });
  } catch (err) {
    next(err);
  }
};
