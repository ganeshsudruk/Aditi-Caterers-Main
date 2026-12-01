08. Gallery API Requirements
1. Document Information
Item	Details
Document Name	Gallery API Requirements
File Name	08-gallery-api.md
Module	Backend – Gallery Management
Project	Aditi Caterers Website
Backend	Node.js, Express.js, MongoDB, Mongoose
Image Storage	Cloudinary or another approved cloud image-storage provider
API Format	REST API with JSON responses
Languages	English and Marathi


2. Purpose
This document defines the backend requirements for managing gallery images displayed on the Aditi Caterers public website.

The Gallery API must allow authorized administrators to upload, organize, update, publish, archive, and delete gallery images. Public website visitors must be able to view only active and published gallery items.

All gallery records must be stored in MongoDB. Image files must be stored in the configured cloud image-storage provider. The application must not use hardcoded or localStorage-based mock gallery data.
3. Scope
3.1 Included
- Gallery image creation and upload.
- Image metadata management.
- English and Marathi titles, captions, and alternative text.
- Gallery categories and category filtering.
- Public gallery listing and image details.
- Admin gallery listing and management.
- Publish and unpublish controls.
- Image replacement and removal.
- Archive and restore functionality.
- Display ordering and featured images.
- Pagination, filtering, and search.
- Image validation and storage cleanup.
- Authentication, authorization, and API error handling.
3.2 Not Included
- Automatic creation of event descriptions or customer identities.
- Automatic publishing immediately after upload.
- Image editing or advanced photo-retouching tools.
- Public visitor image uploads.
- Automatic social-media posting.
4. Business Rules
1. Only authenticated and authorized administrators can manage gallery records.
2. Newly uploaded gallery items must remain unpublished until an administrator publishes them.
3. Public APIs must return only active and published gallery items.
4. Archived, deleted, draft, and unpublished items must never appear in public gallery responses.
5. An image must have a valid storage URL and storage identifier before it can be published.
6. English and Marathi content must be supported. If one language is missing, follow the project's approved fallback rule; do not invent translations.
7. Event names, dates, locations, customer names, and descriptions must be entered or approved by the business owner. Do not generate or assume these details.
8. Administrators must confirm that the business has permission to publish each image, especially images containing identifiable people or children.
9. Do not expose private customer contact details or other unnecessary personal information in public gallery data.
10. Deleting a gallery record must not break historical booking or quotation records.
11. Image replacement must preserve the existing gallery record and its metadata unless the administrator explicitly changes those fields.
12. Reordering gallery items must be handled by a dedicated, validated operation.
13. Public gallery results must be served from MongoDB-backed API data, not hardcoded frontend arrays or localStorage.
5. Gallery Data Model
Create a Mongoose model named Gallery or GalleryItem.
5.1 Suggested Schema
{
  title: {
    en: { type: String, trim: true },
    mr: { type: String, trim: true }
  },
  caption: {
    en: { type: String, trim: true },
    mr: { type: String, trim: true }
  },
  altText: {
    en: { type: String, trim: true },
    mr: { type: String, trim: true }
  },
  image: {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    width: Number,
    height: Number,
    format: String,
    bytes: Number
  },
  category: {
    type: String,
    required: true,
    enum: [
      "wedding",
      "birthday",
      "engagement",
      "corporate",
      "festival",
      "other"
    ]
  },
  eventDate: Date,
  locationLabel: {
    en: String,
    mr: String
  },
  isFeatured: { type: Boolean, default: false },
  status: {
    type: String,
    enum: ["draft", "published", "archived"],
    default: "draft"
  },
  isActive: { type: Boolean, default: true },
  displayOrder: { type: Number, default: 0 },
  publishedAt: Date,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin"
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin"
  },
  archivedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
The schema is a starting specification. Align field names and references with the existing project conventions before implementation.
5.2 Schema Notes
- title, caption, and altText support English (en) and Marathi (mr).
- image.url stores the secure image URL returned by the storage provider.
- image.publicId stores the provider identifier required for replacement or deletion.
- category must use validated category values. If custom categories are needed later, implement a separate category-management feature rather than accepting arbitrary values.
- eventDate is optional. Do not require or assume an event date.
- locationLabel is optional and must not contain private addresses.
- isFeatured controls featured placement; it does not override publication status.
- status controls the content lifecycle.
- isActive provides an additional safety switch. Public APIs must require both status === "published" and isActive === true.
- displayOrder controls the display sequence.
- createdBy and updatedBy support administrative traceability.
6. Gallery Categories
Use these initial category keys:
Key	English Label	Marathi Label
wedding	Wedding	लग्न
birthday	Birthday	वाढदिवस
engagement	Engagement	साखरपुडा
corporate	Corporate Events	कॉर्पोरेट कार्यक्रम
festival	Festival	सण-उत्सव
other	Other Events	इतर कार्यक्रम


The frontend may display translated labels, but the API should store stable category keys. The business owner must approve the final category list before production.
7. Image Upload Requirements
7.1 Storage
- Use the project's configured Cloudinary account or another approved cloud image-storage provider.
- Store the secure image URL and provider public identifier in MongoDB.
- Do not store image binary data directly in MongoDB.
- Keep storage credentials in environment variables.
- Never expose storage secrets in frontend code or API responses.
7.2 Upload Validation
The backend must validate:
- File presence.
- Allowed image MIME types and actual file content.
- Maximum file size configured through environment or application settings.
- Valid image dimensions where required.
- Upload authorization.
- Safe handling of file names and metadata.
Allow only approved image formats, for example JPEG, PNG, and WebP. SVG uploads should be disabled unless a secure sanitization process is deliberately implemented.

Return a clear validation error for unsupported formats or oversized files. Do not trust the filename extension alone.
7.3 Image Processing
- Use optimized delivery formats where supported.
- Generate responsive thumbnail and display-size transformations where appropriate.
- Preserve the original image in the storage provider if required by the project.
- Avoid loading full-resolution originals for gallery thumbnails.
- Provide a fallback image in the frontend if an image cannot load.
7.4 Replace and Delete Storage Files
- When replacing an image, upload and validate the new image first.
- Update the MongoDB record only after the new upload succeeds.
- Delete the previous storage asset after the database update succeeds.
- If the database update fails, clean up the newly uploaded asset where possible.
- When permanently deleting a gallery item, remove its stored image asset after confirming the record can be deleted.
- Archiving must not delete the stored image.
- Handle storage-provider failures without leaving the gallery record in an inconsistent state. Log cleanup failures for administrator or developer review.
8. API Base Path
Use the following base path:
/api/gallery
All routes must follow the existing backend route naming and response conventions.
9. Public Gallery APIs
Public endpoints must not require admin authentication.
9.1 Get Published Gallery Items
Endpoint
GET /api/gallery
Purpose

Return active and published gallery items for the public website.

Query Parameters
Parameter	Type	Description
page	Number	Page number; default 1
limit	Number	Records per page; apply a safe maximum
category	String	Filter by category key
featured	Boolean	Return featured items only when true
search	String	Search approved public title or caption fields
sort	String	Supported sort option, such as newest or order
lang	String	Requested language: en or mr


Required Database Filter
{
  status: "published",
  isActive: true
}
Example Response
{
  "success": true,
  "message": "Gallery items fetched successfully",
  "data": [
    {
      "_id": "galleryItemId",
      "title": {
        "en": "Wedding Event",
        "mr": "लग्न समारंभ"
      },
      "caption": {
        "en": "Approved gallery caption",
        "mr": "मंजूर गॅलरी वर्णन"
      },
      "altText": {
        "en": "Catering arrangement at an event",
        "mr": "कार्यक्रमातील केटरिंग व्यवस्था"
      },
      "image": {
        "url": "https://example.com/image.webp",
        "width": 1200,
        "height": 800
      },
      "category": "wedding",
      "isFeatured": false,
      "displayOrder": 1,
      "publishedAt": "2026-01-01T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 12,
    "totalItems": 1,
    "totalPages": 1
  }
}
The example values are illustrative only. Do not seed production content with these sample details.

Rules
- Exclude publicId, admin IDs, internal audit details, and private metadata from public responses.
- Validate category, language, page, limit, and sort values.
- Apply pagination to prevent excessive database responses.
- Use a safe maximum page size configured by the backend.
- Do not return drafts, archived items, inactive items, or unpublished items.
9.2 Get Gallery Item Details
Endpoint
GET /api/gallery/:id
Purpose

Return one published gallery item by ID.

Rules
- Validate MongoDB ObjectId.
- Return only active, published items.
- Return 404 if the item does not exist or is not publicly available.
- Do not reveal whether a hidden item exists.
9.3 Get Gallery Categories
Endpoint
GET /api/gallery/categories
Purpose

Return the approved category keys and translated labels for public filters.

Rules
- Return only categories supported by the application.
- Category counts, if provided, must count only active and published gallery items.
- Do not expose unpublished item counts.
10. Admin Gallery APIs
All admin routes must require a valid admin JWT and the appropriate permission.
10.1 Create Gallery Item
Endpoint
POST /api/gallery/admin
Content Type
multipart/form-data
Fields
- image – required image file.
- title.en, title.mr – optional or required according to approved content policy.
- caption.en, caption.mr – optional.
- altText.en, altText.mr – provide meaningful accessibility text.
- category – required valid category key.
- eventDate – optional.
- locationLabel.en, locationLabel.mr – optional.
- isFeatured – optional boolean.
- displayOrder – optional number.
- status – default to draft; publishing must be an explicit authorized action.
Rules
1. Authenticate and authorize the administrator.
2. Validate all text, enum, date, and boolean fields.
3. Validate and upload the image.
4. Save the gallery document with the returned storage metadata.
5. Record the creating administrator.
6. Return the created item using the admin response shape.
7. If the database save fails after upload, attempt to remove the uploaded asset.
10.2 Get All Gallery Items (Admin)
Endpoint
GET /api/gallery/admin
Purpose

Return gallery items for the admin management screen.

Query Parameters
- page
- limit
- search
- category
- status
- featured
- sort
- fromDate
- toDate
Rules
- Include draft, published, and archived records according to selected filters.
- Default to excluding permanently deleted records.
- Return status, storage metadata needed for management, timestamps, and display order.
- Never return storage credentials.
10.3 Get Admin Gallery Item Details
Endpoint
GET /api/gallery/admin/:id
Purpose

Return complete editable details for one gallery item.

Rules
- Require admin authentication and permission.
- Validate the ID.
- Include fields needed by the edit form.
- Do not expose secrets or unrelated customer data.
10.4 Update Gallery Item
Endpoint
PUT /api/gallery/admin/:id
Content Type

Use multipart/form-data when an image is being replaced; JSON may be used for metadata-only updates if consistent with the project API conventions.

Updatable Fields
- English and Marathi title.
- English and Marathi caption.
- English and Marathi alt text.
- Category.
- Event date.
- Location label.
- Featured status.
- Display order.
Rules
- Validate the ID and every supplied field.
- Support partial updates only if the route's documented behavior is clear.
- Do not silently clear omitted fields.
- Keep the existing image when no replacement image is supplied.
- Record the updating administrator.
- Do not allow an ordinary metadata update to bypass publish/unpublish permissions.
- Preserve existing values if a field is omitted.
10.5 Replace Gallery Image
Endpoint
PATCH /api/gallery/admin/:id/image
Content Type
multipart/form-data
Rules
- Require a new valid image.
- Upload the replacement before updating the record.
- Keep the existing image if upload fails.
- Update the image URL and storage identifier after successful upload.
- Remove the previous storage asset only after the database update succeeds.
- Keep all other gallery metadata unchanged.
10.6 Publish Gallery Item
Endpoint
PATCH /api/gallery/admin/:id/publish
Rules
- Require publish permission.
- Confirm that a valid image exists.
- Confirm that required publication fields and owner-approved content are present.
- Set status to published, isActive to true, and publishedAt to the current server timestamp.
- Do not publish archived items without an explicit restore step.
- Return the updated item.
10.7 Unpublish Gallery Item
Endpoint
PATCH /api/gallery/admin/:id/unpublish
Rules
- Set status to draft or the project's approved unpublished state.
- Remove the item from all public API results immediately.
- Preserve image and metadata.
- Record the updating administrator.
10.8 Archive Gallery Item
Endpoint
PATCH /api/gallery/admin/:id/archive
Rules
- Set status to archived, isActive to false, and archivedAt to the current timestamp.
- Keep the image in storage.
- Remove the item from public responses.
- Preserve the record for possible restoration.
10.9 Restore Archived Item
Endpoint
PATCH /api/gallery/admin/:id/restore
Rules
- Restore the item to draft and isActive: true by default.
- Do not automatically publish a restored item.
- Require a separate publish action to make it public.
- Clear archivedAt where appropriate.
10.10 Permanently Delete Gallery Item
Endpoint
DELETE /api/gallery/admin/:id
Rules
- Require a stronger delete permission if the project supports permission levels.
- Prefer archive for normal removal from the website.
- Ask for explicit confirmation in the admin UI.
- Delete the MongoDB record and its stored image only after validation and authorization.
- If storage deletion fails, log the failure and provide a safe retry or cleanup process.
- Never allow a public visitor to delete gallery content.
10.11 Reorder Gallery Items
Endpoint
PATCH /api/gallery/admin/reorder
Example Request
{
  "items": [
    { "id": "galleryIdOne", "displayOrder": 1 },
    { "id": "galleryIdTwo", "displayOrder": 2 }
  ]
}
Rules
- Validate that each ID exists and is eligible for reordering.
- Validate that display-order values are valid numbers.
- Prevent unauthorized updates to records outside the administrator's permitted scope.
- Apply updates consistently, preferably using a MongoDB bulk operation or transaction where supported.
- Return the updated ordering.
11. Admin Permissions
Use the existing admin authentication and role/permission system.

Suggested permissions:
Permission	Purpose
gallery.read	View gallery records in admin
gallery.create	Upload and create gallery items
gallery.update	Edit gallery metadata
gallery.publish	Publish and unpublish items
gallery.archive	Archive and restore items
gallery.delete	Permanently delete items
gallery.reorder	Change display order


If the project uses a simpler role model, map these actions to the existing roles without creating a conflicting second authorization system.
12. Language Handling
- Store English and Marathi values in structured fields.
- Accept lang=en or lang=mr for public requests where language-specific output is useful.
- The API may return both language values or a resolved display value, depending on existing frontend conventions.
- Keep stable category keys independent of language.
- Do not automatically translate business-sensitive claims, event details, or customer names without review.
- Ensure Marathi Unicode text is stored and returned correctly.
- Admin forms must allow administrators to enter and edit both languages.
13. Search, Filtering, Sorting, and Pagination
Search
Search only approved public-facing text fields, such as title and caption. Escape or safely construct search expressions to prevent regular-expression abuse.
Filtering
Support:
- Category.
- Publication status in admin.
- Featured status.
- Optional event-date range in admin.
Sorting
Support validated options:
- newest: newest created or published items first, according to the selected documented behavior.
- oldest: oldest first.
- order: ascending displayOrder, with a deterministic secondary sort.
- featured: featured items first, then display order.
Do not accept arbitrary MongoDB field names or sort expressions from the request.
Pagination
- Default page: 1.
- Default page size: configured by backend.
- Enforce a maximum page size.
- Return total item count and total pages.
- Validate invalid or negative pagination values.
14. Validation Requirements
Validate all incoming data on the backend, even when the frontend also validates it.
- MongoDB ObjectIds.
- Required image file.
- Image MIME type and file content.
- Maximum file size.
- Category enum.
- Text length limits.
- Boolean fields.
- Numeric display order.
- Date format and valid date values.
- Language keys.
- Status transitions.
- Search and sort parameters.
- Admin authorization.
Trim text fields and reject invalid or unexpected properties where appropriate.
15. Security Requirements
- Protect all admin endpoints with JWT authentication.
- Enforce role/permission checks on every admin operation.
- Validate uploads by actual content, not just extension.
- Apply upload size limits and rate limiting.
- Prevent NoSQL injection and unsafe query construction.
- Sanitize or safely render user-entered captions and descriptions.
- Keep storage API credentials in backend environment variables.
- Use HTTPS in production.
- Do not expose internal storage identifiers in public responses.
- Do not expose stack traces or secrets in API error responses.
- Log administrative actions without logging tokens or credentials.
- Ensure CORS is configured for approved frontend origins.
16. Suggested Backend Folder Structure
backend/
├── controllers/
│   └── galleryController.js
├── models/
│   └── Gallery.js
├── routes/
│   └── galleryRoutes.js
├── middleware/
│   ├── authMiddleware.js
│   ├── permissionMiddleware.js
│   └── uploadMiddleware.js
├── services/
│   └── galleryStorageService.js
├── validators/
│   └── galleryValidator.js
├── utils/
│   └── apiResponse.js
└── config/
    └── cloudinary.js
Adapt this structure to the existing backend rather than duplicating already implemented middleware or configuration.
17. Environment Variables
Example names:
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
GALLERY_MAX_FILE_SIZE=
- Keep the actual values only in the backend environment.
- Add variable names, not secret values, to .env.example.
- Never commit real credentials to Git.
- Confirm production environment variables are configured before enabling uploads.
18. API Response and Error Handling
Use a consistent response format across the project.

Success example
{
  "success": true,
  "message": "Gallery item created successfully",
  "data": {}
}
Error example
{
  "success": false,
  "message": "Invalid image file",
  "errors": [
    {
      "field": "image",
      "message": "Only approved image formats are allowed"
    }
  ]
}
Suggested HTTP status codes:
Status	Use
200	Successful fetch or update
201	Gallery item created
400	Invalid request or validation error
401	Missing or invalid authentication
403	Authenticated but not authorized
404	Gallery item not found or not publicly available
409	Conflicting state transition or duplicate constraint
413	Uploaded file is too large
415	Unsupported media type
429	Rate limit exceeded
500	Unexpected server error
502 or 503	Storage provider unavailable, if applicable


Do not return raw internal exceptions to the client. Log sufficient diagnostic information on the server.
19. Database Indexes and Performance
Consider indexes for common query patterns:
gallerySchema.index({ status: 1, isActive: 1, displayOrder: 1 });
gallerySchema.index({ category: 1, status: 1, isActive: 1 });
gallerySchema.index({ isFeatured: 1, status: 1, isActive: 1 });
gallerySchema.index({ publishedAt: -1 });
gallerySchema.index({ createdAt: -1 });
- Confirm indexes against actual query patterns before deployment.
- Avoid returning full admin-only metadata from public endpoints.
- Use pagination and image transformations.
- Avoid loading every gallery record at once.
- Use stable sorting to prevent items moving unpredictably between pages.
20. Frontend Integration Requirements
Public Website
The public gallery page must:
- Fetch items from GET /api/gallery.
- Display only published items returned by the backend.
- Support category filters.
- Support English and Marathi display.
- Show optimized thumbnails.
- Open a larger image or lightbox when the user selects an item, if the frontend design includes this behavior.
- Show a loading state, empty state, and error state.
- Use pagination or a controlled load-more pattern.
- Provide meaningful image alt text.
- Never display unpublished or archived items from local mock data.
Admin Panel
The admin gallery page must:
- Fetch records from the admin list API.
- Support image upload and preview.
- Support metadata entry in English and Marathi.
- Support category selection.
- Show draft, published, and archived status clearly.
- Provide edit, publish, unpublish, archive, restore, reorder, and delete actions according to permissions.
- Confirm destructive actions.
- Show upload progress and clear validation errors.
- Refresh the list after successful mutations.
- Use backend data as the source of truth.
21. Accessibility and Privacy
- Every public image must have meaningful alt text in the selected language where available.
- Avoid using filenames as alt text.
- Do not publish private event details or customer contact information.
- Obtain permission before publishing identifiable event photographs.
- Take extra care with photographs of children; publish only when the business has appropriate permission.
- Do not infer or label people's identities, relationships, or personal details.
- Provide a way for the business owner to request removal of an image from the public gallery.
22. Logging and Audit History
Record important administrative actions:
- Gallery item created.
- Metadata updated.
- Image replaced.
- Item published or unpublished.
- Item archived or restored.
- Item reordered.
- Item permanently deleted.
Where the project has an audit-log module, integrate with it. Otherwise, store only the minimum audit fields needed, such as administrator ID and timestamps. Do not log authentication tokens, storage secrets, or unnecessary personal information.
23. Testing Requirements
Unit Tests
- Gallery schema validation.
- Category validation.
- Status transition rules.
- Upload validation.
- Language field handling.
- Public response field filtering.
API Integration Tests
- Public listing returns only published active items.
- Public details do not expose draft or archived records.
- Admin routes reject unauthenticated requests.
- Permission checks work for each administrative action.
- Valid image upload creates a gallery record.
- Invalid and oversized uploads are rejected.
- Metadata updates preserve omitted fields.
- Image replacement preserves metadata.
- Failed image upload does not replace the existing image.
- Publish, unpublish, archive, and restore behave correctly.
- Reordering validates all supplied IDs.
- Pagination, search, and category filters work.
- Storage-provider failures are handled safely.
- Public responses do not expose internal storage identifiers or admin metadata.
Frontend Verification
- Gallery data loads from the backend.
- English and Marathi content display correctly.
- Category filters work.
- Loading, empty, and error states display correctly.
- Admin upload, edit, publish, archive, restore, and delete flows work.
- No localStorage mock gallery data is displayed.
24. Acceptance Criteria
The Gallery API is complete when:
- [ ] Gallery images and metadata are stored using MongoDB and approved cloud storage.
- [ ] Admins can create gallery items with validated image uploads.
- [ ] English and Marathi content fields are supported.
- [ ] Categories are validated and filterable.
- [ ] Public APIs return only published and active gallery items.
- [ ] Admin APIs support listing, details, creation, editing, and image replacement.
- [ ] Publish and unpublish operations work correctly.
- [ ] Archive and restore operations preserve image files.
- [ ] Permanent deletion is protected by authorization and confirmation.
- [ ] Display ordering works correctly.
- [ ] Search, filters, sorting, and pagination work.
- [ ] Upload validation and storage failure handling are implemented.
- [ ] Public responses exclude private and internal fields.
- [ ] Authentication and permissions protect every admin endpoint.
- [ ] API tests cover the main success and failure scenarios.
- [ ] Public and admin frontend screens use backend data only.
- [ ] Image publication follows the business's permission and privacy requirements.
25. Definition of Done
- Mongoose model and indexes are implemented.
- Gallery storage service is configured securely.
- Public and admin routes are implemented.
- Authentication and permission middleware are applied.
- Request validation and consistent error handling are implemented.
- Image upload, replacement, archive, restore, and deletion flows are tested.
- English and Marathi fields are verified.
- Frontend integration is completed.
- No production secrets or mock gallery content are committed.
- API documentation and environment variable examples are updated.
26. Pending Business Owner Decisions
Confirm these items before production:
1. Final approved gallery categories.
2. Maximum image file size and accepted formats.
3. Whether event date and public location labels should be displayed.
4. Whether gallery captions and titles are mandatory in both languages.
5. Whether featured images appear on the home page.
6. Whether archived items should be restorable by all admins or only selected roles.
7. Who is authorized to publish and permanently delete gallery images.
8. The image publication consent and removal-request process.
9. Cloud image-storage account and production configuration.
Do not assume answers to these questions. Keep configurable values in backend settings where practical and obtain owner approval for business-facing content and policies.