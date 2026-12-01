10. Review Management Requirements
Project: Aditi Caterers Website
Folder: 03-admin-panel/
File: 10-review-management.md
Admin Route: /admin/reviews
Public Section: Reviews / Customer Testimonials
Frontend: React + Vite + Bootstrap 5
Backend: Node.js + Express.js
Database: MongoDB Atlas + Mongoose
Authentication: JWT-based admin authentication
Languages: English and Marathi
1. Document Purpose
This document defines the functional, frontend, backend, database, moderation, security, and operational requirements for the Review Management module.

The public website must provide an Add Your Review button in the existing Reviews section. A visitor/customer can submit a review about their experience with Aditi Caterers. Every valid submission must be stored in MongoDB through the backend with pending status.

The submitted review must appear in the Admin Panel's Review Management module. An authorized admin will inspect the review and decide whether to approve or reject it. A review must never appear publicly merely because it was submitted. Only an explicitly approved review may be displayed on the public website.

This document covers the public review form, submission API, moderation queue, approve/reject workflow, public approved-review display, search, filters, database schema, authorization, privacy, spam prevention, bilingual Admin Panel, testing, and acceptance criteria.
2. Module Objectives
The system must:
1. Provide an Add Your Review button in the public Reviews section.
2. Allow customers to submit a review without creating an account, unless the owner later approves customer accounts.
3. Validate the customer name, star rating, review message, and consent.
4. Store every valid public submission as pending.
5. Display new submissions in the Admin Panel.
6. Allow authorized admins to approve or reject submissions.
7. Keep pending, rejected, hidden, and archived reviews private.
8. Display only approved and visible reviews publicly.
9. Support search, filters, sorting, and pagination.
10. Protect private contact details and moderation notes.
11. Provide English and Marathi Admin Panel UI.
12. Prevent spam and automated repeated submissions.
13. Record important moderation actions in audit history.
14. Use MongoDB/backend data as the source of truth, not mock data or localStorage.
3. Review Workflow
1. Visitor opens the public Reviews section.
2. Visitor clicks Add Your Review.
3. Website opens the review form.
4. Visitor enters the required details and submits.
5. Frontend sends the request to the public review API.
6. Backend validates the request and applies abuse controls.
7. Backend saves the review with pending status.
8. Visitor sees a confirmation that the review is awaiting approval.
9. Review appears in the Admin Panel's Pending Reviews list.
10. Authorized admin reads the review.
11. Admin selects Approve or Reject.
12. Approved reviews become eligible for public display.
13. Rejected reviews remain private.
Important: Submission is not approval. Do not automatically publish newly submitted reviews.
4. Scope
4.1 Included
- Public Reviews section and Add Your Review button.
- Customer review submission form.
- Customer name, star rating, review message, consent.
- Optional event/service type and event date.
- Optional email/phone only if owner-approved.
- Backend validation and MongoDB storage.
- Pending moderation queue.
- Admin review list and details.
- Approve, reject, hide, unhide, archive, restore.
- Permanent deletion only if approved.
- Search, filters, sorting, pagination.
- Review statistics.
- Public approved-review API.
- English and Marathi Admin Panel support.
- Permissions, audit events, spam controls, privacy protections.
4.2 Not Included Unless Separately Approved
- Customer registration/login.
- Customer dashboard.
- Public editing/deletion of submitted reviews.
- Automatic review approval.
- Fake/sample review generation.
- Automatic rewriting or translation of customer reviews.
- Public admin replies.
- Review rewards or discounts.
- Customer photo/video uploads.
- Email, SMS, or WhatsApp notifications.
5. Technology Requirements
Technology	Purpose
React + Vite	Public and Admin UI
Bootstrap 5	Forms, cards, modals, responsive layout
Bootstrap Icons	Interface icons
Axios	API communication
React Router	Admin routing
Node.js + Express.js	Backend APIs
MongoDB Atlas + Mongoose	Persistent review storage
JWT	Admin authentication
Permission middleware	Admin authorization
express-validator or Zod	Request validation
express-rate-limit	Submission rate limiting
Existing i18n system	English and Marathi UI


Reuse existing project dependencies, API client, authentication, permissions, and translation architecture.
6. Public Reviews Section
6.1 Add Your Review Button
Add a clearly visible button near the Reviews section heading or review cards.
Language	Button Text
English	Add Your Review
Marathi	तुमचा अभिप्राय द्या


Requirements:
- Follow the existing website design and brand styling.
- Use Bootstrap button styles and Bootstrap Icons where suitable.
- Do not use emoji icons.
- Clicking the button opens the review form in a modal, drawer, or dedicated route.
- Keep the visitor on the same page if using a modal/drawer.
- Button must work on desktop and mobile.
- Keep the button visible even when there are no approved reviews.
- Do not require an account unless separately approved.
- Do not promise automatic publication.
6.2 Public Review Cards
Each approved review card may display:
- Customer display name.
- Star rating.
- Review message.
- Publication/submission date, if approved for public display.
- Event/service type, only if provided and approved for display.
Never display:
- Customer email or phone.
- Internal moderation notes.
- Rejection reason.
- IP/device information.
- Admin IDs or audit history.
- Pending, rejected, hidden, or archived reviews.
6.3 Empty State
If no approved reviews exist, show a suitable bilingual empty state. Keep the Add Your Review button available so visitors can submit the first review. Do not insert placeholder or sample reviews.
7. Public Review Form
7.1 Suggested Fields
Field	Required	Description
Customer Name	Yes	Public display name
Star Rating	Yes	Integer from 1 to 5
Review Message	Yes	Customer feedback
Event/Service Type	Optional	Approved event/service option
Event Date	Optional	Date of the customer's event
Email Address	Optional, owner decision	Private contact field
Phone Number	Optional, owner decision	Private contact field
Consent Checkbox	Yes	Agreement to review submission and privacy notice


Collect only information needed for moderation and public display. Do not make email or phone mandatory without an approved business purpose.
7.2 Customer Name
- Required; trim leading/trailing spaces.
- Reject empty or whitespace-only values.
- Apply a configurable maximum length, suggested 100 characters.
- Do not require a full legal name unless approved.
- Display only the intended public display name.
7.3 Star Rating
Provide a 1-to-5 star selector.
Rating	Suggested Label
1	Poor
2	Fair
3	Good
4	Very Good
5	Excellent


Requirements:
- Rating is required.
- Support mouse, touch, and keyboard.
- Provide accessible labels.
- Store an integer from 1 through 5.
- Validate again on the backend.
- Do not rely on color alone to show selection.
7.4 Review Message
- Required.
- Support Marathi and English text.
- Suggested minimum: 10 characters.
- Suggested maximum: 2,000 characters.
- Trim leading/trailing whitespace.
- Reject whitespace-only content.
- Preserve the customer's original wording.
- Render as safe text, never executable HTML.
- Limits must be configurable and confirmed before production.
7.5 Event/Service Type and Event Date
These fields are optional and require owner approval. Reuse the approved service/event options from the existing Services and Booking requirements. Do not introduce unsupported event types.

If an event date is collected:
- Validate it on the backend.
- Define whether only past dates are allowed.
- Do not display it publicly unless approved.
7.6 Consent
A required checkbox must explain that:
- The review should reflect the customer's own experience.
- The review will be checked by Aditi Caterers before it may appear publicly.
- The customer agrees to the applicable privacy notice.
Final consent wording must be approved by the business owner. Do not use this consent to imply permission for unrelated marketing.
7.7 Form Controls and States
Buttons:
- Submit Review.
- Cancel / Close.
Implement:
- Field-level validation.
- Loading state.
- Disabled submit button during submission.
- Prevention of repeated submissions.
- Error state.
- Success state.
- Preserve entered values if the request fails.
- Warn before discarding entered content where practical.
- Accessible focus management for modal/drawer.
8. Submission Confirmation
After the backend confirms successful storage, show:

English:
“Thank you for sharing your review. Your review has been submitted successfully and will be visible on our website only after it is reviewed and approved by our team.”

Marathi:
“तुमचा अभिप्राय दिल्याबद्दल धन्यवाद. तुमचा अभिप्राय यशस्वीरित्या सबमिट झाला आहे. आमच्या टीमकडून तपासणी आणि मंजुरी मिळाल्यानंतरच तो वेबसाइटवर दिसेल.”

Requirements:
- Show only after successful backend response.
- Never say the review is published at submission time.
- Do not expose internal database IDs or moderation notes.
- Clear the form only after confirmed success.
- Do not show the pending review in the public list.
9. Public Submission API
Endpoint: POST /api/v1/public/reviews

Public endpoint; must use validation, rate limiting, request-size limits, and abuse controls.
Request Example
{
  "customerName": "Customer Display Name",
  "rating": 5,
  "message": "Example customer review text.",
  "eventType": "Wedding",
  "eventDate": null,
  "consentAccepted": true
}
All values are illustrative. Do not seed this example as a real review.
Success Response Example
{
  "success": true,
  "message": "Review submitted successfully and is awaiting approval.",
  "data": {
    "review": {
      "id": "REVIEW_OBJECT_ID",
      "status": "pending"
    }
  }
}
Validation Error Example
{
  "success": false,
  "message": "Please correct the submitted fields.",
  "code": "VALIDATION_ERROR",
  "errors": {
    "rating": "Please select a rating.",
    "message": "Review message is required."
  }
}
Do not accept admin-controlled fields from the public request, including status, approvedBy, approvedAt, rejectionReason, moderationNotes, isFeatured, or displayOrder. Reject or ignore such fields safely.
10. Submission Processing Rules
For each public submission:
1. Validate request body and content type.
2. Apply configured rate limits and abuse checks.
3. Require consent.
4. Normalize customer display name.
5. Validate rating as integer 1–5.
6. Validate message length and content.
7. Validate optional event/service values against approved options.
8. Validate optional contact fields, if enabled.
9. Create a MongoDB review with pending status.
10. Set submittedAt and timestamps.
11. Leave approvedAt and approvedBy empty.
12. Record only necessary safe submission metadata.
13. Return a confirmation that the review awaits approval.
A client must never be able to approve its own review by changing request fields.
11. Review Status Lifecycle
Status	Meaning	Public Visibility
pending	Submitted, awaiting admin review	No
approved	Approved by authorized admin	Yes, if not hidden/archived
rejected	Admin decided not to publish	No
hidden	Previously approved, temporarily removed	No
archived	Removed from active management	No


Rules:
- All new public submissions start as pending.
- Only authorized admins can moderate.
- Pending/rejected/hidden/archived reviews are excluded from public API.
- Restore must not automatically publish a review.
- Validate all status transitions on the backend.
- Generic update endpoints must not bypass moderation permissions.
12. Admin Navigation and Route Protection
Add Review Management to the existing Admin sidebar.
Property	Requirement
English	Review Management
Marathi	अभिप्राय व्यवस्थापन
Suggested Icon	bi-chat-square-text or bi-star
Route	/admin/reviews
Access	Authorized admins only


Requirements:
- Reuse existing Admin route guard and authentication.
- Require review.read to view.
- Enforce permissions again on backend APIs.
- Do not rely on hiding buttons as the security boundary.
- Unauthenticated users are redirected to Admin login.
- Unauthorized users receive an access-denied state.
Pending Count Indicator
If supported by the existing Admin layout, show a pending-review count beside the sidebar item. Fetch it from the backend and update it after moderation. Never hardcode the count.
13. Admin Review Dashboard
The page should contain:
1. Page heading and description.
2. Summary cards.
3. Pending Reviews tab/list.
4. Approved tab.
5. Rejected tab.
6. Hidden tab.
7. Archived tab.
8. Search and filters.
9. Reviews table/list.
10. Pagination.
11. Review details view.
12. Moderation action dialogs.
Summary Cards
English	Marathi
Total Reviews	एकूण अभिप्राय
Pending	प्रलंबित
Approved	मंजूर
Rejected	नाकारलेले
Hidden	लपवलेले
Archived	संग्रहित


Counts must be calculated from database records through the backend. Define whether Total includes archived records. Show loading and error states.
14. Admin Reviews List
Table Columns
Column	Description
Customer Name	Public display name
Rating	1–5 stars
Review	Short text preview
Event Type	Optional
Submitted At	Submission date/time
Status	Moderation status
Actions	View and permitted moderation actions


Requirements:
- Default view should prioritize pending submissions.
- Sort pending reviews newest first by default.
- Use server-side pagination.
- Show safe text previews.
- Do not show contact details in the list by default.
- Refresh list and counts after moderation.
- Show loading, empty, and error states.
- Use stable database IDs as React keys.
15. Search, Filters, Sorting, and Pagination
Search Fields
- Customer display name.
- Review message.
- Event/service type, if stored.
- Internal reference ID, if implemented.
Search requirements:
- Partial matching.
- Trim search text.
- Debounce frontend requests.
- Search on backend.
- Safely handle user input.
- Reset page when query changes.
Filters
- Status.
- Rating (1–5).
- Submission date range.
- Event/service type, if enabled.
Sorting
- Newest submitted.
- Oldest submitted.
- Highest rating.
- Lowest rating.
- Recently moderated.
Filters must work together. Validate all query parameters and enforce a safe maximum page size.
16. View Review Details
Suggested route: /admin/reviews/:id

Display:
- Customer display name.
- Rating.
- Full review message.
- Event/service type/date, if provided.
- Submission timestamp.
- Current status.
- Moderation history.
- Internal moderation note, if implemented.
- Rejection reason, if stored.
- Contact details only for admins with explicit permission.
- Approval timestamp, if approved.
Requirements:
- Fetch latest record from backend.
- Handle loading, invalid ID, and not-found states.
- Render user content as safe text.
- Do not expose private details to unauthorized admins.
- Show actions only when the current admin has permission.
17. Approve Review
Suggested permission: review.approve

Workflow:
1. Admin opens a pending review.
2. Admin reads the full review.
3. Admin clicks Approve.
4. Show confirmation explaining that approval makes the review eligible for public display.
5. Frontend calls the protected API.
6. Backend checks authentication, permission, and current status.
7. Backend sets status: "approved".
8. Backend sets approvedAt and approvedBy.
9. Backend records an audit event.
10. Frontend refreshes list and counts.
11. Review becomes eligible for public API responses.
Endpoint: PATCH /api/v1/admin/reviews/:id/approve

Suggested request:
{
  "moderationNote": ""
}
The moderation note is optional and private. Do not expose it publicly.

Rules:
- Only eligible pending reviews may be approved.
- Reject invalid status transitions.
- Do not change customer wording during approval.
- Do not expose contact information.
- Do not optimistically show success before backend confirmation.
18. Reject Review
Suggested permission: review.reject

Workflow:
- Admin selects Reject.
- Show confirmation.
- Allow an optional internal rejection reason.
- Backend sets status: "rejected", rejectedAt, and rejectedBy.
- Record audit event.
- Update pending count and list.
- Keep rejected review private.
Endpoint: PATCH /api/v1/admin/reviews/:id/reject

Suggested request:
{
  "rejectionReason": "Internal moderation reason"
}
Possible moderation reasons:
- Spam or advertising.
- Abusive or hateful content.
- Personal information disclosed.
- Content unrelated to the business.
- Duplicate or automated submission.
Do not reject a review merely because it is critical or has a low rating. Apply the approved moderation policy consistently. Rejection reasons are internal and must never appear in public API responses.
19. Hide and Unhide Approved Reviews
Suggested permissions: review.hide, review.unhide

Hide:
- Show confirmation.
- Change status to hidden or use the approved visibility field.
- Record hiddenAt and hiddenBy.
- Remove from public API results.
- Retain the record.
- Record audit event.
Unhide:
- Require permission.
- Confirm review is eligible for public display.
- Return to approved.
- Record action and update public visibility.
Do not automatically unhide rejected or archived reviews.
20. Archive and Restore
Archive
Suggested permission: review.archive
- Show confirmation.
- Set status to archived.
- Set archivedAt and archivedBy.
- Remove from public API.
- Exclude from default active list.
- Retain according to approved retention policy.
- Record audit event.
Restore
Suggested permission: review.restore
- Show confirmation.
- Restore to pending by default.
- Do not automatically republish.
- Clear archive metadata as appropriate.
- Record audit event.
- Update list and summary.
21. Delete Requirements
Permanent deletion is destructive.

Suggested permission: review.delete

Requirements:
1. Show a confirmation dialog identifying the review.
2. Explain permanent deletion if enabled.
3. Check retention and privacy requirements.
4. Enforce backend permission.
5. Delete only after authorization.
6. Record a deletion audit event where possible without retaining unnecessary review content.
7. Refresh list and summary.
If permanent deletion is not approved, disable Delete and use Archive. Delete must remain separate from Reject and Archive.
22. Internal Moderation Notes
Optional feature, subject to owner approval:
- Notes are visible only to authorized admins.
- Notes never appear in public API.
- Notes must not overwrite customer review text.
- Record who created/updated notes and when.
- Validate note length.
- Do not store unrelated sensitive information.
23. Public Approved Reviews API
Endpoint: GET /api/v1/public/reviews

The backend must return only reviews whose status is approved and which are not archived or hidden.

Public response fields may include:
- Safe review ID.
- Customer display name.
- Rating.
- Review message.
- Approved/publication date, if configured.
- Approved event/service label, if configured.
Never return:
- Email or phone.
- IP/device information.
- Internal moderation notes.
- Rejection reason.
- Admin IDs.
- Audit history.
- Pending/rejected/hidden/archived status.
- Internal spam signals.
Example Response
{
  "success": true,
  "data": {
    "reviews": [
      {
        "id": "PUBLIC_REVIEW_ID",
        "customerName": "Customer Display Name",
        "rating": 5,
        "message": "Example approved review.",
        "publishedAt": "2026-01-15T10:00:00.000Z"
      }
    ],
    "summary": {
      "averageRating": 5,
      "totalApprovedReviews": 1
    },
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "totalPages": 1
    }
  }
}
This is a structural example only. Do not insert it as a live review.

Public API requirements:
- Filter on the backend; never trust a frontend status filter.
- Use pagination or a controlled page size.
- Sort by approved display order or newest approved first.
- Exclude private fields using an explicit field allowlist.
- Return an empty result when no approved reviews exist.
- Never provide a public parameter to retrieve pending or rejected reviews.
24. Rating Statistics
If the public website shows average rating or review count:
- Calculate using approved, visible reviews only.
- Exclude pending, rejected, hidden, and archived records.
- Update/recalculate after moderation changes.
- Do not hardcode values.
- Define rounding rules.
- Do not show a misleading rating when there are no approved reviews.
Possible statistics: average rating, total approved reviews, and count per star rating.
25. English and Marathi Requirements
Bilingual support is mandatory for the Admin Panel.

Use the existing global language switcher and centralized translation system. Switching language must update the current module without a full reload and remain consistent across Admin routes.

Translate:
- Sidebar item.
- Page title.
- Summary cards.
- Tabs and statuses.
- Table headings.
- Search and filters.
- Rating labels.
- Form labels and buttons.
- Approve/reject/hide/archive dialogs.
- Success/error messages.
- Validation messages.
- Loading and empty states.
- Pagination and access-denied messages.
Suggested Translation Reference
English	Marathi
Review Management	अभिप्राय व्यवस्थापन
Add Your Review	तुमचा अभिप्राय द्या
Customer Name	ग्राहकाचे नाव
Rating	रेटिंग
Review Message	अभिप्राय
Submit Review	अभिप्राय सबमिट करा
Pending	प्रलंबित
Approved	मंजूर
Rejected	नाकारलेले
Hidden	लपवलेले
Archived	संग्रहित
Approve	मंजूर करा
Reject	नाकारा
Hide	लपवा
Restore	पुनर्संचयित करा
Delete	हटवा
Submitted At	सबमिट केल्याची तारीख
Awaiting Approval	मंजुरीच्या प्रतीक्षेत
No Reviews Found	कोणतेही अभिप्राय आढळले नाहीत


Customer review content must remain in its original language. Do not automatically translate or rewrite the customer's message. Marathi translations must be reviewed for natural wording.
26. Frontend Requirements
Suggested public components:
src/
  components/
    reviews/
      ReviewsSection.jsx
      ReviewCard.jsx
      AddYourReviewButton.jsx
      ReviewSubmissionModal.jsx
      ReviewForm.jsx
      StarRatingInput.jsx
      ReviewSubmissionSuccess.jsx
  services/
    publicReviewService.js
Suggested Admin components:
src/
  modules/
    reviews/
      pages/
        ReviewManagementPage.jsx
        ReviewDetailsPage.jsx
      components/
        ReviewSummaryCards.jsx
        ReviewTabs.jsx
        ReviewTable.jsx
        ReviewFilters.jsx
        ReviewStatusBadge.jsx
        ApproveReviewModal.jsx
        RejectReviewModal.jsx
      services/
        reviewAdminService.js
Adapt to the actual repository and reuse existing shared components.

Implementation rules:
- React functional components.
- Bootstrap 5 and Bootstrap Icons.
- Existing Axios/API client.
- API calls in service files.
- Existing authentication and permission helpers.
- Existing language management.
- Reuse shared modals, tables, notifications, and form controls.
- No mock review data or localStorage source of truth.
- Render customer content as safe text, not raw HTML.
Required UI states:
- Loading.
- Empty state.
- Validation errors.
- Submitting.
- Submission success/failure.
- Rate limited.
- Approving/rejecting.
- Permission denied.
- Record not found.
- Network/server error.
27. Backend API Summary
Method	Endpoint	Access	Purpose
POST	/api/v1/public/reviews	Public, rate-limited	Submit review
GET	/api/v1/public/reviews	Public	Approved reviews only
GET	/api/v1/admin/reviews	review.read	Admin list
GET	/api/v1/admin/reviews/stats	review.read	Summary counts
GET	/api/v1/admin/reviews/:id	review.read	Review details
PATCH	/api/v1/admin/reviews/:id/approve	review.approve	Approve
PATCH	/api/v1/admin/reviews/:id/reject	review.reject	Reject
PATCH	/api/v1/admin/reviews/:id/hide	review.hide	Hide
PATCH	/api/v1/admin/reviews/:id/unhide	review.unhide	Unhide
PATCH	/api/v1/admin/reviews/:id/archive	review.archive	Archive
PATCH	/api/v1/admin/reviews/:id/restore	review.restore	Restore
DELETE	/api/v1/admin/reviews/:id	review.delete	Permanent delete, if enabled


Suggested Admin list query parameters:
page, limit, search, status, rating, eventType, startDate, endDate, sortBy, sortOrder.

Validate parameters and enforce a safe maximum page size.
28. MongoDB and Mongoose Schema
Suggested collection: reviews.
import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: "Rating must be a whole number."
      }
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000
    },
    eventType: {
      type: String,
      default: null,
      trim: true
    },
    eventDate: {
      type: Date,
      default: null
    },
    contactEmail: {
      type: String,
      default: null,
      select: false,
      trim: true,
      lowercase: true
    },
    contactPhone: {
      type: String,
      default: null,
      select: false,
      trim: true
    },
    consentAccepted: {
      type: Boolean,
      required: true,
      validate: {
        validator: value => value === true,
        message: "Review consent is required."
      }
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "hidden", "archived"],
      default: "pending",
      index: true
    },
    submittedAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    approvedAt: {
      type: Date,
      default: null
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null
    },
    rejectedAt: {
      type: Date,
      default: null
    },
    rejectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null
    },
    rejectionReason: {
      type: String,
      default: "",
      maxlength: 1000,
      select: false
    },
    moderationNotes: {
      type: String,
      default: "",
      maxlength: 2000,
      select: false
    },
    hiddenAt: {
      type: Date,
      default: null
    },
    hiddenBy: {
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
    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null
    },
    moderatedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

reviewSchema.index({ status: 1, submittedAt: -1 });
reviewSchema.index({ status: 1, rating: 1 });
reviewSchema.index({ status: 1, approvedAt: -1 });

export default mongoose.model("Review", reviewSchema);
This is a starting schema. Align it with existing models and naming conventions. Add only indexes justified by actual query patterns.

Database requirements:
- MongoDB is the source of truth.
- New public records default to pending.
- Use Mongoose validation and timestamps.
- Validate ObjectIds.
- Keep private contact fields excluded by default.
- Keep moderation notes/rejection reasons excluded from public serialization.
- Store only necessary abuse-prevention metadata.
- Define retention and deletion policies.
- Do not store unrelated sensitive data.
29. Backend Folder Structure
Suggested structure; adapt to the existing backend:
src/
  models/
    Review.js
  routes/
    publicReview.routes.js
    adminReview.routes.js
  controllers/
    publicReview.controller.js
    adminReview.controller.js
  services/
    publicReview.service.js
    adminReview.service.js
    reviewModeration.service.js
  validators/
    publicReview.validator.js
    adminReview.validator.js
  middleware/
    auth.middleware.js
    authorize.middleware.js
    reviewRateLimit.middleware.js
  utils/
    auditLogger.js
Responsibilities:
- Routes: endpoint and middleware mapping.
- Controllers: HTTP request/response handling.
- Services: database and moderation business logic.
- Validators: public and Admin input validation.
- Middleware: authentication, permissions, and abuse controls.
- Audit utility: safe moderation event logging.
Reuse existing middleware and utilities. Do not duplicate them.
30. Authorization and Permissions
Suggested permission identifiers:
- review.read
- review.approve
- review.reject
- review.hide
- review.unhide
- review.archive
- review.restore
- review.delete
- review.manage-notes
- review.view-contact
Requirements:
1. Define permissions on the backend.
2. Assign permissions to roles only after owner approval.
3. Check permissions for every protected action.
4. Never trust permissions sent by the browser.
5. Restrict permanent deletion and contact-data access.
6. Reject unauthorized status changes.
7. Record sensitive moderation actions.
8. Follow least-privilege access.
The owner must approve which admin roles can approve/reject reviews. Do not assume all staff members may publish customer content.
31. Spam and Abuse Prevention
The public submission endpoint does not require login, so apply appropriate controls:
- Rate-limit submissions.
- Validate request size and content.
- Reject malformed payloads.
- Consider a honeypot or low-friction bot control.
- Add CAPTCHA only if approved or needed due to spam.
- Detect repeated rapid submissions where practical.
- Do not automatically reject a genuine low-rated or critical review.
- Avoid permanent IP blocking as the default.
- Do not expose detailed anti-abuse rules in public errors.
- Store only the minimum security metadata required.
- Define retention and access controls for IP/device metadata.
Set actual rate-limit thresholds after considering hosting capacity and observed abuse. Do not invent production thresholds.
32. Privacy and Data Protection
- Collect only data needed to display and moderate reviews.
- Keep email/phone optional unless owner-approved.
- Never display private contact details publicly.
- Explain moderation in the consent text.
- Do not use contact details for unrelated marketing without separate consent.
- Restrict access to private contact fields.
- Keep internal notes and rejection reasons private.
- Exclude private fields from public API, metadata, analytics, and logs.
- Define retention and deletion procedures.
- Provide a process for handling customer requests to remove reviews, subject to applicable policy.
33. Audit History
Record:
- Review submitted.
- Review approved.
- Review rejected.
- Review hidden/unhidden.
- Review archived/restored.
- Review permanently deleted.
- Internal moderation note created/updated.
- Private contact data accessed, if policy requires.
Audit data may include review ID, admin ID, event type, timestamp, request ID, and safe status-change metadata.

Never record passwords, JWTs, authorization headers, or unnecessary contact information. Avoid storing full private review payloads in audit logs.
34. Error Handling
Situation	HTTP Status
Successful submission/read/update	200 / 201
Invalid request	400
Missing/invalid admin authentication	401
Insufficient permission	403
Review not found	404
Invalid status transition	409
Request too large	413
Unsupported content type	415
Rate limit exceeded	429
Unexpected server error	500


Requirements:
- Use consistent response structures.
- Keep machine-readable error codes stable.
- Translate user-facing messages into English and Marathi.
- Never expose stack traces or database internals.
- Do not reveal detailed spam-detection rules in public errors.
35. Performance Requirements
- Use server-side pagination.
- Add indexes for actual query patterns.
- Debounce Admin search.
- Return only required fields.
- Exclude private fields from public queries.
- Avoid repeated summary requests.
- Cache public approved reviews only if invalidation is reliable.
- Refresh/revalidate public data after approve, hide, unhide, or archive.
- Calculate rating summaries efficiently.
- Do not load every review into the browser.
36. Responsive Design Requirements
Support desktop, laptop, tablet, and mobile.
- Use Bootstrap responsive layout.
- Make star rating touch-friendly.
- Keep form labels and validation readable.
- Prevent horizontal overflow.
- Use responsive review cards.
- Ensure modal/drawer fits mobile screens.
- Make Admin table scrollable or use a suitable mobile card layout.
- Keep moderation actions accessible.
- Test both English and Marathi layouts.
37. Accessibility Requirements
- Use semantic headings and landmarks.
- Label every form field.
- Make star rating keyboard accessible.
- Announce validation and submission feedback.
- Manage modal focus correctly.
- Provide visible focus indicators.
- Do not rely on color alone for rating/status.
- Give icon-only buttons accessible names.
- Maintain sufficient contrast.
- Prevent Marathi text clipping.
- Render user content as safe text.
38. Testing Requirements
38.1 Public Form Tests
- Customer name required.
- Rating required and limited to 1–5.
- Message required and length validated.
- Consent required.
- Optional event/date validation.
- Marathi and English text accepted.
- Loading, success, and failure states work.
38.2 Public API Tests
- Valid submission succeeds.
- New record is saved as pending.
- Client cannot submit approved status.
- Client cannot set moderation fields.
- Invalid name/rating/message/consent rejected.
- Oversized request rejected.
- Rate limiting works.
- Submission response says awaiting approval.
- Public API never returns pending reviews.
38.3 Admin Moderation Tests
- Authorized admin can list and view pending reviews.
- Authorized admin can approve.
- Authorized admin can reject.
- Unauthorized admin cannot moderate.
- Approved review appears publicly.
- Rejected, hidden, pending, and archived reviews do not appear publicly.
- Restore does not automatically publish.
- Invalid status transitions are rejected.
- Statistics match database records.
- Audit events are recorded.
- Private contact data is permission-protected.
38.4 Public Display Tests
- Add Your Review button is visible and opens the form.
- Form works on mobile.
- Approved reviews display correctly.
- No unapproved review appears.
- Empty state works.
- Rating average uses approved visible reviews only.
- Contact information is never displayed.
- User-submitted HTML is rendered safely.
38.5 Language, Security, and Responsive Tests
- Admin module supports English and Marathi.
- Global language switch works.
- All labels, statuses, buttons, dialogs, and errors are translated.
- Customer content remains in original language.
- Authentication and permission checks work.
- Public API excludes private fields.
- XSS-safe rendering is verified.
- Desktop, tablet, and mobile layouts work.
Use a test database and synthetic test data. Never use genuine customer contact details in automated test fixtures.
39. Acceptance Criteria
- [ ] Add Your Review button appears in public Reviews section.
- [ ] Button opens the review submission form.
- [ ] Customer can enter name, rating, and review message.
- [ ] Consent is collected using approved wording.
- [ ] Marathi and English text can be submitted.
- [ ] Frontend and backend validation are implemented.
- [ ] Public endpoint has rate limiting and abuse controls.
- [ ] Valid submissions are stored in MongoDB.
- [ ] Every public submission starts as pending.
- [ ] Customer sees awaiting-approval confirmation.
- [ ] New submissions appear in Admin Pending Reviews.
- [ ] Authorized admin can view full review details.
- [ ] Authorized admin can approve or reject reviews.
- [ ] Unauthorized admins cannot moderate.
- [ ] Pending and rejected reviews never appear publicly.
- [ ] Only approved and visible reviews appear publicly.
- [ ] Hide/archive/restore work according to permissions.
- [ ] Restore does not automatically publish.
- [ ] Public API excludes private contact and moderation fields.
- [ ] Search, filters, sorting, and pagination work.
- [ ] Rating statistics use approved visible reviews only.
- [ ] Admin UI supports English and Marathi.
- [ ] Audit events are recorded.
- [ ] No mock review data or localStorage source of truth is used.
- [ ] Responsive, accessibility, security, and integration tests pass.
40. Definition of Done
The module is complete when:
1. Public Reviews section has a working Add Your Review button.
2. Public review form and validation are implemented.
3. Public API stores new reviews as pending.
4. Spam and rate-limit protections are implemented.
5. Admin Review Management displays pending submissions.
6. Admin details view works.
7. Approve and Reject actions use protected APIs.
8. Public website displays approved reviews only.
9. Pending, rejected, hidden, and archived reviews remain private.
10. Private contact data and moderation notes are protected.
11. English and Marathi Admin translations are complete.
12. Audit history is implemented.
13. Unit, integration, privacy, security, and responsive tests pass.
14. Owner approves moderation and public-display policies.
15. Code review is completed and changes are merged.
41. Pending Owner and Technical Decisions
Confirm before production:
1. Can customers submit without an account? Recommended initial approach: yes, with abuse controls.
2. Should email be collected? What is its purpose?
3. Should phone number be collected? What is its purpose?
4. Should customers choose a display name?
5. What are the final review length limits?
6. Should event/service type be collected?
7. Should event date be collected?
8. What is the final consent wording and privacy notice?
9. What moderation criteria should admins follow?
10. Which admin roles can approve and reject?
11. Are internal moderation notes required?
12. How long should rejected reviews be retained?
13. Should permanent deletion be enabled?
14. Should public reviews be newest-first or manually ordered?
15. Should the public section show average rating and total count?
16. Should publication dates be displayed?
17. Can customers request review removal?
18. Are confirmation emails or WhatsApp messages required? Not included unless approved.
19. Is CAPTCHA required at launch or only if spam becomes a problem?
20. Should public reviews use pagination or Load More?
Do not invent customer reviews, contact details, consent wording, moderation policy, or notification promises.
42. Suggested Development Tasks
1. Review existing public Reviews section and Admin architecture.
2. Review authentication, permissions, translations, and API conventions.
3. Confirm form fields and privacy requirements.
4. Confirm moderation statuses and transitions.
5. Implement Review model and indexes.
6. Implement public validation and rate limiting.
7. Implement public submission API.
8. Implement Admin list, details, and statistics APIs.
9. Implement approve and reject APIs.
10. Implement hide, unhide, archive, restore, and approved delete behavior.
11. Add Add Your Review button to public website.
12. Implement review form and confirmation state.
13. Connect Admin Review Management to backend data.
14. Connect public Reviews section to approved-review API.
15. Add English and Marathi translations.
16. Add audit logging.
17. Test permissions, public visibility, and private-field protection.
18. Test spam controls, responsive behavior, and accessibility.
19. Obtain owner approval for moderation policy.
20. Review and merge implementation.
43. Important Development Rules
- Every public submission must start as pending.
- Admin decides whether a review is approved for public display.
- Never publish a review automatically on submission.
- Never expose pending, rejected, hidden, or archived reviews publicly.
- Never expose customer email, phone, IP, or internal moderation notes.
- Do not change customer wording without an approved process.
- Do not reject a review only because it is critical or has a low rating.
- Keep Approve and Reject as explicit actions.
- Keep Archive and Delete separate.
- Use MongoDB/backend data as the source of truth.
- Do not use mock reviews or localStorage.
- Reuse existing architecture and shared components.
- Keep Admin UI bilingual.
- Validate and authorize all sensitive operations on the backend.
End of Document