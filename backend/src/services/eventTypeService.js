const EventType = require('../models/EventType');
const Service = require('../models/Service');
const ApiError = require('../utils/ApiError');
const { makeUniqueSlug } = require('../utils/generateSlug');

/**
 * Get active, non-deleted event types for the public website
 */
const getPublicEventTypes = async () => {
  return EventType.find({
    isActive: true,
    deletedAt: null,
  })
    .select('name slug description displayOrder')
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();
};

/**
 * List event types for Admin
 */
const getAdminEventTypes = async (queryParams = {}) => {
  const {
    search = '',
    isActive,
    sortBy = 'order_asc',
    page = 1,
    limit = 20,
  } = queryParams;

  const query = { deletedAt: null };

  if (isActive !== undefined && isActive !== '') {
    query.isActive = isActive === true || isActive === 'true';
  }

  if (search && search.trim()) {
    const searchRegex = new RegExp(search.trim(), 'i');
    query.$or = [
      { 'name.en': searchRegex },
      { 'name.mr': searchRegex },
      { slug: searchRegex },
    ];
  }

  let sortQuery = { displayOrder: 1, createdAt: 1 };
  if (sortBy === 'name_asc') sortQuery = { 'name.en': 1 };
  else if (sortBy === 'created_desc') sortQuery = { createdAt: -1 };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [eventTypes, total] = await Promise.all([
    EventType.find(query).sort(sortQuery).skip(skip).limit(limitNum).lean(),
    EventType.countDocuments(query),
  ]);

  // Optionally attach associated active service count
  const itemsWithCounts = await Promise.all(
    eventTypes.map(async (et) => {
      const serviceCount = await Service.countDocuments({
        eventTypes: et._id,
        deletedAt: null,
      });
      return {
        ...et,
        id: et._id,
        serviceCount,
      };
    })
  );

  return {
    items: itemsWithCounts,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};

/**
 * Get single event type by ID
 */
const getAdminEventTypeById = async (id) => {
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
    throw ApiError.badRequest('Invalid event type ID format');
  }

  const eventType = await EventType.findOne({ _id: id, deletedAt: null }).lean();
  if (!eventType) {
    throw ApiError.notFound('Event type not found');
  }

  const serviceCount = await Service.countDocuments({
    eventTypes: eventType._id,
    deletedAt: null,
  });

  return {
    ...eventType,
    id: eventType._id,
    serviceCount,
  };
};

/**
 * Create a new event type
 */
const createEventType = async (data, adminUser) => {
  const englishName = data.name?.en?.trim();
  const marathiName = data.name?.mr?.trim();

  if (!englishName) {
    throw ApiError.badRequest('English event type name is required');
  }
  if (!marathiName) {
    throw ApiError.badRequest('Marathi event type name is required');
  }

  const slug = await makeUniqueSlug(EventType, data.slug || englishName);

  const eventType = new EventType({
    name: {
      en: englishName,
      mr: marathiName,
    },
    slug,
    description: {
      en: (data.description?.en || '').trim(),
      mr: (data.description?.mr || '').trim(),
    },
    displayOrder: parseInt(data.displayOrder, 10) || 0,
    isActive: data.isActive !== undefined ? !!data.isActive : true,
    createdBy: adminUser?.id || null,
    updatedBy: adminUser?.id || null,
  });

  const saved = await eventType.save();
  return {
    ...saved.toObject(),
    id: saved._id,
  };
};

/**
 * Update event type
 */
const updateEventType = async (id, data, adminUser) => {
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
    throw ApiError.badRequest('Invalid event type ID format');
  }

  const eventType = await EventType.findOne({ _id: id, deletedAt: null });
  if (!eventType) {
    throw ApiError.notFound('Event type not found');
  }

  if (data.name?.en !== undefined) {
    if (!data.name.en.trim()) {
      throw ApiError.badRequest('English event type name cannot be empty');
    }
    eventType.name.en = data.name.en.trim();
  }
  if (data.name?.mr !== undefined) {
    if (!data.name.mr.trim()) {
      throw ApiError.badRequest('Marathi event type name cannot be empty');
    }
    eventType.name.mr = data.name.mr.trim();
  }

  if (data.slug && data.slug !== eventType.slug) {
    eventType.slug = await makeUniqueSlug(EventType, data.slug, id);
  }

  if (data.description) {
    if (data.description.en !== undefined) eventType.description.en = data.description.en.trim();
    if (data.description.mr !== undefined) eventType.description.mr = data.description.mr.trim();
  }

  if (data.displayOrder !== undefined) eventType.displayOrder = parseInt(data.displayOrder, 10) || 0;
  if (data.isActive !== undefined) eventType.isActive = !!data.isActive;

  eventType.updatedBy = adminUser?.id || null;

  const saved = await eventType.save();
  return {
    ...saved.toObject(),
    id: saved._id,
  };
};

/**
 * Soft delete / archive event type
 */
const archiveEventType = async (id, adminUser) => {
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
    throw ApiError.badRequest('Invalid event type ID format');
  }

  const eventType = await EventType.findOne({ _id: id, deletedAt: null });
  if (!eventType) {
    throw ApiError.notFound('Event type not found');
  }

  // Section 10.5: Prevent unsafe removal while active services reference the event type
  const activeServiceCount = await Service.countDocuments({
    eventTypes: id,
    deletedAt: null,
  });

  if (activeServiceCount > 0) {
    throw ApiError.badRequest(
      `Cannot archive event type. It is currently referenced by ${activeServiceCount} service(s).`
    );
  }

  eventType.deletedAt = new Date();
  eventType.isActive = false;
  eventType.updatedBy = adminUser?.id || null;

  await eventType.save();
  return { message: 'Event type archived successfully' };
};

module.exports = {
  getPublicEventTypes,
  getAdminEventTypes,
  getAdminEventTypeById,
  createEventType,
  updateEventType,
  archiveEventType,
};
