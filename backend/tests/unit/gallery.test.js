const assert = require('assert');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_gallery_suite_2026';
process.env.MONGODB_URI = 'mongodb://localhost:27017/test_dummy_db';

const app = require('../../src/app');
const Gallery = require('../../src/models/Gallery');
const galleryService = require('../../src/services/galleryService');
const galleryStorageService = require('../../src/services/galleryStorageService');

async function runGalleryTests() {
  console.log('--- Starting Gallery API & Validation Unit Tests ---');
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

  // 1. Gallery schema validation & defaults
  await asyncTest('Gallery model validates required title.en, image.url, category enum, and defaults to draft', async () => {
    const valid = new Gallery({
      title: { en: 'Wedding Buffet', mr: 'लग्न बुफे' },
      image: { url: 'https://example.com/photo.jpg', publicId: 'aditi/photo' },
      category: 'wedding',
    });
    assert.strictEqual(valid.validateSync(), undefined);
    assert.strictEqual(valid.status, 'draft');
    assert.strictEqual(valid.isActive, true);
    assert.strictEqual(valid.isFeatured, false);

    const invalid = new Gallery({
      title: { en: '' },
      category: 'invalid_category',
    });
    const err = invalid.validateSync();
    assert.ok(err.errors['title.en'], 'English title should be required');
    assert.ok(err.errors['image.url'], 'Image URL should be required');
    assert.ok(err.errors.category, 'Invalid category should fail enum validation');
  });

  // 2. Public sanitization strips publicId & admin metadata
  await asyncTest('sanitizePublicGalleryItem strips image.publicId, createdBy, updatedBy, archivedAt, and __v', async () => {
    const sanitized = galleryService.sanitizePublicGalleryItem({
      _id: new mongoose.Types.ObjectId(),
      title: { en: 'Royal Setup', mr: 'शाही मांडणी' },
      image: { url: 'https://example.com/a.webp', publicId: 'secret_public_id' },
      createdBy: new mongoose.Types.ObjectId(),
      updatedBy: new mongoose.Types.ObjectId(),
      archivedAt: null,
      __v: 0,
    });
    assert.strictEqual(sanitized.image.publicId, undefined);
    assert.strictEqual(sanitized.createdBy, undefined);
    assert.strictEqual(sanitized.updatedBy, undefined);
    assert.strictEqual(sanitized.archivedAt, undefined);
    assert.strictEqual(sanitized.__v, undefined);
    assert.ok(sanitized.id);
  });

  // 3. Storage upload magic-byte & MIME validation
  await asyncTest('galleryStorageService validates JPEG/PNG magic bytes and rejects SVG/spoofed files', async () => {
    const jpegBuf = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
    const svgBuf = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>');

    assert.strictEqual(galleryStorageService.detectImageTypeFromBuffer(jpegBuf), 'image/jpeg');
    assert.strictEqual(galleryStorageService.detectImageTypeFromBuffer(svgBuf), null);

    let threw415 = false;
    try {
      await galleryStorageService.validateAndPrepareGalleryImage({
        file: { mimetype: 'image/svg+xml', size: svgBuf.length, buffer: svgBuf },
      });
    } catch (err) {
      threw415 = err.statusCode === 415;
    }
    assert.strictEqual(threw415, true, 'Should reject SVG upload with 415');
  });

  // 4. Public gallery endpoints do not require authentication
  await asyncTest('Public GET /api/gallery and /api/gallery/categories do not require auth', async () => {
    const [resList, resCats] = await Promise.all([
      request(app).get('/api/gallery'),
      request(app).get('/api/gallery/categories'),
    ]);
    assert.notStrictEqual(resList.statusCode, 401);
    assert.notStrictEqual(resCats.statusCode, 401);
  });

  // 5. Admin gallery endpoints enforce 401 & 403
  await asyncTest('Admin gallery endpoints reject unauthenticated requests with 401', async () => {
    const resGet = await request(app).get('/api/admin/gallery');
    const resPost = await request(app).post('/api/admin/gallery').send({ title: { en: 'Test' } });
    const resDel = await request(app).delete('/api/admin/gallery/6b03f37cda49a44a2dcbd5c7');
    assert.strictEqual(resGet.statusCode, 401);
    assert.strictEqual(resPost.statusCode, 401);
    assert.strictEqual(resDel.statusCode, 401);
  });

  await asyncTest('Admin gallery endpoints reject unauthorized role with 403', async () => {
    const token = jwt.sign(
      { id: '123', email: 'viewer@example.com', role: 'viewer' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const res = await request(app)
      .get('/api/admin/gallery')
      .set('Authorization', `Bearer ${token}`);
    assert.strictEqual(res.statusCode, 403);
  });

  // 6. Invalid category rejected with 400
  await asyncTest('Admin POST /api/admin/gallery rejects invalid category with 400', async () => {
    const adminToken = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString(), role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const res = await request(app)
      .post('/api/admin/gallery')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: { en: 'Valid Title' },
        image: { url: 'https://example.com/a.jpg' },
        category: 'invalid_cat',
      });
    assert.strictEqual(res.statusCode, 400);
  });

  console.log(`\n--- Test Summary: ${passed} passed, ${failed} failed ---`);
  if (failed > 0) {
    process.exit(1);
  }
}

runGalleryTests().catch((err) => {
  console.error('Fatal error during gallery test run:', err);
  process.exit(1);
});
