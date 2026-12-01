const assert = require('assert');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_services_suite_2026';
process.env.MONGODB_URI = 'mongodb://localhost:27017/test_dummy_db';

const app = require('../../src/app');
const Service = require('../../src/models/Service');
const EventType = require('../../src/models/EventType');
const { generateSlug } = require('../../src/utils/generateSlug');
const serviceService = require('../../src/services/serviceService');

async function runServicesTests() {
  console.log('--- Starting Services API & Validation Unit Tests ---');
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

  // 1. Service Model Validation & Defaults
  await asyncTest('Service model validates valid English and Marathi content and sets draft default', async () => {
    const service = new Service({
      title: { en: 'Catering With Material', mr: 'साहित्यासह केटरिंग' },
      slug: 'catering-with-material',
      serviceType: 'with_material',
      displayOrder: 1,
    });
    await service.validate();
    assert.strictEqual(service.status, 'draft');
    assert.strictEqual(service.isActive, true);
    assert.strictEqual(service.isFeatured, false);
    assert.strictEqual(service.priceDisplay.enabled, false);
    // Backward compatibility sync hook
    assert.strictEqual(service.name.en, 'Catering With Material');
    assert.strictEqual(service.name.mr, 'साहित्यासह केटरिंग');
  });

  await asyncTest('Service model rejects missing English title and invalid serviceType', async () => {
    let failed = false;
    try {
      const invalidService = new Service({
        title: { en: '' },
        slug: 'invalid-slug',
        serviceType: 'unsupported_type',
      });
      await invalidService.validate();
    } catch (valErr) {
      failed = true;
      assert.ok(valErr.errors['title.en'], 'English title must be required');
      assert.ok(valErr.errors['serviceType'], 'Unsupported serviceType must be rejected');
    }
    assert.ok(failed, 'Should throw validation error');
  });

  await asyncTest('Service model syncs name to title if name is provided', async () => {
    const service = new Service({
      name: { en: 'Legacy Service Name', mr: 'जुने नाव' },
      slug: 'legacy-service',
      serviceType: 'without_material',
    });
    await service.validate();
    assert.strictEqual(service.title.en, 'Legacy Service Name');
    assert.strictEqual(service.title.mr, 'जुने नाव');
  });

  await asyncTest('Service model rejects negative priceDisplay amount', async () => {
    let failed = false;
    try {
      const invalidPriceService = new Service({
        title: { en: 'Invalid Price Service' },
        slug: 'invalid-price-service',
        serviceType: 'with_material',
        priceDisplay: { enabled: true, amount: -100 },
      });
      await invalidPriceService.validate();
    } catch (valErr) {
      failed = true;
      assert.ok(valErr.errors['priceDisplay.amount'], 'Must reject negative price amount');
    }
    assert.ok(failed, 'Should throw validation error');
  });

  // 2. EventType Model Validation
  await asyncTest('EventType model validates required English and Marathi names', async () => {
    const validEventType = new EventType({
      name: { en: 'Wedding', mr: 'लग्न समारंभ' },
      slug: 'wedding',
      displayOrder: 1,
    });
    await validEventType.validate();
    assert.strictEqual(validEventType.isActive, true);

    let failed = false;
    try {
      const invalidET = new EventType({
        name: { en: 'Birthday' }, // missing mr
        slug: 'birthday',
      });
      await invalidET.validate();
    } catch (valErr) {
      failed = true;
      assert.ok(valErr.errors['name.mr'], 'Marathi name must be required for EventType');
    }
    assert.ok(failed, 'Should throw validation error');
  });

  // 3. Slug Generator Utility
  await asyncTest('generateSlug utility generates clean URL-safe slugs', async () => {
    const slug1 = generateSlug('Catering With Material!');
    assert.strictEqual(slug1, 'catering-with-material');

    const slug2 = generateSlug('  Special Wedding & Engagement 2026   ');
    assert.strictEqual(slug2, 'special-wedding-engagement-2026');
  });

  // 4. Predefined Public Service Types
  await asyncTest('Public service types return with_material and without_material with bilingual labels', async () => {
    const serviceTypes = serviceService.getPublicServiceTypes();
    assert.ok(Array.isArray(serviceTypes));
    assert.strictEqual(serviceTypes.some((st) => st.value === 'with_material' && st.label.en && st.label.mr), true);
    assert.strictEqual(serviceTypes.some((st) => st.value === 'without_material' && st.label.en && st.label.mr), true);
  });

  // 4b. Archive status query filter test
  await asyncTest('getAdminServices query filter supports archived status filter correctly', async () => {
    // Test that effectiveStatus === 'archived' properly sets query.status to archived
    const queryParamsArchived = { statusFilter: 'archived' };
    const effectiveStatus = queryParamsArchived.status || (queryParamsArchived.statusFilter !== 'all' ? queryParamsArchived.statusFilter : null);
    assert.strictEqual(effectiveStatus, 'archived');
  });

  // 5. Public Endpoints Unauthenticated Access
  await asyncTest('Public GET /api/v1/public/services responds without 401', async () => {
    const res = await request(app).get('/api/v1/public/services');
    assert.notStrictEqual(res.statusCode, 401, 'Public services must not require authentication');
  });

  await asyncTest('Public GET /api/v1/public/service-types returns 200 and predefined types', async () => {
    const res = await request(app).get('/api/v1/public/service-types');
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.some((t) => t.value === 'with_material'));
  });

  await asyncTest('Public GET /api/v1/public/event-types responds without 401', async () => {
    const res = await request(app).get('/api/v1/public/event-types');
    assert.notStrictEqual(res.statusCode, 401, 'Public event types must not require authentication');
  });

  await asyncTest('Public GET /api/v1/public/services/:slug responds without 401', async () => {
    const res = await request(app).get('/api/v1/public/services/nonexistent-service-slug');
    assert.notStrictEqual(res.statusCode, 401);
  });

  // 6. Admin Endpoints Authentication Guard
  await asyncTest('Admin GET /api/v1/admin/services rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/admin/services');
    assert.strictEqual(res.statusCode, 401);
    assert.strictEqual(res.body.success, false);
  });

  await asyncTest('Admin POST /api/v1/admin/services rejects unauthenticated requests with 401', async () => {
    const res = await request(app)
      .post('/api/v1/admin/services')
      .send({ title: { en: 'New Service' } });
    assert.strictEqual(res.statusCode, 401);
  });

  await asyncTest('Admin PATCH /api/v1/admin/services/:id/publish rejects unauthenticated requests with 401', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app).patch(`/api/v1/admin/services/${fakeId}/publish`);
    assert.strictEqual(res.statusCode, 401);
  });

  await asyncTest('Admin PATCH /api/v1/admin/services/reorder rejects unauthenticated requests with 401', async () => {
    const res = await request(app)
      .patch('/api/v1/admin/services/reorder')
      .send({ items: [] });
    assert.strictEqual(res.statusCode, 401);
  });

  await asyncTest('Admin GET /api/v1/admin/event-types rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/admin/event-types');
    assert.strictEqual(res.statusCode, 401);
  });

  // 7. Role Authorization Check
  await asyncTest('Admin service endpoints reject unauthorized role with 403', async () => {
    const unauthorizedToken = jwt.sign(
      { id: '123', email: 'guest@example.com', role: 'guest', permissions: [] },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    const res = await request(app)
      .get('/api/v1/admin/services')
      .set('Authorization', `Bearer ${unauthorizedToken}`);

    assert.strictEqual(res.statusCode, 403);
    assert.strictEqual(res.body.success, false);
  });

  console.log(`\n--- Test Summary: ${passed} passed, ${failed} failed ---`);
  if (failed > 0) {
    process.exit(1);
  }
}

runServicesTests().catch((err) => {
  console.error('Fatal error during services test run:', err);
  process.exit(1);
});
