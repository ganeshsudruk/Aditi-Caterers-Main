const assert = require('assert');
const http = require('http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';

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
  console.log('Running Website Settings & Upload unit tests...');

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    // 1. Admin routes require auth (401)
    const unauthSettings = await makeRequest(server, 'GET', '/api/admin/website-settings');
    assert.strictEqual(unauthSettings.status, 401, 'GET /api/admin/website-settings without token should return 401');

    const unauthUpload = await makeRequest(server, 'POST', '/api/admin/upload/image', {
      body: { mimeType: 'image/png', data: 'abc' },
    });
    assert.strictEqual(unauthUpload.status, 401, 'POST /api/admin/upload/image without token should return 401');

    // 2. Non-admin role forbidden (403)
    const staffToken = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString(), role: 'staff', email: 'staff@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const forbiddenSettings = await makeRequest(server, 'PUT', '/api/admin/website-settings/general', {
      headers: { Authorization: `Bearer ${staffToken}` },
      body: { websiteName: { en: 'Test', mr: 'टेस्ट' } },
    });
    assert.strictEqual(forbiddenSettings.status, 403, 'Staff role should receive 403 on settings update');

    // 3. Upload validation: reject invalid MIME type & fake PNG magic bytes
    const adminToken = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString(), role: 'admin', email: 'admin@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    const badMime = await makeRequest(server, 'POST', '/api/admin/upload/image', {
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { mimeType: 'application/x-msdownload', data: Buffer.from('MZfake').toString('base64') },
    });
    assert.strictEqual(badMime.status, 400, 'Executable MIME type should be rejected with 400');

    const fakePng = await makeRequest(server, 'POST', '/api/admin/upload/image', {
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { mimeType: 'image/png', data: Buffer.from('not-a-real-png-header').toString('base64') },
    });
    assert.strictEqual(fakePng.status, 400, 'Fake PNG magic bytes should be rejected with 400');

    // 4. Valid 1x1 PNG upload + cleanup delete
    const validPngBase64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const uploadRes = await makeRequest(server, 'POST', '/api/admin/upload/image', {
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { mimeType: 'image/png', data: `data:image/png;base64,${validPngBase64}` },
    });
    assert.strictEqual(uploadRes.status, 201, 'Valid PNG upload should return 201');
    assert.ok(uploadRes.body?.data?.url?.startsWith('/uploads/'), 'Upload should return /uploads/... URL');
    assert.ok(uploadRes.body?.data?.publicId, 'Upload should return publicId');

    const delRes = await makeRequest(server, 'DELETE', `/api/admin/upload/image/${uploadRes.body.data.publicId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(delRes.status, 200, 'Uploaded image cleanup delete should return 200');

    console.log('All Website Settings & Upload unit tests passed!');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

runTests().catch((err) => {
  console.error('Website Settings & Upload unit tests failed:', err);
  process.exit(1);
});
