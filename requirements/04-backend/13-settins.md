# 13. Website Settings Management – Backend Requirements

**Project:** Aditi Caterers Website  
**Module:** Admin Panel – Website Settings  
**Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose  
**Frontend:** React, Vite, Bootstrap 5  
**Languages:** English and Marathi

## 1. Objective

Implement the complete backend for Website Settings based on the existing frontend requirements.

The backend must support:
- General website settings.
- Business profile and contact details.
- Branding and image management.
- Homepage content and section visibility.
- Footer settings.
- Social media links.
- English and Marathi content.
- SEO settings.
- Enquiry form configuration.
- Notification preferences.
- Preview and Publish workflow.
- Settings validation, permissions, and audit history.

Use MongoDB as the single source of truth.

## 2. Important Development Instructions

Before implementation:

1. Inspect the existing backend folder, models, controllers, routes, middleware, authentication, and media upload configuration.
2. Inspect the existing Website Settings frontend and identify every incomplete feature.
3. Reuse existing models, API services, upload utilities, authentication, and permission systems wherever possible.
4. Complete all frontend features mentioned in the existing `13-website-settings.md` requirements that are not yet implemented.
5. Connect every completed frontend feature to its respective backend API.
6. Do not create duplicate models, collections, or API functionality.
7. Do not use hardcoded, mock, localStorage, or sessionStorage data for website settings.
8. Do not change unrelated modules or existing functionality.

## 3. MongoDB Model

Create or update the existing `WebsiteSettings` model.

Suggested structure:

- `general`
  - websiteName: English and Marathi
  - tagline: English and Marathi
  - defaultLanguage
  - supportedLanguages
  - timezone
  - currency
  - websiteStatus

- `business`
  - name: English and Marathi
  - shortDescription: English and Marathi
  - longDescription: English and Marathi
  - experience
  - address: English and Marathi
  - city
  - state
  - postalCode
  - country
  - operatingHours
  - phone
  - secondaryPhone
  - email
  - whatsapp
  - mapUrl

- `branding`
  - logoUrl
  - logoPublicId
  - faviconUrl
  - faviconPublicId
  - logoAlt: English and Marathi
  - alternateLogoUrl, if supported

- `homepage`
  - heroTitle: English and Marathi
  - heroDescription: English and Marathi
  - heroImageUrl
  - heroImagePublicId
  - primaryButtonLabel: English and Marathi
  - primaryButtonUrl
  - secondaryButtonLabel: English and Marathi
  - secondaryButtonUrl
  - sectionVisibility

- `footer`
  - description: English and Marathi
  - copyrightText: English and Marathi
  - footerLogoUrl
  - footerLogoPublicId
  - footerCta

- `socialLinks`
  - platform
  - url
  - enabled
  - displayOrder
  - label: English and Marathi
  - imageUrl, if custom image support is implemented

- `language`
  - defaultLanguage
  - supportedLanguages

- `seo`
  - title: English and Marathi
  - description: English and Marathi
  - ogImageUrl
  - ogImagePublicId
  - canonicalUrl
  - indexingEnabled

- `enquiry`
  - enabled
  - heading: English and Marathi
  - description: English and Marathi
  - submitButtonLabel: English and Marathi
  - successMessage: English and Marathi
  - privacyNotice: English and Marathi
  - supportedFields
  - eventTypes
  - serviceOptions
  - guestCountEnabled
  - preferredContactMethods

- `notifications`
  - emailEnabled
  - whatsappEnabled
  - enabledEvents
  - authorizedRecipients

- `publication`
  - status
  - publishedAt
  - publishedBy

- `updatedBy`
- `updatedAt`

Use the existing project naming conventions. Do not duplicate fields that already have a trusted source in another module.

Do not store API keys, passwords, provider tokens, or environment secrets in this model.

## 4. API Endpoints

Implement the following APIs using the existing route structure.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/website-settings` | Fetch saved settings |
| PUT | `/api/admin/website-settings/general` | Update general settings |
| PUT | `/api/admin/website-settings/business` | Update business profile |
| PUT | `/api/admin/website-settings/contact` | Update contact details |
| PUT | `/api/admin/website-settings/branding` | Update branding |
| PUT | `/api/admin/website-settings/homepage` | Update homepage |
| PUT | `/api/admin/website-settings/footer` | Update footer |
| PUT | `/api/admin/website-settings/social-links` | Manage social links |
| PUT | `/api/admin/website-settings/language` | Update public language settings |
| PUT | `/api/admin/website-settings/seo` | Update SEO settings |
| PUT | `/api/admin/website-settings/enquiry` | Update enquiry form settings |
| PUT | `/api/admin/website-settings/notifications` | Update notification settings |
| POST | `/api/admin/website-settings/preview` | Generate settings preview |
| POST | `/api/admin/website-settings/publish` | Publish approved settings |
| POST | `/api/admin/website-settings/reset` | Restore selected section to its last saved values |
| GET | `/api/admin/website-settings/history` | Fetch settings change history |
| GET | `/api/website-settings/public` | Fetch approved public settings |

Adjust endpoint names if equivalent routes already exist.

All admin APIs must use authentication and permission middleware.

## 5. Image Upload Management

Implement image upload functionality using the project's existing Cloudinary integration or media-upload service.

Support:
- Logo upload.
- Favicon upload.
- Homepage hero image upload.
- Footer logo upload.
- SEO/Open Graph image upload.
- Other image fields already available in Admin Panel.

### Upload Requirements

- Accept approved formats: PNG, JPG, JPEG, and WebP.
- Accept SVG only if securely sanitized and supported.
- Validate file MIME type, file size, and dimensions.
- Generate a secure media URL.
- Store the media URL and provider public ID in MongoDB.
- Return the uploaded image URL to the frontend.
- Support preview, replace, and remove operations.
- Delete replaced media from the provider only after the new upload succeeds and the old asset is no longer referenced.
- Do not store image binaries in MongoDB.
- Reject executable files and unrelated documents.

### Important: Add Upload Photo Option Across Admin Panel

Inspect the entire Admin Panel.

Wherever an administrator currently has an image-related URL input field, add an additional **Upload Photo** option.

This applies to relevant fields in:
- Website Settings.
- Homepage and banner management.
- Gallery Management.
- Awards Management.
- Services Management.
- Package Management.
- Menu Management.
- Other existing modules containing image URL inputs.

The existing URL input must continue working.

The administrator should be able to either:

1. Enter an image URL manually.
2. Upload an image from their device.

After uploading:
- Display an image preview.
- Automatically populate the corresponding image URL.
- Save the URL and media public ID through the existing API.
- Allow the administrator to replace or remove the image.
- Show upload progress, success, and error messages.

For fields that accept multiple images, preserve existing multi-image functionality.

Do not add image uploads to fields that are not intended for images, such as ordinary website links, CTA destinations, or social profile URLs.

Reuse one common upload component and backend upload service wherever practical. Do not create separate upload systems for every module.

## 6. Public Website Settings API

`GET /api/website-settings/public`

Return only approved and published public information.

Include:
- Public business name and description.
- Public contact information.
- Logo and favicon URLs.
- Homepage content and hero image.
- Homepage section visibility.
- Footer information.
- Enabled social links.
- Public language settings.
- SEO defaults.
- Public enquiry form configuration.

Never return:
- Admin user information.
- Internal notification recipients.
- Permission definitions.
- Audit history.
- Private notes.
- API keys or environment secrets.
- Unpublished drafts.

The public website must display only data returned by this API or the project's approved public settings delivery mechanism.

## 7. Save, Preview, and Publish

Implement the following workflow if the frontend supports draft publishing:

1. Save changes as draft.
2. Validate all settings.
3. Generate a preview without changing live public settings.
4. Allow authorized users to review the preview.
5. Publish after confirmation.
6. Update the public settings.
7. Invalidate or refresh the public settings cache.

If publishing fails:
- Keep the previous published settings active.
- Do not partially publish related settings.
- Return a meaningful error response.

If the project uses immediate-save instead, implement and document that behavior consistently.

## 8. Settings Reset

Implement section-level reset functionality.

- Reset must restore the last saved value.
- It must not delete the entire settings document.
- Removing an image must be a separate confirmed action.
- Require confirmation before clearing important public information.
- Do not implement a destructive one-click reset of all settings.

## 9. Social Links Management

Support:
- Add social link.
- Edit social link.
- Delete social link.
- Enable/disable social link.
- Change display order.

Validate URLs and allow only approved HTTPS URLs.

Only enabled links with valid URLs should appear on the public website.

## 10. Enquiry Form Settings

Allow authorized admins to update supported enquiry form configuration.

Support:
- Enable/disable enquiry form.
- Heading and description in English and Marathi.
- Submit button labels.
- Success messages.
- Privacy notice.
- Supported event types.
- Service options.
- Guest-count visibility.
- Preferred contact methods.

Important:
- Do not remove backend-required fields.
- Frontend and backend validation must remain consistent.
- Do not bypass rate limits or spam protection.
- An enquiry must be considered successful only after MongoDB confirms that it has been saved.
- Changing form settings must not modify historical enquiries or bookings.

## 11. Notification Settings

Support notification preferences only for integrations that are already configured.

- Email notification preferences.
- WhatsApp notification preferences, if integration exists.
- Supported notification events.
- Authorized recipients.

Do not show an integration as active if it is not configured.

Never store provider credentials in Website Settings.

A notification failure must not invalidate or delete an enquiry successfully saved in MongoDB.

## 12. Validation and Security

Implement backend validation for:

- Required and optional fields.
- English and Marathi content.
- Phone numbers.
- Email addresses.
- URLs and allowed protocols.
- Social media platforms.
- Image type, size, and dimensions.
- SEO title and description.
- CTA destinations.
- Supported language codes.
- Unknown fields and mass-assignment attempts.

Security requirements:
- Authentication on all admin routes.
- Granular permission checks.
- Explicitly allowlist writable fields.
- Prevent HTML, JavaScript, iframe, and CSS injection.
- Never expose secrets through APIs.
- Restrict publish and indexing permissions.
- Apply rate limits to settings and upload endpoints.
- Use HTTPS in production.
- Keep audit history for important changes.

Suggested permission keys:

- `websiteSettings.view`
- `websiteSettings.business.update`
- `websiteSettings.branding.update`
- `websiteSettings.homepage.update`
- `websiteSettings.footer.update`
- `websiteSettings.socialLinks.update`
- `websiteSettings.seo.update`
- `websiteSettings.enquiry.update`
- `websiteSettings.notifications.update`
- `websiteSettings.publish`

Reuse the existing RBAC system.

## 13. Audit History

Record:
- Setting section.
- Admin user ID.
- Changed field names.
- Previous values where safe.
- New values where safe.
- Operation type.
- Publish status.
- Timestamp.
- Operation result.

Never store API keys, passwords, tokens, or other secrets in audit history.

## 14. Frontend Completion Requirements

Inspect the existing Website Settings frontend against `13-website-settings.md`.

Complete every missing or non-functional requirement, including:

- All required settings sections and fields.
- English and Marathi content fields.
- Image upload, preview, replace, and remove.
- URL input and Upload Photo options for image fields.
- Social link add/edit/delete and ordering.
- Homepage section visibility controls.
- Contact and footer settings.
- SEO fields and validation guidance.
- Enquiry form configuration.
- Notification preferences for configured integrations.
- Save, reset, preview, and publish functionality where supported.
- Unsaved changes warning.
- Loading, empty, validation, permission, and network error states.
- Correct API integration for every action.
- Responsive desktop, tablet, and mobile layout.
- Complete English and Marathi UI translations.

Do not leave buttons, tabs, fields, or actions that appear functional but have no working implementation.

Preserve existing form values when switching languages or sections.

Show success messages only after the backend confirms the operation.

## 15. Public Website Integration

Connect approved settings to:
- Navbar.
- Homepage.
- Footer.
- Contact page.
- Public language selector.
- SEO metadata.
- Enquiry forms.

Use the approved published settings.

Do not overwrite content managed by dedicated modules such as Services, Packages, Menu, Gallery, Awards, Reviews, Bookings, and Quotations.

Changing homepage section visibility must not delete the original module records.

## 16. Testing Requirements

Test the following:

1. All settings load correctly from MongoDB.
2. Each settings section saves and updates correctly.
3. English and Marathi values persist correctly.
4. Image upload, preview, replacement, and removal work.
5. Manual image URLs continue working.
6. Upload Photo works in every applicable Admin Panel module.
7. Invalid images and URLs are rejected.
8. Unauthorized users cannot update or publish settings.
9. Public API excludes private information.
10. Preview does not change published settings.
11. Failed publishing keeps previous live settings.
12. Reset restores the last saved values.
13. Public website reflects updated published settings.
14. Notification failure does not affect saved enquiries.
15. Existing bookings, enquiries, quotations, and customer records remain unchanged.
16. All frontend buttons and controls work correctly.

## 17. Final Acceptance Criteria

The task is complete only when:

- Backend APIs and MongoDB model are implemented.
- All Website Settings sections work with real backend data.
- Missing frontend functionality is completed.
- Image URL and Upload Photo options work in all applicable Admin Panel modules.
- Uploaded images are stored through the existing media provider.
- English and Marathi support works correctly.
- Permissions and validations are enforced on the backend.
- Public API returns only approved settings.
- Preview/publish or immediate-save behavior works consistently.
- Audit history is maintained.
- Existing business data and unrelated modules remain unaffected.
- All functional, security, and integration tests pass.

**Final Instruction:** Complete the existing implementation rather than creating a new parallel system. Inspect the current code first, reuse existing architecture, and implement only the missing functionality. Do not use mock data, do not delete existing MongoDB records, and do not perform unnecessary refactoring.