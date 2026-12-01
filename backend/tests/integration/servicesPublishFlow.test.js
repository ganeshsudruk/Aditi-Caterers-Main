const assert = require('assert');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const app = require('../../src/app');
const Service = require('../../src/models/Service');
const Admin = require('../../src/models/Admin');

async function runIntegrationTest() {
  console.log('--- Starting Admin to Public Services Publishing Flow Integration Test ---');
  await mongoose.connect(process.env.MONGODB_URI);

  const adminUser = await Admin.findOne().lean();
  assert.ok(adminUser, 'Admin user must exist in MongoDB');

  const adminToken = jwt.sign(
    {
      id: adminUser._id.toString(),
      email: adminUser.email,
      role: adminUser.role || 'superadmin',
      permissions: ['*'],
    },
    process.env.JWT_SECRET || 'test_jwt_secret',
    { expiresIn: '1h' }
  );

  // 1. Fetch public services - verify all canonical services are present
  const pubRes1 = await request(app).get('/api/v1/public/services');
  assert.strictEqual(pubRes1.statusCode, 200);
  assert.strictEqual(pubRes1.body.success, true);
  assert.ok(Array.isArray(pubRes1.body.data), 'Public services data must be an array');
  console.log(`  [PASS] Public services fetched: ${pubRes1.body.data.length} services found`);

  // Verify core services exist in public view
  const slugs = pubRes1.body.data.map((s) => s.slug);
  assert.ok(slugs.includes('wedding'), 'Should include wedding catering');
  assert.ok(slugs.includes('birthday'), 'Should include birthday catering');
  assert.ok(slugs.includes('engagement'), 'Should include engagement catering');
  assert.ok(slugs.includes('corporate'), 'Should include corporate catering');

  // 2. Admin creates a new service in draft mode
  const testSlug = `test-anniversary-${Date.now()}`;
  const createRes = await request(app)
    .post('/api/v1/admin/services')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      title: {
        en: 'Anniversary Special Catering',
        mr: 'लग्न वाढदिवस विशेष केटरिंग',
      },
      shortDescription: {
        en: 'Intimate and grand anniversary dining celebrations.',
        mr: 'लग्न वाढदिवसासाठी खास जेवण व्यवस्था.',
      },
      description: {
        en: 'Celebrate your special milestone anniversary with our authentic cuisine.',
        mr: 'तुमच्या लग्नाचा वाढदिवस आमच्या चवदार भोजनासह साजरा करा.',
      },
      serviceType: 'with_material',
      displayOrder: 99,
      slug: testSlug,
    });

  assert.strictEqual(createRes.statusCode, 201);
  const createdServiceId = createRes.body.data.id || createRes.body.data._id;
  assert.strictEqual(createRes.body.data.status, 'draft', 'Newly created service must be draft');
  console.log(`  [PASS] Admin created draft service: ${testSlug} (ID: ${createdServiceId})`);

  // 3. Verify draft service does NOT appear in public dropdown/view
  const pubRes2 = await request(app).get('/api/v1/public/services');
  const slugsAfterCreate = pubRes2.body.data.map((s) => s.slug);
  assert.strictEqual(slugsAfterCreate.includes(testSlug), false, 'Draft service must NOT be in public view');
  console.log('  [PASS] Verified draft service is hidden from public API');

  // 4. Admin publishes the service
  const publishRes = await request(app)
    .patch(`/api/v1/admin/services/${createdServiceId}/publish`)
    .set('Authorization', `Bearer ${adminToken}`);
  assert.strictEqual(publishRes.statusCode, 200);
  assert.strictEqual(publishRes.body.data.status, 'published');
  console.log('  [PASS] Admin published the service');

  // 5. Verify published service NOW appears in public services list
  const pubRes3 = await request(app).get('/api/v1/public/services');
  const slugsAfterPublish = pubRes3.body.data.map((s) => s.slug);
  assert.ok(slugsAfterPublish.includes(testSlug), 'Published service MUST appear in public API');
  console.log('  [PASS] Verified newly published service automatically appears in public API');

  // 6. Verify single detail view by slug
  const detailRes = await request(app).get(`/api/v1/public/services/${testSlug}`);
  assert.strictEqual(detailRes.statusCode, 200);
  assert.strictEqual(detailRes.body.data.title.en, 'Anniversary Special Catering');
  console.log('  [PASS] Public service details fetched successfully by slug');

  // 7. Admin updates the service (Edit)
  const updateRes = await request(app)
    .put(`/api/v1/admin/services/${createdServiceId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      title: {
        en: 'Anniversary Special Catering Updated',
        mr: 'लग्न वाढदिवस विशेष केटरिंग अद्यतनित',
      },
    });
  assert.strictEqual(updateRes.statusCode, 200);
  console.log('  [PASS] Admin updated service details');

  // 8. Admin unpublishes the service
  const unpublishRes = await request(app)
    .patch(`/api/v1/admin/services/${createdServiceId}/unpublish`)
    .set('Authorization', `Bearer ${adminToken}`);
  assert.strictEqual(unpublishRes.statusCode, 200);

  // Verify it disappears from public view
  const pubRes4 = await request(app).get('/api/v1/public/services');
  assert.strictEqual(pubRes4.body.data.map((s) => s.slug).includes(testSlug), false);
  console.log('  [PASS] Verified unpublished service immediately disappears from public view');

  // 9. Admin deletes / archives the service
  const deleteRes = await request(app)
    .delete(`/api/v1/admin/services/${createdServiceId}`)
    .set('Authorization', `Bearer ${adminToken}`);
  assert.strictEqual(deleteRes.statusCode, 200);
  console.log('  [PASS] Admin deleted / archived the service');

  // Cleanup test record completely from DB
  await Service.deleteOne({ _id: createdServiceId });

  console.log('\n--- ALL PUBLISHING FLOW INTEGRATION TESTS PASSED SUCCESSFULLY! ---');
  process.exit(0);
}

runIntegrationTest().catch((err) => {
  console.error('Integration test failed:', err);
  process.exit(1);
});
