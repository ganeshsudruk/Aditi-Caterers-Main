const Award = require('../models/Award');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');
const { isValidObjectId } = require('../utils/pagination');

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const extractAdminId = (adminUser) => {
  if (isValidObjectId(adminUser?._id)) return adminUser._id;
  if (isValidObjectId(adminUser?.id)) return adminUser.id;
  return null;
};

const sanitizePublicAward = (award) => {
  if (!award) return null;
  const doc = typeof award.toObject === 'function' ? award.toObject() : { ...award };
  delete doc.createdBy;
  delete doc.updatedBy;
  delete doc.archivedAt;
  delete doc.__v;
  if (doc.image && typeof doc.image === 'object') {
    const cleanImg = { ...doc.image };
    delete cleanImg.publicId;
    doc.image = cleanImg;
  }
  if (doc.id === undefined) doc.id = doc._id;
  return doc;
};

const getPublicAwards = async (queryParams = {}) => {
  const { category, featured, isFeatured, search = '', limit = 50, page = 1 } = queryParams;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
  const skip = (pageNum - 1) * limitNum;

  const query = { status: 'published', isActive: { $ne: false } };
  if (category && category !== 'all') query.category = category;
  if (featured === 'true' || isFeatured === 'true') query.isFeatured = true;
  if (search && search.trim()) {
    const q = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [
      { 'title.en': q },
      { 'title.mr': q },
      { issuingOrganization: q },
      { 'description.en': q },
      { 'description.mr': q },
    ];
  }

  const [awards, totalItems] = await Promise.all([
    Award.find(query)
      .sort({ displayOrder: 1, awardYear: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .select('-createdBy -updatedBy -archivedAt -__v -image.publicId')
      .lean(),
    Award.countDocuments(query),
  ]);

  return {
    items: awards.map(sanitizePublicAward),
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalItems,
      totalPages: Math.ceil(totalItems / limitNum) || 1,
    },
  };
};

const getAwardStats = async () => {
  const [published, draft, unpublished, archived] = await Promise.all([
    Award.countDocuments({ status: 'published' }),
    Award.countDocuments({ status: 'draft' }),
    Award.countDocuments({ status: 'unpublished' }),
    Award.countDocuments({ status: 'archived' }),
  ]);

  return {
    total: published + draft + unpublished + archived,
    published,
    draft,
    unpublished,
    archived,
  };
};

const getAdminAwards = async (queryParams = {}) => {
  const {
    search = '',
    status,
    statusFilter = 'all',
    category,
    categoryFilter = 'all',
    featured,
    featuredFilter = 'all',
    sortBy = 'order_asc',
    page = 1,
    limit = 10,
  } = queryParams;

  const query = {};
  const effectiveStatus = status || statusFilter;
  if (effectiveStatus && effectiveStatus !== 'all') query.status = effectiveStatus;

  const effectiveCat = category || categoryFilter;
  if (effectiveCat && effectiveCat !== 'all') query.category = effectiveCat;

  const effectiveFeat = featured !== undefined ? featured : featuredFilter;
  if (effectiveFeat === 'featured' || effectiveFeat === 'true') query.isFeatured = true;
  else if (effectiveFeat === 'not_featured' || effectiveFeat === 'false') query.isFeatured = false;

  if (search && search.trim()) {
    const q = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [
      { 'title.en': q },
      { 'title.mr': q },
      { issuingOrganization: q },
      { 'description.en': q },
      { 'description.mr': q },
    ];
  }

  let sortQuery = { displayOrder: 1, createdAt: -1 };
  if (sortBy === 'newest') sortQuery = { createdAt: -1 };
  else if (sortBy === 'oldest') sortQuery = { createdAt: 1 };
  else if (sortBy === 'updated_desc') sortQuery = { updatedAt: -1 };
  else if (sortBy === 'year_desc') sortQuery = { awardYear: -1 };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [awards, total, counts] = await Promise.all([
    Award.find(query).sort(sortQuery).skip(skip).limit(limitNum).lean(),
    Award.countDocuments(query),
    getAwardStats(),
  ]);

  return {
    items: awards,
    pagination: {
      total,
      totalItems: total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
    counts,
  };
};

const getAwardById = async (id) => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid award ID');
  const award = await Award.findById(id).lean();
  if (!award) throw ApiError.notFound('Award not found');
  return award;
};

const createAward = async (payload, adminUser) => {
  const titleEn = payload?.title?.en?.trim();
  if (!titleEn) throw ApiError.badRequest('English award title is required');

  let order = payload.displayOrder;
  if (order === undefined || order === null || order === '') {
    const highest = await Award.findOne().sort({ displayOrder: -1 }).select('displayOrder').lean();
    order = (highest?.displayOrder || 0) + 1;
  }

  const adminId = extractAdminId(adminUser);
  const initialStatus = ['draft', 'unpublished'].includes(payload.status) ? payload.status : 'draft';

  const award = await Award.create({
    title: { en: titleEn, mr: (payload.title?.mr || '').trim() },
    description: {
      en: (payload.description?.en || '').trim(),
      mr: (payload.description?.mr || '').trim(),
    },
    image: {
      url: (payload.image?.url || '').trim(),
      publicId: (payload.image?.publicId || '').trim(),
    },
    issuingOrganization: (payload.issuingOrganization || '').trim(),
    awardDate: payload.awardDate ? new Date(payload.awardDate) : null,
    awardYear: payload.awardYear ? parseInt(payload.awardYear, 10) : null,
    category: payload.category || 'other_recognition',
    recipient: (payload.recipient || 'Aditi Caterers').trim(),
    displayOrder: parseInt(order, 10) || 0,
    isFeatured: !!payload.isFeatured,
    isActive: true,
    status: initialStatus,
    createdBy: adminId,
    updatedBy: adminId,
  });

  await AuditLog.create({
    actorId: adminId,
    action: 'award.created',
    entityType: 'Award',
    entityId: award._id,
    details: { title: award.title.en, status: award.status },
  }).catch(() => {});

  return award;
};

const updateAward = async (id, payload, adminUser) => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid award ID');
  const award = await Award.findById(id);
  if (!award) throw ApiError.notFound('Award not found');

  if (payload.title) {
    if (payload.title.en !== undefined) award.title.en = payload.title.en.trim();
    if (payload.title.mr !== undefined) award.title.mr = payload.title.mr.trim();
  }
  if (payload.description) {
    if (payload.description.en !== undefined) award.description.en = payload.description.en.trim();
    if (payload.description.mr !== undefined) award.description.mr = payload.description.mr.trim();
  }
  if (payload.image) {
    if (payload.image.url !== undefined) award.image.url = payload.image.url.trim();
    if (payload.image.publicId !== undefined) award.image.publicId = payload.image.publicId.trim();
  }
  if (payload.issuingOrganization !== undefined) award.issuingOrganization = payload.issuingOrganization.trim();
  if (payload.awardDate !== undefined) award.awardDate = payload.awardDate ? new Date(payload.awardDate) : null;
  if (payload.awardYear !== undefined) award.awardYear = payload.awardYear ? parseInt(payload.awardYear, 10) : null;
  if (payload.category !== undefined) award.category = payload.category;
  if (payload.recipient !== undefined) award.recipient = payload.recipient.trim();
  if (payload.displayOrder !== undefined && payload.displayOrder !== '') {
    award.displayOrder = parseInt(payload.displayOrder, 10);
  }
  if (payload.isFeatured !== undefined) award.isFeatured = !!payload.isFeatured;

  const adminId = extractAdminId(adminUser);
  award.updatedBy = adminId;
  await award.save();

  await AuditLog.create({
    actorId: adminId,
    action: 'award.updated',
    entityType: 'Award',
    entityId: award._id,
    details: { title: award.title.en },
  }).catch(() => {});

  return award;
};

const publishAward = async (id, adminUser) => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid award ID');
  const award = await Award.findById(id);
  if (!award) throw ApiError.notFound('Award not found');
  if (award.status === 'archived') {
    throw ApiError.conflict('Archived awards must be restored before publishing');
  }
  if (!award.title?.en || !award.title.en.trim()) {
    throw ApiError.badRequest('English award title is required before publishing');
  }
  if (!award.title?.mr || !award.title.mr.trim()) {
    award.title.mr = award.title.en.trim();
  }

  const adminId = extractAdminId(adminUser);
  award.status = 'published';
  award.isActive = true;
  award.archivedAt = null;
  award.publishedAt = new Date();
  award.updatedBy = adminId;
  await award.save();

  await AuditLog.create({
    actorId: adminId,
    action: 'award.published',
    entityType: 'Award',
    entityId: award._id,
    details: { title: award.title.en },
  }).catch(() => {});

  return award;
};

const unpublishAward = async (id, adminUser, targetStatus = 'unpublished') => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid award ID');
  const award = await Award.findById(id);
  if (!award) throw ApiError.notFound('Award not found');

  const adminId = extractAdminId(adminUser);
  award.status = targetStatus === 'draft' ? 'draft' : 'unpublished';
  award.updatedBy = adminId;
  await award.save();

  await AuditLog.create({
    actorId: adminId,
    action: 'award.unpublished',
    entityType: 'Award',
    entityId: award._id,
    details: { status: award.status },
  }).catch(() => {});

  return award;
};

const archiveAward = async (id, adminUser) => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid award ID');
  const award = await Award.findById(id);
  if (!award) throw ApiError.notFound('Award not found');

  const adminId = extractAdminId(adminUser);
  award.status = 'archived';
  award.isActive = false;
  award.archivedAt = new Date();
  award.updatedBy = adminId;
  await award.save();

  await AuditLog.create({
    actorId: adminId,
    action: 'award.archived',
    entityType: 'Award',
    entityId: award._id,
  }).catch(() => {});

  return award;
};

const restoreAward = async (id, adminUser) => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid award ID');
  const award = await Award.findById(id);
  if (!award) throw ApiError.notFound('Award not found');

  const adminId = extractAdminId(adminUser);
  award.status = 'draft';
  award.isActive = true;
  award.archivedAt = null;
  award.updatedBy = adminId;
  await award.save();

  await AuditLog.create({
    actorId: adminId,
    action: 'award.restored',
    entityType: 'Award',
    entityId: award._id,
  }).catch(() => {});

  return award;
};

const updateAwardStatus = async (id, status, adminUser) => {
  if (!['draft', 'published', 'unpublished', 'archived'].includes(status)) {
    throw ApiError.badRequest('Invalid status value');
  }
  if (status === 'published') return publishAward(id, adminUser);
  if (status === 'archived') return archiveAward(id, adminUser);
  return unpublishAward(id, adminUser, status);
};

const deleteAward = async (id, adminUser) => {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid award ID');
  const award = await Award.findByIdAndDelete(id).lean();
  if (!award) throw ApiError.notFound('Award not found');

  const adminId = extractAdminId(adminUser);
  await AuditLog.create({
    actorId: adminId,
    action: 'award.deleted_permanently',
    entityType: 'Award',
    entityId: award._id,
    details: { title: award.title?.en },
  }).catch(() => {});

  return { message: 'Award deleted permanently from MongoDB' };
};

const reorderAwards = async (body, adminUser) => {
  const adminId = extractAdminId(adminUser);
  const list = body.items || body.orders;

  if (Array.isArray(list) && list.length > 0) {
    const ops = list.map((entry) => ({
      updateOne: {
        filter: { _id: entry.id },
        update: { $set: { displayOrder: parseInt(entry.displayOrder, 10), updatedBy: adminId } },
      },
    }));
    await Award.bulkWrite(ops);
  } else if (body.id && body.direction) {
    const all = await Award.find({}).sort({ displayOrder: 1, createdAt: 1 });
    const idx = all.findIndex((a) => String(a._id) === String(body.id));
    if (idx === -1) throw ApiError.notFound('Award not found');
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
    action: 'award.reordered',
    entityType: 'Award',
    entityId: null,
  }).catch(() => {});

  return { message: 'Awards reordered successfully' };
};

module.exports = {
  sanitizePublicAward,
  getPublicAwards,
  getAwardStats,
  getAdminAwards,
  getAwardById,
  createAward,
  updateAward,
  publishAward,
  unpublishAward,
  archiveAward,
  restoreAward,
  updateAwardStatus,
  deleteAward,
  reorderAwards,
};

