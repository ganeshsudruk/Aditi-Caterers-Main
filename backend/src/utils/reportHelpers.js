function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseAndValidateDateRange(startDate, endDate, dateField = 'createdAt', allowedDateFields = ['createdAt']) {
  const safeField = allowedDateFields.includes(dateField) ? dateField : allowedDateFields[0];
  let parsedStart = null;
  let parsedEnd = null;

  if (startDate) {
    parsedStart = new Date(startDate);
    if (Number.isNaN(parsedStart.getTime())) {
      return { error: 'Invalid startDate format.' };
    }
    parsedStart.setHours(0, 0, 0, 0);
  }

  if (endDate) {
    parsedEnd = new Date(endDate);
    if (Number.isNaN(parsedEnd.getTime())) {
      return { error: 'Invalid endDate format.' };
    }
    parsedEnd.setHours(23, 59, 59, 999);
  }

  if (parsedStart && parsedEnd && parsedStart > parsedEnd) {
    return { error: 'startDate cannot be later than endDate.' };
  }

  const dateFilter = {};
  if (parsedStart || parsedEnd) {
    dateFilter[safeField] = {};
    if (parsedStart) dateFilter[safeField].$gte = parsedStart;
    if (parsedEnd) dateFilter[safeField].$lte = parsedEnd;
  }

  return { error: null, dateFilter, dateField: safeField, parsedStart, parsedEnd };
}

function parsePagination(page = 1, limit = 10) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;
  return { page: pageNum, limit: limitNum, skip };
}

function parseSort(sortBy, sortOrder = 'desc', allowedFields = ['createdAt'], defaultField = 'createdAt') {
  const field = allowedFields.includes(sortBy) ? sortBy : defaultField;
  const dir = String(sortOrder).toLowerCase() === 'asc' ? 1 : -1;
  return { [field]: dir };
}

function maskPhone(phone) {
  const str = String(phone || '').trim();
  if (!str) return '';
  if (str.length <= 4) return '****';
  return `${'*'.repeat(Math.max(2, str.length - 4))}${str.slice(-4)}`;
}

function maskEmail(email) {
  const str = String(email || '').trim();
  if (!str || !str.includes('@')) return '';
  const [local, domain] = str.split('@');
  const maskedLocal = local.length <= 2 ? `${local[0] || '*'}*` : `${local.slice(0, 2)}***`;
  return `${maskedLocal}@${domain}`;
}

function escapeCsvCell(val) {
  if (val === null || val === undefined) return '""';
  let str = String(val).trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function buildCsvContent(title, headers, rows, filters = {}) {
  const BOM = '\uFEFF';
  const metaLines = [
    [escapeCsvCell(title), escapeCsvCell(`Generated: ${new Date().toISOString()}`)].join(','),
    [
      escapeCsvCell(`Start Date: ${filters.startDate || 'All'}`),
      escapeCsvCell(`End Date: ${filters.endDate || 'All'}`),
    ].join(','),
    '',
  ];
  const headerLine = headers.map((h) => escapeCsvCell(h.label)).join(',');
  const rowLines = rows.map((row) =>
    headers.map((h) => escapeCsvCell(typeof h.getter === 'function' ? h.getter(row) : row[h.key])).join(',')
  );
  return BOM + [...metaLines, headerLine, ...rowLines].join('\r\n');
}

module.exports = {
  escapeRegex,
  parseAndValidateDateRange,
  parsePagination,
  parseSort,
  maskPhone,
  maskEmail,
  escapeCsvCell,
  buildCsvContent,
};
