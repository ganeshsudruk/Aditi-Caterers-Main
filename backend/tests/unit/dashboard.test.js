const assert = require('assert');
const http = require('http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';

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
  console.log('Running Admin Dashboard unit tests...');

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    // 1. Unauthenticated requests -> 401
    const unauthOverview = await makeRequest(server, 'GET', '/api/admin/dashboard/overview');
    assert.strictEqual(unauthOverview.status, 401, 'GET /api/admin/dashboard/overview without token should return 401');

    const unauthAnalytics = await makeRequest(server, 'GET', '/api/admin/dashboard/analytics');
    assert.strictEqual(unauthAnalytics.status, 401, 'GET /api/admin/dashboard/analytics without token should return 401');

    // 2. Unauthorized role -> 403
    const viewerToken = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString(), role: 'customer', email: 'cust@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const forbiddenOverview = await makeRequest(server, 'GET', '/api/admin/dashboard/overview', {
      headers: { Authorization: `Bearer ${viewerToken}` },
    });
    assert.strictEqual(forbiddenOverview.status, 403, 'Non-admin role should receive 403');

    // 3. Invalid analytics range & inverted date range -> 400
    const adminToken = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString(), role: 'admin', email: 'admin@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    const badRange = await makeRequest(server, 'GET', '/api/admin/dashboard/analytics?range=999d', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(badRange.status, 400, 'Invalid analytics range should return 400');

    const invertedDates = await makeRequest(
      server,
      'GET',
      '/api/admin/dashboard/analytics?startDate=2026-12-10&endDate=2026-12-01',
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert.strictEqual(invertedDates.status, 400, 'Inverted date range should return 400');

    console.log('All Admin Dashboard unit tests passed!');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

runTests().catch((err) => {
  console.error('Admin Dashboard unit tests failed:', err);
  process.exit(1);
});
