const assert = require('assert');
const http = require('http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';

const Review = require('../../src/models/Review');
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
  console.log('Running Reviews unit tests...');

  // 1. Model validation: valid review
  const validReview = new Review({
    customerDisplayName: 'Rahul Deshmukh',
    reviewText: {
      original: 'Excellent Maharashtrian catering service and polite staff.',
      originalLanguage: 'en',
      en: 'Excellent Maharashtrian catering service and polite staff.',
    },
    rating: 5,
    source: 'website',
    consent: { granted: true, grantedAt: new Date() },
    status: 'pending',
  });
  await validReview.validate();

  // 2. HTTP route guards & validation
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    // Admin routes require auth (401)
    const unauthAdmin = await makeRequest(server, 'GET', '/api/admin/reviews');
    assert.strictEqual(unauthAdmin.status, 401, 'GET /api/admin/reviews without token should return 401');

    // Non-admin role forbidden (403)
    const staffToken = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString(), role: 'staff', email: 'staff@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const forbiddenAdmin = await makeRequest(server, 'GET', '/api/admin/reviews', {
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    assert.strictEqual(forbiddenAdmin.status, 403, 'GET /api/admin/reviews with staff role should return 403');

    // Public POST validation: missing consent -> 400
    const missingConsent = await makeRequest(server, 'POST', '/api/public/reviews', {
      body: {
        customerName: 'Rahul',
        rating: 5,
        reviewMessage: 'Great food and service for our wedding!',
        consent: false,
      },
    });
    assert.strictEqual(missingConsent.status, 400, 'POST /api/public/reviews without consent should return 400');

    // Public GET route should not return 401/403/404
    const pubRes = await makeRequest(server, 'GET', '/api/public/reviews');
    assert.notStrictEqual(pubRes.status, 401, 'GET /api/public/reviews should not require auth');
    assert.notStrictEqual(pubRes.status, 404, 'GET /api/public/reviews route should exist');

    console.log('All Reviews unit tests passed!');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

runTests().catch((err) => {
  console.error('Reviews unit tests failed:', err);
  process.exit(1);
});
