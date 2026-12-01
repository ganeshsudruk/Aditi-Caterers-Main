import api from './api';

export function generateSlug(text) {
  if (!text) return `package-${Date.now()}`;
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function mapBackendPackage(p) {
  if (!p) return null;
  const priceObj = p.price || {};
  const pricingObj = p.pricing || {};
  const amount = priceObj.amount ?? pricingObj.amount ?? '';
  return {
    ...p,
    id: p._id || p.id,
    name: p.name || { en: '', mr: '' },
    tagline: p.tagline || { en: '', mr: '' },
    category: p.category || 'custom',
    packageType: p.packageType || 'with-material',
    shortDescription: p.shortDescription || { en: '', mr: '' },
    description: p.description || { en: '', mr: '' },
    price: {
      amount,
      currency: priceObj.currency || pricingObj.currency || 'INR',
      unit: priceObj.unit || 'fixed',
      guestBase: priceObj.guestBase || p.guestCount?.fixed || 100,
      approxPerPerson: priceObj.approxPerPerson,
      pricingBasis: priceObj.pricingBasis || 'fixed_package',
      notes: priceObj.notes || { en: '', mr: '' },
    },
    pricing: {
      amount: amount === '' ? undefined : amount,
      currency: pricingObj.currency || priceObj.currency || 'INR',
      priceType: pricingObj.priceType || 'fixed',
      displayLabel: pricingObj.displayLabel || { en: '', mr: '' },
    },
    guestCount: p.guestCount || { min: 50, max: 1000, fixed: 100 },
    minimumGuests: p.minimumGuests || p.guestCount?.min || 100,
    serviceTypes: p.serviceTypes || ['with_material'],
    eventTypes: p.eventTypes || [],
    sampleMenuStructure: p.sampleMenuStructure || [],
    menuHighlights: p.menuHighlights || [],
    menuSelections: p.menuSelections || [],
    inclusions: p.inclusions || { en: [], mr: [] },
    exclusions: p.exclusions || { en: [], mr: [] },
    terms: p.terms || p.conditions || { en: '', mr: '' },
    notes: p.notes || { en: '', mr: '' },
    image: p.image || { url: '', alt: { en: '', mr: '' } },
    displayOrder: p.displayOrder ?? 1,
    featured: !!(p.featured || p.isFeatured),
    status: p.status || 'draft',
    createdAt: p.createdAt || new Date().toISOString(),
    updatedAt: p.updatedAt || new Date().toISOString(),
  };
}

export async function fetchAdminPackages(params = {}) {
  const res = await api.get('/admin/packages', { params });
  if (res?.data?.success && res.data.data) {
    const data = res.data.data;
    const rawItems = data.items || (Array.isArray(data) ? data : []);
    const items = rawItems.map(mapBackendPackage);
    return {
      items,
      pagination: {
        total: data.pagination?.total || data.total || items.length,
        page: data.pagination?.page || params.page || 1,
        limit: data.pagination?.limit || params.limit || 10,
        totalPages: data.pagination?.totalPages || 1,
      },
      counts: data.counts || {
        total: items.length,
        published: items.filter((p) => p.status === 'published').length,
        draft: items.filter((p) => p.status === 'draft').length,
        unpublished: items.filter((p) => p.status === 'unpublished').length,
        archived: items.filter((p) => p.status === 'archived').length,
      },
    };
  }
  return res.data;
}

export async function fetchPackageById(id) {
  const res = await api.get(`/admin/packages/${id}`);
  if (res?.data?.success && res.data.data) {
    return mapBackendPackage(res.data.data);
  }
  return res.data;
}

export async function createPackage(pkgData) {
  const payload = {
    name: pkgData.name,
    tagline: pkgData.tagline,
    category: pkgData.category || 'custom',
    packageType: pkgData.packageType || 'with-material',
    slug: pkgData.slug || generateSlug(pkgData.name?.en),
    shortDescription: pkgData.shortDescription,
    description: pkgData.description,
    minimumGuests: pkgData.minimumGuests,
    guestCount: pkgData.guestCount,
    price: pkgData.price,
    pricing: pkgData.pricing,
    serviceTypes: pkgData.serviceTypes || ['with_material'],
    eventTypes: pkgData.eventTypes || [],
    sampleMenuStructure: pkgData.sampleMenuStructure || [],
    menuHighlights: pkgData.menuHighlights || [],
    menuSelections: pkgData.menuSelections || [],
    inclusions: pkgData.inclusions || { en: [], mr: [] },
    exclusions: pkgData.exclusions || { en: [], mr: [] },
    terms: pkgData.terms || { en: '', mr: '' },
    notes: pkgData.notes || { en: '', mr: '' },
    image: pkgData.image || { url: '', alt: { en: '', mr: '' } },
    displayOrder: parseInt(pkgData.displayOrder, 10) || 1,
    featured: !!pkgData.featured,
    isFeatured: !!pkgData.featured,
    status: pkgData.status || 'draft',
  };

  const res = await api.post('/admin/packages', payload);
  if (res?.data?.success && res.data.data) {
    const created = mapBackendPackage(res.data.data);
    // If user chose 'published' directly in the Add form, trigger publish endpoint
    if (pkgData.status === 'published' && created?.id) {
      const pubRes = await api.patch(`/admin/packages/${created.id}/publish`);
      if (pubRes?.data?.success && pubRes.data.data) {
        return mapBackendPackage(pubRes.data.data);
      }
    }
    return created;
  }
  return res.data;
}

export async function updatePackage(id, updatedFields) {
  const res = await api.put(`/admin/packages/${id}`, updatedFields);
  if (res?.data?.success && res.data.data) {
    const updated = mapBackendPackage(res.data.data);
    if (updatedFields.status === 'published' && updated.status !== 'published') {
      const pubRes = await api.patch(`/admin/packages/${id}/publish`);
      if (pubRes?.data?.success && pubRes.data.data) {
        return mapBackendPackage(pubRes.data.data);
      }
    } else if (updatedFields.status && updatedFields.status !== updated.status) {
      return updatePackageStatus(id, updatedFields.status);
    }
    return updated;
  }
  return res.data;
}

export async function deletePackagePermanently(id) {
  const res = await api.delete(`/admin/packages/${id}/permanent`);
  if (res?.data?.success) {
    return res.data;
  }
  throw new Error(res?.data?.message || `Failed to permanently delete package ${id}`);
}

export async function updatePackageStatus(id, newStatus) {
  let res;
  if (newStatus === 'published') {
    res = await api.patch(`/admin/packages/${id}/publish`);
  } else if (newStatus === 'archived') {
    res = await api.delete(`/admin/packages/${id}`);
  } else {
    res = await api.patch(`/admin/packages/${id}/status`, { status: newStatus });
  }
  if (res?.data?.success && res.data.data) {
    return mapBackendPackage(res.data.data);
  }
  return res.data;
}

export async function reorderPackage(id, direction) {
  const res = await api.patch('/admin/packages/reorder', { id, direction });
  return res.data;
}

export async function uploadPackageImage(payload) {
  const res = await api.post('/admin/packages/upload-image', payload);
  return res?.data?.data || res.data;
}

export default {
  generateSlug,
  mapBackendPackage,
  fetchAdminPackages,
  fetchPackageById,
  createPackage,
  updatePackage,
  updatePackageStatus,
  deletePackagePermanently,
  reorderPackage,
  uploadPackageImage,
};
