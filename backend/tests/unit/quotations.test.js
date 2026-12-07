const assert = require('assert');
const http = require('http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';

const Quotation = require('../../src/models/Quotation');
const { calculateTotals } = require('../../src/services/quotationCalculationService');
const app = require('../../src/app');

function makeRequest(server, method, path, { headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path,
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers,
        },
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
    if (payload) req.write(payload);
    req.end();
  });
}

async function runTests() {
  console.log('Running Quotations unit tests...');

  // 1. Authoritative backend calculation (ignores tampered totals)
  const calc = calculateTotals({
    lineItems: [
      { name: 'Wedding Thali', quantity: 100, rate: 450.25 },
      { name: 'Live Counter', quantity: 2, rate: 2500 },
    ],
    discount: { type: 'fixed', value: 1000 },
    additionalCharges: [{ label: 'Transport', amount: 1500 }],
    taxDetails: { label: 'GST', rate: 5 },
    subtotal: 1, // tampered client value
    grandTotal: 1, // tampered client value
  });
  assert.strictEqual(calc.subtotal, 50025);
  assert.strictEqual(calc.discount.amount, 1000);
  assert.strictEqual(calc.additionalCharges[0].amount, 1500);
  // taxable = 50025 - 1000 + 1500 = 50525; 5% tax = 2526.25; grandTotal = 53051.25
  assert.strictEqual(calc.taxDetails.amount, 2526.25);
  assert.strictEqual(calc.grandTotal, 53051.25);

  // 2. Model validation
  const validQuotation = new Quotation({
    quotationNumber: 'AC-QTN-2026-0001',
    customerSnapshot: { name: 'Rahul Deshmukh', mobile: '9876543210' },
    eventSnapshot: { eventType: 'wedding', eventDate: new Date(), guestCount: 200 },
    serviceType: 'with_material',
    subtotal: 50000,
    grandTotal: 50000,
  });
  await validQuotation.validate();

  // 3. HTTP route guards & validation
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    const unauthList = await makeRequest(server, 'GET', '/api/admin/quotations');
    assert.strictEqual(unauthList.status, 401, 'GET /api/admin/quotations without token should return 401');

    const unauthStats = await makeRequest(server, 'GET', '/api/admin/quotations/stats');
    assert.strictEqual(unauthStats.status, 401, 'GET /api/admin/quotations/stats without token should return 401');

    const staffToken = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString(), role: 'staff', email: 'staff@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const forbiddenStats = await makeRequest(server, 'GET', '/api/admin/quotations/stats', {
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    assert.strictEqual(forbiddenStats.status, 403, 'GET /api/admin/quotations/stats with staff role should return 403');

    const adminToken = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString(), role: 'admin', email: 'admin@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const invalidId = await makeRequest(server, 'GET', '/api/admin/quotations/not-an-id', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(invalidId.status, 400, 'Invalid quotation ID should return 400');

    console.log('All Quotations unit tests passed!');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

runTests().catch((err) => {
  console.error('Quotations unit tests failed:', err);
  process.exit(1);
});
