09. Awards Management Requirements
Project: Aditi Caterers Website
Folder: 03-admin-panel/
File: 09-awards-management.md
Module Route: /admin/awards
Frontend: React + Vite + Bootstrap 5
Backend: Node.js + Express.js
Database: MongoDB Atlas + Mongoose
Media Storage: Cloudinary
Authentication: JWT-based admin authentication
Languages: English and Marathi
1. Document Purpose
This document defines the complete functional, frontend, backend, database, security, and operational requirements for the Awards Management module of the Aditi Caterers Admin Panel.

The module allows authorized administrators to manage genuine awards, certificates, recognitions, and related photographs received by Aditi Caterers.

Administrators must be able to create award records, edit details, upload and manage media, preview public content, publish or unpublish awards, archive or restore records, and manage the display order.

Only approved and published award records may be displayed on the public website. All award records must be retrieved from the backend and MongoDB. The frontend must not display hardcoded, mock, or localStorage-based award records.

This document covers:
- Awards Management dashboard and summary cards.
- Award creation, viewing, editing, and deletion.
- Award certificates and photograph uploads.
- Publish, unpublish, archive, and restore workflows.
- Search, filters, sorting, and pagination.
- Public website integration.
- English and Marathi Admin Panel language support.
- MongoDB schema and indexes.
- Backend APIs, validation, and authorization.
- Cloudinary media handling.
- Audit history, error handling, and testing.
- Acceptance criteria and pending business decisions.
Award names, issuing organizations, dates, certificate details, and photographs must be genuine and approved by the business owner. Developers must never invent awards, certifications, or recognition claims.
2. Module Objectives
The system must:
1. Provide a centralized place to manage all business awards and recognitions.
2. Allow authorized admins to add and update award information.
3. Store award details in MongoDB through secured backend APIs.
4. Upload certificates and related photographs using the approved media-storage integration.
5. Allow admins to preview award content before publication.
6. Publish only owner-approved award information.
7. Remove unpublished or archived awards from public API responses.
8. Support independent Archive and Delete actions.
9. Provide search, filtering, sorting, and pagination.
10. Maintain English and Marathi translations for the Admin Panel interface.
11. Keep the public Awards page synchronized with published backend records.
12. Record important administrative actions for accountability.
13. Protect award-management operations using authentication and permissions.
14. Provide clear loading, empty, success, and error states.
3. Module Scope
3.1 Included Features
- Awards Management sidebar navigation.
- Awards dashboard and summary counts.
- Awards list/table.
- Add award.
- View award details.
- Edit award.
- Upload certificate image.
- Upload award/event photograph.
- Preview uploaded images.
- Replace or remove media.
- Search awards.
- Filter by status, category, organization, and date.
- Sorting and pagination.
- Save award as draft.
- Publish award.
- Unpublish award.
- Archive award.
- Restore archived award.
- Permanently delete award, if approved.
- Manage public display order.
- Public Awards API integration.
- English and Marathi UI translations.
- Role-based access control.
- Audit history.
- Backend validation and security.
- Responsive layout.
3.2 Not Included Unless Separately Approved
- Creating or generating award certificates.
- Automatic verification of award authenticity.
- Inventing award names, dates, or issuing organizations.
- Public users adding or editing awards.
- Automatic translation of official award titles or certificate content.
- Automatic award ranking or scoring.
- Social sharing integrations beyond existing website functionality.
- Award nomination or application workflows.
- Public customer accounts or login.
4. Technology Requirements
Technology	Purpose
React + Vite	Admin Panel user interface
Bootstrap 5	Layout, forms, tables, modals, and responsive UI
Bootstrap Icons	Consistent interface icons
Axios	Backend API communication
React Router	Admin module routing
Node.js	Backend runtime
Express.js	REST API routes and middleware
MongoDB Atlas	Persistent award records
Mongoose	Schema, model, and database operations
Cloudinary	Certificate and photograph storage
JWT authentication	Admin authentication
Role/permission middleware	Authorization
Centralized i18n system	English and Marathi UI


Use the project's existing compatible packages and shared utilities. Do not add duplicate libraries or a second authentication, API, upload, or translation architecture.
5. Admin Navigation and Access
5.1 Sidebar Navigation
Add an Awards Management item to the existing Admin Panel sidebar.
Property	Requirement
English Label	Awards Management
Marathi Label	पुरस्कार व्यवस्थापन
Suggested Icon	bi-award
Route	/admin/awards
Access	Authorized admin roles only


The navigation item must follow the existing sidebar design, active-route behavior, responsive menu behavior, and permission rules.
5.2 Route Protection
- Protect the route using the existing Admin authentication guard.
- Check the current admin's award permissions.
- Do not rely only on hiding the sidebar item.
- Backend APIs must independently enforce authentication and authorization.
- Users without permission must receive an access-denied page or message.
- Unauthenticated users must be redirected to the Admin login page according to the existing authentication flow.
5.3 Suggested Permissions
Use the project's established permission naming convention. Suggested identifiers:
- award.read
- award.create
- award.update
- award.publish
- award.unpublish
- award.archive
- award.restore
- award.delete
- award.manage-media
These identifiers are proposals. Final role mapping must be approved by the business owner.
6. Page Layout and Navigation Structure
The Awards Management page should contain:
1. Page heading and short description.
2. Add Award button.
3. Summary cards.
4. Search field.
5. Status filter.
6. Category filter, if categories are enabled.
7. Issuing organization filter, if useful.
8. Award date range filter.
9. Sorting controls.
10. Awards table or responsive list.
11. Pagination.
12. Row-level action menu.
13. Add/Edit form.
14. Award details view.
15. Public display preview.
16. Confirmation dialogs for sensitive actions.
Use the existing Admin Panel design system. Do not introduce a visually unrelated layout.
7. Awards Dashboard and Summary Cards
Display summary counts based on real database records.
Card	English	Marathi
Total Awards	Total Awards	एकूण पुरस्कार
Published	Published	प्रकाशित
Draft	Draft	मसुदा
Unpublished	Unpublished	अप्रकाशित
Archived	Archived	संग्रहित


7.1 Summary Requirements
- Fetch summary counts from a backend endpoint.
- Do not hardcode counts.
- Define clearly whether Total Awards includes archived records.
- Update counts after create, edit, publish, unpublish, archive, restore, or delete operations where applicable.
- Show skeleton/loading state while fetching.
- Show an error state if the summary request fails.
- Avoid displaying stale values after a successful mutation.
- Counts must follow the same status definitions used by the list API.
7.2 Summary API
Suggested endpoint:

GET /api/v1/admin/awards/stats

Suggested response:
{
  "success": true,
  "data": {
    "total": 0,
    "published": 0,
    "draft": 0,
    "unpublished": 0,
    "archived": 0
  }
}
The example values are structural placeholders, not actual business data.
8. Awards List and Table Requirements
8.1 Table Columns
Column	Description
Checkbox	Optional bulk-selection control, only if bulk actions are approved
Image	Award image or certificate thumbnail
Award Title	Official award name
Issuing Organization	Organization that issued the award
Award Date	Date received, if available
Category	Category, if configured
Status	Draft, Published, Unpublished, Archived
Display Order	Public display priority
Updated At	Last update timestamp
Actions	View, Edit, Publish/Unpublish, Archive/Restore, Delete


8.2 List Behavior
- Fetch records from the protected Admin API.
- Use server-side pagination for scalable data retrieval.
- Show a clear empty state if no awards exist.
- Do not insert sample or placeholder award records into the database.
- Show a placeholder thumbnail only when an actual image is not available.
- Display status with text as well as color.
- Refresh the list after successful create/update/status actions.
- Preserve active search and filters after returning from the details page where practical.
- Prevent repeated clicks while an action is processing.
- Display a useful error if the list request fails.
- Use stable record IDs as React keys.
8.3 Empty States
Examples:
- No awards have been added yet.
- No awards match your search.
- No published awards are available.
- No archived awards are available.
All empty-state text must be translated into English and Marathi.
9. Award Search Requirements
Provide a search field that can search relevant award fields.

Searchable fields may include:
- Award title in English.
- Award title in Marathi.
- Issuing organization.
- Description.
- Approved reference number, if one is introduced.
Requirements:
1. Trim leading and trailing spaces.
2. Support partial matching.
3. Use debouncing on the frontend.
4. Search must be performed through the backend.
5. Escape or safely handle user-provided search values.
6. Reset pagination when the search query changes.
7. Provide a clear-search control.
8. Preserve the selected language while searching.
9. Do not search private internal fields unnecessarily.
10. Filters and Sorting
10.1 Filters
Provide filters for:
- Status: All, Draft, Published, Unpublished, Archived.
- Award category, if categories are configured.
- Issuing organization.
- Award date range.
- Created date range, if required for administration.
The default list should exclude archived records unless the admin selects the Archived filter.
10.2 Sorting
Support sorting by:
- Award title.
- Award date.
- Created date.
- Updated date.
- Display order.
The default public order must use the explicit displayOrder field. Do not depend on database insertion order.
10.3 Filter Behavior
- Filters must work together.
- Provide a clear-filters action.
- Reset pagination when filters change.
- Validate date ranges.
- Use server-side filtering for database queries.
- Ensure the total count and pagination metadata reflect active filters.
11. Add Award Requirements
11.1 Add Award Action
The Add Award button must open the project's standard form page, modal, or drawer pattern.

Suggested route:

/admin/awards/new

Only admins with award.create permission may access this action.
11.2 Award Form Fields
Field	Required	Description
Award Title - English	Yes	Official award name
Award Title - Marathi	Optional	Approved Marathi display title
Issuing Organization	Yes	Organization/institution that issued the award
Award Date	Optional	Date received, if known
Category	Optional	Category selected from approved options
Description - English	Optional	Short award description
Description - Marathi	Optional	Approved Marathi description
Certificate Image	Optional	Certificate scan/photo
Award Photograph	Optional	Related award/event photograph
Image Alt Text - English	Recommended	Accessible image description
Image Alt Text - Marathi	Optional	Marathi accessible description
Display Order	Yes	Non-negative ordering value
Status	Yes	Draft by default; publishing requires permission


Required fields and optional fields must be confirmed with the business owner. Do not make unknown business information mandatory without approval.
11.3 Form Controls
- Award title input.
- Issuing organization input.
- Date picker.
- Category dropdown, if configured.
- English description textarea.
- Marathi description textarea.
- Certificate upload control.
- Award photograph upload control.
- Image preview.
- Alt text inputs.
- Display order input.
- Save as Draft button.
- Publish button, only for users with publish permission.
- Cancel button.
11.4 Form Validation
- Award title in English is required for initial record creation unless the owner approves another rule.
- Issuing organization is required before publication.
- Trim non-password text inputs.
- Validate maximum lengths.
- Validate date values.
- Reject invalid or future dates if the business rule disallows them; this rule needs owner confirmation.
- Display order must be a valid non-negative integer.
- Validate supported image formats.
- Validate file size on both client and server.
- Do not trust client-side validation alone.
- Show field-level error messages.
- Disable submit while saving.
- Preserve entered values when a request fails where practical.
- Do not submit duplicate requests from repeated button clicks.
11.5 Save as Draft
- Save the record with draft status.
- Draft awards must not appear publicly.
- Return a clear success notification.
- Navigate to the details page or refresh the list according to the existing UX pattern.
11.6 Publish from Form
- Publishing must require award.publish permission.
- Validate minimum public display information.
- Require admin confirmation.
- Only publish genuine, approved information.
- Record publisher and publication timestamp.
12. View Award Details
Suggested route:

/admin/awards/:id

The details page should display all available fields:
- Award title in English.
- Award title in Marathi, if provided.
- Issuing organization.
- Award date.
- Category.
- English description.
- Marathi description.
- Certificate image.
- Award photograph.
- Image alt text.
- Display order.
- Current status.
- Published timestamp.
- Archived timestamp, if applicable.
- Created timestamp.
- Updated timestamp.
- Created by and updated by, if available.
Requirements:
- Fetch the latest record from the backend.
- Show a loading state.
- Handle invalid or missing IDs.
- Show a not-found state for deleted or inaccessible records.
- Do not expose private internal metadata to unauthorized users.
- Provide Edit and status actions only when the current admin has permission.
13. Edit Award Requirements
Suggested route:

/admin/awards/:id/edit

Requirements:
1. Fetch the existing record from the backend.
2. Populate all editable fields.
3. Display currently stored images.
4. Allow permitted text updates.
5. Allow certificate/photo replacement.
6. Allow media removal if the admin has permission.
7. Validate all updated values.
8. Update updatedAt and updatedBy.
9. Do not change publication status accidentally when editing unrelated fields.
10. Show a confirmation if editing a published award changes public-facing information.
11. Refresh details, list, and summary data after a successful update.
12. Show a clear success or failure notification.
If concurrent edits are a concern, use an update timestamp or version field to prevent silently overwriting a newer update.
14. Certificate and Photograph Upload Requirements
14.1 Media Types
The module may support:
- Award certificate image.
- Award presentation photograph.
- Event photograph associated with the award.
Do not assume that every award requires both a certificate and a photograph.
14.2 Supported Formats
Recommended image formats:
- JPG / JPEG
- PNG
- WebP
SVG uploads should be disabled unless the project has a reviewed sanitization and serving policy.
14.3 Upload Validation
Validate:
- File extension.
- Actual file MIME type/content.
- Maximum file size.
- Image dimensions where required.
- Successful upload response from Cloudinary.
The final file-size and dimension limits must be configured centrally and confirmed for the hosting environment.
14.4 Upload UI
- Show an upload button or drag-and-drop area if the existing project uses one.
- Show selected file name and preview.
- Show upload progress where available.
- Allow cancellation before submission where supported.
- Allow replacing an image.
- Allow removing an image.
- Display a translated upload error.
- Do not show a broken image when upload fails.
14.5 Cloudinary Requirements
- Upload through a secured backend or approved signed-upload flow.
- Keep Cloudinary credentials in environment variables.
- Store public_id, secure URL, format, and relevant metadata.
- Never expose API secrets in React code.
- Do not trust arbitrary client-supplied media URLs.
- Verify that uploaded media belongs to the relevant award operation.
- Clean up orphaned assets through a safe retryable process.
- Do not delete an existing asset until the database update has succeeded and the asset is no longer referenced.
14.6 Privacy Review
Before publishing a certificate:
- Check whether it contains personal addresses, phone numbers, signatures, or other private information.
- Obtain owner approval for public display.
- If a certificate should not be public, use only an approved public photograph or omit the media.
- Do not expose private documents through public API responses.
15. Publish Award Requirements
Only authorized admins may publish awards.
15.1 Pre-Publish Checks
Before publishing:
1. Confirm the record exists.
2. Confirm the admin has award.publish permission.
3. Confirm award title is available.
4. Confirm issuing organization is available.
5. Validate all public-facing fields.
6. Confirm media is approved for public display.
7. Confirm the information is genuine and owner-approved.
8. Show a confirmation dialog.
15.2 Publish Operation
On successful publish:
- Set status to published.
- Set publishedAt.
- Set publishedBy.
- Clear archive metadata if the record was restored through an approved workflow.
- Add an audit event.
- Update dashboard counts.
- Refresh the Admin list.
- Make the record eligible for the public Awards API.
15.3 Publish Confirmation
The confirmation dialog should identify the award by title and explain that it will become visible on the public website.
15.4 Publish Failure
If publishing fails:
- Keep the previous status.
- Show a useful error message.
- Do not optimistically show the award as published unless the backend confirms success.
16. Unpublish Award Requirements
Authorized admins may unpublish a published award.

Requirements:
- Show a confirmation dialog.
- Set status to unpublished.
- Remove the award from public API results.
- Retain the database record and media.
- Record the action in audit history.
- Update dashboard counts.
- Refresh the Admin list.
- Do not permanently delete the award.
- Display a translated success or failure message.
Unpublishing must take effect on the public website according to the documented API/cache refresh behavior.
17. Archive and Restore Requirements
17.1 Archive
Archive is a reversible action and must be separate from Delete.

Requirements:
1. Admin must have award.archive permission.
2. Show a confirmation dialog.
3. Set status to archived or use the project's approved archive model.
4. Set archivedAt and archivedBy.
5. Exclude the record from the default active list.
6. Exclude the record from public API results.
7. Retain the record and media for administrative reference.
8. Record an audit event.
9. Update summary counts and list.
17.2 Archived List
Provide an Archived filter or dedicated view.

The archived view should:
- Show archived award records.
- Support search and pagination.
- Display archive date.
- Provide a Restore action when authorized.
- Provide permanent Delete only if approved and permitted.
17.3 Restore
Requirements:
- Require award.restore permission.
- Show a confirmation dialog.
- Restore the record to unpublished or draft state by default.
- Do not automatically republish.
- Clear archive metadata according to the project's data policy.
- Record the restore action.
- Update summary counts and list.
18. Delete Requirements
Permanent deletion is destructive and must be restricted.

Requirements:
1. Require award.delete permission.
2. Show a confirmation dialog with the award title.
3. Explain that the action is permanent if permanent deletion is enabled.
4. Do not use Delete as a replacement for Archive.
5. Check retention rules and references before deletion.
6. Delete the database record only after checks succeed.
7. Clean up Cloudinary assets only when no other record references them.
8. Handle database and Cloudinary partial failures safely.
9. Record a deletion audit event where possible.
10. Refresh the list and summary after successful deletion.
If the owner does not approve permanent deletion, disable the action and use Archive for record removal from active views.

Do not implement bulk deletion unless separately approved with safeguards and permission requirements.
19. Public Website Awards Integration
The public Awards page must retrieve awards from the backend.
19.1 Public Visibility Rules
Only records with status: "published" and not archived may be returned.

The public API must not expose:
- Draft awards.
- Unpublished awards.
- Archived awards.
- Internal admin notes.
- Created-by or updated-by identifiers unless explicitly required.
- Internal audit details.
- Private certificate metadata or media.
19.2 Public Display Fields
Return only approved public fields, such as:
- Award title in selected language.
- Issuing organization.
- Award date, if available.
- Public description.
- Approved public image URL.
- Image alt text.
- Display order.
19.3 Public Display Requirements
- Display records in configured display order.
- Use responsive cards or the existing Awards page layout.
- Provide an image preview or lightbox only if included in the public website design.
- Show date only when a date exists.
- Do not display empty labels or broken image elements.
- Use accessible alt text.
- Optimize image loading.
- Show a translated empty state when there are no published awards.
- Do not insert sample awards.
- Do not assume the business has awards until records are supplied and approved.
19.4 Language Fallback
- Use the selected website language.
- If a Marathi translation is missing, follow the approved fallback rule, such as displaying the English title.
- Do not automatically translate official award titles or issuing organization names.
- Keep the Admin Panel language preference independent from the public website visitor's language preference.
19.5 Cache and Refresh Behavior
Document the project's API caching strategy.

After an award is published, updated, unpublished, or archived:
- Ensure the public page receives the latest eligible data.
- Invalidate or revalidate caches where the application uses caching.
- Do not rely on localStorage as the source of truth.
20. English and Marathi Language Requirements
Bilingual support is mandatory for the entire Admin Panel, including Awards Management.
20.1 Global Language Switcher
- Use the existing global Admin Panel language switcher.
- Supported languages: English and Marathi.
- Switching language must update the current page without a full page reload.
- The selected language must remain consistent while navigating Admin modules.
- Persist the preference using the project's approved user-preference mechanism.
- Use the configured default language when no preference exists.
- Do not implement a separate language selector that conflicts with the global selector.
20.2 Translation Coverage
Translate all interface elements:
- Sidebar item.
- Page title and description.
- Summary cards.
- Table headings.
- Search placeholder.
- Filters.
- Sorting labels.
- Form labels and placeholders.
- Buttons.
- Status values.
- Action menus.
- Confirmation dialogs.
- Success notifications.
- Error notifications.
- Validation messages.
- Loading states.
- Empty states.
- Pagination.
- Upload instructions.
- Access-denied messages.
20.3 Suggested Translation Reference
English	Marathi
Awards Management	पुरस्कार व्यवस्थापन
Add Award	पुरस्कार जोडा
Edit Award	पुरस्कार संपादित करा
Award Details	पुरस्कार तपशील
Award Title	पुरस्काराचे नाव
Issuing Organization	पुरस्कार देणारी संस्था
Award Date	पुरस्कार मिळाल्याची तारीख
Category	श्रेणी
Description	वर्णन
Certificate	प्रमाणपत्र
Award Photograph	पुरस्काराचा फोटो
Display Order	प्रदर्शित करण्याचा क्रम
Draft	मसुदा
Published	प्रकाशित
Unpublished	अप्रकाशित
Archived	संग्रहित
Publish	प्रकाशित करा
Unpublish	अप्रकाशित करा
Archive	संग्रहित करा
Restore	पुनर्संचयित करा
Delete	हटवा
View	पहा
Save	जतन करा
Cancel	रद्द करा
Search Awards	पुरस्कार शोधा
No Awards Found	कोणतेही पुरस्कार आढळले नाहीत


Translations must be reviewed for natural Marathi wording before production.
20.4 Translation Architecture
- Use the centralized i18n/context solution already used by the Admin Panel.
- Store translation keys in the existing language resource files.
- Avoid hardcoding English and Marathi strings in separate components.
- Reuse shared translations for common buttons and status labels.
- Do not translate official award names automatically.
- Store bilingual content in MongoDB only where actual public content translations are required.
21. Frontend Requirements
21.1 Suggested Folder Structure
Adapt this example to the existing project structure. Do not duplicate existing shared components.
src/
  modules/
    awards/
      pages/
        AwardsManagementPage.jsx
        AddAwardPage.jsx
        EditAwardPage.jsx
        AwardDetailsPage.jsx
      components/
        AwardsTable.jsx
        AwardSummaryCards.jsx
        AwardFilters.jsx
        AwardForm.jsx
        AwardStatusBadge.jsx
        AwardMediaUpload.jsx
        AwardPreview.jsx
        ArchiveAwardModal.jsx
        DeleteAwardModal.jsx
      services/
        awardsService.js
      validation/
        awardValidation.js
21.2 Frontend Implementation Rules
- Use React functional components.
- Use the existing project state-management pattern.
- Use Bootstrap 5.
- Use Bootstrap Icons instead of emojis.
- Use Axios or the configured shared API client.
- Keep API calls in a service layer.
- Reuse authentication and permission utilities.
- Reuse global language management.
- Reuse shared modal, table, notification, and upload components where available.
- Avoid unnecessary full-page reloads.
- Do not put database or Cloudinary secrets in frontend code.
- Do not use mock data or localStorage for award records.
21.3 UI States
Implement:
- Initial loading state.
- Table loading state.
- Empty state.
- Search-no-results state.
- Form validation state.
- Uploading state.
- Upload failure state.
- Save success state.
- Save failure state.
- Permission-denied state.
- Record-not-found state.
- Network error state.
22. Backend API Requirements
All Admin endpoints must require valid authentication and the appropriate permission.

Use the project's existing API versioning and response conventions. Suggested endpoints:
Method	Endpoint	Permission	Purpose
GET	/api/v1/admin/awards	award.read	List awards
GET	/api/v1/admin/awards/stats	award.read	Summary counts
GET	/api/v1/admin/awards/:id	award.read	Get award details
POST	/api/v1/admin/awards	award.create	Create award
PUT	/api/v1/admin/awards/:id	award.update	Update award
PATCH	/api/v1/admin/awards/:id/publish	award.publish	Publish award
PATCH	/api/v1/admin/awards/:id/unpublish	award.unpublish	Unpublish award
PATCH	/api/v1/admin/awards/:id/archive	award.archive	Archive award
PATCH	/api/v1/admin/awards/:id/restore	award.restore	Restore award
DELETE	/api/v1/admin/awards/:id	award.delete	Permanent deletion, if enabled
GET	/api/v1/public/awards	Public	Published awards only


22.1 List Query Parameters
Support:
- page
- limit
- search
- status
- category
- issuedBy
- startDate
- endDate
- sortBy
- sortOrder
Validate all query parameters. Set safe maximum values for page size.
22.2 Create Request Example
{
  "title": {
    "en": "Official Award Title",
    "mr": ""
  },
  "issuingOrganization": "Issuing Organization",
  "awardDate": null,
  "category": null,
  "description": {
    "en": "",
    "mr": ""
  },
  "displayOrder": 0,
  "status": "draft"
}
All text values above are illustrative placeholders. Do not store them as actual award content.
22.3 Successful Response Example
{
  "success": true,
  "message": "Award created successfully",
  "data": {
    "award": {
      "id": "AWARD_OBJECT_ID",
      "title": {
        "en": "Official Award Title",
        "mr": ""
      },
      "status": "draft",
      "displayOrder": 0
    }
  }
}
22.4 Error Response Example
{
  "success": false,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "errors": {
    "title.en": "Award title is required"
  }
}
The exact response format must follow the existing backend conventions. Do not expose stack traces, database internals, secrets, or private fields.
23. Backend Processing Rules
23.1 Create Award
When a create request is received:
1. Authenticate the admin.
2. Check award.create permission.
3. Validate request body.
4. Normalize appropriate text fields.
5. Validate any uploaded media.
6. Confirm referenced Cloudinary assets are valid.
7. Set default status to draft unless an explicitly permitted publish workflow is used.
8. Set createdBy and updatedBy.
9. Save the record.
10. Return a safe response.
11. Record an audit event.
23.2 Update Award
1. Authenticate the admin.
2. Check award.update permission.
3. Validate award ID.
4. Find the record.
5. Reject missing or permanently deleted records.
6. Validate updated fields.
7. Ensure status changes use the dedicated status endpoints or approved service logic.
8. Update permitted fields only.
9. Set updatedBy and timestamp.
10. Save and return the updated safe record.
11. Record an audit event.
23.3 Status Changes
- Use explicit status transition logic.
- Validate the current status before applying a transition.
- Reject invalid transitions.
- Check the specific permission for each action.
- Record actor and timestamp.
- Do not accept arbitrary status values from a generic update request.
- Do not publish an archived record without first restoring it through the approved workflow.
23.4 Public Listing
- Query only published and non-archived records.
- Select only public fields.
- Sort by displayOrder, then an approved secondary sort.
- Do not return internal admin IDs or audit data.
- Validate language query values if the endpoint accepts a language parameter.
24. MongoDB and Mongoose Schema Requirements
Suggested collection: awards

Example schema:
import mongoose from "mongoose";

const awardMediaSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      default: null
    },
    publicId: {
      type: String,
      default: null
    },
    format: {
      type: String,
      default: null
    },
    width: {
      type: Number,
      default: null
    },
    height: {
      type: Number,
      default: null
    }
  },
  { _id: false }
);

const awardsSchema = new mongoose.Schema(
  {
    title: {
      en: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
      },
      mr: {
        type: String,
        default: "",
        trim: true,
        maxlength: 200
      }
    },
    issuingOrganization: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    awardDate: {
      type: Date,
      default: null
    },
    category: {
      type: String,
      default: null,
      trim: true
    },
    description: {
      en: {
        type: String,
        default: "",
        trim: true,
        maxlength: 2000
      },
      mr: {
        type: String,
        default: "",
        trim: true,
        maxlength: 2000
      }
    },
    certificateImage: {
      type: awardMediaSchema,
      default: () => ({})
    },
    awardImage: {
      type: awardMediaSchema,
      default: () => ({})
    },
    imageAlt: {
      en: {
        type: String,
        default: "",
        trim: true,
        maxlength: 250
      },
      mr: {
        type: String,
        default: "",
        trim: true,
        maxlength: 250
      }
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: 0
    },
    status: {
      type: String,
      enum: ["draft", "published", "unpublished", "archived"],
      default: "draft",
      index: true
    },
    publishedAt: {
      type: Date,
      default: null
    },
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null
    },
    archivedAt: {
      type: Date,
      default: null
    },
    archivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdminUser",
      required: true
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null
    }
  },
  {
    timestamps: true
  }
);

awardsSchema.index({ status: 1, displayOrder: 1 });
awardsSchema.index({ "title.en": "text", "title.mr": "text", issuingOrganization: "text" });
awardsSchema.index({ awardDate: -1 });

export default mongoose.model("Award", awardsSchema);
This is a suggested model, not a command to replace an existing working schema. Align model names, references, indexes, and status conventions with the actual repository.
24.1 Database Requirements
- Store records in MongoDB, not browser storage.
- Use Mongoose schema validation.
- Add indexes for actual query patterns.
- Avoid duplicate indexes.
- Validate ObjectIds.
- Use timestamps.
- Use references to the existing admin model.
- Store Cloudinary identifiers and metadata, not raw image bytes.
- Avoid storing redundant public URLs if the project has a canonical media model.
- Do not expose internal fields through public serialization.
- Consider optimistic concurrency for edits if multiple admins may update the same record.
25. Validation and Business Rules
- Award title must be present before publishing.
- Issuing organization must be present before publishing.
- Drafts may contain incomplete optional information.
- Official details must match the genuine award.
- Award date must be a valid date when supplied.
- Display order must be a non-negative integer.
- Category must match an approved category list if categories are configured.
- Media must pass server-side validation.
- Archived records must not be publicly visible.
- Draft and unpublished records must not be publicly visible.
- Restore must not automatically publish.
- Generic update must not bypass status transition permissions.
- Duplicate detection may use title, issuing organization, and award date, but legitimate repeated awards must remain possible.
- Business owner must approve duplicate and retention policies.
- Do not invent missing award details.
26. Authentication and Authorization
- Protect every Admin API endpoint with existing JWT authentication middleware.
- Check role/permission on the backend.
- Do not rely on frontend button visibility for security.
- Use least-privilege permissions.
- Restrict publishing, deletion, and media management where appropriate.
- Reject inactive or unauthorized admin accounts.
- Return 401 for missing/invalid authentication.
- Return 403 for insufficient permission.
- Do not expose draft or archived records to public visitors.
- Record sensitive actions in audit history.
27. Audit History
Record the following events where the project's audit-log system is available:
- Award created.
- Award updated.
- Certificate uploaded.
- Award photograph uploaded.
- Media replaced.
- Media removed.
- Award published.
- Award unpublished.
- Award archived.
- Award restored.
- Award permanently deleted.
- Display order changed.
Audit record fields may include:
- Admin ID.
- Event/action name.
- Award record ID.
- Timestamp.
- Request/correlation ID.
- Safe change summary.
Do not record:
- Authentication tokens.
- Passwords.
- Cloudinary secrets.
- Private uploaded file contents.
- Unnecessary personal data.
28. Error Handling and HTTP Status Codes
Use consistent status codes.
Situation	HTTP Status
Successful read/create/update	200 / 201
Invalid request body	400
Missing or invalid authentication	401
Insufficient permission	403
Award not found	404
Duplicate/conflicting operation	409
Unsupported media type	415
File too large	413
Rate limit exceeded	429
Unexpected server error	500


User-facing messages must be translated into English and Marathi. Machine-readable error codes should remain stable.
28.1 Required Error Scenarios
Handle:
- Awards list failed to load.
- Summary counts failed to load.
- Award not found.
- Invalid award ID.
- Required field missing.
- Invalid date.
- Invalid category.
- Duplicate/conflicting record.
- Unsupported image format.
- Image exceeds configured size.
- Upload failed.
- Cloudinary service unavailable.
- Create failed.
- Update failed.
- Publish failed.
- Unpublish failed.
- Archive failed.
- Restore failed.
- Delete failed.
- Unauthorized action.
- Network error.
- Unexpected server error.
Do not show raw server stack traces to Admin users.
29. Suggested Backend Folder Structure
Adapt to existing repository conventions:
src/
  models/
    Award.js
  routes/
    award.routes.js
    publicAward.routes.js
  controllers/
    award.controller.js
    publicAward.controller.js
  services/
    award.service.js
    awardMedia.service.js
  middleware/
    auth.middleware.js
    authorize.middleware.js
    upload.middleware.js
  validators/
    award.validator.js
  utils/
    auditLogger.js
Responsibilities:
- Routes: endpoint definitions and middleware mapping.
- Controllers: request/response handling.
- Services: business logic and database operations.
- Models: Mongoose schema and indexes.
- Validators: request validation.
- Middleware: authentication, permissions, and upload controls.
- Media service: secure Cloudinary operations.
- Audit utility: safe administrative event logging.
Do not duplicate existing shared middleware or utilities.
30. Performance Requirements
- Use pagination rather than loading all award records at once.
- Select only fields needed by each view.
- Add appropriate database indexes.
- Debounce search requests.
- Optimize and resize images for their display context.
- Use Cloudinary transformations where configured.
- Lazy-load public award images where appropriate.
- Avoid repeated API calls caused by unnecessary component renders.
- Avoid refetching unrelated Admin dashboard data.
- Keep public API responses small and cacheable where appropriate.
- Revalidate public content after publication status changes.
31. Responsive Design Requirements
The module must work on:
- Desktop computers.
- Laptops.
- Tablets.
- Mobile devices.
Requirements:
- Use Bootstrap responsive grid and utilities.
- Keep forms usable on small screens.
- Allow table scrolling or switch to responsive cards.
- Keep critical actions accessible on mobile.
- Make upload controls touch-friendly.
- Ensure images maintain suitable aspect ratios.
- Prevent horizontal page overflow.
- Ensure modals fit within mobile viewport.
- Test both English and Marathi layouts at supported screen sizes.
32. Accessibility Requirements
- Use semantic headings.
- Provide labels for all form controls.
- Ensure keyboard navigation.
- Provide visible focus indicators.
- Use meaningful image alt text.
- Do not communicate status by color alone.
- Ensure modal focus behavior is accessible.
- Associate validation messages with fields.
- Maintain sufficient contrast.
- Ensure translated text does not clip or overflow.
- Provide accessible names for icon-only buttons.
33. SEO and Public Content Requirements
The public Awards page must:
- Use meaningful page title and metadata.
- Display only approved published award content.
- Use descriptive image alt text.
- Avoid exposing unpublished information through API or metadata.
- Avoid unsupported claims about awards, certifications, or business recognition.
- Display a useful empty state if there are no published awards.
- Follow the public website's existing SEO and structured-data strategy.
- Add structured data only when accurate and appropriate.
34. Testing Requirements
34.1 Unit Tests
Test:
- Award schema validation.
- Required title validation.
- Issuing organization validation.
- Date validation.
- Display-order validation.
- Status transition rules.
- Permission checks.
- Public visibility filter.
- Search and filter query construction.
- Media metadata validation.
- Safe serialization of public and Admin records.
34.2 API Integration Tests
Test:
- Admin can list awards with permission.
- Admin can view one award.
- Authorized admin can create a draft.
- Missing required fields are rejected.
- Authorized admin can update an award.
- Unauthorized admin cannot create or update.
- Authorized admin can publish.
- Unauthorized admin cannot publish.
- Published awards appear in public API.
- Draft awards do not appear in public API.
- Unpublished awards do not appear in public API.
- Archived awards do not appear in public API.
- Unpublish removes award from public results.
- Archive removes award from public results.
- Restore does not automatically publish.
- Delete follows the approved policy.
- Pagination metadata is correct.
- Search and filters work together.
- Summary counts match database records.
- Invalid IDs return correct errors.
34.3 Media Tests
Test:
- Valid image upload.
- Unsupported file rejection.
- Oversized file rejection.
- Upload failure handling.
- Image replacement.
- Image removal.
- Database update failure does not destroy the previous asset.
- Cloudinary cleanup retry behavior.
- Public API does not expose private certificate media.
34.4 Language Tests
Test:
- English labels and messages.
- Marathi labels and messages.
- Global language switch updates the module.
- Language preference remains consistent across Admin routes.
- Search, forms, filters, status labels, dialogs, and notifications are translated.
- Marathi text does not overflow.
- Official award titles are not automatically translated.
34.5 Security Tests
Test:
- Unauthenticated requests are rejected.
- Insufficient permissions return 403.
- Public API excludes non-published records.
- Invalid payloads are rejected.
- File type and size are validated server-side.
- Cloudinary secrets are not exposed.
- Audit logs do not contain secrets.
- Users cannot alter another admin's permissions through request payloads.
34.6 Responsive Tests
Test:
- Desktop table layout.
- Tablet layout.
- Mobile list/table behavior.
- Add/Edit forms on mobile.
- Image previews and upload controls.
- Confirmation dialogs.
- English and Marathi layouts.
- No horizontal overflow.
Use a test database and test Cloudinary configuration. Do not run destructive tests against production awards or production media.
35. Acceptance Criteria
The module is complete when:
- [ ] Awards Management appears in the Admin sidebar.
- [ ] Admin route is protected.
- [ ] Backend permission checks are enforced.
- [ ] Summary cards show real database counts.
- [ ] Awards list loads from MongoDB through the backend.
- [ ] Search works correctly.
- [ ] Filters work correctly.
- [ ] Sorting works correctly.
- [ ] Pagination works correctly.
- [ ] Admin can create award drafts.
- [ ] Admin can view award details.
- [ ] Admin can edit award details.
- [ ] Certificate upload works securely.
- [ ] Award photograph upload works securely.
- [ ] Existing media can be replaced or removed safely.
- [ ] Publish action works for authorized admins.
- [ ] Unpublish action works for authorized admins.
- [ ] Archive and Restore work independently of Delete.
- [ ] Permanent deletion follows the approved owner policy.
- [ ] Public API returns only published, non-archived awards.
- [ ] Public Awards page displays real backend records.
- [ ] No mock or localStorage award data is used.
- [ ] English and Marathi support works throughout the module.
- [ ] Global Admin language preference is respected.
- [ ] Audit events are recorded for important actions.
- [ ] Loading, empty, success, and error states are handled.
- [ ] Responsive and accessibility checks pass.
- [ ] Automated tests pass.
36. Definition of Done
The Awards Management module is complete when:
1. Frontend pages and reusable components are implemented.
2. Backend routes, controllers, services, and validators are implemented.
3. Mongoose schema and required indexes are implemented.
4. Admin authentication and permission checks are verified.
5. Cloudinary upload, replacement, and cleanup behavior are tested.
6. Add, view, edit, publish, unpublish, archive, and restore flows work.
7. Permanent deletion follows the approved policy.
8. Public Awards page uses published backend data only.
9. English and Marathi translations are complete.
10. No mock data or localStorage dependency remains.
11. Error handling and audit events are implemented.
12. Unit, integration, media, language, and responsive tests pass.
13. Code review is completed.
14. Business owner approves the actual award content and public display.
15. Changes are merged using the team's Git workflow.
37. Pending Business Owner Decisions
Confirm the following before production:
1. What awards and recognitions has Aditi Caterers actually received?
2. What are the exact official award titles?
3. Which organizations issued the awards?
4. Are award dates available?
5. Are certificate scans available?
6. Which photographs may be published?
7. Should the public page show certificates, photographs, or both?
8. Are Marathi translations required for every award?
9. Should awards be grouped by year or category?
10. What should the default public display order be?
11. Which admin roles may add and edit awards?
12. Which admin roles may publish or unpublish awards?
13. Who may archive or restore awards?
14. Should permanent deletion be enabled?
15. What media file-size limit should be used?
16. Are there privacy restrictions on certificate images?
17. Should public award images open in a lightbox?
Until these decisions are confirmed, use configurable defaults and do not invent business information.
38. Suggested Development Tasks
1. Review existing Admin Panel routes, permissions, design components, and i18n setup.
2. Review the public Awards page requirements and existing API patterns.
3. Confirm award statuses and archive behavior with other Admin modules.
4. Confirm the award schema and media-storage approach.
5. Implement Mongoose model and indexes.
6. Implement Admin list, details, create, and update APIs.
7. Implement search, filters, sorting, pagination, and statistics.
8. Implement secure Cloudinary upload and cleanup.
9. Implement publish, unpublish, archive, restore, and approved delete actions.
10. Implement Awards Management UI.
11. Integrate the public Awards page with the published-awards API.
12. Add English and Marathi translations using the shared language system.
13. Add audit logging.
14. Test permissions, validation, media, and public visibility.
15. Obtain business owner approval for real award content.
16. Review and merge the completed implementation.
39. Important Development Rules
- Follow the existing repository structure and conventions.
- Do not refactor unrelated modules.
- Do not duplicate authentication, permission, translation, API-client, upload, or notification systems.
- Do not use hardcoded award records or localStorage mock data.
- Do not invent award names, dates, organizations, certificates, or recognition claims.
- Do not publish an award without authorization and owner-approved information.
- Keep Archive and Delete as separate actions.
- Keep the public API restricted to published records.
- Keep all user-facing Admin UI text bilingual.
- Ensure frontend controls and backend permission checks agree.
- Prefer small, testable changes and reuse existing shared components.
End of Document