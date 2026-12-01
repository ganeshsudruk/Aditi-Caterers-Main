const Service = require('../models/Service');
const EventType = require('../models/EventType');
const ApiError = require('../utils/ApiError');
const { makeUniqueSlug } = require('../utils/generateSlug');

/**
 * Predefined public service types with bilingual labels
 */
const PUBLIC_SERVICE_TYPES = [
  {
    value: 'with_material',
    label: {
      en: 'With Material',
      mr: 'साहित्यासह',
    },
  },
  {
    value: 'without_material',
    label: {
      en: 'Without Material',
      mr: 'साहित्याशिवाय',
    },
  },
  {
    value: 'other',
    label: {
      en: 'Other Service Arrangement',
      mr: 'इतर केटरिंग व्यवस्था',
    },
  },
];

/**
 * Sanitize public service object to strip internal admin metadata
 */
const sanitizePublicService = (service) => {
  if (!service) return null;
  const doc = typeof service.toObject === 'function' ? service.toObject() : { ...service };

  delete doc.createdBy;
  delete doc.updatedBy;
  delete doc.deletedAt;
  delete doc.__v;

  // Mask price amount if not enabled
  if (!doc.priceDisplay || !doc.priceDisplay.enabled) {
    doc.priceDisplay = {
      enabled: false,
      currency: 'INR',
      amount: null,
      label: { en: '', mr: '' },
    };
  }

  // Ensure backward compatibility fields
  if (!doc.name && doc.title) doc.name = doc.title;
  if (!doc.title && doc.name) doc.title = doc.name;
  if (doc.image) {
    if (!doc.image.alt && doc.image.altText) doc.image.alt = doc.image.altText;
    if (!doc.image.altText && doc.image.alt) doc.image.altText = doc.image.alt;
  }
  if (doc.id === undefined) doc.id = doc._id;

  return doc;
};

/**
 * Fetch all public services with filtering, search, and pagination
 */
const getPublicServices = async (queryParams = {}) => {
  const {
    serviceType,
    eventType,
    featured,
    search = '',
    page = 1,
    limit = 20,
    sort = 'order_asc',
    lang = 'en',
  } = queryParams;

  const query = {
    status: 'published',
    isActive: { $ne: false },
    deletedAt: null,
  };

  // Filter: serviceType
  if (serviceType && ['with_material', 'without_material', 'other'].includes(serviceType)) {
    query.serviceType = serviceType;
  }

  // Filter: eventType (by ObjectId or slug)
  if (eventType) {
    let targetEventTypeId = null;
    if (/^[0-9a-fA-F]{24}$/.test(eventType)) {
      targetEventTypeId = eventType;
    } else {
      const foundType = await EventType.findOne({
        slug: eventType.toLowerCase(),
        isActive: true,
        deletedAt: null,
      }).select('_id').lean();
      if (foundType) {
        targetEventTypeId = foundType._id;
      }
    }

    if (targetEventTypeId) {
      query.eventTypes = targetEventTypeId;
    } else {
      // Nonexistent event type filter -> return empty result
      return {
        items: [],
        pagination: { page: Number(page) || 1, limit: Number(limit) || 20, totalItems: 0, totalPages: 0 },
      };
    }
  }

  // Filter: featured
  if (featured === true || featured === 'true') {
    query.isFeatured = true;
  }

  // Search filter (English and Marathi text)
  if (search && search.trim()) {
    const searchRegex = new RegExp(search.trim(), 'i');
    query.$or = [
      { 'title.en': searchRegex },
      { 'title.mr': searchRegex },
      { 'name.en': searchRegex },
      { 'name.mr': searchRegex },
      { 'shortDescription.en': searchRegex },
      { 'shortDescription.mr': searchRegex },
      { slug: searchRegex },
    ];
  }

  // Sorting
  let sortOption = { displayOrder: 1, createdAt: -1 };
  if (sort === 'newest') sortOption = { createdAt: -1 };
  else if (sort === 'oldest') sortOption = { createdAt: 1 };
  else if (sort === 'title_asc') sortOption = lang === 'mr' ? { 'title.mr': 1 } : { 'title.en': 1 };
  else if (sort === 'title_desc') sortOption = lang === 'mr' ? { 'title.mr': -1 } : { 'title.en': -1 };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [services, totalItems] = await Promise.all([
    Service.find(query)
      .populate('eventTypes', 'name slug displayOrder')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Service.countDocuments(query),
  ]);

  const sanitizedItems = services.map(sanitizePublicService);

  return {
    items: sanitizedItems,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalItems,
      totalPages: Math.ceil(totalItems / limitNum) || (totalItems === 0 ? 0 : 1),
    },
  };
};

/**
 * Fetch a single public service by unique slug
 */
const getPublicServiceBySlug = async (slug) => {
  if (!slug) return null;

  const service = await Service.findOne({
    slug: slug.toLowerCase().trim(),
    status: 'published',
    isActive: { $ne: false },
    deletedAt: null,
  })
    .populate('eventTypes', 'name slug displayOrder')
    .lean();

  if (!service) {
    return null;
  }

  return sanitizePublicService(service);
};

/**
 * Get public service types
 */
const getPublicServiceTypes = () => {
  return PUBLIC_SERVICE_TYPES;
};

/**
 * Fetch admin services with comprehensive filters, sorting, counts, and pagination
 */
const getAdminServices = async (queryParams = {}) => {
  const {
    search = '',
    statusFilter = 'all',
    status,
    serviceType,
    eventType,
    isActive,
    isFeatured,
    sortBy = 'order_asc',
    page = 1,
    limit = 10,
  } = queryParams;

  const effectiveStatus = status || (statusFilter !== 'all' ? statusFilter : null);

  const query = {};

  if (effectiveStatus === 'archived') {
    query.status = 'archived';
  } else if (effectiveStatus && effectiveStatus !== 'all') {
    query.status = effectiveStatus;
    query.deletedAt = null;
  } else {
    // When viewing 'all', show non-deleted services as well as archived ones if present, or all services
    // By convention in admin, 'all' includes draft, published, unpublished, and archived
  }

  if (serviceType && ['with_material', 'without_material', 'other'].includes(serviceType)) {
    query.serviceType = serviceType;
  }

  if (eventType && /^[0-9a-fA-F]{24}$/.test(eventType)) {
    query.eventTypes = eventType;
  }

  if (isActive !== undefined && isActive !== '') {
    query.isActive = isActive === true || isActive === 'true';
  }

  if (isFeatured !== undefined && isFeatured !== '') {
    query.isFeatured = isFeatured === true || isFeatured === 'true';
  }

  if (search && search.trim()) {
    const searchRegex = new RegExp(search.trim(), 'i');
    query.$or = [
      { 'title.en': searchRegex },
      { 'title.mr': searchRegex },
      { 'name.en': searchRegex },
      { 'name.mr': searchRegex },
      { slug: searchRegex },
    ];
  }

  let sortQuery = { displayOrder: 1, createdAt: -1 };
  if (sortBy === 'name_asc' || sortBy === 'title_asc') sortQuery = { 'title.en': 1 };
  else if (sortBy === 'created_desc' || sortBy === 'newest') sortQuery = { createdAt: -1 };
  else if (sortBy === 'updated_desc') sortQuery = { updatedAt: -1 };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [services, total, published, draft, unpublished, archived] = await Promise.all([
    Service.find(query)
      .populate('eventTypes', 'name slug')
      .sort(sortQuery)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Service.countDocuments(query),
    Service.countDocuments({ status: 'published', deletedAt: null }),
    Service.countDocuments({ status: 'draft', deletedAt: null }),
    Service.countDocuments({ status: 'unpublished', deletedAt: null }),
    Service.countDocuments({ status: 'archived' }),
  ]);

  const items = services.map((s) => ({
    ...s,
    id: s._id,
  }));

  return {
    items,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
    counts: {
      total: published + draft + unpublished + archived,
      published,
      draft,
      unpublished,
      archived,
    },
  };
};

/**
 * Fetch a single admin service by ID
 */
const getAdminServiceById = async (id) => {
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
    throw ApiError.badRequest('Invalid service ID format');
  }

  const service = await Service.findOne({ _id: id, deletedAt: null })
    .populate('eventTypes', 'name slug')
    .lean();

  if (!service) {
    throw ApiError.notFound('Service not found');
  }

  return {
    ...service,
    id: service._id,
  };
};

/**
 * Create a new service (defaults to draft status)
 */
const createService = async (serviceData, adminUser) => {
  const englishTitle = serviceData.title?.en || serviceData.name?.en || '';
  const marathiTitle = serviceData.title?.mr || serviceData.name?.mr || '';

  if (!englishTitle.trim()) {
    throw ApiError.badRequest('English service title is required');
  }

  // Generate unique slug
  const baseSlug = serviceData.slug || englishTitle;
  const slug = await makeUniqueSlug(Service, baseSlug);

  // Validate event types if provided
  if (Array.isArray(serviceData.eventTypes) && serviceData.eventTypes.length > 0) {
    const validCount = await EventType.countDocuments({
      _id: { $in: serviceData.eventTypes },
      isActive: true,
      deletedAt: null,
    });
    if (validCount !== serviceData.eventTypes.length) {
      throw ApiError.badRequest('One or more referenced event types do not exist or are inactive');
    }
  }

  const newService = new Service({
    title: {
      en: englishTitle.trim(),
      mr: marathiTitle.trim(),
    },
    name: {
      en: englishTitle.trim(),
      mr: marathiTitle.trim(),
    },
    slug,
    shortDescription: {
      en: (serviceData.shortDescription?.en || '').trim(),
      mr: (serviceData.shortDescription?.mr || '').trim(),
    },
    description: {
      en: (serviceData.description?.en || '').trim(),
      mr: (serviceData.description?.mr || '').trim(),
    },
    highlights: {
      en: Array.isArray(serviceData.highlights?.en) ? serviceData.highlights.en.filter(Boolean) : [],
      mr: Array.isArray(serviceData.highlights?.mr) ? serviceData.highlights.mr.filter(Boolean) : [],
    },
    serviceType: serviceData.serviceType || 'with_material',
    eventTypes: serviceData.eventTypes || [],
    image: {
      url: (serviceData.image?.url || '').trim(),
      publicId: (serviceData.image?.publicId || '').trim(),
      altText: {
        en: (serviceData.image?.altText?.en || serviceData.image?.alt?.en || englishTitle).trim(),
        mr: (serviceData.image?.altText?.mr || serviceData.image?.alt?.mr || marathiTitle).trim(),
      },
      alt: {
        en: (serviceData.image?.alt?.en || serviceData.image?.altText?.en || englishTitle).trim(),
        mr: (serviceData.image?.alt?.mr || serviceData.image?.altText?.mr || marathiTitle).trim(),
      },
    },
    priceDisplay: {
      enabled: !!serviceData.priceDisplay?.enabled,
      amount: serviceData.priceDisplay?.amount !== undefined ? Number(serviceData.priceDisplay.amount) : null,
      currency: (serviceData.priceDisplay?.currency || 'INR').toUpperCase(),
      label: {
        en: (serviceData.priceDisplay?.label?.en || '').trim(),
        mr: (serviceData.priceDisplay?.label?.mr || '').trim(),
      },
    },
    displayOrder: parseInt(serviceData.displayOrder, 10) || 0,
    isFeatured: !!serviceData.isFeatured,
    featured: !!serviceData.isFeatured,
    isActive: serviceData.isActive !== undefined ? !!serviceData.isActive : true,
    status:
      serviceData.status && ['draft', 'published', 'unpublished'].includes(serviceData.status)
        ? serviceData.status
        : 'draft',
    publishedAt: serviceData.status === 'published' ? new Date() : null,
    createdBy: adminUser?.id || null,
    updatedBy: adminUser?.id || null,
  });

  const saved = await newService.save();
  return {
    ...saved.toObject(),
    id: saved._id,
  };
};

/**
 * Update an existing service
 */
const updateService = async (id, serviceData, adminUser) => {
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
    throw ApiError.badRequest('Invalid service ID format');
  }

  const existing = await Service.findOne({ _id: id, deletedAt: null });
  if (!existing) {
    throw ApiError.notFound('Service not found');
  }

  // Handle title & name
  const englishTitle = serviceData.title?.en !== undefined ? serviceData.title.en : serviceData.name?.en;
  const marathiTitle = serviceData.title?.mr !== undefined ? serviceData.title.mr : serviceData.name?.mr;

  if (englishTitle !== undefined) {
    if (!englishTitle.trim()) {
      throw ApiError.badRequest('English service title cannot be empty');
    }
    existing.title.en = englishTitle.trim();
    existing.name.en = englishTitle.trim();
  }
  if (marathiTitle !== undefined) {
    existing.title.mr = marathiTitle.trim();
    existing.name.mr = marathiTitle.trim();
  }

  // Handle slug change if provided and status is draft/unpublished
  if (serviceData.slug && serviceData.slug !== existing.slug) {
    if (existing.status === 'published') {
      // Do not silently change published slug (Section 9.4)
      throw ApiError.badRequest('Cannot change slug of a published service');
    }
    existing.slug = await makeUniqueSlug(Service, serviceData.slug, id);
  }

  if (serviceData.shortDescription) {
    if (serviceData.shortDescription.en !== undefined) existing.shortDescription.en = serviceData.shortDescription.en.trim();
    if (serviceData.shortDescription.mr !== undefined) existing.shortDescription.mr = serviceData.shortDescription.mr.trim();
  }

  if (serviceData.description) {
    if (serviceData.description.en !== undefined) existing.description.en = serviceData.description.en.trim();
    if (serviceData.description.mr !== undefined) existing.description.mr = serviceData.description.mr.trim();
  }

  if (serviceData.highlights) {
    if (Array.isArray(serviceData.highlights.en)) existing.highlights.en = serviceData.highlights.en.filter(Boolean);
    if (Array.isArray(serviceData.highlights.mr)) existing.highlights.mr = serviceData.highlights.mr.filter(Boolean);
  }

  if (serviceData.serviceType && ['with_material', 'without_material', 'other'].includes(serviceData.serviceType)) {
    existing.serviceType = serviceData.serviceType;
  }

  if (Array.isArray(serviceData.eventTypes)) {
    if (serviceData.eventTypes.length > 0) {
      const validCount = await EventType.countDocuments({
        _id: { $in: serviceData.eventTypes },
        isActive: true,
        deletedAt: null,
      });
      if (validCount !== serviceData.eventTypes.length) {
        throw ApiError.badRequest('One or more referenced event types do not exist or are inactive');
      }
    }
    existing.eventTypes = serviceData.eventTypes;
  }

  if (serviceData.image) {
    if (serviceData.image.url !== undefined) existing.image.url = serviceData.image.url.trim();
    if (serviceData.image.publicId !== undefined) existing.image.publicId = serviceData.image.publicId.trim();
    const altEn = serviceData.image.altText?.en || serviceData.image.alt?.en;
    const altMr = serviceData.image.altText?.mr || serviceData.image.alt?.mr;
    if (altEn !== undefined) {
      existing.image.altText.en = altEn.trim();
      existing.image.alt.en = altEn.trim();
    }
    if (altMr !== undefined) {
      existing.image.altText.mr = altMr.trim();
      existing.image.alt.mr = altMr.trim();
    }
  }

  if (serviceData.priceDisplay) {
    if (serviceData.priceDisplay.enabled !== undefined) existing.priceDisplay.enabled = !!serviceData.priceDisplay.enabled;
    if (serviceData.priceDisplay.amount !== undefined) {
      existing.priceDisplay.amount = serviceData.priceDisplay.amount !== null ? Number(serviceData.priceDisplay.amount) : null;
    }
    if (serviceData.priceDisplay.currency !== undefined) existing.priceDisplay.currency = serviceData.priceDisplay.currency.toUpperCase();
    if (serviceData.priceDisplay.label) {
      if (serviceData.priceDisplay.label.en !== undefined) existing.priceDisplay.label.en = serviceData.priceDisplay.label.en.trim();
      if (serviceData.priceDisplay.label.mr !== undefined) existing.priceDisplay.label.mr = serviceData.priceDisplay.label.mr.trim();
    }
  }

  if (serviceData.displayOrder !== undefined) existing.displayOrder = parseInt(serviceData.displayOrder, 10) || 0;
  if (serviceData.isFeatured !== undefined) {
    existing.isFeatured = !!serviceData.isFeatured;
    existing.featured = !!serviceData.isFeatured;
  }
  if (serviceData.isActive !== undefined) existing.isActive = !!serviceData.isActive;
  if (serviceData.status && ['draft', 'published', 'unpublished', 'archived'].includes(serviceData.status)) {
    if (serviceData.status === 'published') {
      if (existing.status !== 'published') {
        existing.publishedAt = new Date();
      }
      existing.isActive = true;
      existing.deletedAt = null;
    } else if (serviceData.status === 'archived') {
      existing.isActive = false;
      existing.deletedAt = new Date();
    } else {
      existing.deletedAt = null;
    }
    existing.status = serviceData.status;
  }

  existing.updatedBy = adminUser?.id || null;

  const saved = await existing.save();
  return {
    ...saved.toObject(),
    id: saved._id,
  };
};

/**
 * Publish a service
 */
const publishService = async (id, adminUser) => {
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
    throw ApiError.badRequest('Invalid service ID format');
  }

  const service = await Service.findOne({ _id: id, deletedAt: null });
  if (!service) {
    throw ApiError.notFound('Service not found');
  }

  // Validate and ensure title/name before publishing (support fallback if Marathi is pending)
  const englishTitle = (service.title?.en || service.name?.en || '').trim();
  let marathiTitle = (service.title?.mr || service.name?.mr || '').trim();

  if (!englishTitle) {
    throw ApiError.badRequest('English title is required before publishing');
  }
  if (!marathiTitle) {
    marathiTitle = englishTitle;
  }

  service.title = { en: englishTitle, mr: marathiTitle };
  service.name = { en: englishTitle, mr: marathiTitle };

  // Validate event types are still active
  if (service.eventTypes && service.eventTypes.length > 0) {
    const validCount = await EventType.countDocuments({
      _id: { $in: service.eventTypes },
      isActive: true,
      deletedAt: null,
    });
    if (validCount !== service.eventTypes.length) {
      throw ApiError.badRequest('Referenced event types must be active before publishing');
    }
  }

  service.status = 'published';
  service.isActive = true;
  service.publishedAt = new Date();
  service.updatedBy = adminUser?.id || null;

  const saved = await service.save();
  return sanitizePublicService(saved);
};

/**
 * Unpublish a service
 */
const unpublishService = async (id, adminUser) => {
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
    throw ApiError.badRequest('Invalid service ID format');
  }

  const service = await Service.findOne({ _id: id, deletedAt: null });
  if (!service) {
    throw ApiError.notFound('Service not found');
  }

  service.status = 'draft';
  service.updatedBy = adminUser?.id || null;

  const saved = await service.save();
  return {
    ...saved.toObject(),
    id: saved._id,
  };
};

/**
 * Update service status (handles draft, published, unpublished, archived)
 */
const updateServiceStatus = async (id, status, adminUser) => {
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
    throw ApiError.badRequest('Invalid service ID format');
  }

  if (!['draft', 'published', 'unpublished', 'archived'].includes(status)) {
    throw ApiError.badRequest(`Invalid status value: ${status}`);
  }

  if (status === 'published') {
    return publishService(id, adminUser);
  }

  const service = await Service.findById(id);
  if (!service) {
    throw ApiError.notFound('Service not found');
  }

  service.status = status;
  if (status === 'archived') {
    service.isActive = false;
    service.deletedAt = new Date();
  } else {
    // When restoring to draft/unpublished, clear deletedAt
    service.deletedAt = null;
  }
  service.updatedBy = adminUser?.id || null;

  const saved = await service.save();
  return {
    ...saved.toObject(),
    id: saved._id,
  };
};

/**
 * Reorder services (supports { items: [...] } and { id, direction })
 */
const reorderServices = async (payload, adminUser) => {
  // Scenario 1: Bulk array of items with displayOrder
  if (Array.isArray(payload?.items)) {
    const bulkOps = [];
    for (const item of payload.items) {
      if (item.id && typeof item.displayOrder === 'number') {
        bulkOps.push({
          updateOne: {
            filter: { _id: item.id },
            update: {
              $set: {
                displayOrder: item.displayOrder,
                updatedBy: adminUser?.id || null,
              },
            },
          },
        });
      }
    }
    if (bulkOps.length > 0) {
      await Service.bulkWrite(bulkOps);
    }
    return Service.find({ deletedAt: null }).sort({ displayOrder: 1 }).lean();
  }

  // Scenario 2: Legacy single-item shift { id, direction: 'up' | 'down' }
  const { id, direction } = payload || {};
  if (!id || !direction) {
    throw ApiError.badRequest('Invalid reorder payload');
  }

  const current = await Service.findById(id);
  if (!current) {
    throw ApiError.notFound('Service not found');
  }

  const targetService =
    direction === 'up'
      ? await Service.findOne({ displayOrder: { $lt: current.displayOrder }, deletedAt: null })
          .sort({ displayOrder: -1 })
      : await Service.findOne({ displayOrder: { $gt: current.displayOrder }, deletedAt: null })
          .sort({ displayOrder: 1 });

  if (targetService) {
    const tempOrder = current.displayOrder;
    current.displayOrder = targetService.displayOrder;
    targetService.displayOrder = tempOrder;
    current.updatedBy = adminUser?.id || null;
    targetService.updatedBy = adminUser?.id || null;
    await Promise.all([current.save(), targetService.save()]);
  }

  return Service.find({ deletedAt: null }).sort({ displayOrder: 1 }).lean();
};

/**
 * Soft delete / archive service
 */
const archiveService = async (id, adminUser) => {
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
    throw ApiError.badRequest('Invalid service ID format');
  }

  const service = await Service.findOne({ _id: id, deletedAt: null });
  if (!service) {
    throw ApiError.notFound('Service not found');
  }

  service.status = 'archived';
  service.isActive = false;
  service.deletedAt = new Date();
  service.updatedBy = adminUser?.id || null;

  await service.save();
  return { message: 'Service archived successfully' };
};

/**
 * Permanently delete service from MongoDB
 */
const deleteServicePermanently = async (id, adminUser) => {
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
    throw ApiError.badRequest('Invalid service ID format');
  }

  const service = await Service.findById(id);
  if (!service) {
    throw ApiError.notFound('Service not found');
  }

  await Service.findByIdAndDelete(id);
  return { message: 'Service permanently deleted successfully' };
};

module.exports = {
  PUBLIC_SERVICE_TYPES,
  getPublicServices,
  getPublicServiceBySlug,
  getPublicServiceTypes,
  getAdminServices,
  getAdminServiceById,
  createService,
  updateService,
  publishService,
  unpublishService,
  updateServiceStatus,
  reorderServices,
  archiveService,
  deleteServicePermanently,
};
