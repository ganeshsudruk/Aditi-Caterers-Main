11. Quotation & Estimate Management – Backend Requirements
1. Document Information
Item	Details
Project	Aditi Caterers Website
Module	Quotation & Estimate Management
Backend	Node.js, Express.js, MongoDB, Mongoose
Frontend integration	React quotationAdminService
Authentication	Existing admin JWT and permission middleware
Languages	English and Marathi
File	11-quotation-management.md


2. Purpose and Scope
Build a backend module for creating, editing, previewing, issuing, revising, and tracking catering quotations. The frontend requires quotation listing, filters, statistics, create/edit forms, preview, issue, revision, customer response, cancellation, and deletion.

All records must be stored in MongoDB. Do not use hardcoded quotations, localStorage mock data, or frontend-only status changes.

A quotation is an estimate/offer, not a confirmed booking. Issuing or accepting a quotation must never automatically confirm an event booking. Booking confirmation remains a separate authorized Booking Management action.

Included:
- Quotation numbering and data model.
- Create, list, detail, update draft, and preview.
- Search, status/service-type filters, sorting, and pagination.
- Backend-calculated dashboard statistics.
- Issue quotation and preserve issued snapshot.
- Multi-revision history.
- Record customer acceptance, rejection, or revision request.
- Cancel and delete/soft-delete workflows.
- Bilingual content and print/PDF-ready data.
- Itemized estimates, calculations, audit history, validation, and permissions.
Excluded:
- Inventing menu items, prices, quantities, taxes, discounts, or commercial terms.
- Treating a quotation as a tax invoice or receipt.
- Automatically sending WhatsApp/SMS/email without a separately configured integration.
- Automatically confirming a booking based on quotation acceptance.
3. Business Rules
1. Only authenticated admins with the required permissions may manage quotations.
2. Generate a unique quotation number on the backend; never trust a number supplied by the frontend.
3. A quotation should be linked to an existing customer and, where applicable, an enquiry or booking.
4. Preserve snapshots of customer, event, service, menu/package items, quantities, prices, and terms at quotation creation/issue time. Later master-data changes must not silently change old quotations.
5. New quotations start as draft.
6. Only valid draft quotations can be issued.
7. Issuing a quotation creates an immutable issued snapshot.
8. Do not edit an issued/accepted quotation in place. Changes require a new revision.
9. Each revision has a revision number and retains previous revisions.
10. Customer responses must be stored as history with status, notes, source if known, timestamp, and recording admin.
11. Acceptance does not confirm the linked booking.
12. Cancellation preserves quotation and response history.
13. Permanent deletion must follow an approved retention policy and must not cascade-delete customer, enquiry, or booking records.
14. Backend performs all authoritative monetary calculations. Ignore/reject client-submitted totals.
15. Use integer minor currency units (paise) or a decimal-safe library; do not rely on floating-point arithmetic for financial totals.
16. Never assume a tax rate, GST applicability, discount, price, quantity, validity period, or payment term.
17. Store English and Marathi content separately. Do not auto-translate official names or commercial terms.
18. Use server-generated timestamps, stored consistently in UTC.
4. Status Workflow
Frontend status values include draft, issued, accepted, and revision_requested. Backend should also support cancelled; rejected is recommended for a declined quotation and should be aligned with the UI.
Current status	Action	Result
New	Create	draft
draft	Issue	issued
issued	Record acceptance	accepted
issued	Record revision request	revision_requested
issued	Record rejection	rejected
revision_requested	Create revision	New revision in draft
draft / issued / revision_requested	Cancel	cancelled
accepted	Cancel/withdraw	Only if owner-approved and elevated permission
cancelled	Normal actions	Reject


Do not allow arbitrary status changes through a generic update endpoint. Use dedicated action endpoints and validate every transition.
5. Quotation Numbering
Suggested format: AC-QUO-YYYY-NNNN.
- Format and prefix must be configurable.
- Generate numbers atomically using a counter/sequence or equivalent concurrency-safe method.
- Add a unique index.
- Never reuse a number after cancellation or deletion.
- Preserve the original quotation number across revisions and store a separate revision number, unless the owner approves another policy.
- A revision may be displayed as AC-QUO-2026-0001 / Rev 2.
6. Database Model Requirements
Use existing Customer, Enquiry, Booking, and Admin models; do not create duplicate collections.
6.1 Quotation Schema (suggested)
{
  quotationNumber: String,
  revisionNumber: Number,
  parentQuotationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Quotation"
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer"
  },
  enquiryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Enquiry"
  },
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Booking"
  },
  customerSnapshot: {
    name: String,
    mobile: String,
    email: String,
    address: String
  },
  eventSnapshot: {
    eventType: String,
    eventDate: Date,
    startTime: String,
    venue: String,
    guestCount: Number
  },
  serviceType: {
    type: String,
    enum: ["with_material", "without_material"]
  },
  language: { type: String, enum: ["en", "mr"], default: "en" },
  title: { en: String, mr: String },
  items: [QuotationItemSchema],
  subtotalMinor: Number,
  discount: DiscountSchema,
  taxLines: [TaxLineSchema],
  additionalCharges: [ChargeSchema],
  grandTotalMinor: Number,
  currency: { type: String, default: "INR" },
  terms: { en: [String], mr: [String] },
  notes: { en: String, mr: String },
  validUntil: Date,
  status: {
    type: String,
    enum: [
      "draft", "issued", "accepted",
      "revision_requested", "rejected", "cancelled"
    ],
    default: "draft"
  },
  issuedAt: Date,
  acceptedAt: Date,
  cancelledAt: Date,
  isDeleted: { type: Boolean, default: false },
  deletedAt: Date,
  deletedBy: mongoose.Schema.Types.ObjectId,
  createdBy: mongoose.Schema.Types.ObjectId,
  updatedBy: mongoose.Schema.Types.ObjectId,
  createdAt: Date,
  updatedAt: Date
}
6.2 Quotation Item Schema
{
  itemType: String, // menu, package, service, custom
  sourceId: mongoose.Schema.Types.ObjectId,
  name: { en: String, mr: String },
  description: { en: String, mr: String },
  quantity: Number,
  unit: String,
  unitPriceMinor: Number,
  lineTotalMinor: Number,
  notes: { en: String, mr: String }
}
- Support approved menu, package, service, and authorized custom line items.
- Preserve item name, description, unit, quantity, and price snapshots.
- Validate itemType, source ID, quantity, and unit price.
- Calculate lineTotalMinor on the server.
- For package selections, snapshot the package and selected options.
- Do not assume default prices or quantities.
6.3 Discount, Tax, and Charges
Suggested discount:
{ type: "fixed", value: Number, amountMinor: Number, reason: String }
Suggested tax line:
{ name: String, rate: Number, amountMinor: Number }
Suggested additional charge:
{ name: String, description: String, amountMinor: Number }
Only implement tax/discount types and calculation order approved by the owner. Do not assume GST registration, tax rate, or tax applicability. Validate non-negative values unless an approved adjustment rule says otherwise.
6.4 Revisions and Responses
Use a separate QuotationRevision/`QuotationResponse` collection or a controlled parent-child quotation model.

Revision history must preserve:
- Original quotation ID and number.
- Revision number and previous revision reference.
- Revision reason.
- Full data snapshot.
- Creator and creation time.
- Issue timestamp and immutable issued content.
- Responses associated with the relevant revision.
Response schema suggestion:
{
  quotationId: mongoose.Schema.Types.ObjectId,
  revisionNumber: Number,
  status: {
    type: String,
    enum: ["accepted", "revision_requested", "rejected"]
  },
  notes: String,
  source: {
    type: String,
    enum: ["phone", "whatsapp", "email", "in_person", "website", "other"]
  },
  respondedAt: Date,
  recordedBy: mongoose.Schema.Types.ObjectId,
  createdAt: Date
}
The current frontend sends { status, notes }. source may be optional. Generate respondedAt on the server unless an authorized admin is recording a verified historical response date.
7. Create Quotation API
POST /api/quotations

Admin authentication and quotation.create permission required.

Request body should support:
- customerId, optional enquiryId and bookingId.
- serviceType: with_material or without_material.
- language: en or mr.
- Bilingual title, notes, and terms.
- Event details.
- Itemized estimate rows.
- Approved discount, tax, and additional-charge fields.
- Optional validity date.
Example structure (illustrative only; not default business data):
{
  "customerId": "CUSTOMER_OBJECT_ID",
  "enquiryId": "ENQUIRY_OBJECT_ID",
  "serviceType": "with_material",
  "language": "en",
  "event": {
    "eventType": "customer-provided event type",
    "eventDate": null,
    "venue": "",
    "guestCount": null
  },
  "items": [],
  "discount": null,
  "taxLines": [],
  "additionalCharges": [],
  "terms": { "en": [], "mr": [] },
  "notes": { "en": "", "mr": "" },
  "validUntil": null
}
Backend processing:
1. Authenticate and authorize.
2. Validate linked customer/enquiry/booking and relationship consistency.
3. Validate service type, event fields, language content, items, and monetary inputs.
4. Fetch referenced master records where needed.
5. Snapshot relevant customer, event, menu, package, and service information.
6. Recalculate line totals, subtotal, discount, charges, taxes, and grand total.
7. Generate unique quotation number and initial revision number.
8. Set status to draft; set creator and timestamps.
9. Return the saved record and authoritative totals.
Reject or ignore client-supplied lineTotal, subtotal, tax amount, and grandTotal.
8. List Quotations API
GET /api/quotations/admin

Query parameters:
Parameter	Description
search	Quotation number, customer name/mobile/email
status	all, draft, issued, accepted, revision_requested, rejected, cancelled
serviceType	all, with_material, without_material
sort	newest, oldest, quotation_asc, quotation_desc, amount_asc, amount_desc
page	Page number
limit	Page size
fromDate, toDate	Optional date range


Use server-side filtering, sorting, and pagination. Bound the maximum page size. Search must use safe query construction and indexed fields.

Response envelope:
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 0
  }
}
The existing React page reads res?.data || []. Ensure quotationAdminService unwraps Axios consistently so the component receives the array in the expected property. Do not inconsistently mix Axios's outer response.data with the API's inner data.
9. Dashboard Statistics API
Preferred endpoint: GET /api/quotations/admin/stats

Response:
{
  "success": true,
  "data": {
    "total": 0,
    "draft": 0,
    "issued": 0,
    "accepted": 0,
    "revision_requested": 0
  }
}
- Calculate counts from MongoDB, not the currently filtered page.
- Apply admin access scope.
- Define whether cancelled/rejected records count only in total.
- Use efficient count queries or aggregation.
- The supplied frontend currently fetches all quotations a second time to calculate statistics. Prefer a dedicated stats endpoint or return stats with the list response and update the service accordingly.
10. Get One Quotation / Preview API
GET /api/quotations/admin/:id
- Validate ID and quotation.read permission.
- Return the selected revision, customer/event snapshots, items, totals, terms, and response/revision history needed by the preview.
- Do not expose unrelated customer details or internal storage secrets.
- Preview must reflect backend data, not independently recalculated frontend values.
11. Update Draft API
PUT /api/quotations/admin/:id
- Only draft quotations may be edited.
- Validate all changed fields and references.
- Recalculate all totals on the backend.
- Preserve quotation number and revision identity.
- Preserve unchanged snapshots and existing data.
- Record updater and timestamp.
- Reject edits to issued, accepted, rejected, and cancelled revisions.
- Changes to an issued quotation must use Create Revision.
12. Issue Quotation API
PATCH /api/quotations/admin/:id/issue

Corresponds to quotationAdminService.issueQuotation(id, payload).

Suggested body:
{
  "language": "en",
  "validUntil": null,
  "notes": ""
}
Requirements:
1. Require quotation.issue permission.
2. Accept only a valid draft.
3. Validate customer details, line items, totals, and required terms.
4. Recalculate totals.
5. Create an immutable issued snapshot.
6. Set status: "issued" and server-generated issuedAt.
7. Record issuing admin.
8. Return quotation number, revision, issue timestamp, totals, and printable data.
Issuing in the admin system does not prove delivery to the customer. If email/WhatsApp/SMS delivery is added, implement it as a separate integration and report delivery only when the provider confirms it.
13. Create Revision API
POST /api/quotations/admin/:id/revisions

Corresponds to quotationAdminService.createRevision(id, payload).

Suggested body:
{ "reason": "Customer requested changes" }
- Require quotation.revise permission.
- Normally allow revisions from issued or revision_requested.
- Preserve the previous quotation and immutable issued snapshot.
- Create a new draft revision linked to the original quotation.
- Increment revision number safely.
- Copy the previous revision as a starting point.
- Store reason, creator, and timestamp.
- Return the new draft so the admin can edit it.
- Do not issue the new revision automatically.
- Reject revisions from accepted/cancelled quotations unless owner-approved policy explicitly permits them.
14. Record Customer Response API
POST /api/quotations/admin/:id/response

Corresponds to quotationAdminService.recordCustomerResponse(id, { status, notes }).

Request:
{
  "status": "accepted",
  "notes": "Customer confirmed acceptance"
}
Allowed response status: accepted, revision_requested, rejected.
- Normally accept responses only for the currently issued revision.
- Reject responses against draft or cancelled quotations.
- Validate transition and store a separate response-history record.
- Update the relevant revision status.
- Store recordedBy and server timestamp.
- Preserve notes and optional response source.
- Prevent duplicate submissions where practical using an idempotency key or equivalent.
- Return updated quotation and response history.
Acceptance must not automatically confirm the linked booking. Booking status remains controlled by Booking Management.
15. Cancel Quotation API
PATCH /api/quotations/admin/:id/status

Corresponds to quotationAdminService.updateStatus(id, "cancelled", payload).

Suggested body:
{
  "status": "cancelled",
  "reason": "Admin-entered cancellation reason"
}
- For the current frontend, support cancelled through this endpoint.
- Require quotation.cancel permission.
- Validate current status and transition.
- Require reason if the owner-approved policy requires it.
- Set cancelledAt, updatedBy, and timestamp.
- Preserve quotation, revision, and response history.
- Do not delete the record or change the linked booking automatically.
- Reject attempts to set accepted or revision_requested through this generic endpoint; use the response endpoint.
16. Delete Quotation API
DELETE /api/quotations/admin/:id

Corresponds to quotationAdminService.deleteQuotation(id).
- Require quotation.delete permission.
- Prefer soft deletion with isDeleted, deletedAt, and deletedBy.
- Draft quotations may be eligible for deletion.
- Issued, accepted, rejected, and cancelled quotations should normally be retained for business records.
- If deletion is approved for those records, use a restricted retention/redaction process.
- Never cascade-delete customer, enquiry, booking, or menu/package records.
- Exclude deleted records from normal lists and statistics, unless a dedicated deleted-record view is implemented.
- Return a clear success response.
The UI may say Delete, but backend behavior must follow the business owner's retention policy.
17. Print / PDF Requirements
The frontend has a preview modal and supports printable bilingual formats. Choose one approach:

Option A – Frontend print: Return complete validated data for the selected immutable revision, including business details, customer/event details, items, totals, language, and terms.

Option B – Backend PDF: Provide:

GET /api/quotations/admin/:id/pdf?language=en&revision=1

If PDF generation is implemented:
- Generate from the selected immutable revision.
- Load approved business name, logo, and contact information from Website Settings.
- Support Marathi fonts.
- Include quotation number/revision, issue date, validity if set, customer/event details, itemized estimate, totals, notes, and terms.
- Match backend totals exactly.
- Do not invent GST numbers, address, bank/payment details, or legal terms.
- Restrict access to authorized admins unless a separate secure customer link is implemented.
- Do not expose permanent public file URLs for confidential quotations by default.
18. Bilingual Requirements
- Store English and Marathi item names, descriptions, notes, titles, and terms separately.
- Store selected output language for each issued document.
- Support English and Marathi preview/print output.
- Do not automatically translate official names, customer content, or commercial terms.
- Switching the admin UI language must not overwrite quotation content.
- Follow an owner-approved fallback rule when a translation is missing; do not fabricate translations.
19. Frontend Service to Backend API Mapping
Frontend service method	Backend endpoint
getQuotations(params)	GET /api/quotations/admin
getQuotations() for stats	Prefer GET /api/quotations/admin/stats
createQuotation(formData)	POST /api/quotations
updateQuotation(id, formData)	PUT /api/quotations/admin/:id
issueQuotation(id, payload)	PATCH /api/quotations/admin/:id/issue
createRevision(id, payload)	POST /api/quotations/admin/:id/revisions
updateStatus(id, status, payload)	PATCH /api/quotations/admin/:id/status
recordCustomerResponse(id, payload)	POST /api/quotations/admin/:id/response
deleteQuotation(id)	DELETE /api/quotations/admin/:id


Also provide getQuotationById(id) and getQuotationStats(). Add getQuotationPdf(...) if backend PDF generation is selected.

Use a consistent response envelope:
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
For lists, data is an array and pagination is a sibling property. Normalize Axios responses in the service layer and document the exact component-facing shape.
20. Validation Requirements
Validate:
- MongoDB IDs and linked-record existence.
- Customer/enquiry/booking relationship consistency.
- serviceType values.
- Allowed statuses and status transitions.
- Required customer/event fields according to approved policy.
- Item type, source, name, quantity, unit, and unit price.
- Non-negative quantities and amounts unless an approved rule permits adjustments.
- Discount and tax configuration and calculation limits.
- Validity date and date formats.
- English/Marathi text lengths.
- Revision and cancellation reasons.
- Response status and notes.
- Search, sort, page, and limit parameters.
- Admin permissions.
Backend validation is mandatory. Reject or ignore client-calculated financial totals.
21. Authentication and Authorization
Suggested permissions:
Permission	Operations
quotation.read	List, detail, preview, statistics
quotation.create	Create
quotation.update	Edit draft
quotation.issue	Issue
quotation.revise	Create revision
quotation.response	Record customer response
quotation.cancel	Cancel
quotation.delete	Delete/soft-delete
quotation.pdf	Generate/download PDF


- Protect every admin route with existing JWT middleware.
- Enforce permission checks in backend controllers/services, not only by hiding frontend buttons.
- Prevent mass assignment and NoSQL injection.
- Restrict customer contact details to authorized roles.
- Do not log tokens, passwords, or unnecessary personal information.
- Use HTTPS in production.
22. Database Indexes and Integrity
Suggested indexes:
- Unique quotation number/revision identity.
- status, serviceType, customerId.
- enquiryId, bookingId.
- createdAt, issuedAt.
- parentQuotationId and revisionNumber.
- Searchable quotation number and customer fields.
Use transactions for revision creation, response recording, and counter updates where MongoDB deployment supports transactions. Otherwise implement atomic updates and recovery logic. Prevent duplicate revision numbers and quotation numbers during concurrent requests.
23. Suggested Backend Structure
Adapt to the existing backend:
backend/
├── models/
│   ├── Quotation.js
│   ├── QuotationResponse.js
│   └── QuotationCounter.js
├── controllers/
│   └── quotationController.js
├── services/
│   ├── quotationService.js
│   ├── quotationNumberService.js
│   ├── quotationCalculationService.js
│   └── quotationPdfService.js
├── routes/
│   └── quotationRoutes.js
├── validators/
│   └── quotationValidator.js
└── utils/
    └── quotationErrors.js
Reuse existing database connections, auth middleware, error handlers, customer models, and shared utilities. Do not create duplicate infrastructure.
24. Error Handling
HTTP status	Meaning
200	Successful read/update/action
201	Quotation or revision created
400	Invalid input or status transition
401	Missing/invalid authentication
403	Permission denied
404	Quotation or linked record not found
409	Duplicate number or conflicting state
422	Business validation failed
500	Unexpected server error


Example:
{
  "success": false,
  "message": "Quotation cannot be issued in its current status",
  "code": "INVALID_QUOTATION_TRANSITION",
  "errors": []
}
Never return stack traces, secrets, or database internals to the client.
25. Audit Logging
Record:
- Quotation created.
- Draft updated.
- Quotation issued.
- Revision created.
- Customer response recorded.
- Quotation cancelled.
- Quotation deleted/archived.
- PDF generated, if applicable.
Each event should include quotation ID, revision, action, previous/new status where relevant, admin ID, server timestamp, and reason/notes where appropriate. Do not overwrite audit history.
26. Testing Requirements
Functional tests:
- Create quotation and generate unique number.
- Validate linked customer/enquiry/booking.
- Snapshot source records.
- Calculate line totals and grand total on backend.
- Reject tampered client totals.
- Search, filter, sort, and paginate.
- Return stats independently of filters.
- Preview correct revision.
- Update draft and reject issued edits.
- Issue valid draft and reject invalid transitions.
- Create revision without changing previous issued snapshot.
- Record accepted, rejected, and revision-requested responses.
- Cancel eligible quotations.
- Apply deletion/retention policy.
- Verify bilingual print/PDF if implemented.
Security and edge tests:
- Unauthenticated and unauthorized requests.
- Access to unrelated customer/quotation IDs.
- Mass assignment and NoSQL injection attempts.
- Concurrent number and revision generation.
- Duplicate response submission.
- Missing optional translation.
- Invalid date, quantity, or monetary value.
- Archived/deleted source menu/package/service.
- Database transaction and PDF generation failures.
- Empty list and large result sets.
27. Acceptance Criteria
- [ ] Admin can create a draft quotation.
- [ ] Backend generates a unique quotation number.
- [ ] Quotation can link to existing customer/enquiry/booking where applicable.
- [ ] Customer, event, menu, package, and price snapshots are preserved.
- [ ] Backend calculates all authoritative totals.
- [ ] Admin can list, search, filter, and sort quotations.
- [ ] Statistics are backend-calculated and independent of active filters.
- [ ] Admin can preview a selected revision.
- [ ] Admin can update draft quotations only.
- [ ] Admin can issue valid draft quotations.
- [ ] Issued revisions are immutable.
- [ ] Admin can create a new draft revision.
- [ ] Customer responses and response history are recorded.
- [ ] Acceptance does not automatically confirm a booking.
- [ ] Admin can cancel eligible quotations.
- [ ] Delete follows retention policy and preserves linked records.
- [ ] English and Marathi content/print output are supported.
- [ ] All endpoints enforce authentication, permissions, and validation.
- [ ] No mock/localStorage quotation data is used.
28. Definition of Done
- Mongoose models and indexes implemented.
- Required APIs implemented and documented.
- Frontend service methods connected to the correct endpoints.
- Quotation numbering is concurrency-safe.
- Monetary calculations run on the backend.
- Revision and response histories are preserved.
- Status transitions and permissions are enforced.
- Bilingual preview/print behavior tested.
- Booking confirmation remains a separate workflow.
- Error handling and audit logging implemented.
- Tests pass against MongoDB-backed data.
- No fabricated prices, tax details, or commercial terms are used.
29. Pending Business Owner Decisions
Confirm before production:
1. Quotation number format and reset policy.
2. Required customer and event fields.
3. Final service types and permitted estimate line types.
4. Approved prices, discounts, taxes, and additional charges.
5. Whether GST applies and verified tax details, if applicable.
6. Quotation validity rules.
7. Approved payment, cancellation, and other legal terms.
8. Frontend print or backend PDF approach.
9. Whether quotations are sent by email, WhatsApp, or manually.
10. Admin roles allowed to issue, revise, record responses, cancel, and delete.
11. Retention policy for issued, accepted, rejected, and cancelled quotations.
12. Whether revisions are allowed after acceptance or cancellation.
Do not publish assumed commercial terms or tax details. Use only information approved by the business owner.