import api from './api';

function escapeCsvField(val) {
  if (val === null || val === undefined) return '""';
  let str = String(val).trim();
  // CSV Injection prevention (escape leading =, +, -, @, \t, \r)
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function exportToCsv(filename, headers, rows) {
  // UTF-8 BOM for perfect Marathi / Unicode excel compatibility
  const BOM = '\uFEFF';
  const headerLine = headers.map((h) => escapeCsvField(h.label)).join(',');
  const rowLines = rows.map((row) =>
    headers.map((h) => escapeCsvField(h.getter ? h.getter(row) : row[h.key])).join(',')
  );

  const csvContent = BOM + [headerLine, ...rowLines].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const reportAdminService = {
  async getOverviewReport(params = {}) {
    const res = await api.get('/admin/reports/overview', { params });
    if (res.data?.data) return res.data.data;
    throw new Error(res.data?.message || 'Failed to load overview report');
  },

  async getQuotationReport(params = {}) {
    const res = await api.get('/admin/reports/quotations', { params });
    if (res.data?.data) return res.data.data;
    throw new Error(res.data?.message || 'Failed to load quotation report');
  },

  async getBookingReport(params = {}) {
    const res = await api.get('/admin/reports/bookings', { params });
    if (res.data?.data) return res.data.data;
    throw new Error(res.data?.message || 'Failed to load booking report');
  },

  async getEnquiryReport(params = {}) {
    const res = await api.get('/admin/reports/enquiries', { params });
    if (res.data?.data) return res.data.data;
    throw new Error(res.data?.message || 'Failed to load enquiry report');
  },

  async getCustomerReport(params = {}) {
    const res = await api.get('/admin/reports/customers', { params });
    if (res.data?.data) return res.data.data;
    throw new Error(res.data?.message || 'Failed to load customer report');
  },

  async getServicesReport(params = {}) {
    const res = await api.get('/admin/reports/services', { params });
    if (res.data?.data) return res.data.data;
    throw new Error(res.data?.message || 'Failed to load services report');
  },

  async getPackagesReport(params = {}) {
    const res = await api.get('/admin/reports/packages', { params });
    if (res.data?.data) return res.data.data;
    throw new Error(res.data?.message || 'Failed to load packages report');
  },

  async getContentReport() {
    const res = await api.get('/admin/reports/content');
    if (res.data?.data) return res.data.data;
    throw new Error(res.data?.message || 'Failed to load content report');
  },
};
