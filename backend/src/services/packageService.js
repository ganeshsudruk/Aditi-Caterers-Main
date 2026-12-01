const Package = require('../models/Package');
const MenuItem = require('../models/MenuItem');
const EventType = require('../models/EventType');
const Booking = require('../models/Booking');
const Quotation = require('../models/Quotation');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');
const { makeUniqueSlug } = require('../utils/generateSlug');
const { isValidObjectId } = require('../utils/pagination');

const ALLOWED_SORT_MAP = {
  displayOrder: { displayOrder: 1, createdAt: -1 },
  order_asc: { displayOrder: 1, createdAt: -1 },
  createdAt: { createdAt: -1 },
  created_desc: { createdAt: -1 },
  updatedAt: { updatedAt: -1 },
  'pricing.amount': { 'pricing.amount': 1 },
  price_asc: { 'pricing.amount': 1, 'price.amount': 1 },
  price_desc: { 'pricing.amount': -1, 'price.amount': -1 },
  'name.en': { 'name.en': 1 },
  name_asc: { 'name.en': 1 },
  'name.mr': { 'name.mr': 1 },
};

const MAX_PAGE_LIMIT = 200;

/**
 * Strip internal admin/audit fields from public package responses.
 */
const sanitizePublicPackage = (pkg) => {
  if (!pkg) return null;
  const doc = typeof pkg.toObject === 'function' ? pkg.toObject() : { ...pkg };

  delete doc.createdBy;
  delete doc.updatedBy;
  delete doc.deletedAt;
  delete doc.__v;

  if (doc.id === undefined) {
    doc.id = doc._id;
  }

  return doc;
};

/**
 * Resolve and validate MenuItem references, hydrating approved snapshots when omitted.
 */
const validateAndHydrateMenuItems = async (menuItems = [], { requireActive = false } = {}) => {
  if (!Array.isArray(menuItems) || menuItems.length === 0) return [];

  const refIds = menuItems
    .map((entry) => entry?.menuItem)
    .filter((id) => id !== undefined && id !== null && id !== '');

  for (const id of refIds) {
    if (!isValidObjectId(id)) {
      throw ApiError.badRequest(`Invalid menuItem reference ID: ${id}`);
    }
  }

  const uniqueIds = [...new Set(refIds.map((id) => String(id)))];
  let menuMap = new Map();

  if (uniqueIds.length > 0) {
    const query = { _id: { $in: uniqueIds }, deletedAt: null };
    if (requireActive) {
      query.isActive = true;
    }
    const foundItems = await MenuItem.find(query).select('name description status isActive').lean();
    menuMap = new Map(foundItems.map((m) => [String(m._id), m]));

    for (const id of uniqueIds) {
      if (!menuMap.has(id)) {
        throw ApiError.badRequest(
          requireActive
            ? `Referenced menu item (${id}) does not exist or is not active`
            : `Referenced menu item (${id}) does not exist or has been deleted`
        );
      }
    }
  }

  return menuItems.map((entry, idx) => {
    const dbItem = entry.menuItem ? menuMap.get(String(entry.menuItem)) : null;
    return {
      menuItem: entry.menuItem || undefined,
      nameSnapshot: {
        en: (entry.nameSnapshot?.en || dbItem?.name?.en || '').trim(),
        mr: (entry.nameSnapshot?.mr || dbItem?.name?.mr || '').trim(),
      },
      descriptionSnapshot: {
        en: (entry.descriptionSnapshot?.en || dbItem?.description?.en || '').trim(),
        mr: (entry.descriptionSnapshot?.mr || dbItem?.description?.mr || '').trim(),
      },
      quantity:
        entry.quantity && (entry.quantity.value !== undefined || entry.quantity.unit)
          ? {
              value: entry.quantity.value !== undefined ? Number(entry.quantity.value) : undefined,
              unit: (entry.quantity.unit || '').trim(),
            }
          : undefined,
      displayOrder: Number.isInteger(Number(entry.displayOrder)) ? Number(entry.displayOrder) : idx,
    };
  });
};

/**
 * Resolve and validate choiceGroups MenuItem references and snapshots.
 */
const validateAndHydrateChoiceGroups = async (choiceGroups = [], { requireActive = false } = {}) => {
  if (!Array.isArray(choiceGroups) || choiceGroups.length === 0) return [];

  const optionIds = [];
  for (const group of choiceGroups) {
    if (Array.isArray(group?.options)) {
      for (const opt of group.options) {
        if (opt?.menuItem) {
          if (!isValidObjectId(opt.menuItem)) {
            throw ApiError.badRequest(`Invalid menuItem reference ID in choiceGroup: ${opt.menuItem}`);
          }
          optionIds.push(String(opt.menuItem));
        }
      }
    }
  }

  let menuMap = new Map();
  const uniqueIds = [...new Set(optionIds)];
  if (uniqueIds.length > 0) {
    const query = { _id: { $in: uniqueIds }, deletedAt: null };
    if (requireActive) query.isActive = true;
    const found = await MenuItem.find(query).select('name description').lean();
    menuMap = new Map(found.map((m) => [String(m._id), m]));
    for (const id of uniqueIds) {
      if (!menuMap.has(id)) {
        throw ApiError.badRequest(`Referenced choiceGroup menu item (${id}) is invalid or unavailable`);
      }
    }
  }

  return choiceGroups.map((group) => ({
    groupName: {
      en: (group.groupName?.en || '').trim(),
      mr: (group.groupName?.mr || '').trim(),
    },
    selectionType: ['one', 'multiple', 'all_included'].includes(group.selectionType)
      ? group.selectionType
      : 'one',
    required: group.required !== undefined ? !!group.required : true,
    options: (group.options || []).map((opt) => {
      const dbItem = opt.menuItem ? menuMap.get(String(opt.menuItem)) : null;
      return {
        menuItem: opt.menuItem || undefined,
        nameSnapshot: {
          en: (opt.nameSnapshot?.en || dbItem?.name?.en || '').trim(),
          mr: (opt.nameSnapshot?.mr || dbItem?.name?.mr || '').trim(),
        },
        descriptionSnapshot: {
          en: (opt.descriptionSnapshot?.en || dbItem?.description?.en || '').trim(),
          mr: (opt.descriptionSnapshot?.mr || dbItem?.description?.mr || '').trim(),
        },
      };
    }),
  }));
};

/**
 * Validate eventTypes: ObjectId entries must reference valid EventType records.
 */
const validateEventTypeRefs = async (eventTypes = []) => {
  if (!Array.isArray(eventTypes) || eventTypes.length === 0) return [];
  const objectIds = eventTypes.filter((e) => isValidObjectId(e));
  if (objectIds.length > 0) {
    const found = await EventType.find({ _id: { $in: objectIds } }).select('_id').lean();
    const foundSet = new Set(found.map((f) => String(f._id)));
    for (const id of objectIds) {
      if (!foundSet.has(String(id))) {
        throw ApiError.badRequest(`Invalid eventType reference ID: ${id}`);
      }
    }
  }
  return eventTypes;
};

/**
 * Build guest-count range filter condition without inferring unsupported capacity.
 */
const buildGuestRangeCondition = (minGuests, maxGuests) => {
  const conditions = [];

  if (minGuests !== undefined && minGuests !== '') {
    const minVal = parseInt(minGuests, 10);
    if (Number.isNaN(minVal) || minVal < 1) {
      throw ApiError.badRequest('minGuests must be a positive integer');
    }
    conditions.push({
      $or: [
        { 'guestCount.max': { $gte: minVal } },
        { 'guestCount.fixed': { $gte: minVal } },
      ],
    });
  }

  if (maxGuests !== undefined && maxGuests !== '') {
    const maxVal = parseInt(maxGuests, 10);
    if (Number.isNaN(maxVal) || maxVal < 1) {
      throw ApiError.badRequest('maxGuests must be a positive integer');
    }
    conditions.push({
      $or: [
        { 'guestCount.min': { $lte: maxVal } },
        { 'guestCount.fixed': { $lte: maxVal } },
      ],
    });
  }

  return conditions;
};

/**
 * Normalize pagination and allowlisted sorting.
 */
const normalizePaginationAndSort = (queryParams = {}, defaultSort = 'displayOrder', defaultLimit = 10) => {
  const rawPage = queryParams.page !== undefined ? parseInt(queryParams.page, 10) : 1;
  const rawLimit = queryParams.limit !== undefined ? parseInt(queryParams.limit, 10) : defaultLimit;

  if (Number.isNaN(rawPage) || rawPage < 1) {
    throw ApiError.badRequest('page must be a positive integer');
  }
  if (Number.isNaN(rawLimit) || rawLimit < 1 || rawLimit > MAX_PAGE_LIMIT) {
    throw ApiError.badRequest(`limit must be between 1 and ${MAX_PAGE_LIMIT}`);
  }

  const sortKey = queryParams.sort || queryParams.sortBy || defaultSort;
  if (sortKey && !ALLOWED_SORT_MAP[sortKey]) {
    throw ApiError.badRequest(`Invalid sort field: ${sortKey}`);
  }

  let sortObj = { ...(ALLOWED_SORT_MAP[sortKey] || ALLOWED_SORT_MAP.displayOrder) };
  if (queryParams.sortOrder === 'desc' || queryParams.sortOrder === '-1') {
    const firstKey = Object.keys(sortObj)[0];
    sortObj[firstKey] = -1;
  } else if (queryParams.sortOrder === 'asc' || queryParams.sortOrder === '1') {
    const firstKey = Object.keys(sortObj)[0];
    sortObj[firstKey] = 1;
  }

  return {
    page: rawPage,
    limit: rawLimit,
    skip: (rawPage - 1) * rawLimit,
    sort: sortObj,
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC PACKAGE SERVICES
// ─────────────────────────────────────────────────────────────────────────────

const getPublicPackages = async (queryParams = {}) => {
  const {
    minGuests,
    maxGuests,
    serviceType,
    eventType,
    featured,
    search = '',
  } = queryParams;

  const query = {
    status: 'published',
    isActive: true,
    deletedAt: null,
  };
  const andConditions = [];

  if (serviceType && serviceType !== 'all') {
    if (!['with_material', 'without_material', 'other'].includes(serviceType)) {
      throw ApiError.badRequest('Invalid serviceType filter');
    }
    query.serviceTypes = serviceType;
  }

  if (eventType && eventType !== 'all') {
    query.eventTypes = eventType;
  }

  if (featured === 'true' || featured === true) {
    andConditions.push({ $or: [{ isFeatured: true }, { featured: true }] });
  }

  const guestConditions = buildGuestRangeCondition(minGuests, maxGuests);
  if (guestConditions.length > 0) {
    andConditions.push(...guestConditions);
  }

  if (search && typeof search === 'string' && search.trim()) {
    const q = search.trim();
    andConditions.push({
      $or: [
        { 'name.en': { $regex: q, $options: 'i' } },
        { 'name.mr': { $regex: q, $options: 'i' } },
        { 'shortDescription.en': { $regex: q, $options: 'i' } },
        { 'shortDescription.mr': { $regex: q, $options: 'i' } },
        { 'description.en': { $regex: q, $options: 'i' } },
        { 'description.mr': { $regex: q, $options: 'i' } },
        { 'menuItems.nameSnapshot.en': { $regex: q, $options: 'i' } },
        { 'menuItems.nameSnapshot.mr': { $regex: q, $options: 'i' } },
      ],
    });
  }

  if (andConditions.length > 0) {
    query.$and = andConditions;
  }

  const { page, limit, skip, sort } = normalizePaginationAndSort(queryParams, 'displayOrder', 100);

  const [items, totalItems] = await Promise.all([
    Package.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .select('-createdBy -updatedBy -deletedAt -__v')
      .lean(),
    Package.countDocuments(query),
  ]);

  return {
    items: items.map(sanitizePublicPackage),
    pagination: {
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit) || 0,
    },
  };
};

const getPublicPackageBySlug = async (slug) => {
  if (!slug || typeof slug !== 'string' || !slug.trim()) {
    throw ApiError.badRequest('Package slug is required');
  }

  const pkg = await Package.findOne({
    slug: slug.trim().toLowerCase(),
    status: 'published',
    isActive: true,
    deletedAt: null,
  })
    .select('-createdBy -updatedBy -deletedAt -__v')
    .lean();

  if (!pkg) {
    throw ApiError.notFound('Package not found or is not currently published');
  }

  return sanitizePublicPackage(pkg);
};

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN PACKAGE SERVICES
// ─────────────────────────────────────────────────────────────────────────────

const getAdminPackages = async (queryParams = {}) => {
  const {
    search = '',
    status,
    statusFilter,
    isActive,
    isFeatured,
    minGuests,
    maxGuests,
    serviceType,
    serviceTypeFilter,
    eventType,
  } = queryParams;

  const query = { deletedAt: null };
  const andConditions = [];

  const effectiveStatus = status || statusFilter;
  if (effectiveStatus && effectiveStatus !== 'all') {
    if (!['draft', 'published', 'unpublished', 'archived'].includes(effectiveStatus)) {
      throw ApiError.badRequest('Invalid status filter');
    }
    query.status = effectiveStatus;
  }

  if (isActive !== undefined && isActive !== 'all') {
    query.isActive = isActive === 'true' || isActive === true;
  }

  if (isFeatured !== undefined && isFeatured !== 'all') {
    const feat = isFeatured === 'true' || isFeatured === true;
    andConditions.push({ $or: [{ isFeatured: feat }, { featured: feat }] });
  }

  const effectiveServiceType = serviceType || serviceTypeFilter;
  if (effectiveServiceType && effectiveServiceType !== 'all') {
    query.serviceTypes = effectiveServiceType;
  }

  if (eventType && eventType !== 'all') {
    query.eventTypes = eventType;
  }

  const guestConditions = buildGuestRangeCondition(minGuests, maxGuests);
  if (guestConditions.length > 0) {
    andConditions.push(...guestConditions);
  }

  if (search && typeof search === 'string' && search.trim()) {
    const q = search.trim();
    andConditions.push({
      $or: [
        { 'name.en': { $regex: q, $options: 'i' } },
        { 'name.mr': { $regex: q, $options: 'i' } },
        { slug: { $regex: q, $options: 'i' } },
        { 'description.en': { $regex: q, $options: 'i' } },
        { 'description.mr': { $regex: q, $options: 'i' } },
        { 'menuItems.nameSnapshot.en': { $regex: q, $options: 'i' } },
        { 'menuItems.nameSnapshot.mr': { $regex: q, $options: 'i' } },
      ],
    });
  }

  if (andConditions.length > 0) {
    query.$and = andConditions;
  }

  const { page, limit, skip, sort } = normalizePaginationAndSort(queryParams, 'displayOrder', 100);

  const [items, total, countsArr] = await Promise.all([
    Package.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .lean(),
    Package.countDocuments(query),
    Promise.all([
      Package.countDocuments({ status: 'published', deletedAt: null }),
      Package.countDocuments({ status: 'draft', deletedAt: null }),
      Package.countDocuments({ status: 'unpublished', deletedAt: null }),
      Package.countDocuments({ status: 'archived', deletedAt: null }),
    ]),
  ]);

  const [published, draft, unpublished, archived] = countsArr;

  return {
    items,
    pagination: {
      total,
      totalItems: total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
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

const getAdminPackageById = async (id) => {
  if (!isValidObjectId(id)) {
    throw ApiError.badRequest('Invalid package ID');
  }

  const pkg = await Package.findOne({ _id: id, deletedAt: null })
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email')
    .lean();

  if (!pkg) {
    throw ApiError.notFound('Package not found');
  }

  return pkg;
};

const extractAdminId = (adminUser) => {
  if (isValidObjectId(adminUser?._id)) return adminUser._id;
  if (isValidObjectId(adminUser?.id)) return adminUser.id;
  return null;
};

const createPackage = async (payload, adminUser) => {
  const nameEn = payload?.name?.en?.trim();
  if (!nameEn) {
    throw ApiError.badRequest('English package name is required');
  }

  const adminId = extractAdminId(adminUser);
  const slug = await makeUniqueSlug(Package, payload.slug || nameEn);

  const hydratedMenuItems = await validateAndHydrateMenuItems(payload.menuItems || []);
  const hydratedChoiceGroups = await validateAndHydrateChoiceGroups(payload.choiceGroups || []);
  const validatedEventTypes = await validateEventTypeRefs(payload.eventTypes || []);

  // Build pricing without defaulting missing amount to 0
  const rawPricing = payload.pricing || payload.price;
  const pricing = rawPricing
    ? {
        amount: rawPricing.amount !== undefined && rawPricing.amount !== null && rawPricing.amount !== ''
          ? Number(rawPricing.amount)
          : undefined,
        currency: rawPricing.currency || 'INR',
        priceType: rawPricing.priceType || 'fixed',
        displayLabel: {
          en: (rawPricing.displayLabel?.en || '').trim(),
          mr: (rawPricing.displayLabel?.mr || '').trim(),
        },
      }
    : undefined;

  const isFeaturedVal = !!(payload.isFeatured !== undefined ? payload.isFeatured : payload.featured);

  const newPackage = new Package({
    name: {
      en: nameEn,
      mr: (payload.name?.mr || '').trim(),
    },
    slug,
    tagline: {
      en: (payload.tagline?.en || '').trim(),
      mr: (payload.tagline?.mr || '').trim(),
    },
    category: (payload.category || 'custom').trim(),
    packageType: ['with-material', 'without-material', 'custom'].includes(payload.packageType)
      ? payload.packageType
      : (Array.isArray(payload.serviceTypes) && payload.serviceTypes.includes('without_material') && !payload.serviceTypes.includes('with_material')
          ? 'without-material'
          : 'with-material'),
    shortDescription: {
      en: (payload.shortDescription?.en || '').trim(),
      mr: (payload.shortDescription?.mr || '').trim(),
    },
    description: {
      en: (payload.description?.en || '').trim(),
      mr: (payload.description?.mr || '').trim(),
    },
    minimumGuests: payload.minimumGuests ? Number(payload.minimumGuests) : (payload.guestCount?.min ? Number(payload.guestCount.min) : undefined),
    guestCount: payload.guestCount
      ? {
          min: payload.guestCount.min ? Number(payload.guestCount.min) : undefined,
          max: payload.guestCount.max ? Number(payload.guestCount.max) : undefined,
          fixed: payload.guestCount.fixed ? Number(payload.guestCount.fixed) : undefined,
          label: {
            en: (payload.guestCount.label?.en || '').trim(),
            mr: (payload.guestCount.label?.mr || '').trim(),
          },
          note: {
            en: (payload.guestCount.note?.en || '').trim(),
            mr: (payload.guestCount.note?.mr || '').trim(),
          },
        }
      : undefined,
    pricing,
    price: payload.price || (pricing ? { amount: pricing.amount, currency: pricing.currency } : undefined),
    sampleMenuStructure: Array.isArray(payload.sampleMenuStructure)
      ? payload.sampleMenuStructure
          .filter((row) => row && (row.category?.en || row.category?.mr || row.items?.en || row.items?.mr))
          .map((row) => ({
            category: { en: (row.category?.en || '').trim(), mr: (row.category?.mr || '').trim() },
            items: { en: (row.items?.en || '').trim(), mr: (row.items?.mr || '').trim() },
            isAlternative: !!row.isAlternative,
          }))
      : [],
    menuHighlights: Array.isArray(payload.menuHighlights)
      ? payload.menuHighlights
          .filter((h) => h && (h.en || h.mr))
          .map((h) => ({ en: (h.en || '').trim(), mr: (h.mr || '').trim() }))
      : [],
    menuItems: hydratedMenuItems,
    choiceGroups: hydratedChoiceGroups,
    menuSelections: Array.isArray(payload.menuSelections) ? payload.menuSelections : [],
    inclusions: payload.inclusions || { en: [], mr: [] },
    exclusions: payload.exclusions || { en: [], mr: [] },
    notes: {
      en: (payload.notes?.en || '').trim(),
      mr: (payload.notes?.mr || '').trim(),
    },
    serviceTypes: Array.isArray(payload.serviceTypes) ? payload.serviceTypes : [],
    eventTypes: validatedEventTypes,
    image: payload.image || { url: '', publicId: '', altText: { en: '', mr: '' }, alt: { en: '', mr: '' } },
    terms: {
      en: (payload.terms?.en || '').trim(),
      mr: (payload.terms?.mr || '').trim(),
    },
    displayOrder: payload.displayOrder !== undefined ? parseInt(payload.displayOrder, 10) : 0,
    isFeatured: isFeaturedVal,
    featured: isFeaturedVal,
    isActive: payload.isActive !== undefined ? !!payload.isActive : true,
    // Always create in draft status (Section 9.1)
    status: 'draft',
    publishedAt: null,
    createdBy: adminId,
    updatedBy: adminId,
  });

  await newPackage.save();

  await AuditLog.create({
    actorId: adminId,
    action: 'package.created',
    entityType: 'Package',
    entityId: newPackage._id,
    details: { name: newPackage.name.en, slug: newPackage.slug, status: newPackage.status },
  }).catch(() => {});

  return newPackage;
};

const updatePackage = async (id, updatePayload, adminUser) => {
  if (!isValidObjectId(id)) {
    throw ApiError.badRequest('Invalid package ID');
  }

  const pkg = await Package.findOne({ _id: id, deletedAt: null });
  if (!pkg) {
    throw ApiError.notFound('Package not found');
  }

  const adminId = extractAdminId(adminUser);

  // Update bilingual fields independently without overwriting the other language
  if (updatePayload.name) {
    if (updatePayload.name.en !== undefined) pkg.name.en = updatePayload.name.en.trim();
    if (updatePayload.name.mr !== undefined) pkg.name.mr = updatePayload.name.mr.trim();
  }

  // Keep published slug stable (Section 9.4)
  if (updatePayload.slug !== undefined && pkg.status !== 'published') {
    pkg.slug = await makeUniqueSlug(Package, updatePayload.slug, pkg._id);
  }

  if (updatePayload.tagline) {
    if (updatePayload.tagline.en !== undefined) pkg.tagline.en = updatePayload.tagline.en.trim();
    if (updatePayload.tagline.mr !== undefined) pkg.tagline.mr = updatePayload.tagline.mr.trim();
  }
  if (updatePayload.category !== undefined) pkg.category = String(updatePayload.category).trim();
  if (updatePayload.packageType !== undefined && ['with-material', 'without-material', 'custom'].includes(updatePayload.packageType)) {
    pkg.packageType = updatePayload.packageType;
  }
  if (updatePayload.minimumGuests !== undefined) {
    pkg.minimumGuests = updatePayload.minimumGuests ? Number(updatePayload.minimumGuests) : undefined;
  }
  if (updatePayload.sampleMenuStructure !== undefined && Array.isArray(updatePayload.sampleMenuStructure)) {
    pkg.sampleMenuStructure = updatePayload.sampleMenuStructure
      .filter((row) => row && (row.category?.en || row.category?.mr || row.items?.en || row.items?.mr))
      .map((row) => ({
        category: { en: (row.category?.en || '').trim(), mr: (row.category?.mr || '').trim() },
        items: { en: (row.items?.en || '').trim(), mr: (row.items?.mr || '').trim() },
        isAlternative: !!row.isAlternative,
      }));
  }
  if (updatePayload.menuHighlights !== undefined && Array.isArray(updatePayload.menuHighlights)) {
    pkg.menuHighlights = updatePayload.menuHighlights
      .filter((h) => h && (h.en || h.mr))
      .map((h) => ({ en: (h.en || '').trim(), mr: (h.mr || '').trim() }));
  }

  if (updatePayload.shortDescription) {
    if (updatePayload.shortDescription.en !== undefined) pkg.shortDescription.en = updatePayload.shortDescription.en.trim();
    if (updatePayload.shortDescription.mr !== undefined) pkg.shortDescription.mr = updatePayload.shortDescription.mr.trim();
  }

  if (updatePayload.description) {
    if (updatePayload.description.en !== undefined) pkg.description.en = updatePayload.description.en.trim();
    if (updatePayload.description.mr !== undefined) pkg.description.mr = updatePayload.description.mr.trim();
  }

  if (updatePayload.terms) {
    if (updatePayload.terms.en !== undefined) pkg.terms.en = updatePayload.terms.en.trim();
    if (updatePayload.terms.mr !== undefined) pkg.terms.mr = updatePayload.terms.mr.trim();
  }

  if (updatePayload.guestCount) {
    pkg.guestCount = {
      min: updatePayload.guestCount.min !== undefined ? Number(updatePayload.guestCount.min) : pkg.guestCount?.min,
      max: updatePayload.guestCount.max !== undefined ? Number(updatePayload.guestCount.max) : pkg.guestCount?.max,
      fixed: updatePayload.guestCount.fixed !== undefined ? Number(updatePayload.guestCount.fixed) : pkg.guestCount?.fixed,
      label: {
        en: updatePayload.guestCount.label?.en !== undefined ? updatePayload.guestCount.label.en.trim() : pkg.guestCount?.label?.en || '',
        mr: updatePayload.guestCount.label?.mr !== undefined ? updatePayload.guestCount.label.mr.trim() : pkg.guestCount?.label?.mr || '',
      },
      note: {
        en: updatePayload.guestCount.note?.en !== undefined ? updatePayload.guestCount.note.en.trim() : pkg.guestCount?.note?.en || '',
        mr: updatePayload.guestCount.note?.mr !== undefined ? updatePayload.guestCount.note.mr.trim() : pkg.guestCount?.note?.mr || '',
      },
    };
  }

  if (updatePayload.pricing) {
    pkg.pricing = {
      amount: updatePayload.pricing.amount !== undefined ? Number(updatePayload.pricing.amount) : pkg.pricing?.amount,
      currency: updatePayload.pricing.currency || pkg.pricing?.currency || 'INR',
      priceType: updatePayload.pricing.priceType || pkg.pricing?.priceType || 'fixed',
      displayLabel: {
        en: updatePayload.pricing.displayLabel?.en !== undefined ? updatePayload.pricing.displayLabel.en.trim() : pkg.pricing?.displayLabel?.en || '',
        mr: updatePayload.pricing.displayLabel?.mr !== undefined ? updatePayload.pricing.displayLabel.mr.trim() : pkg.pricing?.displayLabel?.mr || '',
      },
    };
  }

  if (updatePayload.price) {
    pkg.price = { ...pkg.price?.toObject?.(), ...updatePayload.price };
  }

  if (updatePayload.menuItems !== undefined) {
    pkg.menuItems = await validateAndHydrateMenuItems(updatePayload.menuItems);
  }

  if (updatePayload.choiceGroups !== undefined) {
    pkg.choiceGroups = await validateAndHydrateChoiceGroups(updatePayload.choiceGroups);
  }

  if (updatePayload.menuSelections !== undefined) pkg.menuSelections = updatePayload.menuSelections;
  if (updatePayload.inclusions !== undefined) pkg.inclusions = updatePayload.inclusions;
  if (updatePayload.exclusions !== undefined) pkg.exclusions = updatePayload.exclusions;
  if (updatePayload.notes !== undefined) pkg.notes = updatePayload.notes;
  if (updatePayload.serviceTypes !== undefined) pkg.serviceTypes = updatePayload.serviceTypes;
  if (updatePayload.eventTypes !== undefined) {
    pkg.eventTypes = await validateEventTypeRefs(updatePayload.eventTypes);
  }
  if (updatePayload.image !== undefined) pkg.image = updatePayload.image;
  if (updatePayload.displayOrder !== undefined) pkg.displayOrder = parseInt(updatePayload.displayOrder, 10);
  if (updatePayload.isFeatured !== undefined || updatePayload.featured !== undefined) {
    const feat = !!(updatePayload.isFeatured !== undefined ? updatePayload.isFeatured : updatePayload.featured);
    pkg.isFeatured = feat;
    pkg.featured = feat;
  }
  if (updatePayload.isActive !== undefined) pkg.isActive = !!updatePayload.isActive;

  pkg.updatedBy = adminId;
  await pkg.save();

  await AuditLog.create({
    actorId: adminId,
    action: 'package.updated',
    entityType: 'Package',
    entityId: pkg._id,
    details: { name: pkg.name.en, slug: pkg.slug },
  }).catch(() => {});

  return pkg;
};

/**
 * Validate publication readiness and publish a package (Section 9.6).
 */
const publishPackage = async (id, adminUser) => {
  if (!isValidObjectId(id)) {
    throw ApiError.badRequest('Invalid package ID');
  }

  const pkg = await Package.findOne({ _id: id, deletedAt: null });
  if (!pkg) {
    throw ApiError.notFound('Package not found');
  }

  const errors = [];

  if (!pkg.name?.en || !pkg.name.en.trim()) {
    errors.push({ field: 'name.en', message: 'English package name is required before publishing' });
  }
  // Support fallback if Marathi translation is still pending (matches Service Management behavior)
  if (!pkg.name?.mr || !pkg.name.mr.trim()) {
    if (pkg.name?.en && pkg.name.en.trim()) {
      pkg.name.mr = pkg.name.en.trim();
    } else {
      errors.push({ field: 'name.mr', message: 'Marathi package name is required before publishing' });
    }
  }

  if (pkg.guestCount) {
    const { min, max } = pkg.guestCount;
    if (min !== undefined && max !== undefined && min > max) {
      errors.push({ field: 'guestCount', message: 'Minimum guest count cannot exceed maximum guest count' });
    }
  }

  const hasAmount = pkg.pricing?.amount !== undefined || pkg.price?.amount !== undefined;
  if (hasAmount) {
    const amt = pkg.pricing?.amount !== undefined ? pkg.pricing.amount : pkg.price?.amount;
    if (!Number.isFinite(amt) || amt < 0) {
      errors.push({ field: 'pricing.amount', message: 'A valid approved package price is required' });
    }
  }

  if (pkg.menuItems && pkg.menuItems.length > 0) {
    try {
      await validateAndHydrateMenuItems(pkg.menuItems, { requireActive: true });
    } catch (err) {
      errors.push({ field: 'menuItems', message: err.message });
    }
  }

  if (errors.length > 0) {
    throw new ApiError(422, 'Package validation failed for publication', errors);
  }

  const adminId = extractAdminId(adminUser);
  pkg.status = 'published';
  pkg.isActive = true;
  pkg.deletedAt = null;
  pkg.publishedAt = new Date();
  pkg.updatedBy = adminId;
  await pkg.save();

  await AuditLog.create({
    actorId: adminId,
    action: 'package.published',
    entityType: 'Package',
    entityId: pkg._id,
    details: { name: pkg.name.en, slug: pkg.slug },
  }).catch(() => {});

  return pkg;
};

/**
 * Unpublish a package back to draft or unpublished state (Section 9.7).
 */
const unpublishPackage = async (id, adminUser, targetStatus = 'draft') => {
  if (!isValidObjectId(id)) {
    throw ApiError.badRequest('Invalid package ID');
  }

  const pkg = await Package.findOne({ _id: id, deletedAt: null });
  if (!pkg) {
    throw ApiError.notFound('Package not found');
  }

  const adminId = extractAdminId(adminUser);
  pkg.status = targetStatus === 'unpublished' ? 'unpublished' : 'draft';
  pkg.updatedBy = adminId;
  await pkg.save();

  await AuditLog.create({
    actorId: adminId,
    action: 'package.unpublished',
    entityType: 'Package',
    entityId: pkg._id,
    details: { status: pkg.status },
  }).catch(() => {});

  return pkg;
};

/**
 * Update status cleanly (delegates publish/unpublish/archive rules).
 */
const updatePackageStatus = async (id, status, adminUser) => {
  if (!['draft', 'published', 'unpublished', 'archived'].includes(status)) {
    throw ApiError.badRequest('Invalid package status');
  }
  if (status === 'published') return publishPackage(id, adminUser);
  if (status === 'archived') return archivePackage(id, adminUser);
  return unpublishPackage(id, adminUser, status);
};

/**
 * Archive / soft-delete package; blocks hard delete if referenced by bookings or quotations (Section 9.5).
 */
const archivePackage = async (id, adminUser, { permanent = false } = {}) => {
  if (!isValidObjectId(id)) {
    throw ApiError.badRequest('Invalid package ID');
  }

  const pkg = await Package.findById(id);
  if (!pkg) {
    throw ApiError.notFound('Package not found');
  }

  const [bookingRef, quotationRef] = await Promise.all([
    Booking.exists({
      $or: [{ 'cateringDetails.packageId': String(id) }, { 'packageSnapshot.id': String(id) }],
    }),
    Quotation.exists({
      $or: [{ packageId: id }, { 'packageSnapshot.id': String(id) }],
    }),
  ]);

  const adminId = extractAdminId(adminUser);

  if (permanent) {
    if (bookingRef || quotationRef) {
      throw ApiError.conflict(
        'Cannot permanently delete a package referenced by existing bookings or quotations. Archive it instead.'
      );
    }
    await Package.findByIdAndDelete(id);

    await AuditLog.create({
      actorId: adminId,
      action: 'package.deleted_permanently',
      entityType: 'Package',
      entityId: pkg._id,
      details: { name: pkg.name.en },
    }).catch(() => {});

    return { message: 'Package permanently deleted', data: null };
  }

  pkg.status = 'archived';
  pkg.isActive = false;
  pkg.deletedAt = new Date();
  pkg.updatedBy = adminId;
  await pkg.save();

  await AuditLog.create({
    actorId: adminId,
    action: 'package.archived',
    entityType: 'Package',
    entityId: pkg._id,
    details: { name: pkg.name.en, hasHistoricalRefs: !!(bookingRef || quotationRef) },
  }).catch(() => {});

  return { message: 'Package archived successfully', data: pkg };
};

/**
 * Permanently delete a package from MongoDB (mirrors Food Menu Management)
 */
const deletePackagePermanently = async (id, adminUser) => {
  if (!isValidObjectId(id)) {
    throw ApiError.badRequest('Invalid package ID');
  }

  const pkg = await Package.findById(id);
  if (!pkg) {
    throw ApiError.notFound('Package not found');
  }

  await Package.findByIdAndDelete(id);

  const adminId = extractAdminId(adminUser);
  await AuditLog.create({
    actorId: adminId,
    action: 'package.deleted_permanently',
    entityType: 'Package',
    entityId: pkg._id,
    details: { name: pkg.name?.en, slug: pkg.slug },
  }).catch(() => {});

  return { message: 'Package permanently deleted from MongoDB' };
};

/**
 * Reorder packages consistently (Section 9.8).
 */
const reorderPackages = async (body, adminUser) => {
  const adminId = extractAdminId(adminUser);
  const items = body.items || body.orders;

  if (Array.isArray(items) && items.length > 0) {
    await Promise.all(
      items.map((entry) =>
        Package.findOneAndUpdate(
          { _id: entry.id, deletedAt: null },
          { displayOrder: Number(entry.displayOrder), updatedBy: adminId }
        )
      )
    );
  } else if (body.id && body.direction) {
    const all = await Package.find({ deletedAt: null }).sort({ displayOrder: 1, createdAt: 1 });
    const idx = all.findIndex((p) => String(p._id) === String(body.id));
    if (idx === -1) throw ApiError.notFound('Package not found');
    const swapIdx = body.direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx >= 0 && swapIdx < all.length) {
      const tempOrder = all[idx].displayOrder;
      all[idx].displayOrder = all[swapIdx].displayOrder;
      all[swapIdx].displayOrder = tempOrder;
      await Promise.all([all[idx].save(), all[swapIdx].save()]);
    }
  }

  await AuditLog.create({
    actorId: adminId,
    action: 'package.reordered',
    entityType: 'Package',
    entityId: null,
    details: { count: Array.isArray(items) ? items.length : 2 },
  }).catch(() => {});

  return { message: 'Packages reordered successfully' };
};

module.exports = {
  sanitizePublicPackage,
  getPublicPackages,
  getPublicPackageBySlug,
  getAdminPackages,
  getAdminPackageById,
  createPackage,
  updatePackage,
  publishPackage,
  unpublishPackage,
  updatePackageStatus,
  archivePackage,
  deletePackagePermanently,
  reorderPackages,
};
