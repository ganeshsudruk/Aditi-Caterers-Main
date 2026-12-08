const Booking = require('../models/Booking');
const Package = require('../models/Package');
const MenuItem = require('../models/MenuItem');
const Gallery = require('../models/Gallery');
const Review = require('../models/Review');
const Service = require('../models/Service');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

function normalizeStatus(status) {
  if (status === 'pending_review') return 'new';
  if (status === 'event_completed') return 'completed';
  return status || 'new';
}

function mapBookingToDashboardItem(b) {
  return {
    _id: b._id,
    id: b._id,
    enquiryNumber: b.bookingNumber || b.bookingReference || String(b._id),
    customerName: b.customerSnapshot?.name || '',
    mobile: b.customerSnapshot?.phone || '',
    email: b.customerSnapshot?.email || '',
    eventType: b.eventDetails?.eventType || '',
    eventDate: b.eventDetails?.eventDate || null,
    dateNotDecided: Boolean(b.eventDetails?.dateNotDecided),
    guestCount: b.eventDetails?.guestCount || 0,
    venue: b.eventDetails?.venue || b.eventDetails?.venueName || b.eventDetails?.city || '',
    cateringType: b.serviceType || 'with_material',
    status: normalizeStatus(b.status),
    rawStatus: b.status,
    submittedAt: b.createdAt,
  };
}

/**
 * GET /api/admin/dashboard/overview
 */
exports.getDashboardOverview = asyncHandler(async (req, res) => {
  const baseQuery = { isArchived: { $ne: true } };
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    statusAgg,
    recentRaw,
    upcomingRaw,
    activePackages,
    availableMenuItems,
    publishedGallery,
    publishedReviews,
    activeServices,
  ] = await Promise.all([
    Booking.aggregate([
      { $match: baseQuery },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Booking.find(baseQuery)
      .select(
        'bookingNumber bookingReference customerSnapshot.name customerSnapshot.phone customerSnapshot.email eventDetails.eventType eventDetails.eventDate eventDetails.dateNotDecided eventDetails.guestCount eventDetails.venue eventDetails.venueName eventDetails.city serviceType status createdAt'
      )
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Booking.find({
      ...baseQuery,
      status: 'confirmed',
      'eventDetails.dateNotDecided': { $ne: true },
      'eventDetails.eventDate': { $gte: today },
    })
      .select(
        'bookingNumber bookingReference customerSnapshot.name customerSnapshot.phone eventDetails.eventType eventDetails.eventDate eventDetails.guestCount eventDetails.venue eventDetails.venueName eventDetails.city serviceType status createdAt'
      )
      .sort({ 'eventDetails.eventDate': 1 })
      .limit(6)
      .lean(),
    Package.countDocuments({ status: 'active' }),
    MenuItem.countDocuments({ isAvailable: true }),
    Gallery.countDocuments({ status: 'published', isActive: true }),
    Review.countDocuments({ status: 'published' }),
    Service.countDocuments({ status: 'active' }),
  ]);

  const rawMap = statusAgg.reduce((acc, row) => {
    acc[row._id] = row.count;
    return acc;
  }, {});

  const newCount = (rawMap.new || 0) + (rawMap.pending_review || 0);
  const contactedCount = rawMap.contacted || 0;
  const quotationSentCount = rawMap.quotation_sent || 0;
  const confirmedCount = rawMap.confirmed || 0;
  const completedCount = (rawMap.completed || 0) + (rawMap.event_completed || 0);
  const cancelledCount = rawMap.cancelled || 0;
  const totalEnquiries =
    newCount + contactedCount + quotationSentCount + confirmedCount + completedCount + cancelledCount;

  const upcomingEventsList = upcomingRaw.map(mapBookingToDashboardItem);
  const upcomingEventsCount = await Booking.countDocuments({
    ...baseQuery,
    status: 'confirmed',
    'eventDetails.dateNotDecided': { $ne: true },
    'eventDetails.eventDate': { $gte: today },
  });

  const statusBreakdown = [
    { id: 'new', label: 'New', count: newCount, percent: totalEnquiries ? Math.round((newCount / totalEnquiries) * 100) : 0, color: '#ffc107' },
    { id: 'contacted', label: 'Contacted', count: contactedCount, percent: totalEnquiries ? Math.round((contactedCount / totalEnquiries) * 100) : 0, color: '#0dcaf0' },
    { id: 'quotation_sent', label: 'Quotation Sent', count: quotationSentCount, percent: totalEnquiries ? Math.round((quotationSentCount / totalEnquiries) * 100) : 0, color: '#0d6efd' },
    { id: 'confirmed', label: 'Confirmed', count: confirmedCount, percent: totalEnquiries ? Math.round((confirmedCount / totalEnquiries) * 100) : 0, color: '#198754' },
    { id: 'completed', label: 'Event Completed', count: completedCount, percent: totalEnquiries ? Math.round((completedCount / totalEnquiries) * 100) : 0, color: '#6c757d' },
    { id: 'cancelled', label: 'Cancelled', count: cancelledCount, percent: totalEnquiries ? Math.round((cancelledCount / totalEnquiries) * 100) : 0, color: '#dc3545' },
  ];

  res.status(200).json(
    new ApiResponse(
      200,
      {
        summary: {
          totalEnquiries,
          newEnquiries: newCount,
          contactedEnquiries: contactedCount,
          quotationSent: quotationSentCount,
          confirmedEvents: confirmedCount,
          upcomingEvents: upcomingEventsCount,
        },
        statusBreakdown,
        recentEnquiries: recentRaw.map(mapBookingToDashboardItem),
        upcomingEventsList,
        moduleStats: {
          activePackages,
          publishedMenuItems: availableMenuItems,
          publishedGallery,
          approvedReviews: publishedReviews,
          activeServices,
        },
        lastUpdatedAt: new Date().toISOString(),
      },
      'Dashboard overview retrieved successfully'
    )
  );
});

/**
 * GET /api/admin/dashboard/analytics
 */
exports.getDashboardAnalytics = asyncHandler(async (req, res) => {
  const { range = '30d', startDate, endDate } = req.query;

  let start;
  let end = new Date();
  end.setHours(23, 59, 59, 999);

  if (startDate || endDate) {
    start = startDate ? new Date(startDate) : new Date(0);
    end = endDate ? new Date(endDate) : end;
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new ApiError(400, 'Invalid startDate or endDate format.');
    }
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    if (start > end) {
      throw new ApiError(400, 'startDate cannot be later than endDate.');
    }
  } else {
    const daysMap = { '7d': 7, '30d': 30, '90d': 90 };
    const days = daysMap[range];
    if (!days) {
      throw new ApiError(400, 'Invalid range parameter. Use 7d, 30d, or 90d.');
    }
    start = new Date();
    start.setDate(start.getDate() - (days - 1));
    start.setHours(0, 0, 0, 0);
  }

  const matchQuery = {
    isArchived: { $ne: true },
    createdAt: { $gte: start, $lte: end },
  };

  const [enquiriesOverTime, enquiriesByEventType, enquiriesByStatus, confirmedOverTime] = await Promise.all([
    Booking.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: '$_id', count: 1 } },
    ]),
    Booking.aggregate([
      { $match: matchQuery },
      { $group: { _id: '$eventDetails.eventType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, eventType: '$_id', count: 1 } },
    ]),
    Booking.aggregate([
      { $match: matchQuery },
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $project: { _id: 0, status: '$_id', count: 1 } },
    ]),
    Booking.aggregate([
      { $match: { ...matchQuery, status: 'confirmed' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: '$_id', count: 1 } },
    ]),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        range: startDate || endDate ? 'custom' : range,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        enquiriesOverTime,
        enquiriesByEventType,
        enquiriesByStatus,
        confirmedOverTime,
      },
      'Dashboard analytics retrieved successfully'
    )
  );
});
