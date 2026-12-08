# 02. Admin Dashboard – Backend Requirements

**Project:** Aditi Caterers Website  
**Module:** Admin Panel – Dashboard  
**File:** `02-admin-dashboard-backend.md`  
**Frontend:** React + Vite + Bootstrap 5  
**Backend:** Node.js + Express.js  
**Database:** MongoDB Atlas + Mongoose  
**Route:** `/admin/dashboard`

## 1. Objective

Develop a complete backend for the Admin Dashboard based on the existing frontend requirements.

The dashboard must display accurate information from MongoDB, including:

- Total and new enquiries.
- Enquiry status summary.
- Confirmed events.
- Upcoming events.
- Recent enquiries.
- Optional analytics.
- Optional notifications.
- Actual content-module statistics where supported.

All dashboard values must come from existing database records. Never use hardcoded, mock, sample, or fabricated business data.

## 2. Development Instructions

Before implementation:

1. Inspect the existing backend structure, models, controllers, routes, middleware, and authentication.
2. Inspect the existing Enquiry Management and Booking Management modules.
3. Identify the actual database fields and status values used by the project.
4. Check whether confirmed bookings use the Enquiry collection or a separate Booking collection.
5. Reuse existing models and services.
6. Do not create duplicate collections or dashboard-specific records.
7. Connect the dashboard frontend to real backend APIs.
8. Complete all frontend dashboard features that are currently missing or non-functional.
9. Preserve existing admin functionality and navigation.
10. Avoid unnecessary refactoring.

## 3. Dashboard Overview API

**Endpoint:** `GET /api/admin/dashboard/overview`

This API should provide all essential dashboard information.

### Response Sections

**A. Summary**

Return:

- Total Enquiries.
- New Enquiries.
- Contacted Enquiries.
- Quotations Sent.
- Confirmed Events.
- Upcoming Events.

Only include metrics supported by the existing database workflow.

**B. Enquiry Status Summary**

Return enquiry counts grouped by actual status:

- New.
- Contacted.
- Quotation Sent.
- Confirmed.
- Event Completed.
- Cancelled.

Use the exact status values already defined in the Enquiry Management module.

**C. Recent Enquiries**

Return the latest 5–10 enquiries, sorted by submission date in descending order.

Fields:

- Enquiry ID.
- Customer Name.
- Mobile Number.
- Event Type.
- Event Date.
- Guest Count.
- Catering Type.
- Status.
- Submitted Date.

Return only the fields required by the dashboard. Respect existing permissions and privacy rules.

**D. Upcoming Events**

Return confirmed events with valid future event dates.

Fields:

- Booking/Enquiry ID.
- Customer Name.
- Event Type.
- Event Date.
- Guest Count.
- Event Location, if available.
- Booking Status.

Sort by nearest upcoming event first.

Exclude:
- Cancelled events.
- Past events.
- Records without valid event dates.
- Unconfirmed enquiries.

Do not treat an enquiry as a confirmed event unless its actual database status or booking record confirms it.

## 4. Analytics API

**Endpoint:** `GET /api/admin/dashboard/analytics`

Implement this API if analytics are included in the initial dashboard release.

Supported query parameters:

- `range=7d`
- `range=30d`
- `range=90d`
- `startDate`
- `endDate`

Analytics:

1. Enquiries received over time.
2. Enquiries grouped by event type.
3. Enquiries grouped by status.
4. Confirmed events over time, if supported.

Use MongoDB aggregation pipelines.

Requirements:

- Validate all date parameters.
- Use the configured business timezone.
- Avoid unnecessary full-collection queries.
- Return chart-ready data.
- Return empty arrays when no matching records exist.
- Do not calculate misleading growth or conversion percentages.
- Use consistent date boundaries.

## 5. Optional Notification API

Only implement these APIs if an actual notification system exists.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/dashboard/notifications` | Fetch admin notifications |
| PATCH | `/api/admin/dashboard/notifications/:id/read` | Mark notification as read |
| PATCH | `/api/admin/dashboard/notifications/read-all` | Mark all as read |

Notifications may include:

- New enquiry received.
- Upcoming event reminder.
- Important admin task.

Rules:

- Use actual system events.
- Unread counts must come from stored notification records.
- Do not generate fake notifications.
- Follow existing admin permissions.
- Do not expose unnecessary customer information.

## 6. Optional Module Statistics

If the required models already exist, optionally return:

- Total active packages.
- Total published menu items.
- Total published gallery images.
- Total approved reviews.
- Total active services.

These statistics must come from their respective existing collections.

Do not create new collections only for displaying dashboard counts.

Only display these statistics if they provide useful information and the corresponding modules are implemented.

## 7. MongoDB Integration

Use existing collections and models.

| Dashboard Data | Source |
|---|---|
| Total Enquiries | Existing Enquiry model |
| New Enquiries | Existing Enquiry model |
| Status Summary | Existing Enquiry model |
| Recent Enquiries | Existing Enquiry model |
| Confirmed Events | Existing confirmed enquiry/booking records |
| Upcoming Events | Existing confirmed event records |
| Analytics | Existing enquiry and booking records |
| Notifications | Existing notification model, if available |
| Content Statistics | Existing module models |

### Database Rules

- Use Mongoose count queries and aggregation pipelines.
- Reuse existing schema fields and relationships.
- Avoid duplicate counting between enquiries and bookings.
- Exclude cancelled events from upcoming events.
- Use actual stored values.
- Handle missing dates safely.
- Add indexes for frequently queried fields where appropriate.
- Do not modify existing customer, enquiry, booking, or quotation records.

## 8. Authentication and Authorization

Protect all dashboard APIs using existing authentication middleware.

Suggested permission:

`dashboard.view`

Requirements:

- Unauthenticated requests must return HTTP 401.
- Authenticated users without permission must receive HTTP 403.
- Reuse existing role-based access control.
- Do not rely only on frontend route protection.
- Do not expose passwords, tokens, internal notes, or private customer information.

The dashboard must not be accessible through public APIs.

## 9. Response Format

Use a consistent response format.

Example:

```json
{
  "success": true,
  "data": {
    "summary": {
      "totalEnquiries": 0,
      "newEnquiries": 0,
      "contactedEnquiries": 0,
      "quotationSent": 0,
      "confirmedEvents": 0,
      "upcomingEvents": 0
    },
    "statusSummary": [],
    "recentEnquiries": [],
    "upcomingEvents": []
  }
}
```

This is only an illustrative response structure. Production values must be calculated from MongoDB.

### Error Handling

Return meaningful HTTP status codes:

- 400 – Invalid request or date parameters.
- 401 – Authentication required.
- 403 – Permission denied.
- 404 – Requested resource not found, where applicable.
- 500 – Internal server error.

Never expose database errors, stack traces, or sensitive server information.

## 10. Performance Requirements

- Use efficient MongoDB aggregation.
- Fetch only the required fields.
- Limit recent enquiry results.
- Limit upcoming event results.
- Avoid fetching the entire collection.
- Use appropriate database indexes.
- Avoid unnecessary repeated API calls.
- Avoid excessive automatic polling.
- Allow manual refresh.
- Load optional analytics separately when possible.
- Prevent duplicate API requests during refresh.

## 11. Frontend and Backend Integration

Connect all dashboard components to the corresponding API.

| Frontend Component | Backend Source |
|---|---|
| Summary Cards | Dashboard Overview API |
| Enquiry Status Summary | Dashboard Overview API |
| Recent Enquiries | Dashboard Overview API |
| Upcoming Events | Dashboard Overview API |
| Analytics Charts | Dashboard Analytics API |
| Notification Badge | Notification API, if implemented |
| Refresh Button | Refetch dashboard APIs |
| View Enquiry | Existing Enquiry Details API |
| View Booking | Existing Booking Details API |

Requirements:

- Fetch data when the dashboard loads.
- Display loading states until the API responds.
- Show actual zero values only after a successful response.
- Display errors when APIs fail.
- Provide retry functionality.
- Allow individual dashboard sections to show errors without hiding other successfully loaded sections.
- Refresh data after relevant admin operations where practical.

Never display fake records when the backend is unavailable.

## 12. Professional Admin Dashboard Design Requirements

Redesign the existing Admin Dashboard to look modern, clean, professional, and suitable for a real catering business management system.

### A. Overall Design

Use a premium business dashboard layout.

- Clean white/light background.
- Existing Aditi Caterers burgundy and gold brand colors.
- Primary Burgundy: `#641E2B`.
- Gold Accent: `#C9A45C`.
- Light Background: `#FAF7F2` where appropriate.
- Professional typography.
- Consistent spacing and alignment.
- Subtle borders and shadows.
- Clean Bootstrap 5 components.
- Bootstrap Icons instead of emojis.

Do not introduce random colors, excessive gradients, unnecessary animations, or oversized components.

### B. Sidebar

Create a professional sidebar with:

- Aditi Caterers logo.
- Dashboard.
- Enquiries.
- Bookings.
- Quotations.
- Customers.
- Services.
- Packages.
- Food Menu.
- Gallery.
- Awards.
- Reviews.
- FAQs.
- Reports.
- Website Settings.
- Logout.

Show only modules that exist and are authorized for the current admin.

Requirements:
- Clear active menu highlighting.
- Consistent Bootstrap Icons.
- Collapsible desktop sidebar.
- Responsive mobile off-canvas sidebar.
- Proper spacing and readable labels.

Reuse existing route names. Do not create dead links.

### C. Top Header

Include:

- Sidebar toggle.
- Dashboard breadcrumb/title.
- Notification icon only if notifications exist.
- Admin profile menu.
- Logout option.

Keep the header compact and uncluttered.

### D. Welcome Section

Display:

- Dashboard heading.
- Welcome message with the authenticated admin's display name.
- Current date.
- Last updated timestamp, if accurate.
- Refresh button.

Do not display sensitive account information.

### E. Summary Cards

Create compact, professional cards for:

1. Total Enquiries.
2. New Enquiries.
3. Contacted.
4. Quotations Sent.
5. Confirmed Events.
6. Upcoming Events.

Design requirements:

- Consistent card dimensions.
- Small relevant icons.
- Clear labels.
- Prominent numeric values.
- Subtle borders and shadows.
- Optional clickable navigation to the relevant module.
- Responsive grid layout.

Do not use decorative gradients or arbitrary colors.

### F. Analytics Section

Create a clean analytics area containing:

- Enquiries Overview chart.
- Enquiries by Status chart.
- Enquiries by Event Type chart, if supported.

Requirements:
- Use real API data.
- Provide readable chart titles and labels.
- Include date-range filters.
- Use responsive charts.
- Display an empty state when data is unavailable.
- Avoid unnecessary charts that duplicate summary cards.

### G. Recent Enquiries

Create a professional table containing:

- Customer Name.
- Mobile Number.
- Event Type.
- Event Date.
- Guest Count.
- Status.
- Submitted Date.
- View Action.

Requirements:
- Show the latest 5–10 records.
- Use clear status badges.
- Maintain readable table spacing.
- Add a View All Enquiries link.
- On mobile, use a suitable card layout or controlled horizontal scrolling.

### H. Upcoming Events

Display upcoming confirmed events in a clean list or compact cards.

Include:
- Event date.
- Customer name.
- Event type.
- Guest count.
- Location, if available.
- View details action.

Highlight upcoming dates clearly without excessive colors.

### I. Quick Actions

Add a compact quick-action section:

- View All Enquiries.
- Review New Enquiries.
- Add Package.
- Add Menu Item.
- Upload Gallery Photo.
- Add FAQ.

Show only actions supported by existing modules and current permissions.

### J. Responsive Layout

**Desktop:**
- Sidebar and top header.
- Summary cards in a responsive multi-column grid.
- Analytics and recent enquiries arranged efficiently.
- Upcoming events in a separate section.

**Tablet:**
- Collapsible sidebar.
- Reduced card columns.
- Properly stacked sections.

**Mobile:**
- Off-canvas sidebar.
- Compact header.
- Two-column or single-column summary cards depending on available width.
- Mobile-friendly tables and event cards.
- No horizontal page overflow.

## 13. Dashboard States

Implement all required states.

**Loading:**
- Skeleton cards or suitable loading indicators.
- No temporary fake zero values.

**Success:**
- Display actual database values.
- Show last updated time where accurate.

**Empty:**
- Show useful messages such as "No enquiries received yet."
- Do not display sample records.

**Error:**
- Display a friendly error message.
- Provide a retry button.
- Do not expose backend technical errors.

**Partial Failure:**
- If analytics fail but summary data loads, keep the summary visible.
- If recent enquiries fail, show an error only in that section.

## 14. Testing Requirements

Verify:

1. Dashboard access requires authentication.
2. Dashboard permission is enforced by the backend.
3. Summary counts match MongoDB.
4. Enquiry status counts match actual statuses.
5. Recent enquiries show the newest records first.
6. Upcoming events include only confirmed future events.
7. Cancelled and past events are excluded.
8. Analytics filters return correct results.
9. No duplicate enquiry/booking counting occurs.
10. Quick actions navigate to correct pages.
11. Refresh fetches updated data.
12. Loading, empty, error, and partial-failure states work.
13. Dashboard works on desktop, tablet, and mobile.
14. No fabricated dashboard data appears.
15. Existing admin modules continue working.

## 15. Definition of Done

- [ ] Dashboard Overview API implemented.
- [ ] Dashboard Analytics API implemented if analytics are included.
- [ ] Notification APIs implemented only if notifications are supported.
- [ ] MongoDB aggregation and counting verified.
- [ ] Authentication and permissions implemented.
- [ ] Summary cards connected to real data.
- [ ] Enquiry status summary working.
- [ ] Recent enquiries table working.
- [ ] Upcoming events working.
- [ ] Quick actions connected to existing modules.
- [ ] Professional dashboard UI completed.
- [ ] Existing brand colors and design system followed.
- [ ] Responsive design completed.
- [ ] Loading, empty, and error states completed.
- [ ] Security and privacy requirements verified.
- [ ] Functional and integration tests passed.

**Final Instruction:** First inspect the existing project architecture and database models. Implement the missing backend and frontend functionality using existing code wherever possible. The final dashboard must look like a professional business management dashboard, not a basic collection of cards. Keep the design consistent with Aditi Caterers branding. Do not use mock data, do not create duplicate models, and do not modify unrelated modules.