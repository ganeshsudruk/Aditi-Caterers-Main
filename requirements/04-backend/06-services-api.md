06 - Services API Requirements
1. Document Information
Item	Details
Project	Aditi Caterers Website
Module	Backend - Services API
File	06-services-api.md
Backend	Node.js, Express.js, MongoDB, Mongoose
Frontend	React, Bootstrap 5
API Style	REST API
Languages	English and Marathi
Status	Development requirements


2. Purpose
The Services API manages the catering services offered by Aditi Caterers. It provides public website content and protected administrative operations for creating, editing, publishing, hiding, sorting, and archiving service records.

The module must support the business's service arrangements, including:
- Catering With Material.
- Catering Without Material.
- Event-related catering services, such as weddings, birthdays, engagements, and other event types approved by the business owner.
These are service concepts supplied for this project. The API must not assume additional service features, included items, prices, guest capacities, locations, or operating conditions. The business owner must provide and approve actual service descriptions and terms.
3. Scope
3.1 Included
1. Service data model.
2. English and Marathi service content.
3. Service image management.
4. Service type and event-type associations.
5. Admin create, read, update, publish, unpublish, and archive operations.
6. Public listing and service detail endpoints.
7. Search, filters, sorting, and pagination.
8. Featured services and display ordering.
9. Optional service price display when approved.
10. Authentication, authorization, validation, and audit logging.
3.2 Not Included Unless Separately Approved
- Online booking confirmation or payment processing.
- Automatic quotation generation or price estimation.
- Staff, equipment, kitchen, or inventory scheduling.
- Real-time availability management.
- Automatic travel or delivery charges.
- Guaranteed service availability for every event or location.
- Customer reviews or package configuration.
These features belong to other modules or require separate business approval.
4. Business Rules
1. Only services approved by the business owner may be published.
2. The public website must display only published, active, non-deleted services.
3. Admin users may view draft, inactive, and archived services according to permissions.
4. English and Marathi content must be stored independently.
5. Publishing must validate all required content fields configured by the project.
6. Do not automatically translate and publish service content.
7. Do not invent prices, discounts, guest capacities, included materials, staff counts, event coverage, travel charges, or service guarantees.
8. With Material and Without Material must be represented clearly and must not be treated as interchangeable.
9. A service description must explain only what the business owner has confirmed.
10. Event types must be configurable; do not hard-code an exhaustive event list.
11. A published service is not necessarily available for a particular date, event, guest count, or location.
12. A public enquiry or booking request is not a confirmed booking.
13. Service updates must not silently change previously issued quotations or historical booking records. Preserve relevant snapshots in those modules.
14. Archiving a service must not delete historical records that reference it.
15. Prices are optional. Display a price only when supplied and approved by the owner.
16. Do not expose internal admin notes, creator IDs, or audit metadata through public endpoints.
5. Service Data Model
Create a Mongoose model named Service.
5.1 Suggested Schema
{
  title: {
    en: { type: String, required: true, trim: true },
    mr: { type: String, required: true, trim: true }
  },
  slug: { type: String, trim: true, lowercase: true, unique: true },
  shortDescription: {
    en: { type: String, default: "" },
    mr: { type: String, default: "" }
  },
  description: {
    en: { type: String, default: "" },
    mr: { type: String, default: "" }
  },
  serviceType: {
    type: String,
    enum: ["with_material", "without_material", "other"],
    required: true
  },
  eventTypes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "EventType"
  }],
  image: {
    url: { type: String, default: "" },
    publicId: { type: String, default: "" },
    altText: {
      en: { type: String, default: "" },
      mr: { type: String, default: "" }
    }
  },
  priceDisplay: {
    enabled: { type: Boolean, default: false },
    amount: { type: Number, min: 0 },
    currency: { type: String, default: "INR" },
    label: {
      en: { type: String, default: "" },
      mr: { type: String, default: "" }
    }
  },
  displayOrder: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  status: {
    type: String,
    enum: ["draft", "published", "archived"],
    default: "draft"
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  publishedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  deletedAt: { type: Date, default: null }
}
5.2 Schema Notes
- Treat this schema as a starting point and align it with existing project conventions.
- serviceType must use an allowlisted value. other requires an owner-approved label or a configurable service-type model; do not use it to bypass classification.
- Use Mongoose timestamps where appropriate.
- Generate and validate slugs on the server.
- Slugs must be unique and stable. Do not unexpectedly regenerate a published service slug when its title changes.
- Enable public price display only when an approved price or approved price label is supplied.
- If prices should not be shown publicly, keep price display disabled.
- Store only confirmed service information.
6. Event Type Data Model
Use a configurable EventType model if administrators need to add or remove event types without code changes.
6.1 Suggested Schema
{
  name: {
    en: { type: String, required: true, trim: true },
    mr: { type: String, required: true, trim: true }
  },
  slug: { type: String, trim: true, lowercase: true, unique: true },
  description: {
    en: { type: String, default: "" },
    mr: { type: String, default: "" }
  },
  displayOrder: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  deletedAt: { type: Date, default: null }
}
6.2 Event Type Rules
- Seed only event types confirmed by the business owner.
- Wedding, Birthday, and Engagement may be initial values if the owner approves.
- Allow authorized administrators to add other event types only if dynamic management is enabled.
- Do not delete event types referenced by services or historical bookings without an approved archive or migration strategy.
- Public endpoints must return only active, non-deleted event types relevant to the public service experience.
If independent event-type management is unnecessary, use an approved controlled configuration list instead of a separate collection.
7. API Base URL and Response Format
Use the existing API base URL, for example /api/v1.
7.1 Success Response
{
  "success": true,
  "message": "Services fetched successfully",
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "totalItems": 0,
    "totalPages": 0
  }
}
7.2 Error Response
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title.en",
      "message": "English service title is required"
    }
  ]
}
Do not expose stack traces, database details, secrets, tokens, or internal implementation details in production responses.
8. Public Services APIs
Public endpoints must return only records where status is published, isActive is true, and deletedAt is null.
8.1 Get All Public Services
Endpoint: GET /api/v1/public/services

Optional query parameters:
Parameter	Type	Purpose
serviceType	string	Filter by With Material or Without Material
eventType	string	Filter by event-type ID or approved slug
featured	boolean	Return featured services only
search	string	Search English and Marathi content
page	number	Page number
limit	number	Records per page
sort	string	Approved sort key
lang	en or mr	Preferred language


Requirements:
- Validate all query parameters and allowlisted service types.
- Validate event-type IDs before querying.
- Restrict page size to a configured maximum.
- Search only approved fields.
- Return language fields needed by the frontend.
- Return only public fields.
- Never imply a listed service is available for a particular event.
8.2 Get Public Service Details
Endpoint: GET /api/v1/public/services/:slug
- Validate and normalize the slug.
- Return 404 for nonexistent, unpublished, inactive, archived, or deleted services.
- Do not reveal whether a hidden service exists.
- Return event-type labels and image information only when public.
- Return price information only when explicitly approved for public display.
8.3 Get Public Service Types
If service types are fixed approved values, expose them through:

Endpoint: GET /api/v1/public/service-types

Example response:
{
  "success": true,
  "data": [
    {
      "value": "with_material",
      "label": {
        "en": "With Material",
        "mr": "साहित्यासह"
      }
    },
    {
      "value": "without_material",
      "label": {
        "en": "Without Material",
        "mr": "साहित्याशिवाय"
      }
    }
  ]
}
Confirm Marathi wording with the business owner before production.
8.4 Get Public Event Types
Endpoint: GET /api/v1/public/event-types
- Return active, non-deleted event types.
- Return only types relevant to published services if required by the public UI.
- Return English and Marathi names.
- Sort by displayOrder.
- Exclude internal audit fields.
9. Admin Service APIs
All admin endpoints require JWT authentication and the appropriate permission.
9.1 Create Service
Endpoint: POST /api/v1/admin/services

Create a new service in draft status.

Example request:
{
  "title": {
    "en": "Catering With Material",
    "mr": "साहित्यासह केटरिंग"
  },
  "shortDescription": { "en": "", "mr": "" },
  "description": { "en": "", "mr": "" },
  "serviceType": "with_material",
  "eventTypes": [],
  "image": {
    "url": "",
    "publicId": "",
    "altText": { "en": "", "mr": "" }
  },
  "priceDisplay": { "enabled": false },
  "displayOrder": 0,
  "isFeatured": false
}
Requirements:
- Validate required fields.
- Confirm referenced event types exist and are active.
- Create as draft; never publish automatically.
- Generate a unique slug on the server.
- Set createdBy and updatedBy from the authenticated admin.
- Ignore or reject protected fields supplied by the client.
- Do not require a price unless approved business rules require one.
9.2 Get Admin Services
Endpoint: GET /api/v1/admin/services

Support query parameters: search, serviceType, eventType, status, isActive, isFeatured, page, limit, sort, and sortOrder.

Requirements:
- Return records the admin is authorized to view, including drafts and archived records if permitted.
- Validate filters and sort fields against allowlists.
- Support pagination.
- Include relevant event-type details.
- Do not accept arbitrary MongoDB query objects from the client.
9.3 Get Admin Service by ID
Endpoint: GET /api/v1/admin/services/:id

Return the full editable record to an authorized administrator. Validate the ObjectId and return a consistent 404 response when unavailable.
9.4 Update Service
Endpoint: PUT /api/v1/admin/services/:id
- Validate every editable field and event-type reference.
- Set updatedBy using the authenticated admin.
- Disallow changes to protected fields such as createdBy and createdAt.
- Do not silently regenerate a published slug.
- Apply the configured review/publishing policy when public content changes.
- Preserve historical booking and quotation snapshots.
- A price change must not alter an already issued quotation.
9.5 Delete or Archive Service
Endpoint: DELETE /api/v1/admin/services/:id
- Prefer archive or soft deletion.
- Check references from bookings, quotations, and other modules.
- Do not physically delete a service if this would break historical records.
- Record the responsible admin and timestamp.
- Ensure archived or deleted services disappear from public endpoints.
9.6 Publish Service
Endpoint: PATCH /api/v1/admin/services/:id/publish

Before publishing, validate:
- Required English and Marathi titles.
- Required descriptions according to the configured content policy.
- Approved service type.
- Valid active event-type references.
- Valid image reference if an image is mandatory.
- All other configured publication requirements.
On success, set status to published, set publishedAt, record updatedBy, and return public-safe service data. On failure, return field-level errors and leave the service unpublished.
9.7 Unpublish Service
Endpoint: PATCH /api/v1/admin/services/:id/unpublish

Set the service to the configured unpublished state, normally draft. It must immediately disappear from public service responses.
9.8 Reorder Services
Endpoint: PATCH /api/v1/admin/services/reorder

Example request:
{
  "items": [
    { "id": "SERVICE_ID_1", "displayOrder": 1 },
    { "id": "SERVICE_ID_2", "displayOrder": 2 }
  ]
}
Validate every ID, reject duplicate IDs and invalid order values, verify permission, and update records consistently. Use a transaction where supported and necessary.
10. Admin Event Type APIs
Implement these only if event types are managed dynamically.
10.1 Create Event Type
Endpoint: POST /api/v1/admin/event-types

Require authentication and permission. Validate bilingual names, generate a unique slug, check duplicates using the approved normalization rule, and apply the configured initial state.
10.2 List Event Types
Endpoint: GET /api/v1/admin/event-types

Support search, active state, pagination, and display-order sorting.
10.3 Get Event Type by ID
Endpoint: GET /api/v1/admin/event-types/:id

Return the event type and a safe count of associated services where useful.
10.4 Update Event Type
Endpoint: PUT /api/v1/admin/event-types/:id

Validate changes and update audit fields. Renaming must not corrupt historical booking records.
10.5 Archive Event Type
Endpoint: DELETE /api/v1/admin/event-types/:id

Prefer soft deletion. Prevent unsafe removal while active services reference the event type unless references are reassigned through an approved workflow.
11. Service Image Upload
Use the project's approved image storage provider, such as Cloudinary.
11.1 Upload Endpoint
Endpoint: POST /api/v1/admin/services/upload-image
- Require authentication and service-edit permission.
- Accept only approved image MIME types.
- Verify actual file content; do not trust only the filename or browser MIME type.
- Enforce a configurable maximum file size.
- Generate safe storage names.
- Store secure image URL and provider public ID.
- Return metadata required by the admin form.
- Keep provider credentials on the backend.
11.2 Replace or Remove Image
When replacing an image:
1. Upload and validate the new image.
2. Update the service record after successful upload.
3. Remove the previous remote image only after the database update succeeds.
4. Confirm the previous image is not referenced by another record before deletion.
5. Handle provider and database failures without leaving broken references.
When removing an image, clear its database fields and delete the remote asset only when safe.
11.3 Alt Text
- Support English and Marathi alt text.
- Use concise descriptions based on confirmed visible content.
- Do not claim that an image proves a service feature, food quality, event size, or award.
- Provide a frontend fallback for missing or unavailable images.
12. Search, Filters, Sorting, and Pagination
12.1 Search
Search may include English and Marathi titles, short descriptions, and event-type names where practical. Use indexed fields or a controlled search strategy. Avoid unrestricted regular expressions on large collections.
12.2 Filters
Support service type, event type, publication status, active/inactive state, and featured/not featured.
12.3 Sorting
Allow only predefined sort keys, such as createdAt, updatedAt, displayOrder, title.en, and title.mr. Public sorting should use displayOrder and a stable secondary key.
12.4 Pagination
Configure default page and page size, reject invalid or excessive values, return totalItems and totalPages, and enforce a maximum page size.
13. English and Marathi Language Support
1. Store English and Marathi content in separate fields.
2. Admin screens must allow language switching.
3. Editing one language must not overwrite the other.
4. Public responses must provide fields required by the frontend language selector.
5. Validate mandatory language fields before publication.
6. Do not automatically translate and publish descriptions.
7. Keep API error codes stable so the frontend can localize messages.
8. If server-side localized messages are used, maintain a controlled translation dictionary.
9. Use UTF-8 for request bodies, database storage, and responses.
10. Test Marathi text, Unicode search, and long text rendering.
14. Validation Requirements
Validate all incoming data on the server.
Field	Validation
title.en	Required according to publication policy; trimmed string; length-limited
title.mr	Required according to publication policy; trimmed string; length-limited
slug	Generated or validated on server; unique; safe format
shortDescription.en	Optional string; length-limited
shortDescription.mr	Optional string; length-limited
description.en	Optional string; length-limited
description.mr	Optional string; length-limited
serviceType	Allowlisted service type
eventTypes	Array of valid IDs referencing active records
priceDisplay.enabled	Boolean
priceDisplay.amount	Optional finite non-negative number
priceDisplay.currency	Approved currency code
priceDisplay.label	Optional bilingual text
displayOrder	Finite number within configured limits
isFeatured	Boolean
isActive	Boolean
status	Allowlisted state and permitted transition
Image URL	Valid provider URL or approved storage reference
Image public ID	String validated against provider/storage rules


Also trim strings, reject unexpected properties where practical, prevent mass assignment, validate arrays and their sizes, validate every referenced event type, and never trust client-supplied creator IDs, status transitions, prices, or permissions.
15. Authentication and Authorization
15.1 Public Endpoints
Public service and event-type read endpoints may be unauthenticated. They must return only published and active content.
15.2 Admin Endpoints
Require a valid JWT access token, active admin account, appropriate permission, and server-side authorization checks on every request.

Suggested permissions:
- services.read
- services.create
- services.update
- services.publish
- services.archive
- services.reorder
- services.image.upload
- event-types.manage
Use the existing project role and permission model. Do not create a separate authentication system.
16. Security Requirements
- Validate and sanitize all request data.
- Use allowlisted filters and sort keys.
- Prevent NoSQL injection and mass assignment.
- Apply suitable rate limits to public search and upload endpoints.
- Restrict image file size and file types.
- Keep JWT and Cloudinary secrets in environment variables.
- Configure CORS for approved frontend origins.
- Use HTTPS in production.
- Never expose draft or archived services publicly.
- Do not expose internal admin notes or audit metadata publicly.
- Log security-relevant actions without credentials or tokens.
- Apply CSRF protection if cookie-based authentication is used.
17. Database Indexes and Performance
Consider indexes for common query patterns:
serviceSchema.index({
  status: 1,
  isActive: 1,
  deletedAt: 1,
  serviceType: 1,
  displayOrder: 1
});

serviceSchema.index({ slug: 1 }, { unique: true });

serviceSchema.index({
  eventTypes: 1,
  status: 1,
  isActive: 1
});

eventTypeSchema.index({
  isActive: 1,
  deletedAt: 1,
  displayOrder: 1
});

eventTypeSchema.index({ slug: 1 }, { unique: true });
Add indexes based on actual query patterns, avoid duplicates, select only required fields, use .lean() for read-only lists where appropriate, populate only required event-type fields, and review performance with realistic data.
18. Suggested Backend Folder Structure
backend/
└── src/
    ├── models/
    │   ├── Service.js
    │   └── EventType.js
    ├── controllers/
    │   ├── publicServiceController.js
    │   ├── adminServiceController.js
    │   └── eventTypeController.js
    ├── services/
    │   ├── serviceService.js
    │   ├── eventTypeService.js
    │   └── serviceImageService.js
    ├── validators/
    │   ├── serviceValidator.js
    │   └── eventTypeValidator.js
    ├── routes/
    │   ├── publicServiceRoutes.js
    │   ├── adminServiceRoutes.js
    │   └── eventTypeRoutes.js
    ├── middleware/
    │   ├── authMiddleware.js
    │   ├── permissionMiddleware.js
    │   ├── uploadMiddleware.js
    │   └── errorMiddleware.js
    └── utils/
        ├── apiResponse.js
        ├── pagination.js
        └── slugGenerator.js
Adapt this structure to the existing backend. Reuse shared authentication, upload, error-handling, and response utilities instead of duplicating them.
19. Frontend Integration Requirements
The React admin services screen should be able to:
- Load services with pagination.
- Search by English or Marathi title.
- Filter by service type, event type, status, and active state.
- Create and edit services.
- Edit English and Marathi content independently.
- Upload, preview, replace, and remove images.
- Save a service as draft.
- Publish and unpublish services according to permissions.
- Reorder services.
- Archive services with a confirmation step.
- Display field-level validation errors.
- Show loading, empty, success, and error states.
- Prevent repeated submissions while a request is pending.
The public services pages should be able to:
- Load published services.
- Switch between English and Marathi.
- Filter by approved service type and event type.
- Display approved descriptions and images.
- Display price information only when enabled and approved.
- Navigate to a service detail page using its stable slug.
- Provide an enquiry action that does not imply automatic booking confirmation.
- Show an empty state when no services are published.
Use the existing Axios instance, API configuration, authentication context, and language context. Do not create duplicate global state systems.
20. Error Handling
Use consistent HTTP status codes:
Status	Use
200	Successful read or update
201	Successfully created
400	Invalid input or query
401	Missing or invalid authentication
403	Authenticated but not authorized
404	Record not found or not publicly available
409	Duplicate slug or conflicting operation
413	Uploaded file too large
415	Unsupported media type
422	Business validation failed
429	Rate limit exceeded
500	Unexpected server error


Error messages must be useful but must not disclose sensitive implementation details.
21. Audit and Change History
Record relevant administrative actions:
- Service created, updated, published, unpublished, archived, or reordered.
- Service image uploaded, replaced, or removed.
- Event type created, updated, reordered, or archived.
At minimum, store actor and timestamp. For important changes, consider an audit log with a safe before/after summary. Do not store secrets or unnecessary personal data.
22. Testing Requirements
22.1 Service Model and CRUD Tests
- Create a service with valid English and Marathi content.
- Reject missing required titles.
- Reject invalid service types and event-type IDs.
- Reject invalid price values.
- Confirm new services are drafts by default.
- Update English content without overwriting Marathi content.
- Verify slug uniqueness and stability.
- Verify archive behavior does not break historical references.
22.2 Publication Tests
- Publish only when configured requirements are met.
- Reject publication when required translations are missing.
- Reject publication with invalid or inactive event types.
- Unpublish a service and verify it disappears from public results.
- Verify inactive and archived services are not publicly accessible.
22.3 Public API Tests
- Return only published and active services.
- Filter by service type and event type.
- Search English and Marathi text.
- Return correct pagination metadata and only public fields.
- Verify public price display follows the approval flag.
- Return 404 for hidden service details.
22.4 Event Type Tests
- Create, update, and list event types when dynamic management is enabled.
- Reject duplicate event-type slugs.
- Prevent unsafe deletion when services reference an event type.
- Exclude inactive event types from public filters.
22.5 Image Tests
- Accept approved image types.
- Reject unsupported file types and oversized files.
- Handle provider upload failures and database update failures.
- Do not delete an image still referenced elsewhere.
22.6 Security Tests
- Reject unauthenticated admin requests.
- Reject users without required permissions.
- Reject mass-assignment attempts and unsafe filters.
- Verify unpublished content is not exposed publicly.
- Verify secrets and stack traces are not returned.
23. Acceptance Criteria
- [ ] Service model and event-type handling are implemented.
- [ ] English and Marathi content are stored independently.
- [ ] With Material and Without Material are represented correctly.
- [ ] Admin CRUD endpoints work with server-side validation.
- [ ] Public endpoints return only published and active services.
- [ ] Draft, publish, unpublish, and archive behavior is correct.
- [ ] Event-type filtering works.
- [ ] Search, sorting, and pagination work safely.
- [ ] Image upload and replacement are handled safely.
- [ ] Prices and service claims are never invented.
- [ ] Admin authentication and permissions are enforced.
- [ ] Historical booking and quotation information is protected from later service edits.
- [ ] Error responses are consistent.
- [ ] Automated tests pass.
- [ ] API documentation is updated.
- [ ] Frontend integration is verified in English and Marathi.
24. Definition of Done
- Models, routes, controllers, services, validators, and middleware are implemented.
- Endpoints follow existing backend conventions.
- Protected endpoints enforce authentication and permissions.
- Public endpoints expose only approved public content.
- English and Marathi data handling is tested.
- Image upload success and failure cases are tested.
- Publication and archive workflows are tested.
- Historical booking and quotation references remain valid.
- API tests pass.
- No secrets are committed to source control.
- Environment variables are documented.
- Changes are reviewed and merged through the project's Git workflow.
25. Pending Business Owner Decisions
Confirm these details before final production behavior is fixed:
1. Are the only service arrangements With Material and Without Material, or should additional service types be supported?
2. What exact English and Marathi descriptions should be used for each service?
3. Which event types should be shown initially?
4. Should event types be editable by administrators?
5. Should service prices be displayed publicly, or shared only through quotations?
6. Which images should represent each service?
7. Are English and Marathi descriptions both mandatory before publication?
8. Should services support event-specific or seasonal availability labels?
9. Should publishing require a second administrator's approval?
10. Should a service detail page have its own public URL?
11. What should happen to existing bookings when a service is archived?
12. Which service fields should be included in a booking or quotation snapshot?
Do not assume answers to these questions. Use configurable defaults and obtain business owner approval.
End of Document