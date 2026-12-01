07 - Packages API Requirements
1. Document Information
Item	Details
Project	Aditi Caterers Website
Module	Backend - Packages API
File	07-packages-api.md
Backend	Node.js, Express.js, MongoDB, Mongoose
Frontend	React, Bootstrap 5
API Style	REST API
Languages	English and Marathi


2. Purpose
The Packages API manages catering packages displayed on the Aditi Caterers website. Authorized administrators can create, edit, publish, unpublish, reorder, and archive packages. Public visitors can view approved packages and submit an enquiry.

Initial business information supplied for this project:
- A package for 100 people at ₹10,000 has been described as including 1 bhaji, bhat, and chapati or puri.
- Higher indicative tiers of ₹20,000 and ₹30,000+ may include additional menu items as the price increases.
These are initial inputs, not complete final commercial offers. The business owner must confirm exact inclusions, quantities, serving conditions, taxes, and terms before publication. Do not invent missing details.
3. Scope
3.1 Included
1. Package data model.
2. English and Marathi package names and descriptions.
3. Guest-count range or package capacity.
4. Price and currency management.
5. Menu inclusions and optional alternatives.
6. Optional service-type and event-type associations.
7. Package images.
8. Draft, published, inactive, and archived states.
9. Public package listing and detail APIs.
10. Admin package CRUD APIs.
11. Search, filtering, sorting, and pagination.
12. Package enquiry integration.
13. Validation, security, audit history, and testing.
3.2 Not Included Unless Separately Approved
- Online payment or checkout.
- Automatic booking confirmation or date availability checks.
- Inventory or ingredient stock calculations.
- Automatic food quantity calculations.
- Assumed tax, discount, delivery, transport, or staff charge calculations.
- Dynamic price negotiation.
These require separate requirements and business approval.
4. Business Rules
1. Only packages approved by the business owner may be published.
2. Public endpoints return only published, active, non-deleted packages.
3. Admin users may view drafts and archived packages according to permissions.
4. Store English and Marathi content independently.
5. Do not automatically translate and publish package descriptions.
6. Package prices must be supplied and approved by the owner.
7. Store prices as numeric values and currency separately.
8. The 100-person ₹10,000 package is an initial supplied example. Confirm exact menu and conditions before publication.
9. The ₹20,000 and ₹30,000+ tiers are indicative until exact prices and inclusions are approved.
10. Do not assume a package is available for every event, date, guest count, or service type.
11. A package enquiry is not a confirmed booking and does not reserve a date.
12. Quotation issuance or acceptance must not automatically confirm a booking.
13. Package updates must not silently modify issued quotations or historical bookings. Preserve snapshots in those modules.
14. Package inclusions should reference approved menu items where possible.
15. If a referenced menu item is archived, preserve historical snapshots and apply the configured publication policy.
16. Do not publish unverified ingredient, allergen, dietary, quantity, or food-quality claims.
17. Taxes, discounts, additional charges, and terms must be explicitly configured and approved.
18. Clearly label a displayed price as fixed, starting-from, or indicative. The owner must choose the label.
19. Guest count must be explicit; never infer it from the price.
5. Package Data Model
Create a Mongoose model named Package.
5.1 Suggested Schema
{
  name: {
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
  guestCount: {
    min: { type: Number, min: 1 },
    max: { type: Number, min: 1 },
    label: {
      en: { type: String, default: "" },
      mr: { type: String, default: "" }
    }
  },
  pricing: {
    amount: { type: Number, min: 0 },
    currency: { type: String, default: "INR" },
    priceType: {
      type: String,
      enum: ["fixed", "starting_from", "indicative"],
      default: "fixed"
    },
    displayLabel: {
      en: { type: String, default: "" },
      mr: { type: String, default: "" }
    }
  },
  menuItems: [{
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MenuItem"
    },
    nameSnapshot: {
      en: { type: String, default: "" },
      mr: { type: String, default: "" }
    },
    descriptionSnapshot: {
      en: { type: String, default: "" },
      mr: { type: String, default: "" }
    },
    quantity: {
      value: { type: Number, min: 0 },
      unit: { type: String, default: "" }
    },
    displayOrder: { type: Number, default: 0 }
  }],
  serviceTypes: [{
    type: String,
    enum: ["with_material", "without_material"]
  }],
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
  terms: {
    en: { type: String, default: "" },
    mr: { type: String, default: "" }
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
- Align this suggested schema with existing project conventions.
- Confirm whether guest count is an exact number or a minimum/maximum range.
- Do not default every package to 100 guests.
- Reference the existing MenuItem model; do not duplicate menu records.
- Store approved name/description snapshots for historical quotations and bookings.
- If quantities are not confirmed, omit them.
- If chapati or puri is a customer choice, represent it as a choice group only after the owner confirms the selection rule.
- serviceTypes and eventTypes are optional if packages are not restricted by them.
- Do not assume every package supports both With Material and Without Material.
- Use Mongoose timestamps where appropriate.
- Generate unique slugs on the server and keep published slugs stable.
- Do not hard-delete records referenced by quotations or historical bookings.
6. Package Menu Inclusion Structure
When the owner confirms that a customer chooses one option from alternatives, support a structure such as:
{
  groupName: {
    en: "Bread option",
    mr: "पोळीचा पर्याय"
  },
  selectionType: "one",
  options: [
    {
      menuItem: "MENU_ITEM_ID_1",
      nameSnapshot: { en: "Chapati", mr: "चपाती" }
    },
    {
      menuItem: "MENU_ITEM_ID_2",
      nameSnapshot: { en: "Puri", mr: "पुरी" }
    }
  ],
  required: true
}
Rules:
- Do not create choice groups unless the owner confirms the selection rule.
- Validate every referenced menu item.
- Preserve snapshots for historical records.
- Do not assume quantities, serving sizes, or per-person portions.
- Do not infer ingredients or dietary labels.
- Confirm whether the public package shows item names only or descriptions too.
7. API Base URL and Response Format
Use the existing API base URL, for example /api/v1.
7.1 Success Response
{
  "success": true,
  "message": "Packages fetched successfully",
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
      "field": "pricing.amount",
      "message": "A valid approved package price is required"
    }
  ]
}
Do not expose stack traces, database details, secrets, tokens, or internal implementation details.
8. Public Package APIs
Public endpoints return only packages with status: "published", isActive: true, and deletedAt: null.
8.1 Get All Public Packages
Endpoint: GET /api/v1/public/packages

Optional query parameters:
Parameter	Type	Purpose
minGuests	number	Filter by minimum supported guest count
maxGuests	number	Filter by maximum supported guest count
serviceType	string	Filter by approved service type
eventType	string	Filter by approved event type
featured	boolean	Return featured packages only
search	string	Search English and Marathi content
page	number	Page number
limit	number	Records per page
sort	string	Approved sort key
lang	en or mr	Preferred language


Requirements:
- Validate and normalize all query parameters.
- Guest filters must use numeric values and must not infer unsupported capacity.
- Return only packages with approved guest-count data when applying guest filters.
- Include public menu-inclusion snapshots.
- Display prices according to the stored price type and approved label.
- Do not expose admin notes or audit metadata.
- Do not imply availability for a specific date.
8.2 Get Public Package Details
Endpoint: GET /api/v1/public/packages/:slug
- Validate the slug.
- Return 404 for missing, unpublished, inactive, archived, or deleted packages.
- Return bilingual package content.
- Return approved guest-count and pricing information.
- Return approved menu inclusions and image details.
- Exclude creator IDs and admin-only fields.
8.3 Get Featured Packages
Endpoint: GET /api/v1/public/packages/featured

Optional; the general listing endpoint may instead support featured=true.

Return only published, active, non-deleted packages with isFeatured: true, using configured limits and stable ordering.
9. Admin Package APIs
All admin endpoints require JWT authentication and the appropriate package-management permission.
9.1 Create Package
Endpoint: POST /api/v1/admin/packages

Create a new package in draft status.

Example request:
{
  "name": {
    "en": "Package for 100 People",
    "mr": "१०० लोकांसाठी पॅकेज"
  },
  "shortDescription": { "en": "", "mr": "" },
  "description": { "en": "", "mr": "" },
  "guestCount": { "min": 100, "max": 100 },
  "pricing": {
    "amount": 10000,
    "currency": "INR",
    "priceType": "indicative"
  },
  "menuItems": [],
  "serviceTypes": [],
  "eventTypes": [],
  "displayOrder": 0,
  "isFeatured": false
}
This is illustrative and based on initial business information. Do not publish until the owner confirms guest-count rules, price type, menu inclusions, and terms.

Requirements:
- Validate bilingual names.
- Validate guest-count values and ensure minimum is not greater than maximum.
- Validate price and currency.
- Validate menu, service, and event references.
- Create as draft by default.
- Generate a unique slug on the server.
- Set creator/updater from the authenticated admin.
- Do not trust creator IDs or publication state supplied by the frontend.
9.2 Get Admin Packages
Endpoint: GET /api/v1/admin/packages

Support: search, status, isActive, isFeatured, minGuests, maxGuests, serviceType, eventType, page, limit, sort, and sortOrder.

Return drafts and archived packages only to authorized users. Validate filters and sort fields against allowlists, support pagination, and do not accept arbitrary MongoDB query objects.
9.3 Get Admin Package by ID
Endpoint: GET /api/v1/admin/packages/:id

Return the full editable record to an authorized administrator. Validate the ObjectId and return a consistent 404 when unavailable.
9.4 Update Package
Endpoint: PUT /api/v1/admin/packages/:id
- Validate all editable fields, references, choice groups, guest counts, and pricing.
- Update updatedBy from the authenticated admin.
- Disallow changes to protected fields.
- Do not silently regenerate a published slug.
- Apply the configured review/publishing policy after public content changes.
- Preserve historical quotation and booking snapshots.
- Updating a package must not modify an already issued quotation.
9.5 Delete or Archive Package
Endpoint: DELETE /api/v1/admin/packages/:id
- Prefer archive or soft delete.
- Check whether quotations or bookings reference the package.
- Do not physically delete a package needed by historical records.
- Record admin and timestamp.
- Archived packages must disappear from public endpoints.
- Return a clear conflict response if permanent deletion is unsafe.
9.6 Publish Package
Endpoint: PATCH /api/v1/admin/packages/:id/publish

Before publishing, validate:
- Required English and Marathi names.
- Required descriptions according to configured content policy.
- Approved guest-count information.
- Approved price and price type, if price is displayed.
- Valid menu references and approved inclusion data.
- Valid service/event associations, if used.
- Required image and terms, if configured.
On success, set status to published, set publishedAt, and record updatedBy. On failure, return field-level errors and keep the package unpublished.
9.7 Unpublish Package
Endpoint: PATCH /api/v1/admin/packages/:id/unpublish

Set the package to the configured unpublished state, normally draft. It must immediately disappear from public API responses.
9.8 Reorder Packages
Endpoint: PATCH /api/v1/admin/packages/reorder

Example request:
{
  "items": [
    { "id": "PACKAGE_ID_1", "displayOrder": 1 },
    { "id": "PACKAGE_ID_2", "displayOrder": 2 }
  ]
}
Validate IDs, reject duplicates and invalid order values, verify permission, and update records consistently.
10. Package Image Upload
Use the project's approved image provider, such as Cloudinary.
10.1 Upload Endpoint
Endpoint: POST /api/v1/admin/packages/upload-image
- Require authentication and package-edit permission.
- Accept only approved image MIME types.
- Verify actual file content, not just filename or browser MIME type.
- Enforce a configurable file-size limit.
- Generate safe storage names.
- Store secure URL and provider public ID.
- Return metadata required by the admin form.
- Keep provider credentials on the backend.
10.2 Replace or Remove Image
1. Upload and validate the new image.
2. Update the package record after successful upload.
3. Delete the previous remote image only after the database update succeeds.
4. Confirm the old image is not referenced elsewhere before deletion.
5. Handle provider and database failures safely.
Support English and Marathi alt text. Do not infer package inclusions or guarantees from an image.
11. Package and Menu Item Integration
1. Reuse the existing MenuItem model; do not create duplicate menu records.
2. Validate every menu item reference on create and update.
3. Newly published packages should use active, approved menu items unless the owner approves a documented exception.
4. Preserve item name and description snapshots for historical quotations and bookings.
5. If a menu item is archived, either keep the package published with its approved snapshot or require the administrator to update and republish it. The owner must select the policy.
6. Do not silently remove an item from a package.
7. Do not calculate package prices by summing menu-item prices unless a separate pricing rule is approved.
8. Do not infer quantities or servings from menu-item records.
12. Package and Service Integration
If packages are associated with services:
- Reuse existing service-type values from the Services API.
- Validate service-type values on the backend.
- Do not duplicate service records.
- Do not assume every package supports both With Material and Without Material.
- Do not make a package available for a service arrangement unless the owner approves it.
- Preserve selected package and service details in booking or quotation snapshots.
13. Package Enquiry Integration
Use the existing booking/enquiry API rather than creating a duplicate enquiry system.

The frontend may submit packageId with an enquiry request if the existing booking API supports it.

Validation and behavior:
- Validate the package ID.
- Confirm the package is published and active when accepting a new public enquiry.
- Store a snapshot of package name and displayed price at enquiry time if required by the booking module.
- Treat the request as an enquiry only.
- Do not reserve a date, confirm availability, or create a confirmed booking automatically.
- Never trust a price sent by the browser; retrieve approved package data on the backend.
- Authorized administrators should see the selected package in enquiry details.
- Display the enquiry-time snapshot even if the package is edited later.
14. Search, Filters, Sorting, and Pagination
14.1 Search
Search may include English and Marathi package names, descriptions, and approved menu-item snapshot names.
14.2 Filters
Support publication status, active state, featured state, guest-count range, service type, and event type where enabled.
14.3 Sorting
Allow only predefined keys such as createdAt, updatedAt, displayOrder, pricing.amount, name.en, and name.mr.
14.4 Pagination
Configure default page and page size, reject invalid or excessive values, return totalItems and totalPages, and enforce a maximum page size.
15. English and Marathi Language Support
1. Store package names, descriptions, labels, terms, and inclusion names in separate English and Marathi fields.
2. Admin screens must support language switching.
3. Editing one language must not overwrite the other.
4. Public responses must provide fields required by the frontend language selector.
5. Validate mandatory translations before publication.
6. Do not automatically translate and publish package content.
7. Use UTF-8 throughout the API and database.
8. Test Marathi text and search behavior.
9. Keep API error codes stable; frontend messages may be localized.
10. Confirm Marathi wording for package, guest-count, pricing, and serving labels with the owner.
16. Validation Requirements
Field	Validation
name.en	Required according to publication policy; trimmed string
name.mr	Required according to publication policy; trimmed string
slug	Server-generated or validated; unique; safe format
description.en	Optional string; length-limited
description.mr	Optional string; length-limited
guestCount.min	Optional positive integer
guestCount.max	Optional positive integer; must be >= minimum
pricing.amount	Optional finite non-negative number
pricing.currency	Approved currency code
pricing.priceType	Allowlisted value
menuItems	Array of valid references and approved snapshots
serviceTypes	Array of approved service-type values
eventTypes	Array of valid event-type references
displayOrder	Finite number within configured limits
isFeatured	Boolean
isActive	Boolean
status	Allowlisted state and permitted transition
Image URL	Valid provider URL or approved storage reference


Also trim strings, reject unexpected properties where practical, prevent mass assignment, limit array sizes, validate every reference, reject NaN and infinity, and never accept browser-supplied totals as trusted values. A missing price must not mean zero.
17. Authentication and Authorization
Public package read endpoints may be unauthenticated but must return only published, active, non-deleted packages.

Admin endpoints require a valid JWT, active admin account, and server-side permission checks.

Suggested permissions:
- packages.read
- packages.create
- packages.update
- packages.publish
- packages.archive
- packages.reorder
- packages.image.upload
Reuse the existing project role and permission system.
18. Security Requirements
- Validate and sanitize request data.
- Prevent NoSQL injection and mass assignment.
- Use allowlisted filters and sort keys.
- Apply rate limits to public search and upload endpoints as appropriate.
- Restrict image file types and size.
- Keep JWT and image-provider credentials in environment variables.
- Configure CORS for approved frontend origins.
- Use HTTPS in production.
- Never expose draft or archived packages publicly.
- Do not expose admin notes, creator IDs, or audit metadata publicly.
- Do not trust prices or totals sent by the browser.
- Log administrative changes without credentials or tokens.
- Apply CSRF protection if cookie-based authentication is used.
19. Database Indexes and Performance
Consider indexes for common query patterns:
packageSchema.index({
  status: 1,
  isActive: 1,
  deletedAt: 1,
  displayOrder: 1
});

packageSchema.index({ slug: 1 }, { unique: true });

packageSchema.index({
  isFeatured: 1,
  status: 1,
  isActive: 1
});

packageSchema.index({
  "guestCount.min": 1,
  "guestCount.max": 1
});
Add indexes based on real query patterns, avoid duplicates, select only required fields, use .lean() for read-only lists where appropriate, populate only required fields, and review performance with realistic data.
20. Suggested Backend Folder Structure
backend/
└── src/
    ├── models/
    │   └── Package.js
    ├── controllers/
    │   ├── publicPackageController.js
    │   └── adminPackageController.js
    ├── services/
    │   ├── packageService.js
    │   └── packageImageService.js
    ├── validators/
    │   └── packageValidator.js
    ├── routes/
    │   ├── publicPackageRoutes.js
    │   └── adminPackageRoutes.js
    ├── middleware/
    │   ├── authMiddleware.js
    │   ├── permissionMiddleware.js
    │   ├── uploadMiddleware.js
    │   └── errorMiddleware.js
    └── utils/
        ├── apiResponse.js
        ├── pagination.js
        └── slugGenerator.js
Adapt this to the existing backend and reuse shared models, middleware, utilities, and upload configuration.
21. Frontend Integration Requirements
The React admin package screen should be able to:
- Load packages with pagination.
- Search by English or Marathi name.
- Filter by status, active state, featured state, guest count, and service type where supported.
- Create and edit packages.
- Enter English and Marathi names, descriptions, and terms independently.
- Configure guest-count details.
- Enter an approved price and select its price type.
- Select menu items from the Menu API.
- Configure approved alternatives or choice groups if supported.
- Upload, preview, replace, and remove images.
- Save as draft, publish, unpublish, reorder, and archive according to permissions.
- Display field-level validation errors and loading, empty, success, and error states.
- Prevent duplicate submissions while a request is pending.
The public packages page should:
- Load published packages.
- Switch between English and Marathi.
- Display approved prices and price labels.
- Display guest-count details only when configured.
- Display approved menu inclusions and alternatives.
- Show package images and descriptions.
- Navigate to package details using a stable slug.
- Submit an enquiry through the existing enquiry API.
- Clearly state that an enquiry is not a booking confirmation.
- Show an empty state when no packages are published.
Use the existing Axios instance, API configuration, authentication context, and language context. Do not create duplicate global state systems.
22. Error Handling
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


Return useful messages without exposing sensitive implementation details.
23. Audit and Change History
Record:
- Package created or updated.
- Package published or unpublished.
- Package archived or reordered.
- Package image uploaded, replaced, or removed.
- Package price or inclusion changed.
At minimum, store actor and timestamp. For important changes, consider a safe before/after audit summary. Do not store secrets or unnecessary personal data.
24. Testing Requirements
24.1 Package Model and CRUD Tests
- Create a package with valid bilingual content.
- Reject missing required names.
- Reject invalid guest-count values and ranges.
- Reject invalid prices and price types.
- Reject invalid menu, service, and event references.
- Confirm new packages are drafts by default.
- Update English content without overwriting Marathi.
- Verify slug uniqueness and stability.
- Verify archive behavior preserves historical references.
24.2 Publication Tests
- Publish only when configured requirements are met.
- Reject publication when mandatory translations are missing.
- Reject publication with invalid menu references.
- Reject publication when required approved price or guest-count data is missing.
- Unpublish a package and verify it disappears from public results.
- Verify inactive and archived packages are not publicly accessible.
24.3 Public API Tests
- Return only published and active packages.
- Search English and Marathi content.
- Filter by guest-count range and service type where enabled.
- Return correct pagination metadata and only public fields.
- Display only approved pricing information.
- Return 404 for hidden package details.
24.4 Menu Integration Tests
- Validate menu-item references.
- Preserve menu-item snapshots.
- Handle archived menu items according to configured policy.
- Do not silently remove inclusions.
- Do not change issued quotation snapshots after menu edits.
24.5 Enquiry Integration Tests
- Accept an enquiry with a valid published package.
- Reject invalid package IDs.
- Do not trust client-supplied package prices.
- Preserve selected package snapshot when configured.
- Confirm an enquiry does not automatically confirm a booking.
24.6 Security Tests
- Reject unauthenticated admin requests.
- Reject users without required permissions.
- Reject mass-assignment attempts and unsafe query parameters.
- Verify unpublished data is not exposed publicly.
- Verify secrets and stack traces are not returned.
25. Acceptance Criteria
- [ ] Package model and APIs are implemented.
- [ ] English and Marathi content are stored independently.
- [ ] Guest-count data is validated and not assumed.
- [ ] Package prices and price labels are owner-approved.
- [ ] Menu inclusions use valid references and snapshots.
- [ ] Admin CRUD endpoints work with server-side validation.
- [ ] Public endpoints return only published and active packages.
- [ ] Draft, publish, unpublish, and archive workflows work.
- [ ] Search, filters, sorting, and pagination work safely.
- [ ] Package image upload and replacement are handled safely.
- [ ] Package enquiries use the existing booking/enquiry workflow.
- [ ] An enquiry does not automatically confirm a booking.
- [ ] Historical quotation and booking information is protected from later package edits.
- [ ] Authentication and permissions are enforced.
- [ ] Error responses are consistent.
- [ ] Automated tests pass.
- [ ] API documentation is updated.
- [ ] Frontend integration is verified in English and Marathi.
26. Definition of Done
- Package model, routes, controllers, services, validators, and middleware are implemented.
- Endpoints follow existing backend conventions.
- Protected endpoints enforce authentication and permissions.
- Public endpoints expose only approved public content.
- English and Marathi handling is tested.
- Guest-count and price validations are tested.
- Menu and service references are tested.
- Image upload success and failure cases are tested.
- Package enquiry integration is tested.
- Historical booking and quotation references remain valid.
- API tests pass.
- No secrets are committed to source control.
- Environment variables are documented.
- Changes are reviewed and merged through the project's Git workflow.
27. Pending Business Owner Decisions
Confirm before final production behavior is fixed:
1. Is the ₹10,000 package for exactly 100 people, or is 100 the minimum/maximum guest count?
2. Is the ₹10,000 price final and approved for public display?
3. Does the 100-person package include exactly 1 bhaji, bhat, and a choice of chapati or puri?
4. What are the exact inclusions and prices for the ₹20,000 and ₹30,000+ tiers?
5. Are prices fixed, starting-from prices, or indicative prices?
6. Are taxes, transport, service staff, utensils, or other charges included or quoted separately?
7. Which packages are available With Material, Without Material, or both?
8. Should package guest counts be exact numbers or ranges?
9. May customers select alternatives within a package?
10. Should packages be associated with specific event types?
11. Which package images and bilingual descriptions are approved?
12. What terms or limitations should appear with each package?
13. Should package publication require a second administrator's approval?
Do not assume answers. Keep unconfirmed details in draft status and obtain owner approval before publication.
End of Document