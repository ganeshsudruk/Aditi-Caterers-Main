const assert = require('assert');
const http = require('http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';

const {
  parseAndValidateDateRange,
  parsePagination,
  maskPhone,
  maskEmail,
  escapeCsvCell,
  buildCsvContent,
} = require('../../src/utils/reportHelpers');
const app = require('../../src/app');

function makeRequest(server, method, path, { headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path,
        method,
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          let parsed = null;
          try {
            parsed = data ? JSON.parse(data) : null;
          } catch {
            parsed = data;
          }
          resolve({ status: res.statusCode, body: parsed });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

async function runTests() {
  console.log('Running Reports unit tests...');

  // 1. Date range validation
  const badDate = parseAndValidateDateRange('not-a-date', '2026-12-07');
  assert.ok(badDate.error, 'Invalid startDate should return an error');

  const invertedRange = parseAndValidateDateRange('2026-12-10', '2026-12-01');
  assert.ok(invertedRange.error, 'startDate > endDate should return an error');

  const validRange = parseAndValidateDateRange('2026-12-01', '2026-12-07');
  assert.strictEqual(validRange.error, null);

  // 2. Pagination cap (max 50)
  const capped = parsePagination('2', '500');
  assert.strictEqual(capped.page, 2);
  assert.strictEqual(capped.limit, 50);

  // 3. Privacy masking
  assert.strictEqual(maskPhone('9876543210'), '******3210');
  assert.strictEqual(maskEmail('rahul@example.com'), 'ra***@example.com');

  // 4. CSV formula injection escaping + UTF-8 BOM + Marathi text
  assert.strictEqual(escapeCsvCell('=SUM(A1:A2)'), '"\'=SUM(A1:A2)"');
  assert.strictEqual(escapeCsvCell('+1234'), '"\'+1234"');
  const csv = buildCsvContent(
    'Test Report',
    [{ label: 'Name', key: 'name' }],
    [{ name: 'आदिती केटरर्स' }]
  );
  assert.ok(csv.startsWith('\uFEFF'), 'CSV should start with UTF-8 BOM');
  assert.ok(csv.includes('आदिती केटरर्स'), 'CSV should preserve Marathi Unicode text');

  // 5. HTTP route guards & validation
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    const unauth = await makeRequest(server, 'GET', '/api/admin/reports/overview');
    assert.strictEqual(unauth.status, 401, 'GET /api/admin/reports/overview without token should return 401');

    const staffToken = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString(), role: 'staff', email: 'staff@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const forbidden = await makeRequest(server, 'GET', '/api/admin/reports/overview', {
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    assert.strictEqual(forbidden.status, 403, 'GET /api/admin/reports/overview with staff role should return 403');

    const adminToken = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString(), role: 'admin', email: 'admin@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const badRangeRes = await makeRequest(
      server,
      'GET',
      '/api/admin/reports/quotations?startDate=2026-12-10&endDate=2026-12-01',
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert.strictEqual(badRangeRes.status, 400, 'Inverted date range should return 400');

    console.log('All Reports unit tests passed!');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

runTests().catch((err) => {
  console.error('Reports unit tests failed:', err);
  process.exit(1);
});
