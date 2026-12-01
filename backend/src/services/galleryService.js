const Gallery = require('../models/Gallery');
const { GALLERY_CATEGORIES } = require('../models/Gallery');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');
const { isValidObjectId } = require('../utils/pagination');
const {
  validateAndPrepareGalleryImage,
  deleteStoredImageAsset,
} = require('./galleryStorageService');

const MAX_PUBLIC_LIMIT = 100;
const MAX_ADMIN_LIMIT = 100;

const PUBLIC_CATEGORY_DEFINITIONS = [
  { id: 'all', slug: 'all', sortOrder: 1, name: { en: 'All Photos', mr: 'सर्व फोटो' }, icon: 'bi-grid-fill' },
  { id: 'wedding', slug: 'wedding', sortOrder: 2, name: { en: 'Wedding Celebrations', mr: 'लग्न समारंभ' }, icon: 'bi-heart-fill' },
  { id: 'engagement', slug: 'engagement', sortOrder: 3, name: { en: 'Engagement Functions', mr: 'साखरपुडा समारंभ' }, icon: 'bi-gem' },
  { id: 'birthday', slug: 'birthday', sortOrder: 4, name: { en: 'Birthday Parties', mr: 'वाढदिवस व पार्टी' }, icon: 'bi-balloon-fill' },
  { id: 'corporate', slug: 'corporate', sortOrder: 5, name: { en: 'Corporate Events', mr: 'कॉर्पोरेट कार्यक्रम' }, icon: 'bi-building' },
  { id: 'festival', slug: 'festival', sortOrder: 6, name: { en: 'Festival', mr: 'सण-उत्सव' }, icon: 'bi-stars' },
  { id: 'food', slug: 'food', sortOrder: 7, name: { en: 'Food & Sweets', mr: 'खाद्यपदार्थ आणि मिठाया' }, icon: 'bi-egg-fried' },
  { id: 'setup', slug: 'setup', sortOrder: 8, name: { en: 'Catering Setup & Buffet', mr: 'केटरिंग मांडणी व बुफे' }, icon: 'bi-box-seam-fill' },
  { id: 'other', slug: 'other', sortOrder: 9, name: { en: 'Other Events', mr: 'इतर कार्यक्रम' }, icon: 'bi-calendar-event-fill' },
];

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const extractAdminId = (adminUser) => {
  if (isValidObjectId(adminUser?._id)) return adminUser._id;
  if (isValidObjectId(adminUser?.id)) return adminUser.id;
  return null;
};

const sanitizePublicGalleryItem = (item) => {
  if (!item) return null;
  const doc = typeof item.toObject === 'function' ? item.toObject() : { ...item };

  delete doc.createdBy;
  delete doc.updatedBy;
  delete doc.archivedAt;
  delete doc.__v;

  if (doc.image && typeof doc.image === 'object') {
    const cleanImage = { ...doc.image };
    delete cleanImage.publicId;
    if (!cleanImage.alt && doc.altText) {
      cleanImage.alt = doc.altText;
    }
    doc.image = cleanImage;
  }

  if (doc.id === undefined) {
    doc.id = doc._id;
  }

  return doc;
};

const getPublicGallery = async (queryParams = {}) => {
  const { category, featured, isFeatured, search = '', sort = 'order' } = queryParams;
  const page = queryParams.page !== undefined ? parseInt(queryParams.page, 10) : 1;
  const limit = queryParams.limit !== undefined ? parseInt(queryParams.limit, 10) : 50;

  if (Number.isNaN(page) || page < 1) throw ApiError.badRequest('page must be a positive integer');
  if (Number.isNaN(limit) || limit < 1 || limit > MAX_PUBLIC_LIMIT) {
    throw ApiError.badRequest(`limit must be between 1 and ${MAX_PUBLIC_LIMIT}`);
  }

  const query = { status: 'published', isActive: { $ne: false } };

  if (category && category !== 'all') {
    if (!GALLERY_CATEGORIES.includes(category)) {
      throw ApiError.badRequest(`Invalid gallery category: ${category}`);
    }
    query.category = category;
  }

  const featParam = featured !== undefined ? featured : isFeatured;
  if (featParam === 'true' || featParam === true) query.isFeatured = true;

  if (search && typeof search === 'string' && search.trim()) {
    const q = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [
      { 'title.en': q },
      { 'title.mr': q },
      { 'caption.en': q },
      { 'caption.mr': q },
      { eventType: q },
    ];
  }

  const ALLOWED_PUBLIC_SORTS = {
    order: { displayOrder: 1, createdAt: -1 },
    newest: { publishedAt: -1, createdAt: -1 },
    oldest: { createdAt: 1 },
    featured: { isFeatured: -1, displayOrder: 1 },
  };
  if (sort && !ALLOWED_PUBLIC_SORTS[sort]) {
    throw ApiError.badRequest(`Invalid sort option: ${sort}`);
  }

  const sortQuery = ALLOWED_PUBLIC_SORTS[sort] || ALLOWED_PUBLIC_SORTS.order;
  const skip = (page - 1) * limit;

  const [items, totalItems] = await Promise.all([
    Gallery.find(query)
      .sort(sortQuery)
      .skip(skip)
      .limit(limit)
      .select('-createdBy -updatedBy -archivedAt -__v -image.publicId')
      .lean(),
    Gallery.countDocuments(query),
  ]);

  return {
    items: items.map(sanitizePublicGalleryItem),
    pagination: { page, limit, totalItems, totalPages: Math.ceil(totalItems / limit) || 1 },
  };
};

const getPublicGalleryById = async (id) => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid gallery item ID');
  const photo = await Gallery.findOne({ _id: id, status: 'published', isActive: { $ne: false } })
    .select('-createdBy -updatedBy -archivedAt -__v -image.publicId')
    .lean();
  if (!photo) throw ApiError.notFound('Gallery item not found or is not publicly available');
  return sanitizePublicGalleryItem(photo);
};

const getPublicGalleryCategories = async () => {
  const countsAgg = await Gallery.aggregate([
    { $match: { status: 'published', isActive: { $ne: false } } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(countsAgg.map((c) => [c._id, c.count]));
  return PUBLIC_CATEGORY_DEFINITIONS.map((cat) => ({
    ...cat,
    count: cat.slug === 'all' ? countsAgg.reduce((sum, c) => sum + c.count, 0) : countMap.get(cat.slug) || 0,
  }));
};

const getAdminGallery = async (queryParams = {}) => {
  const {
    search = '',
    status,
    statusFilter,
    category,
    categoryFilter,
    featured,
    featuredFilter,
    fromDate,
    toDate,
    sortBy = 'order_asc',
    sort,
  } = queryParams;

  const page = Math.max(1, parseInt(queryParams.page, 10) || 1);
  const limit = Math.min(MAX_ADMIN_LIMIT, Math.max(1, parseInt(queryParams.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const query = {};
  const effectiveStatus = status || statusFilter;
  if (effectiveStatus && effectiveStatus !== 'all') query.status = effectiveStatus;
  const effectiveCat = category || categoryFilter;
  if (effectiveCat && effectiveCat !== 'all') query.category = effectiveCat;

  const effectiveFeat = featured !== undefined ? featured : featuredFilter;
  if (effectiveFeat === 'featured' || effectiveFeat === 'true' || effectiveFeat === true) {
    query.isFeatured = true;
  } else if (effectiveFeat === 'not_featured' || effectiveFeat === 'false' || effectiveFeat === false) {
    query.isFeatured = false;
  }

  if (fromDate || toDate) {
    query.eventDate = {};
    if (fromDate) query.eventDate.$gte = new Date(fromDate);
    if (toDate) query.eventDate.$lte = new Date(toDate);
  }

  if (search && typeof search === 'string' && search.trim()) {
    const q = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [
      { 'title.en': q },
      { 'title.mr': q },
      { 'caption.en': q },
      { 'caption.mr': q },
      { eventType: q },
      { category: q },
    ];
  }

  const sortMap = {
    order_asc: { displayOrder: 1, createdAt: -1 },
    order: { displayOrder: 1, createdAt: -1 },
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    updated_desc: { updatedAt: -1 },
    featured: { isFeatured: -1, displayOrder: 1 },
  };
  const sortQuery = sortMap[sort || sortBy] || sortMap.order_asc;

  const [photos, total, countsArr] = await Promise.all([
    Gallery.find(query).sort(sortQuery).skip(skip).limit(limit).lean(),
    Gallery.countDocuments(query),
    Promise.all([
      Gallery.countDocuments({ status: 'published' }),
      Gallery.countDocuments({ status: 'draft' }),
      Gallery.countDocuments({ status: 'unpublished' }),
      Gallery.countDocuments({ status: 'archived' }),
    ]),
  ]);

  const [published, draft, unpublished, archived] = countsArr;

  return {
    items: photos,
    pagination: { total, totalItems: total, page, limit, totalPages: Math.ceil(total / limit) || 1 },
    counts: { total: published + draft + unpublished + archived, published, draft, unpublished, archived },
  };
};

const getGalleryById = async (id) => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid gallery item ID');
  const photo = await Gallery.findById(id).lean();
  if (!photo) throw ApiError.notFound('Gallery photo not found');
  return photo;
};

const createGalleryItem = async (payload, file, adminUser) => {
  const titleEn = payload?.title?.en?.trim() || payload?.titleEn?.trim();
  if (!titleEn) throw ApiError.badRequest('English title is required');

  const imageMeta = await validateAndPrepareGalleryImage({
    file,
    imageUrl: payload?.image?.url || payload?.imageUrl,
    publicId: payload?.image?.publicId || payload?.publicId,
  });

  let order = payload.displayOrder;
  if (order === undefined || order === null || order === '') {
    const highest = await Gallery.findOne().sort({ displayOrder: -1 }).select('displayOrder').lean();
    order = (highest?.displayOrder || 0) + 1;
  }

  const adminId = extractAdminId(adminUser);
  const titleMr = (payload?.title?.mr || payload?.titleMr || '').trim();
  const category = (payload.category || 'other').toLowerCase();
  const initialStatus = ['draft', 'unpublished'].includes(payload.status) ? payload.status : 'draft';

  try {
    const photo = await Gallery.create({
      image: imageMeta,
      title: { en: titleEn, mr: titleMr },
      caption: { en: (payload?.caption?.en || '').trim(), mr: (payload?.caption?.mr || '').trim() },
      altText: {
        en: (payload?.altText?.en || titleEn).trim(),
        mr: (payload?.altText?.mr || titleMr || '').trim(),
      },
      category,
      eventType: (payload.eventType || category).trim(),
      eventDate: payload.eventDate ? new Date(payload.eventDate) : null,
      locationLabel: {
        en: (payload?.locationLabel?.en || payload?.location || '').trim(),
        mr: (payload?.locationLabel?.mr || '').trim(),
      },
      location: (payload?.location || payload?.locationLabel?.en || '').trim(),
      displayOrder: parseInt(order, 10) || 0,
      isFeatured: !!(payload.isFeatured === true || payload.isFeatured === 'true'),
      isActive: true,
      status: initialStatus,
      createdBy: adminId,
      updatedBy: adminId,
    });

    await AuditLog.create({
      actorId: adminId,
      action: 'gallery.created',
      entityType: 'Gallery',
      entityId: photo._id,
      details: { title: photo.title.en, category: photo.category, status: photo.status },
    }).catch(() => {});

    return photo;
  } catch (err) {
    if (imageMeta.publicId) await deleteStoredImageAsset(imageMeta.publicId).catch(() => {});
    throw err;
  }
};

const updateGalleryItem = async (id, payload, file, adminUser) => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid gallery item ID');
  const photo = await Gallery.findById(id);
  if (!photo) throw ApiError.notFound('Gallery photo not found');

  const oldPublicId = photo.image?.publicId;
  let newImageMeta = null;

  if (file) {
    newImageMeta = await validateAndPrepareGalleryImage({ file });
    photo.image = { ...photo.image?.toObject?.(), ...newImageMeta };
  } else if (payload.image?.url !== undefined && payload.image.url !== photo.image?.url) {
    newImageMeta = await validateAndPrepareGalleryImage({
      imageUrl: payload.image.url,
      publicId: payload.image.publicId,
    });
    photo.image = { ...photo.image?.toObject?.(), ...newImageMeta };
  }

  if (payload.title) {
    if (payload.title.en !== undefined) photo.title.en = payload.title.en.trim();
    if (payload.title.mr !== undefined) photo.title.mr = payload.title.mr.trim();
  }
  if (payload.caption) {
    if (payload.caption.en !== undefined) photo.caption.en = payload.caption.en.trim();
    if (payload.caption.mr !== undefined) photo.caption.mr = payload.caption.mr.trim();
  }
  if (payload.altText) {
    if (payload.altText.en !== undefined) photo.altText.en = payload.altText.en.trim();
    if (payload.altText.mr !== undefined) photo.altText.mr = payload.altText.mr.trim();
  }
  if (payload.category !== undefined) photo.category = payload.category;
  if (payload.eventType !== undefined) photo.eventType = payload.eventType.trim();
  if (payload.eventDate !== undefined) photo.eventDate = payload.eventDate ? new Date(payload.eventDate) : null;
  if (payload.locationLabel) {
    if (payload.locationLabel.en !== undefined) photo.locationLabel.en = payload.locationLabel.en.trim();
    if (payload.locationLabel.mr !== undefined) photo.locationLabel.mr = payload.locationLabel.mr.trim();
  }
  if (payload.location !== undefined) photo.location = payload.location.trim();
  if (payload.displayOrder !== undefined && payload.displayOrder !== '') {
    photo.displayOrder = parseInt(payload.displayOrder, 10);
  }
  if (payload.isFeatured !== undefined) {
    photo.isFeatured = !!(payload.isFeatured === true || payload.isFeatured === 'true');
  }

  const adminId = extractAdminId(adminUser);
  photo.updatedBy = adminId;
  await photo.save();

  if (newImageMeta && oldPublicId && oldPublicId !== newImageMeta.publicId) {
    await deleteStoredImageAsset(oldPublicId).catch(() => {});
  }

  await AuditLog.create({
    actorId: adminId,
    action: 'gallery.updated',
    entityType: 'Gallery',
    entityId: photo._id,
    details: { title: photo.title.en },
  }).catch(() => {});

  return photo;
};

const replaceGalleryImage = async (id, file, imageUrl, adminUser) => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid gallery item ID');
  const photo = await Gallery.findById(id);
  if (!photo) throw ApiError.notFound('Gallery photo not found');

  const oldPublicId = photo.image?.publicId;
  const newMeta = await validateAndPrepareGalleryImage({ file, imageUrl });
  photo.image = { ...photo.image?.toObject?.(), ...newMeta };

  const adminId = extractAdminId(adminUser);
  photo.updatedBy = adminId;
  await photo.save();

  if (oldPublicId && oldPublicId !== newMeta.publicId) {
    await deleteStoredImageAsset(oldPublicId).catch(() => {});
  }

  await AuditLog.create({
    actorId: adminId,
    action: 'gallery.image_replaced',
    entityType: 'Gallery',
    entityId: photo._id,
  }).catch(() => {});

  return photo;
};

const publishGalleryItem = async (id, adminUser) => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid gallery item ID');
  const photo = await Gallery.findById(id);
  if (!photo) throw ApiError.notFound('Gallery photo not found');
  if (photo.status === 'archived') {
    throw ApiError.conflict('Archived gallery items must be restored before publishing');
  }
  if (!photo.image?.url || !photo.image.url.trim()) {
    throw ApiError.badRequest('A valid image URL is required before publishing');
  }
  if (!photo.title?.en || !photo.title.en.trim()) {
    throw ApiError.badRequest('English title is required before publishing');
  }
  if (!photo.title?.mr || !photo.title.mr.trim()) {
    photo.title.mr = photo.title.en.trim();
  }

  const adminId = extractAdminId(adminUser);
  photo.status = 'published';
  photo.isActive = true;
  photo.archivedAt = null;
  photo.publishedAt = new Date();
  photo.updatedBy = adminId;
  await photo.save();

  await AuditLog.create({
    actorId: adminId,
    action: 'gallery.published',
    entityType: 'Gallery',
    entityId: photo._id,
    details: { title: photo.title.en },
  }).catch(() => {});

  return photo;
};

const unpublishGalleryItem = async (id, adminUser, targetStatus = 'unpublished') => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid gallery item ID');
  const photo = await Gallery.findById(id);
  if (!photo) throw ApiError.notFound('Gallery photo not found');

  const adminId = extractAdminId(adminUser);
  photo.status = targetStatus === 'draft' ? 'draft' : 'unpublished';
  photo.updatedBy = adminId;
  await photo.save();

  await AuditLog.create({
    actorId: adminId,
    action: 'gallery.unpublished',
    entityType: 'Gallery',
    entityId: photo._id,
    details: { status: photo.status },
  }).catch(() => {});

  return photo;
};

const archiveGalleryItem = async (id, adminUser) => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid gallery item ID');
  const photo = await Gallery.findById(id);
  if (!photo) throw ApiError.notFound('Gallery photo not found');

  const adminId = extractAdminId(adminUser);
  photo.status = 'archived';
  photo.isActive = false;
  photo.archivedAt = new Date();
  photo.updatedBy = adminId;
  await photo.save();

  await AuditLog.create({
    actorId: adminId,
    action: 'gallery.archived',
    entityType: 'Gallery',
    entityId: photo._id,
  }).catch(() => {});

  return photo;
};

const restoreGalleryItem = async (id, adminUser) => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid gallery item ID');
  const photo = await Gallery.findById(id);
  if (!photo) throw ApiError.notFound('Gallery photo not found');

  const adminId = extractAdminId(adminUser);
  photo.status = 'draft';
  photo.isActive = true;
  photo.archivedAt = null;
  photo.updatedBy = adminId;
  await photo.save();

  await AuditLog.create({
    actorId: adminId,
    action: 'gallery.restored',
    entityType: 'Gallery',
    entityId: photo._id,
  }).catch(() => {});

  return photo;
};

const updateGalleryStatus = async (id, status, adminUser) => {
  if (!['draft', 'published', 'unpublished', 'archived'].includes(status)) {
    throw ApiError.badRequest('Invalid status value');
  }
  if (status === 'published') return publishGalleryItem(id, adminUser);
  if (status === 'archived') return archiveGalleryItem(id, adminUser);
  return unpublishGalleryItem(id, adminUser, status);
};

const deleteGalleryItem = async (id, adminUser) => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid gallery item ID');
  const photo = await Gallery.findByIdAndDelete(id).lean();
  if (!photo) throw ApiError.notFound('Gallery photo not found');

  if (photo.image?.publicId) {
    await deleteStoredImageAsset(photo.image.publicId).catch((err) => {
      console.error('[Gallery] Storage asset cleanup error:', err.message);
    });
  }

  const adminId = extractAdminId(adminUser);
  await AuditLog.create({
    actorId: adminId,
    action: 'gallery.deleted_permanently',
    entityType: 'Gallery',
    entityId: photo._id,
    details: { title: photo.title?.en },
  }).catch(() => {});

  return { message: 'Gallery photo deleted permanently from MongoDB' };
};

const reorderGalleryItems = async (body, adminUser) => {
  const adminId = extractAdminId(adminUser);
  const list = body.items || body.orders;

  if (Array.isArray(list) && list.length > 0) {
    const ops = list.map((entry) => ({
      updateOne: {
        filter: { _id: entry.id },
        update: { $set: { displayOrder: parseInt(entry.displayOrder, 10), updatedBy: adminId } },
      },
    }));
    await Gallery.bulkWrite(ops);
  } else if (body.id && body.direction) {
    const all = await Gallery.find({}).sort({ displayOrder: 1, createdAt: 1 });
    const idx = all.findIndex((p) => String(p._id) === String(body.id));
    if (idx === -1) throw ApiError.notFound('Gallery photo not found');
    const swapIdx = body.direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx >= 0 && swapIdx < all.length) {
      const tmp = all[idx].displayOrder;
      all[idx].displayOrder = all[swapIdx].displayOrder;
      all[swapIdx].displayOrder = tmp;
      await Promise.all([all[idx].save(), all[swapIdx].save()]);
    }
  }

  await AuditLog.create({
    actorId: adminId,
    action: 'gallery.reordered',
    entityType: 'Gallery',
    entityId: null,
  }).catch(() => {});

  return { message: 'Gallery order updated successfully' };
};

module.exports = {
  PUBLIC_CATEGORY_DEFINITIONS,
  sanitizePublicGalleryItem,
  getPublicGallery,
  getPublicGalleryById,
  getPublicGalleryCategories,
  getAdminGallery,
  getGalleryById,
  createGalleryItem,
  updateGalleryItem,
  replaceGalleryImage,
  publishGalleryItem,
  unpublishGalleryItem,
  archiveGalleryItem,
  restoreGalleryItem,
  updateGalleryStatus,
  deleteGalleryItem,
  reorderGalleryItems,
};
