const assert = require('assert');
const http = require('http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';

const Award = require('../../src/models/Award');
const { sanitizePublicAward } = require('../../src/services/awardService');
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
  console.log('Running Awards unit tests...');

  // 1. Model validation: valid award
  const validAward = new Award({
    title: { en: 'Best Caterer 2025', mr: 'सर्वोत्कृष्ट केटरर २०२५' },
    issuingOrganization: 'Pune Food Guild',
    awardYear: 2025,
    status: 'draft',
  });
  await validAward.validate();

  // 2. Model validation: invalid category rejected
  const invalidAward = new Award({
    title: { en: 'Invalid Category Award' },
    issuingOrganization: 'Test Org',
    awardYear: 2025,
    category: 'unknown_category',
  });
  let validationFailed = false;
  try {
    await invalidAward.validate();
  } catch (err) {
    validationFailed = Boolean(err.errors && err.errors.category);
  }
  assert.strictEqual(validationFailed, true, 'Invalid award category should fail Mongoose validation');

  // 3. sanitizePublicAward strips internal fields and preserves public fields
  const sanitized = sanitizePublicAward({
    _id: new mongoose.Types.ObjectId(),
    titleEn: 'Best Caterer',
    titleMr: 'सर्वोत्कृष्ट केटरर',
    organizationEn: 'Food Guild',
    organizationMr: 'फूड गिल्ड',
    year: 2025,
    category: 'culinary',
    descriptionEn: 'Desc EN',
    descriptionMr: 'Desc MR',
    certificateImageUrl: '/uploads/cert.jpg',
    isFeatured: true,
    displayOrder: 1,
    status: 'published',
    isActive: true,
    createdBy: new mongoose.Types.ObjectId(),
    updatedBy: new mongoose.Types.ObjectId(),
    __v: 0,
  });
  assert.strictEqual(sanitized.titleEn, 'Best Caterer');
  assert.strictEqual(sanitized.status, 'published');
  assert.strictEqual(sanitized.createdBy, undefined);
  assert.strictEqual(sanitized.updatedBy, undefined);
  assert.strictEqual(sanitized.__v, undefined);

  // 4. HTTP route guards & validation
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    // Admin routes require auth (401)
    const unauthStats = await makeRequest(server, 'GET', '/api/admin/awards/stats');
    assert.strictEqual(unauthStats.status, 401, 'GET /api/admin/awards/stats without token should return 401');

    const unauthList = await makeRequest(server, 'GET', '/api/admin/awards');
    assert.strictEqual(unauthList.status, 401, 'GET /api/admin/awards without token should return 401');

    // Non-admin role forbidden (403)
    const staffToken = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString(), role: 'staff', email: 'staff@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const forbiddenCreate = await makeRequest(server, 'POST', '/api/admin/awards', {
      headers: { Authorization: `Bearer ${staffToken}` },
      body: {
        titleEn: 'Test',
        organizationEn: 'Org',
        year: 2025,
        category: 'culinary',
      },
    });
    assert.strictEqual(forbiddenCreate.status, 403, 'POST /api/admin/awards with staff role should return 403');

    // Admin with invalid category -> 400
    const adminToken = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString(), role: 'admin', email: 'admin@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const badCategory = await makeRequest(server, 'POST', '/api/admin/awards', {
      headers: { Authorization: `Bearer ${adminToken}` },
      body: {
        titleEn: 'Test Award',
        organizationEn: 'Test Org',
        year: 2025,
        category: 'invalid_cat',
      },
    });
    assert.strictEqual(badCategory.status, 400, 'POST /api/admin/awards with invalid category should return 400');

    // Public route should not return 401/403/404
    const pubRes = await makeRequest(server, 'GET', '/api/public/awards');
    assert.notStrictEqual(pubRes.status, 401, 'GET /api/public/awards should not require auth');
    assert.notStrictEqual(pubRes.status, 404, 'GET /api/public/awards route should exist');

    console.log('All Awards unit tests passed!');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

runTests().catch((err) => {
  console.error('Awards unit tests failed:', err);
  process.exit(1);
});
