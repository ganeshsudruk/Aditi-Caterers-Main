const assert = require('assert');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_packages_suite_2026';
process.env.MONGODB_URI = 'mongodb://localhost:27017/test_dummy_db';

const app = require('../../src/app');
const Package = require('../../src/models/Package');
const packageService = require('../../src/services/packageService');
const packageImageService = require('../../src/services/packageImageService');

async function runPackageTests() {
  console.log('--- Starting Packages API & Validation Unit Tests ---');
  let passed = 0;
  let failed = 0;

  const asyncTest = async (description, fn) => {
    try {
      await fn();
      console.log(`  [PASS] ${description}`);
      passed++;
    } catch (err) {
      console.error(`  [FAIL] ${description}`);
      console.error(`         ${err.message}`);
      failed++;
    }
  };

  // 1. Package model validates required English name & slug and defaults to draft
  await asyncTest('Package model validates required English name, slug, and defaults status to draft', async () => {
    const pkg = new Package({
      name: { en: 'Package for 100 People', mr: '१०० लोकांसाठी पॅकेज' },
      slug: 'package-for-100-people',
      guestCount: { min: 100, max: 100 },
      pricing: { amount: 10000, currency: 'INR', priceType: 'indicative' },
    });
    const err = pkg.validateSync();
    assert.strictEqual(err, undefined);
    assert.strictEqual(pkg.status, 'draft');
    assert.strictEqual(pkg.isActive, true);
    assert.strictEqual(pkg.isFeatured, false);

    const invalidPkg = new Package({ name: { en: '' }, slug: 'empty-name' });
    const valErr = invalidPkg.validateSync();
    assert.ok(valErr.errors['name.en'], 'English name should be required');
  });

  // 2. Package model rejects negative pricing and invalid priceType / guestCount
  await asyncTest('Package model rejects negative price, invalid priceType, and zero guestCount', async () => {
    const badPkg = new Package({
      name: { en: 'Invalid Package' },
      slug: 'invalid-package',
      guestCount: { min: 0 },
      pricing: { amount: -100, priceType: 'unknown_type' },
    });
    const err = badPkg.validateSync();
    assert.ok(err.errors['guestCount.min'], 'Should reject guestCount.min < 1');
    assert.ok(err.errors['pricing.amount'], 'Should reject negative pricing.amount');
    assert.ok(err.errors['pricing.priceType'], 'Should reject invalid priceType');
  });

  // 3. sanitizePublicPackage strips admin/audit fields
  await asyncTest('sanitizePublicPackage strips createdBy, updatedBy, deletedAt, and __v', async () => {
    const sanitized = packageService.sanitizePublicPackage({
      _id: new mongoose.Types.ObjectId(),
      name: { en: 'Silver Tier', mr: 'सिल्व्हर' },
      slug: 'silver-tier',
      createdBy: new mongoose.Types.ObjectId(),
      updatedBy: new mongoose.Types.ObjectId(),
      deletedAt: null,
      __v: 0,
    });
    assert.strictEqual(sanitized.createdBy, undefined);
    assert.strictEqual(sanitized.updatedBy, undefined);
    assert.strictEqual(sanitized.deletedAt, undefined);
    assert.strictEqual(sanitized.__v, undefined);
    assert.ok(sanitized.id);
  });

  // 4. Image magic bytes verification & size/type guards
  await asyncTest('packageImageService detects JPEG/PNG/WebP magic bytes and rejects invalid files', async () => {
    const jpegBuf = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
    const pngBuf = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
    const badBuf = Buffer.from('not-an-image-payload-1234');

    assert.strictEqual(packageImageService.detectImageTypeFromBuffer(jpegBuf), 'image/jpeg');
    assert.strictEqual(packageImageService.detectImageTypeFromBuffer(pngBuf), 'image/png');
    assert.strictEqual(packageImageService.detectImageTypeFromBuffer(badBuf), null);

    let threw415 = false;
    try {
      await packageImageService.processPackageImageUpload({
        file: { mimetype: 'image/jpeg', size: badBuf.length, buffer: badBuf },
      });
    } catch (err) {
      threw415 = err.statusCode === 415;
    }
    assert.strictEqual(threw415, true, 'Should reject spoofed MIME with 415');
  });

  // 5. Public package endpoints do not require authentication
  await asyncTest('Public GET /api/v1/public/packages does not require authentication', async () => {
    const res = await request(app).get('/api/v1/public/packages');
    assert.notStrictEqual(res.statusCode, 401);
  });

  // 6. Admin package endpoints reject unauthenticated requests with 401
  await asyncTest('Admin GET /api/v1/admin/packages rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/admin/packages');
    assert.strictEqual(res.statusCode, 401);
    assert.strictEqual(res.body.success, false);
  });

  await asyncTest('Admin POST /api/v1/admin/packages rejects unauthenticated requests with 401', async () => {
    const res = await request(app)
      .post('/api/v1/admin/packages')
      .send({ name: { en: 'Test Package' } });
    assert.strictEqual(res.statusCode, 401);
  });

  // 7. Admin package endpoints reject unauthorized role with 403
  await asyncTest('Admin package endpoints reject unauthorized roles with 403', async () => {
    const unauthorizedToken = jwt.sign(
      { id: '123', email: 'guest@example.com', role: 'viewer', permissions: [] },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    const res = await request(app)
      .get('/api/v1/admin/packages')
      .set('Authorization', `Bearer ${unauthorizedToken}`);

    assert.strictEqual(res.statusCode, 403);
    assert.strictEqual(res.body.success, false);
  });

  // 8. Validator rejects guestCount.min > guestCount.max when authenticated
  await asyncTest('Admin POST /api/v1/admin/packages rejects guestCount.min > guestCount.max with 400', async () => {
    const adminToken = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString(), email: 'admin@example.com', role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    const res = await request(app)
      .post('/api/v1/admin/packages')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: { en: 'Bad Range Package' },
        guestCount: { min: 200, max: 100 },
      });

    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(res.body.success, false);
  });

  console.log(`\n--- Test Summary: ${passed} passed, ${failed} failed ---`);
  if (failed > 0) {
    process.exit(1);
  }
}

runPackageTests().catch((err) => {
  console.error('Fatal error during package test run:', err);
  process.exit(1);
});
