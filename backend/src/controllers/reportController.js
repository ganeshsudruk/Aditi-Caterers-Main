const Quotation = require('../models/Quotation');
const Customer = require('../models/Customer');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Package = require('../models/Package');
const MenuItem = require('../models/MenuItem');
const Gallery = require('../models/Gallery');
const Award = require('../models/Award');
const Review = require('../models/Review');
const AuditLog = require('../models/AuditLog');
const {
  escapeRegex,
  parseAndValidateDateRange,
  parsePagination,
  parseSort,
  maskPhone,
  maskEmail,
  buildCsvContent,
} = require('../utils/reportHelpers');

const MAX_EXPORT_ROWS = 2000;

function canViewFullContacts(req) {
  const role = req.admin?.role || req.user?.role || '';
  return role === 'super_admin' || role === 'admin';
}

function mapQuotationRecord(q) {
  return {
    ...q,
    customer: {
      name: q.customerSnapshot?.name || '',
      phone: q.customerSnapshot?.mobile || '',
      email: q.customerSnapshot?.email || '',
    },
    eventDetails: {
      eventType: q.eventSnapshot?.eventType || '',
      eventDate: q.eventSnapshot?.eventDate || null,
      guestCount: q.eventSnapshot?.guestCount || 0,
      venue: q.eventSnapshot?.venue || '',
    },
    pricing: {
      subtotal: q.subtotal || 0,
      grandTotal: q.grandTotal || 0,
    },
    issuedDate: q.issuedAt || q.quotationDate || q.createdAt,
  };
}

async function logReportExport(req, reportType, filters, rowCount) {
  try {
    await AuditLog.create({
      admin: req.admin?._id || req.user?.id || null,
      action: `report.export.${reportType}`,
      targetModel: 'Report',
      details: `Exported ${rowCount} ${reportType} records (startDate=${filters.startDate || 'all'}, endDate=${filters.endDate || 'all'})`,
    });
  } catch (err) {
    console.error('[AuditLog] Failed to record report export:', err.message);
  }
}

// 1. GET /api/admin/reports/overview
exports.getOverviewReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const { error, dateFilter } = parseAndValidateDateRange(startDate, endDate, 'createdAt', ['createdAt']);
    if (error) {
      return res.status(400).json({ success: false, message: error, error: { code: 'INVALID_DATE_RANGE' } });
    }

    const quotationBase = { isDeleted: { $ne: true }, ...dateFilter };
    const bookingBase = { isArchived: { $ne: true }, ...dateFilter };

    const [
      totalQuotations,
      draftQuotations,
      issuedQuotations,
      acceptedQuotations,
      rejectedQuotations,
      expiredQuotations,
      acceptedValAgg,
      totalCustomers,
      customersWithBookings,
      totalReviews,
      totalAwards,
      totalGallery,
      totalBookings,
      confirmedBookings,
      cancelledBookings,
      totalEnquiries,
    ] = await Promise.all([
      Quotation.countDocuments(quotationBase),
      Quotation.countDocuments({ ...quotationBase, status: 'draft' }),
      Quotation.countDocuments({ ...quotationBase, status: 'issued' }),
      Quotation.countDocuments({ ...quotationBase, status: 'accepted' }),
      Quotation.countDocuments({ ...quotationBase, status: 'rejected' }),
      Quotation.countDocuments({ ...quotationBase, status: 'expired' }),
      Quotation.aggregate([
        { $match: { ...quotationBase, status: 'accepted' } },
        { $group: { _id: null, totalVal: { $sum: '$grandTotal' } } },
      ]),
      Customer.countDocuments(dateFilter),
      Booking.distinct('customer', { ...bookingBase, customer: { $ne: null } }).then((ids) => ids.length),
      Review.countDocuments({ ...dateFilter, status: 'published' }),
      Award.countDocuments({ ...dateFilter, status: 'published' }),
      Gallery.countDocuments({ ...dateFilter, status: 'published', isActive: true }),
      Booking.countDocuments(bookingBase),
      Booking.countDocuments({ ...bookingBase, status: 'confirmed' }),
      Booking.countDocuments({ ...bookingBase, status: 'cancelled' }),
      Booking.countDocuments({
        ...bookingBase,
        status: { $in: ['new', 'pending_review', 'contacted', 'quotation_sent'] },
      }),
    ]);

    const acceptedQuotedValue = acceptedValAgg[0]?.totalVal || 0;

    res.json({
      success: true,
      message: 'Overview report generated successfully',
      data: {
        summary: {
          totalEnquiries,
          totalBookings,
          confirmedBookings,
          cancelledBookings,
          totalQuotations,
          draftQuotations,
          issuedQuotations,
          acceptedQuotations,
          rejectedQuotations,
          expiredQuotations,
          acceptedQuotedValue,
          totalCustomers,
          customersWithBookings,
          totalReviews,
          totalAwards,
          totalGallery,
        },
        filters: { startDate: startDate || null, endDate: endDate || null },
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('getOverviewReport error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to generate overview report',
      error: { code: 'REPORT_GENERATION_FAILED' },
    });
  }
};

// Internal builder for quotation query + summary
async function buildQuotationReportQuery(queryParams) {
  const { startDate, endDate, status, serviceType, search } = queryParams;
  const { error, dateFilter } = parseAndValidateDateRange(startDate, endDate, 'createdAt', ['createdAt', 'issuedAt']);
  if (error) return { error };

  const baseDateQuery = { isDeleted: { $ne: true }, ...dateFilter };
  const query = { ...baseDateQuery };
  if (status && status !== 'all') query.status = status;
  if (serviceType && serviceType !== 'all') query.serviceType = serviceType;
  if (search && String(search).trim()) {
    const rx = new RegExp(escapeRegex(String(search).trim()), 'i');
    query.$or = [
      { quotationNumber: rx },
      { 'customerSnapshot.name': rx },
      { 'customerSnapshot.mobile': rx },
      { 'eventSnapshot.eventType': rx },
    ];
  }
  return { error: null, query, baseDateQuery };
}

// 2. GET /api/admin/reports/quotations
exports.getQuotationReport = async (req, res) => {
  try {
    const { error, query, baseDateQuery } = await buildQuotationReportQuery(req.query);
    if (error) {
      return res.status(400).json({ success: false, message: error, error: { code: 'INVALID_DATE_RANGE' } });
    }

    const { page, limit, skip } = parsePagination(req.query.page, req.query.limit || 25);
    const sortObj = parseSort(
      req.query.sortBy,
      req.query.sortOrder,
      ['createdAt', 'grandTotal', 'quotationNumber', 'issuedAt'],
      'createdAt'
    );

    const [rawRecords, totalRecords, statusCounts, aggVal] = await Promise.all([
      Quotation.find(query).sort(sortObj).skip(skip).limit(limit).lean(),
      Quotation.countDocuments(query),
      Quotation.aggregate([
        { $match: baseDateQuery },
        { $group: { _id: '$status', count: { $sum: 1 }, totalValue: { $sum: '$grandTotal' } } },
      ]),
      Quotation.aggregate([
        { $match: { ...baseDateQuery, status: 'accepted' } },
        { $group: { _id: null, totalAcceptedValue: { $sum: '$grandTotal' } } },
      ]),
    ]);

    const statusMap = statusCounts.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    const totalQuotedValue = statusCounts.reduce((sum, curr) => sum + (curr.totalValue || 0), 0);

    res.json({
      success: true,
      message: 'Quotation report generated successfully',
      data: {
        summary: {
          total: totalRecords,
          draft: statusMap.draft || 0,
          issued: statusMap.issued || 0,
          accepted: statusMap.accepted || 0,
          rejected: statusMap.rejected || 0,
          revision_requested: statusMap.revision_requested || 0,
          expired: statusMap.expired || 0,
          cancelled: statusMap.cancelled || 0,
          totalQuotedValue,
          acceptedQuotedValue: aggVal[0]?.totalAcceptedValue || 0,
        },
        records: rawRecords.map(mapQuotationRecord),
        pagination: {
          page,
          limit,
          totalRecords,
          totalPages: Math.ceil(totalRecords / limit) || 0,
        },
        filters: {
          startDate: req.query.startDate || null,
          endDate: req.query.endDate || null,
          status: req.query.status || 'all',
          serviceType: req.query.serviceType || 'all',
        },
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('getQuotationReport error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to generate quotation report',
      error: { code: 'REPORT_GENERATION_FAILED' },
    });
  }
};

// Internal builder for booking/enquiry query
function buildBookingReportQuery(queryParams, defaultFilter = {}) {
  const { startDate, endDate, dateField = 'createdAt', status, serviceType, eventType, search } = queryParams;
  const mongoDateField = dateField === 'eventDate' ? 'eventDetails.eventDate' : 'createdAt';
  const { error, dateFilter } = parseAndValidateDateRange(startDate, endDate, mongoDateField, [
    'createdAt',
    'eventDetails.eventDate',
  ]);
  if (error) return { error };

  const baseDateQuery = { isArchived: { $ne: true }, ...defaultFilter, ...dateFilter };
  const query = { ...baseDateQuery };
  if (status && status !== 'all') query.status = status;
  if (serviceType && serviceType !== 'all') query.serviceType = serviceType;
  if (eventType && eventType !== 'all') query['eventDetails.eventType'] = eventType;
  if (search && String(search).trim()) {
    const rx = new RegExp(escapeRegex(String(search).trim()), 'i');
    query.$or = [
      { bookingNumber: rx },
      { bookingReference: rx },
      { 'customerSnapshot.name': rx },
      { 'customerSnapshot.phone': rx },
      { 'eventDetails.eventType': rx },
    ];
  }
  return { error: null, query, baseDateQuery, mongoDateField };
}

// 3. GET /api/admin/reports/bookings
exports.getBookingReport = async (req, res) => {
  try {
    const { error, query, baseDateQuery, mongoDateField } = buildBookingReportQuery(req.query);
    if (error) {
      return res.status(400).json({ success: false, message: error, error: { code: 'INVALID_DATE_RANGE' } });
    }

    const { page, limit, skip } = parsePagination(req.query.page, req.query.limit || 25);
    const sortObj = parseSort(
      req.query.sortBy,
      req.query.sortOrder,
      ['createdAt', 'eventDetails.eventDate', 'status'],
      mongoDateField
    );

    const [records, totalRecords, statusCounts] = await Promise.all([
      Booking.find(query).select('-internalNotes -__v').sort(sortObj).skip(skip).limit(limit).lean(),
      Booking.countDocuments(query),
      Booking.aggregate([
        { $match: baseDateQuery },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const statusMap = statusCounts.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    res.json({
      success: true,
      message: 'Booking report generated successfully',
      data: {
        summary: {
          total: totalRecords,
          pending_review: (statusMap.pending_review || 0) + (statusMap.new || 0),
          contacted: statusMap.contacted || 0,
          quotation_sent: statusMap.quotation_sent || 0,
          confirmed: statusMap.confirmed || 0,
          completed: (statusMap.completed || 0) + (statusMap.event_completed || 0),
          cancelled: statusMap.cancelled || 0,
        },
        records,
        pagination: {
          page,
          limit,
          totalRecords,
          totalPages: Math.ceil(totalRecords / limit) || 0,
        },
        filters: {
          startDate: req.query.startDate || null,
          endDate: req.query.endDate || null,
          dateField: req.query.dateField || 'createdAt',
          status: req.query.status || 'all',
          serviceType: req.query.serviceType || 'all',
        },
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('getBookingReport error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to generate booking report',
      error: { code: 'REPORT_GENERATION_FAILED' },
    });
  }
};

// 4. GET /api/admin/reports/enquiries
exports.getEnquiryReport = async (req, res) => {
  try {
    const { error, query, baseDateQuery } = buildBookingReportQuery(req.query);
    if (error) {
      return res.status(400).json({ success: false, message: error, error: { code: 'INVALID_DATE_RANGE' } });
    }

    const { page, limit, skip } = parsePagination(req.query.page, req.query.limit || 25);
    const sortObj = parseSort(req.query.sortBy, req.query.sortOrder, ['createdAt', 'status'], 'createdAt');
    const allowContacts = canViewFullContacts(req);

    const [rawRecords, totalRecords, statusCounts] = await Promise.all([
      Booking.find(query).select('-internalNotes -__v').sort(sortObj).skip(skip).limit(limit).lean(),
      Booking.countDocuments(query),
      Booking.aggregate([
        { $match: baseDateQuery },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const records = allowContacts
      ? rawRecords
      : rawRecords.map((r) => ({
          ...r,
          customerSnapshot: {
            ...r.customerSnapshot,
            phone: maskPhone(r.customerSnapshot?.phone),
            email: maskEmail(r.customerSnapshot?.email),
          },
        }));

    const statusMap = statusCounts.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    res.json({
      success: true,
      message: 'Enquiry report generated successfully',
      data: {
        summary: {
          total: totalRecords,
          pending: (statusMap.pending_review || 0) + (statusMap.new || 0),
          contacted: statusMap.contacted || 0,
          quotation_sent: statusMap.quotation_sent || 0,
          converted: (statusMap.confirmed || 0) + (statusMap.completed || 0) + (statusMap.event_completed || 0),
        },
        records,
        pagination: {
          page,
          limit,
          totalRecords,
          totalPages: Math.ceil(totalRecords / limit) || 0,
        },
        filters: {
          startDate: req.query.startDate || null,
          endDate: req.query.endDate || null,
          status: req.query.status || 'all',
        },
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('getEnquiryReport error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to generate enquiry report',
      error: { code: 'REPORT_GENERATION_FAILED' },
    });
  }
};

// 5. GET /api/admin/reports/customers
exports.getCustomerReport = async (req, res) => {
  try {
    const { startDate, endDate, search } = req.query;
    const { error, dateFilter } = parseAndValidateDateRange(startDate, endDate, 'createdAt', ['createdAt']);
    if (error) {
      return res.status(400).json({ success: false, message: error, error: { code: 'INVALID_DATE_RANGE' } });
    }

    const query = { ...dateFilter };
    if (search && String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim()), 'i');
      query.$or = [{ name: rx }, { phone: rx }, { email: rx }];
    }

    const { page, limit, skip } = parsePagination(req.query.page, req.query.limit || 25);
    const sortObj = parseSort(req.query.sortBy, req.query.sortOrder, ['createdAt', 'name'], 'createdAt');
    const allowContacts = canViewFullContacts(req);

    const [aggResult, totalRecords] = await Promise.all([
      Customer.aggregate([
        { $match: query },
        { $sort: sortObj },
        { $skip: skip },
        { $limit: limit },
        {
          $lookup: {
            from: 'bookings',
            localField: '_id',
            foreignField: 'customer',
            as: 'bookings',
          },
        },
        {
          $project: {
            name: 1,
            phone: 1,
            email: 1,
            city: 1,
            createdAt: 1,
            enquiryCount: {
              $size: {
                $filter: {
                  input: '$bookings',
                  as: 'b',
                  cond: { $in: ['$$b.status', ['new', 'pending_review', 'contacted', 'quotation_sent']] },
                },
              },
            },
            bookingCount: {
              $size: {
                $filter: {
                  input: '$bookings',
                  as: 'b',
                  cond: { $in: ['$$b.status', ['confirmed', 'completed', 'event_completed']] },
                },
              },
            },
            lastActivityDate: { $max: '$bookings.createdAt' },
          },
        },
      ]),
      Customer.countDocuments(query),
    ]);

    const records = allowContacts
      ? aggResult
      : aggResult.map((c) => ({
          ...c,
          phone: maskPhone(c.phone),
          email: maskEmail(c.email),
        }));

    res.json({
      success: true,
      message: 'Customer report generated successfully',
      data: {
        summary: {
          total: totalRecords,
          repeatCustomers: records.filter((r) => (r.bookingCount || 0) > 1).length,
        },
        records,
        pagination: {
          page,
          limit,
          totalRecords,
          totalPages: Math.ceil(totalRecords / limit) || 0,
        },
        filters: { startDate: startDate || null, endDate: endDate || null },
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('getCustomerReport error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to generate customer report',
      error: { code: 'REPORT_GENERATION_FAILED' },
    });
  }
};

// 6. GET /api/admin/reports/services
exports.getServicesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const { error, dateFilter } = parseAndValidateDateRange(startDate, endDate, 'createdAt', ['createdAt']);
    if (error) {
      return res.status(400).json({ success: false, message: error, error: { code: 'INVALID_DATE_RANGE' } });
    }

    const bookingBase = { isArchived: { $ne: true }, ...dateFilter };
    const quotationBase = { isDeleted: { $ne: true }, ...dateFilter };

    const [services, quotesByServiceType, bookingsByServiceType, bookingsByEventType] = await Promise.all([
      Service.find({ status: 'active' }).lean(),
      Quotation.aggregate([
        { $match: quotationBase },
        { $group: { _id: '$serviceType', count: { $sum: 1 }, totalQuoted: { $sum: '$grandTotal' } } },
      ]),
      Booking.aggregate([
        { $match: bookingBase },
        { $group: { _id: '$serviceType', count: { $sum: 1 } } },
      ]),
      Booking.aggregate([
        { $match: bookingBase },
        { $group: { _id: '$eventDetails.eventType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.json({
      success: true,
      message: 'Services and event demand report generated',
      data: {
        services,
        serviceTypeDemand: quotesByServiceType,
        bookingsByServiceType,
        bookingsByEventType,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('getServicesReport error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to generate service report',
      error: { code: 'REPORT_GENERATION_FAILED' },
    });
  }
};

// 7. GET /api/admin/reports/packages
exports.getPackagesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const { error, dateFilter } = parseAndValidateDateRange(startDate, endDate, 'createdAt', ['createdAt']);
    if (error) {
      return res.status(400).json({ success: false, message: error, error: { code: 'INVALID_DATE_RANGE' } });
    }

    const [packages, packageSelections] = await Promise.all([
      Package.find({ status: 'active' }).select('name serviceType pricePerPlate status').lean(),
      Booking.aggregate([
        {
          $match: {
            isArchived: { $ne: true },
            ...dateFilter,
            'packageSnapshot.name': { $exists: true, $ne: '' },
          },
        },
        {
          $group: {
            _id: {
              packageId: '$packageSnapshot.id',
              name: '$packageSnapshot.name',
              serviceType: '$serviceType',
            },
            selectionCount: { $sum: 1 },
          },
        },
        { $sort: { selectionCount: -1 } },
      ]),
    ]);

    res.json({
      success: true,
      message: 'Package and menu report generated successfully',
      data: {
        summary: {
          activePackages: packages.length,
          trackedSelections: packageSelections.reduce((sum, p) => sum + p.selectionCount, 0),
        },
        packages,
        packageSelections: packageSelections.map((p) => ({
          packageId: p._id.packageId || '',
          name: p._id.name || '',
          serviceType: p._id.serviceType || '',
          selectionCount: p.selectionCount,
        })),
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('getPackagesReport error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to generate package report',
      error: { code: 'REPORT_GENERATION_FAILED' },
    });
  }
};

// 8. GET /api/admin/reports/content
exports.getContentReport = async (req, res) => {
  try {
    const [galleryCount, awardsCount, reviewsCount, activeServices, activePackages, activeMenuItems] = await Promise.all([
      Gallery.countDocuments({ status: 'published', isActive: true }),
      Award.countDocuments({ status: 'published' }),
      Review.countDocuments({ status: 'published' }),
      Service.countDocuments({ status: 'active' }),
      Package.countDocuments({ status: 'active' }),
      MenuItem.countDocuments({ isAvailable: true }),
    ]);

    res.json({
      success: true,
      message: 'Content report generated',
      data: {
        galleryCount,
        awardsCount,
        reviewsCount,
        activeServices,
        activePackages,
        activeMenuItems,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('getContentReport error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to generate content report',
      error: { code: 'REPORT_GENERATION_FAILED' },
    });
  }
};

// 9. CSV Export: Quotations
exports.exportQuotationsCsv = async (req, res) => {
  try {
    const { error, query } = await buildQuotationReportQuery(req.query);
    if (error) {
      return res.status(400).json({ success: false, message: error, error: { code: 'INVALID_DATE_RANGE' } });
    }

    const total = await Quotation.countDocuments(query);
    if (total > MAX_EXPORT_ROWS) {
      return res.status(400).json({
        success: false,
        message: `Export exceeds maximum limit of ${MAX_EXPORT_ROWS} rows. Narrow your date range or filters.`,
      });
    }

    const rows = await Quotation.find(query).sort({ createdAt: -1 }).limit(MAX_EXPORT_ROWS).lean();
    const csv = buildCsvContent(
      'Aditi Caterers - Quotation Report',
      [
        { label: 'Quotation #', key: 'quotationNumber' },
        { label: 'Customer Name', getter: (r) => r.customerSnapshot?.name || '' },
        { label: 'Customer Mobile', getter: (r) => r.customerSnapshot?.mobile || '' },
        { label: 'Event Type', getter: (r) => r.eventSnapshot?.eventType || '' },
        { label: 'Service Type', key: 'serviceType' },
        { label: 'Status', key: 'status' },
        { label: 'Grand Total (INR)', getter: (r) => r.grandTotal || 0 },
        { label: 'Created At', getter: (r) => (r.createdAt ? new Date(r.createdAt).toISOString() : '') },
      ],
      rows,
      req.query
    );

    await logReportExport(req, 'quotations', req.query, rows.length);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="quotations_report_${Date.now()}.csv"`);
    res.status(200).send(csv);
  } catch (error) {
    console.error('exportQuotationsCsv error:', error);
    res.status(500).json({ success: false, message: 'Unable to export quotation report' });
  }
};

// 10. CSV Export: Bookings
exports.exportBookingsCsv = async (req, res) => {
  try {
    const { error, query, mongoDateField } = buildBookingReportQuery(req.query);
    if (error) {
      return res.status(400).json({ success: false, message: error, error: { code: 'INVALID_DATE_RANGE' } });
    }

    const total = await Booking.countDocuments(query);
    if (total > MAX_EXPORT_ROWS) {
      return res.status(400).json({
        success: false,
        message: `Export exceeds maximum limit of ${MAX_EXPORT_ROWS} rows. Narrow your date range or filters.`,
      });
    }

    const rows = await Booking.find(query).select('-internalNotes -__v').sort({ [mongoDateField]: -1 }).limit(MAX_EXPORT_ROWS).lean();
    const csv = buildCsvContent(
      'Aditi Caterers - Booking Report',
      [
        { label: 'Booking Ref', getter: (r) => r.bookingNumber || r.bookingReference || r._id },
        { label: 'Customer Name', getter: (r) => r.customerSnapshot?.name || '' },
        { label: 'Customer Phone', getter: (r) => r.customerSnapshot?.phone || '' },
        { label: 'Event Type', getter: (r) => r.eventDetails?.eventType || '' },
        { label: 'Event Date', getter: (r) => (r.eventDetails?.eventDate ? new Date(r.eventDetails.eventDate).toISOString().split('T')[0] : '') },
        { label: 'Guests', getter: (r) => r.eventDetails?.guestCount || 0 },
        { label: 'Service Type', key: 'serviceType' },
        { label: 'Status', key: 'status' },
        { label: 'Created At', getter: (r) => (r.createdAt ? new Date(r.createdAt).toISOString() : '') },
      ],
      rows,
      req.query
    );

    await logReportExport(req, 'bookings', req.query, rows.length);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="bookings_report_${Date.now()}.csv"`);
    res.status(200).send(csv);
  } catch (error) {
    console.error('exportBookingsCsv error:', error);
    res.status(500).json({ success: false, message: 'Unable to export booking report' });
  }
};

// 11. CSV Export: Enquiries
exports.exportEnquiriesCsv = async (req, res) => {
  try {
    const { error, query } = buildBookingReportQuery(req.query);
    if (error) {
      return res.status(400).json({ success: false, message: error, error: { code: 'INVALID_DATE_RANGE' } });
    }

    const total = await Booking.countDocuments(query);
    if (total > MAX_EXPORT_ROWS) {
      return res.status(400).json({
        success: false,
        message: `Export exceeds maximum limit of ${MAX_EXPORT_ROWS} rows. Narrow your date range or filters.`,
      });
    }

    const allowContacts = canViewFullContacts(req);
    const rows = await Booking.find(query).select('-internalNotes -__v').sort({ createdAt: -1 }).limit(MAX_EXPORT_ROWS).lean();
    const csv = buildCsvContent(
      'Aditi Caterers - Enquiry Report',
      [
        { label: 'Enquiry Ref', getter: (r) => r.bookingNumber || r.bookingReference || r._id },
        { label: 'Customer Name', getter: (r) => r.customerSnapshot?.name || '' },
        {
          label: 'Phone',
          getter: (r) => (allowContacts ? r.customerSnapshot?.phone || '' : maskPhone(r.customerSnapshot?.phone)),
        },
        { label: 'Event Type', getter: (r) => r.eventDetails?.eventType || '' },
        { label: 'Service Type', key: 'serviceType' },
        { label: 'Status', key: 'status' },
        { label: 'Received At', getter: (r) => (r.createdAt ? new Date(r.createdAt).toISOString() : '') },
      ],
      rows,
      req.query
    );

    await logReportExport(req, 'enquiries', req.query, rows.length);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="enquiries_report_${Date.now()}.csv"`);
    res.status(200).send(csv);
  } catch (error) {
    console.error('exportEnquiriesCsv error:', error);
    res.status(500).json({ success: false, message: 'Unable to export enquiry report' });
  }
};

// 12. CSV Export: Customers
exports.exportCustomersCsv = async (req, res) => {
  try {
    const { startDate, endDate, search } = req.query;
    const { error, dateFilter } = parseAndValidateDateRange(startDate, endDate, 'createdAt', ['createdAt']);
    if (error) {
      return res.status(400).json({ success: false, message: error, error: { code: 'INVALID_DATE_RANGE' } });
    }

    const query = { ...dateFilter };
    if (search && String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim()), 'i');
      query.$or = [{ name: rx }, { phone: rx }, { email: rx }];
    }

    const total = await Customer.countDocuments(query);
    if (total > MAX_EXPORT_ROWS) {
      return res.status(400).json({
        success: false,
        message: `Export exceeds maximum limit of ${MAX_EXPORT_ROWS} rows. Narrow your date range or filters.`,
      });
    }

    const allowContacts = canViewFullContacts(req);
    const rows = await Customer.find(query).sort({ createdAt: -1 }).limit(MAX_EXPORT_ROWS).lean();
    const csv = buildCsvContent(
      'Aditi Caterers - Customer Report',
      [
        { label: 'Customer ID', getter: (r) => r._id },
        { label: 'Name', key: 'name' },
        { label: 'Phone', getter: (r) => (allowContacts ? r.phone || '' : maskPhone(r.phone)) },
        { label: 'Email', getter: (r) => (allowContacts ? r.email || '' : maskEmail(r.email)) },
        { label: 'City', key: 'city' },
        { label: 'Created At', getter: (r) => (r.createdAt ? new Date(r.createdAt).toISOString() : '') },
      ],
      rows,
      req.query
    );

    await logReportExport(req, 'customers', req.query, rows.length);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="customers_report_${Date.now()}.csv"`);
    res.status(200).send(csv);
  } catch (error) {
    console.error('exportCustomersCsv error:', error);
    res.status(500).json({ success: false, message: 'Unable to export customer report' });
  }
};
