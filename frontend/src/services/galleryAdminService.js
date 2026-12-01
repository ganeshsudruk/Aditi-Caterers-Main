import api from './api';

function mapBackendGallery(item) {
  if (!item) return item;
  return {
    ...item,
    id: item._id || item.id,
  };
}

/**
 * Fetch gallery items for admin directly from backend MongoDB API.
 */
export async function fetchAdminGallery(params = {}) {
  const res = await api.get('/admin/gallery', { params });
  if (res?.data?.success && res.data.data) {
    const data = res.data.data;
    return {
      ...data,
      items: (data.items || []).map(mapBackendGallery),
    };
  }
  return { items: [], pagination: { total: 0, page: 1, limit: 10, totalPages: 1 }, counts: {} };
}

export async function fetchGalleryItemById(id) {
  const res = await api.get(`/admin/gallery/${id}`);
  if (res?.data?.success && res.data.data) {
    return mapBackendGallery(res.data.data);
  }
  throw new Error(`Gallery item ${id} not found.`);
}

export async function createGalleryItem(itemData) {
  const payload = {
    image: {
      url: (itemData.image?.url || '').trim(),
      publicId: (itemData.image?.publicId || '').trim(),
    },
    title: {
      en: (itemData.title?.en || '').trim(),
      mr: (itemData.title?.mr || '').trim(),
    },
    caption: {
      en: (itemData.caption?.en || '').trim(),
      mr: (itemData.caption?.mr || '').trim(),
    },
    altText: {
      en: (itemData.altText?.en || itemData.title?.en || '').trim(),
      mr: (itemData.altText?.mr || itemData.title?.mr || '').trim(),
    },
    category: itemData.category || 'setup',
    eventType: itemData.eventType || itemData.category || 'setup',
    locationLabel: {
      en: (itemData.locationLabel?.en || itemData.location || '').trim(),
      mr: (itemData.locationLabel?.mr || '').trim(),
    },
    location: (itemData.location || itemData.locationLabel?.en || '').trim(),
    displayOrder: itemData.displayOrder ? parseInt(itemData.displayOrder, 10) : undefined,
    isFeatured: !!itemData.isFeatured,
    status: itemData.status === 'unpublished' ? 'unpublished' : 'draft',
  };

  const res = await api.post('/admin/gallery', payload);
  if (res?.data?.success && res.data.data) {
    const created = mapBackendGallery(res.data.data);
    if (itemData.status === 'published' && created?.id) {
      const pubRes = await api.patch(`/admin/gallery/${created.id}/publish`);
      if (pubRes?.data?.success && pubRes.data.data) {
        return mapBackendGallery(pubRes.data.data);
      }
    }
    return created;
  }
  throw new Error(res?.data?.message || 'Failed to create gallery item in database');
}

export async function updateGalleryItem(id, updatedFields) {
  const res = await api.put(`/admin/gallery/${id}`, updatedFields);
  if (res?.data?.success && res.data.data) {
    const updated = mapBackendGallery(res.data.data);
    if (updatedFields.status && updatedFields.status !== updated.status) {
      return updateGalleryStatus(id, updatedFields.status);
    }
    return updated;
  }
  throw new Error(res?.data?.message || `Failed to update gallery item ${id}`);
}

export async function updateGalleryStatus(id, newStatus) {
  let res;
  if (newStatus === 'published') {
    res = await api.patch(`/admin/gallery/${id}/publish`);
  } else if (newStatus === 'unpublished') {
    res = await api.patch(`/admin/gallery/${id}/unpublish`);
  } else if (newStatus === 'archived') {
    res = await api.patch(`/admin/gallery/${id}/archive`);
  } else if (newStatus === 'draft') {
    res = await api.patch(`/admin/gallery/${id}/restore`);
  } else {
    res = await api.patch(`/admin/gallery/${id}/status`, { status: newStatus });
  }

  if (res?.data?.success && res.data.data) {
    return mapBackendGallery(res.data.data);
  }
  throw new Error(res?.data?.message || 'Failed to update gallery status');
}

export async function deleteGalleryItem(id) {
  const res = await api.delete(`/admin/gallery/${id}/permanent`);
  if (res?.data?.success) {
    return true;
  }
  throw new Error(res?.data?.message || `Failed to delete gallery item ${id}`);
}

export async function reorderGalleryItem(id, direction) {
  const res = await api.patch('/admin/gallery/reorder', { id, direction });
  if (res?.data?.success) {
    const listRes = await fetchAdminGallery({ limit: 100 });
    return listRes.items;
  }
  throw new Error(res?.data?.message || 'Failed to reorder gallery items');
}

export default {
  fetchAdminGallery,
  fetchGalleryItemById,
  createGalleryItem,
  updateGalleryItem,
  updateGalleryStatus,
  deleteGalleryItem,
  reorderGalleryItem,
};
