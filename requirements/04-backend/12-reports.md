# 12. Reports Management – Backend Requirements

**Project:** Aditi Caterers Website  
**Module:** Admin Panel – Reports Management  
**File:** `12-reports-backend-requirements.md`  
**Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose  
**Frontend:** React + Vite, Bootstrap 5  
**Languages:** English and Marathi

## 1. Backend Overview

The Reports Management backend must provide accurate business reports using existing MongoDB collections.

The backend must:
- Generate reports from existing Enquiries, Bookings, Customers, Quotations, Services, Packages, Menu, Gallery, Awards, and Reviews collections.
- Provide summary metrics and chart data.
- Support date-range and report-specific filters.
- Support server-side pagination, sorting, and search.
- Generate CSV exports.
- Enforce authentication, role-based permissions, and data privacy.
- Never modify source business records while generating reports.

**Important:** MongoDB must remain the single source of truth. Do not use hardcoded, dummy, or fabricated report data.

## 2. Existing Database Collections

Reuse the existing project models and collections.

| Collection | Report Usage |
|---|---|
| Enquiries | Enquiry counts, statuses, event types |
| Bookings | Booking counts, statuses, event schedules |
| Customers | Customer summaries and repeat customers |
| Quotations | Quotation counts, statuses, amounts |
| Services | Service and event summaries |
| Packages | Package selection summaries |
| Menu | Menu selection summaries |
| Gallery | Published gallery count |
| Awards | Published awards count |
| Reviews | Approved and published review count |

Before implementation, inspect existing Mongoose models, field names, relationships, and status values.

Do not create duplicate collections or unnecessary report records.

## 3. Authentication and Authorization

All Reports APIs must require an authenticated admin session.

Reuse the existing authentication middleware and permission system.

Suggested permissions:

- `reports.view`
- `reports.enquiries.view`
- `reports.bookings.view`
- `reports.quotations.view`
- `reports.customers.view`
- `reports.services.view`
- `reports.content.view`
- `reports.export`

Permission rules:
- Owner / Super Admin: Access all permitted reports and exports.
- Authorized Admin: Access only assigned report categories.
- Staff without report permission: Access denied.
- Unauthenticated users: Access denied.

Backend permission middleware must validate every endpoint independently. Frontend menu visibility is not sufficient security.

## 4. API Routes

Create or integrate the following routes using the existing backend routing structure.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/reports/overview` | Reports dashboard summary |
| GET | `/api/admin/reports/enquiries` | Enquiry report |
| GET | `/api/admin/reports/bookings` | Booking report |
| GET | `/api/admin/reports/quotations` | Quotation report |
| GET | `/api/admin/reports/customers` | Customer report |
| GET | `/api/admin/reports/services` | Service and event report |
| GET | `/api/admin/reports/packages` | Package and menu report |
| GET | `/api/admin/reports/content` | Website content summary |
| GET | `/api/admin/reports/enquiries/export` | Export enquiry CSV |
| GET | `/api/admin/reports/bookings/export` | Export booking CSV |
| GET | `/api/admin/reports/quotations/export` | Export quotation CSV |
| GET | `/api/admin/reports/customers/export` | Export customer CSV |

Only implement export routes for supported report categories.

Use the project's existing API response conventions and route naming where applicable.

## 5. Common Query Parameters

Support the following parameters wherever relevant:

- `startDate`
- `endDate`
- `dateField`
- `status`
- `eventType`
- `serviceType`
- `packageId`
- `customerId`
- `search`
- `page`
- `limit`
- `sortBy`
- `sortOrder`

Backend validation:
- Validate date formats.
- Reject invalid date ranges.
- Ensure startDate is not later than endDate.
- Allow only supported filter fields.
- Use an allowlist for sorting fields.
- Restrict page size to 50 maximum.
- Prevent MongoDB operator injection.
- Ignore or reject unsupported parameters.

Default pagination:
- Page: 1
- Limit: 10
- Maximum limit: 50

## 6. Reports Overview API

**Endpoint:** `GET /api/admin/reports/overview`

Generate dashboard summary metrics from existing collections.

Required metrics, where corresponding data exists:

### Enquiry Summary
- Total enquiries.
- New / pending enquiries.
- Enquiries grouped by status.
- Enquiries by event type.

### Booking Summary
- Total bookings created.
- Confirmed bookings.
- Cancelled bookings.
- Bookings grouped by status.

### Quotation Summary
- Total quotations.
- Issued quotations.
- Accepted quotations.
- Rejected quotations.
- Expired quotations.
- Draft quotations.
- Accepted quoted value, if valid financial data exists.

### Customer Summary
- Total customer records.
- New customers in selected period.
- Customers with bookings.
- Repeat customers, only when the approved definition is implemented.

All summary metrics must be calculated from MongoDB aggregation pipelines or appropriate database queries.

Do not calculate authoritative totals in React.

## 7. Enquiry Reports API

**Endpoint:** `GET /api/admin/reports/enquiries`

Generate reports using the existing Enquiry collection.

### Summary Metrics
- Total enquiries.
- Enquiries grouped by status.
- Enquiries grouped by event type.
- Enquiries grouped by service type.
- Enquiries received by day, week, or month.
- Enquiries converted to bookings through an actual linked booking relationship.

### Table Fields
- Enquiry reference number.
- Customer name.
- Event type.
- Event date.
- Service type.
- Enquiry received date.
- Current status.
- Linked booking reference.

### Backend Rules
- Filter enquiry reports using the enquiry creation date by default.
- Event date reports must use the actual event date.
- Do not count enquiries as bookings without an explicit booking relationship.
- Exclude private notes from general reports.
- Mask customer phone and email unless the admin has permission to view them.

## 8. Booking Reports API

**Endpoint:** `GET /api/admin/reports/bookings`

Generate reports from the existing Booking collection.

### Summary Metrics
- Total bookings.
- Confirmed bookings.
- Cancelled bookings.
- Bookings grouped by status.
- Bookings grouped by event type.
- Bookings grouped by service type.
- Events scheduled during the selected period.

### Table Fields
- Booking reference.
- Customer name.
- Event type.
- Event date.
- Guest count, if available.
- Service type.
- Booking status.
- Booking creation date.
- Linked quotation reference.

### Date Filtering

Support two report modes:

1. `dateField=createdAt` – Bookings Created.
2. `dateField=eventDate` – Events Scheduled.

Use the existing Booking Management status values. Do not introduce a separate status system.

A booking must be counted as confirmed only when its stored status is the actual confirmed status.

Cancelled bookings must be reported separately.

Do not treat guest count as actual attendance.

## 9. Quotation Reports API

**Endpoint:** `GET /api/admin/reports/quotations`

Generate reports from the existing Quotation collection.

### Summary Metrics
- Total quotations created.
- Issued quotations.
- Accepted quotations.
- Rejected quotations.
- Expired quotations.
- Draft quotations.
- Total quoted value.
- Accepted quoted value.

### Table Fields
- Quotation number.
- Customer name.
- Linked enquiry reference.
- Linked booking reference.
- Quotation date.
- Valid-until date.
- Quotation status.
- Grand total.
- Currency.
- Last updated date.

### Financial Calculation Rules
- Calculate totals using stored quotation line items and existing approved server-side calculation logic.
- Reuse the same calculation rules as Quotation Management.
- Do not calculate quotation totals independently using different formulas.
- Exclude draft, rejected, and expired quotations from accepted quoted value.
- Accepted quotation value must not be presented as revenue or payment received.
- Do not assume tax rates, discounts, or additional charges.
- If currency or tax configuration is missing, suppress the affected financial summary or return an appropriate warning.

## 10. Customer Reports API

**Endpoint:** `GET /api/admin/reports/customers`

Generate reports from existing Customer records and their actual relationships.

### Summary Metrics
- Total customer records.
- New customers created in selected period.
- Customers with enquiries.
- Customers with bookings.
- Repeat customers, according to an owner-approved booking-count definition.

### Table Fields
- Customer reference.
- Customer name.
- Number of enquiries.
- Number of bookings.
- Most recent enquiry or booking date.
- Customer record creation date.

### Backend Rules
- Use existing Customer-to-Enquiry and Customer-to-Booking relationships.
- Do not identify customers using similar names alone.
- Do not merge duplicate customers without an approved identity-matching rule.
- Hide phone numbers and email addresses by default.
- Return contact details only when the authenticated admin has the appropriate permission.
- Define repeat-customer logic before enabling its metric.

## 11. Services and Event Reports API

**Endpoint:** `GET /api/admin/reports/services`

Generate reports using existing service, enquiry, and booking records.

### Required Metrics
- Enquiries grouped by event type.
- Bookings grouped by event type.
- Enquiries grouped by service type.
- Bookings grouped by service type.
- With Material selections.
- Without Material selections.
- Event demand by month or selected period.

### Backend Rules
- Use structured service and event fields from existing records.
- Use current approved service records where appropriate.
- Preserve historical service labels when historical snapshots are available.
- Do not infer service types from free-text notes.
- Do not count enquiry numbers as confirmed bookings.

## 12. Package and Menu Reports API

**Endpoint:** `GET /api/admin/reports/packages`

Generate reports only when package and menu selections are actually stored and linked to enquiries, quotations, or bookings.

### Required Metrics
- Most frequently selected packages.
- Package selection counts.
- Menu item selection counts.
- Service type associated with selections.

### Backend Rules
- Use existing stored package and menu references.
- Use historical snapshots for old bookings and quotations when available.
- Do not infer package popularity from page views.
- Do not calculate package profitability without cost and expense data.
- Do not include unpublished or inactive menu information in public reports.
- If selection relationships do not exist, return an unsupported-data indication instead of fabricated metrics.

## 13. Website Content Reports API

**Endpoint:** `GET /api/admin/reports/content`

Generate operational content summaries using existing collections.

Required metrics:
- Published gallery items count.
- Published awards count.
- Approved and published reviews count.
- Draft or inactive content count, where supported.

Use the actual publication, approval, archive, and deletion fields implemented in each module.

Do not include page views, visitor counts, traffic sources, or conversion rates unless a separate approved analytics integration exists.

## 14. Date Range and Timezone Handling

Support these date presets through frontend-supplied date ranges or validated backend parameters:

- Today.
- Yesterday.
- This week.
- This month.
- Previous month.
- This year.
- Custom date range.

Backend requirements:
- Validate all date ranges.
- Use a consistent reporting timezone.
- Confirm the timezone with the owner; IST may be the intended default.
- Convert date boundaries consistently when querying MongoDB.
- Use the correct date field for each report.
- Handle records at the start and end boundaries correctly.
- Do not mix creation date and event date in one report without clear labeling.

## 15. Aggregation and Data Processing

Use MongoDB aggregation pipelines for:
- Grouping records by status.
- Grouping records by event type.
- Grouping records by service type.
- Grouping records by month, week, or day.
- Counting linked enquiries and bookings.
- Calculating quotation summary values.
- Calculating customer booking counts.

Implementation rules:
- Use `$match` early in aggregation pipelines.
- Use `$group` for summary calculations.
- Use `$lookup` only where actual relationships require it.
- Use `$project` to return only permitted fields.
- Apply pagination at database level.
- Avoid fetching all documents into Node.js memory.
- Add indexes based on actual query patterns.

Do not create duplicate report documents when data can be calculated from existing collections.

## 16. Pagination, Sorting and Search

All detailed report endpoints must support server-side pagination.

Response pagination fields:
- `page`
- `limit`
- `totalRecords`
- `totalPages`

Sorting:
- Support only approved fields.
- Default to newest records first where appropriate.
- Validate `sortOrder` as `asc` or `desc`.

Search:
- Support relevant fields such as customer name and reference number.
- Escape search input.
- Do not accept arbitrary MongoDB query objects from the frontend.

Maximum page size: 50.

## 17. CSV Export APIs

Implement CSV export for supported tabular reports.

Export routes:
- `/api/admin/reports/enquiries/export`
- `/api/admin/reports/bookings/export`
- `/api/admin/reports/quotations/export`
- `/api/admin/reports/customers/export`

Requirements:
- Export only records matching applied filters.
- Reuse the same report filters and data rules as the corresponding report API.
- Enforce the same authentication and permission checks.
- Apply customer-data privacy rules.
- Preserve English and Marathi Unicode text.
- Use UTF-8 encoding and consider UTF-8 BOM for spreadsheet compatibility.
- Include report title, date range, and generated timestamp where practical.
- Format dates consistently.
- Keep currency values and currency codes clear.
- Prevent CSV formula injection for values starting with `=`, `+`, `-`, or `@`.
- Enforce a configurable export row limit.
- Return a clear error if the export limit is exceeded.

Use streaming for large exports where appropriate.

## 18. Print and PDF Support

Print view can use the existing frontend print implementation and report API data.

PDF export is optional.

If PDF generation is implemented:
- Include Aditi Caterers business name and approved logo.
- Include report title, filters, and generated timestamp.
- Support Marathi font rendering.
- Repeat table headers across pages.
- Apply the same permission and privacy restrictions as CSV export.

Do not implement a separate PDF system unless approved and required.

## 19. Standard API Response Format

Use the following consistent response structure, adapted to existing project conventions:

Successful response:

```json
{
  "success": true,
  "message": "Report generated successfully",
  "data": {
    "summary": {},
    "records": [],
    "pagination": {
      "page": 1,
      "limit": 25,
      "totalRecords": 0,
      "totalPages": 0
    },
    "filters": {
      "startDate": null,
      "endDate": null
    },
    "generatedAt": "2026-12-07T10:00:00.000Z"
  }
}
```

The example is only a response structure. All production values must come from actual MongoDB results and the server clock.

For overview or content endpoints, return the appropriate summary structure without unnecessary records or pagination fields.

Error response:

```json
{
  "success": false,
  "message": "Unable to generate report",
  "error": {
    "code": "REPORT_GENERATION_FAILED"
  }
}
```

Use suitable HTTP status codes:
- `200` – Successful report.
- `400` – Invalid filters or date range.
- `401` – Unauthenticated.
- `403` – Permission denied.
- `404` – Unsupported report resource, where appropriate.
- `429` – Rate limit exceeded.
- `500` – Internal server error.

Never expose stack traces, database credentials, or internal secrets in production responses.

## 20. Suggested Backend Folder Structure

Follow the existing backend conventions. A suggested structure is:

```text
backend/
└── src/
    ├── controllers/
    │   └── admin/
    │       └── reportController.js
    ├── routes/
    │   └── admin/
    │       └── reportRoutes.js
    ├── services/
    │   └── admin/
    │       └── reportService.js
    ├── utils/
    │   └── reportHelpers.js
    ├── middleware/
    │   └── reportPermission.js
    └── validators/
        └── reportValidator.js
```

Do not create duplicate models for data already stored in existing collections.

## 21. Error Handling

Handle:
- Invalid date ranges.
- Invalid filters.
- Database connection failures.
- Missing or unavailable collections.
- Aggregation failures.
- Unauthorized report access.
- Export failures.
- Export size limits.
- Invalid pagination and sorting.
- Missing optional relationships.

Return consistent API errors.

Do not return fake zero values when the database query fails. Distinguish between:
- A successful query with zero records.
- An unavailable data source.
- A failed report query.

Log technical errors on the server without exposing sensitive customer data.

## 22. Performance and Database Indexing

Review existing indexes before adding new ones.

Consider indexes for:
- `createdAt`
- `eventDate`
- `status`
- `customerId`
- `bookingId`
- `quotationId`
- `eventType`
- `serviceType`

Create compound indexes only according to actual query patterns.

Additional requirements:
- Use aggregation rather than loading all records.
- Paginate large report datasets.
- Limit export operations.
- Avoid unbounded queries.
- Configure appropriate query timeouts.
- Avoid unnecessary repeated database queries.
- Do not share cached private report data between different admins.
- If caching is introduced, define expiration, invalidation, and permission isolation.

## 23. Data Integrity Rules

- Reports must read from existing collections.
- Generating a report must never modify business records.
- Do not create duplicate report records.
- Use existing references between enquiries, customers, bookings, and quotations.
- Handle deleted, archived, or unavailable related records safely.
- Follow the existing soft-delete and archive policy.
- Define whether archived and deleted records are included in each report.
- Use historical snapshots where available.
- Keep metric definitions consistent across overview, tables, and exports.
- Never fabricate missing business data.

## 24. Security and Privacy

- Protect every report endpoint with authentication.
- Enforce role-based permissions on every request.
- Restrict access to customer and financial data.
- Do not return internal notes unless authorized.
- Prevent NoSQL injection.
- Sanitize search and filter parameters.
- Escape CSV formula values.
- Protect export endpoints with rate limits.
- Log sensitive export actions with admin ID, report type, filters, timestamp, and outcome.
- Do not log complete phone numbers or email addresses.
- Do not expose environment variables or API secrets.
- Use HTTPS in production.

## 25. Testing Requirements

### Functional Testing
- Test all report endpoints.
- Verify overview counts against MongoDB records.
- Verify enquiry and booking filters.
- Verify quotation status and amount calculations.
- Verify customer enquiry and booking relationships.
- Verify service and event grouping.
- Verify package and menu summaries where relationships exist.
- Verify website content counts.
- Verify date presets and custom ranges.
- Verify pagination, sorting, and search.
- Verify CSV exports match applied filters.
- Verify Marathi text in CSV exports.
- Verify empty and error responses.

### Security Testing
- Unauthenticated users must receive `401`.
- Users without permission must receive `403`.
- Unauthorized customer contact fields must remain hidden.
- Export APIs must enforce the same permissions.
- Test CSV formula-injection protection.
- Test invalid sort and filter parameters.
- Test export row limits.
- Verify private data is not shared through caching.

### Data Accuracy Testing
- Compare report counts with MongoDB source records.
- Test date boundaries.
- Test missing optional fields.
- Test archived and deleted records.
- Test Draft, Issued, Accepted, Rejected, and Expired quotations.
- Verify accepted quotation value is not treated as revenue.
- Verify enquiries are not counted as confirmed bookings.

## 26. Definition of Done

- [ ] Existing database models and relationships inspected.
- [ ] Reports routes implemented.
- [ ] Authentication and permission middleware applied.
- [ ] Overview aggregation implemented.
- [ ] Enquiry reports implemented.
- [ ] Booking reports implemented.
- [ ] Quotation reports implemented.
- [ ] Customer reports implemented.
- [ ] Services and event reports implemented.
- [ ] Package and menu reports implemented where data exists.
- [ ] Website content reports implemented.
- [ ] Date-range and report-specific filters implemented.
- [ ] Server-side pagination and sorting implemented.
- [ ] CSV exports implemented for supported reports.
- [ ] Customer privacy rules enforced.
- [ ] Standard API responses and error handling implemented.
- [ ] Performance and indexing reviewed.
- [ ] Functional, security, and data accuracy tests passed.
- [ ] Frontend integration verified end to end.

## 27. Implementation Instructions

Before coding:

1. Inspect the completed Reports frontend and its API service.
2. Inspect existing backend routes, controllers, services, middleware, and Mongoose models.
3. Identify actual collection names, field names, status values, and relationships.
4. Map every frontend metric, chart, filter, table, and export action to the correct backend API.
5. Reuse existing models and business logic, especially quotation calculations and booking statuses.
6. Implement only features supported by actual stored data.
7. Connect all APIs to the completed frontend and test the complete flow.

**Important Development Rules:**
- Do not redesign or modify the completed frontend.
- Do not create dummy data or hardcoded report totals.
- Do not create duplicate database models or collections.
- Do not change existing booking, enquiry, customer, or quotation logic unnecessarily.
- Do not modify source records while generating reports.
- Do not assume fields or relationships; inspect the existing code first.
- Keep changes limited to Reports Management and required API integration.

The final implementation must generate accurate reports directly from the existing MongoDB database.