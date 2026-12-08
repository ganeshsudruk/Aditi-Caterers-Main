import api from './api';

export const ENQUIRY_STATUSES = {
  new: {
    id: 'new',
    label: 'New',
    badgeClass: 'bg-warning-subtle text-warning-emphasis border border-warning',
    icon: 'bi-bell-fill',
  },
  contacted: {
    id: 'contacted',
    label: 'Contacted',
    badgeClass: 'bg-info-subtle text-info-emphasis border border-info',
    icon: 'bi-telephone-fill',
  },
  quotation_sent: {
    id: 'quotation_sent',
    label: 'Quotation Sent',
    badgeClass: 'bg-primary-subtle text-primary-emphasis border border-primary',
    icon: 'bi-file-earmark-text-fill',
  },
  confirmed: {
    id: 'confirmed',
    label: 'Confirmed',
    badgeClass: 'bg-success-subtle text-success-emphasis border border-success',
    icon: 'bi-check-circle-fill',
  },
  completed: {
    id: 'completed',
    label: 'Event Completed',
    badgeClass: 'bg-secondary-subtle text-secondary-emphasis border border-secondary',
    icon: 'bi-calendar-check-fill',
  },
  cancelled: {
    id: 'cancelled',
    label: 'Cancelled',
    badgeClass: 'bg-danger-subtle text-danger-emphasis border border-danger',
    icon: 'bi-x-circle-fill',
  },
};

export async function fetchDashboardOverview() {
  const res = await api.get('/admin/dashboard/overview');
  if (res?.data?.success && res.data.data) {
    return res.data.data;
  }
  throw new Error(res?.data?.message || 'Failed to load dashboard overview.');
}

export async function fetchDashboardAnalytics(params = { range: '30d' }) {
  const res = await api.get('/admin/dashboard/analytics', { params });
  if (res?.data?.success && res.data.data) {
    return res.data.data;
  }
  throw new Error(res?.data?.message || 'Failed to load dashboard analytics.');
}

export async function updateEnquiryStatus(idOrNumber, newStatus, internalNotes = '') {
  const res = await api.patch(`/admin/bookings/${idOrNumber}/status`, {
    status: newStatus,
    note: internalNotes,
  });
  if (res?.data?.success) {
    return res.data;
  }
  throw new Error(res?.data?.message || 'Failed to update enquiry status.');
}

export default {
  ENQUIRY_STATUSES,
  fetchDashboardOverview,
  fetchDashboardAnalytics,
  updateEnquiryStatus,
};
