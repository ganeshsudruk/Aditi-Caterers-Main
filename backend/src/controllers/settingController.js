const WebsiteSetting = require('../models/WebsiteSetting');
const AuditLog = require('../models/AuditLog');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const ALLOWED_SECTIONS = [
  'general',
  'business',
  'contact',
  'branding',
  'homepage',
  'footer',
  'socialLinks',
  'seo',
  'enquiry',
  'notifications',
];

function containsUnsafeMarkup(obj) {
  const str = JSON.stringify(obj || '');
  return /<\s*script|javascript:|<\s*iframe|onerror\s*=|onload\s*=/i.test(str);
}

function validateSectionPayload(section, payload) {
  if (!payload || (typeof payload !== 'object' && !Array.isArray(payload))) {
    throw new ApiError(400, `Invalid payload for section '${section}'.`);
  }
  if (containsUnsafeMarkup(payload)) {
    throw new ApiError(400, 'Unsafe HTML or script content is not allowed in website settings.');
  }
  if (section === 'contact' && payload.email) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(payload.email).trim())) {
      throw new ApiError(400, 'Invalid contact email address.');
    }
  }
  if (section === 'socialLinks' && Array.isArray(payload)) {
    for (const link of payload) {
      if (link.enabled && link.url && !/^https:\/\/.+/i.test(String(link.url).trim())) {
        throw new ApiError(400, `Social link URL for '${link.platform}' must start with https://`);
      }
    }
  }
}

async function logSettingsAudit(req, section, action, details) {
  try {
    await AuditLog.create({
      admin: req.admin?._id || req.user?.id || null,
      action,
      targetModel: 'WebsiteSetting',
      details: `[${section}] ${details}`,
    });
  } catch (err) {
    console.error('[AuditLog] Failed to record website settings audit:', err.message);
  }
}

/**
 * Get or initialize website settings document
 */
async function getOrCreateSettings() {
  let settings = await WebsiteSetting.findOne({ key: 'website_settings' });
  if (!settings) {
    settings = await WebsiteSetting.create({ key: 'website_settings' });
  }
  return settings;
}

// 1. GET /api/admin/website-settings (Full admin view)
exports.getAdminSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  res.status(200).json(new ApiResponse(200, settings, 'Website settings retrieved successfully'));
});

// 2. PUT /api/admin/website-settings (Update full or partial settings)
exports.updateAdminSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();

  const updatedSections = [];
  ALLOWED_SECTIONS.forEach((section) => {
    if (req.body[section] !== undefined) {
      validateSectionPayload(section, req.body[section]);
      if (section === 'socialLinks') {
        settings.socialLinks = req.body.socialLinks;
      } else {
        const currentSection = settings[section]?.toObject ? settings[section].toObject() : settings[section] || {};
        settings[section] = {
          ...currentSection,
          ...req.body[section],
        };
      }
      updatedSections.push(section);
    }
  });

  if (updatedSections.length === 0) {
    throw new ApiError(400, 'No valid website settings sections provided.');
  }

  settings.lastPublishedAt = new Date();
  if (req.admin?._id || req.user?.id) {
    settings.lastPublishedBy = req.admin?._id || req.user.id;
  }

  await settings.save();
  await logSettingsAudit(req, updatedSections.join(','), 'websiteSettings.update', 'Updated website settings');

  res.status(200).json(new ApiResponse(200, settings, 'Website settings updated successfully'));
});

// 2b. PUT /api/admin/website-settings/:section (Section-level update)
exports.updateSettingsSection = (section) =>
  asyncHandler(async (req, res) => {
    if (!ALLOWED_SECTIONS.includes(section)) {
      throw new ApiError(404, `Unsupported settings section: ${section}`);
    }

    const payload = section === 'socialLinks' && Array.isArray(req.body.socialLinks)
      ? req.body.socialLinks
      : req.body[section] !== undefined
        ? req.body[section]
        : req.body;

    validateSectionPayload(section, payload);
    const settings = await getOrCreateSettings();

    if (section === 'socialLinks') {
      settings.socialLinks = payload;
    } else {
      const currentSection = settings[section]?.toObject ? settings[section].toObject() : settings[section] || {};
      settings[section] = {
        ...currentSection,
        ...payload,
      };
    }

    settings.lastPublishedAt = new Date();
    if (req.admin?._id || req.user?.id) {
      settings.lastPublishedBy = req.admin?._id || req.user.id;
    }

    await settings.save();
    await logSettingsAudit(req, section, `websiteSettings.${section}.update`, `Updated ${section} settings`);

    res.status(200).json(new ApiResponse(200, settings, `${section} settings updated successfully`));
  });

// 2c. PUT /api/admin/website-settings/language (Maps to general.defaultLanguage & supportedLanguages)
exports.updateLanguageSettings = asyncHandler(async (req, res) => {
  validateSectionPayload('language', req.body);
  const settings = await getOrCreateSettings();
  const { defaultLanguage, supportedLanguages } = req.body || {};

  if (defaultLanguage && ['en', 'mr'].includes(defaultLanguage)) {
    settings.general.defaultLanguage = defaultLanguage;
  }
  if (Array.isArray(supportedLanguages) && supportedLanguages.length > 0) {
    settings.general.supportedLanguages = supportedLanguages.filter((l) => ['en', 'mr'].includes(l));
  }

  await settings.save();
  await logSettingsAudit(req, 'language', 'websiteSettings.language.update', 'Updated language settings');

  res.status(200).json(new ApiResponse(200, settings, 'Language settings updated successfully'));
});

// 3. POST /api/admin/website-settings/preview
exports.previewSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  const draft = settings.toObject();

  ALLOWED_SECTIONS.forEach((section) => {
    if (req.body && req.body[section] !== undefined) {
      validateSectionPayload(section, req.body[section]);
      if (section === 'socialLinks') {
        draft.socialLinks = req.body.socialLinks;
      } else {
        draft[section] = { ...(draft[section] || {}), ...req.body[section] };
      }
    }
  });

  res.status(200).json(new ApiResponse(200, draft, 'Settings preview generated without modifying live settings'));
});

// 4. POST /api/admin/website-settings/publish
exports.publishSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  settings.lastPublishedAt = new Date();
  if (req.admin?._id || req.user?.id) {
    settings.lastPublishedBy = req.admin?._id || req.user.id;
  }
  await settings.save();
  await logSettingsAudit(req, 'all', 'websiteSettings.publish', 'Published website settings to live site');

  res.status(200).json(new ApiResponse(200, settings, 'Website settings published to live website'));
});

// 5. POST /api/admin/website-settings/reset
exports.resetSettingsSection = asyncHandler(async (req, res) => {
  const section = String(req.body?.section || '').trim();
  if (section && !ALLOWED_SECTIONS.includes(section)) {
    throw new ApiError(400, `Invalid section '${section}'.`);
  }
  const settings = await getOrCreateSettings();
  res.status(200).json(new ApiResponse(200, settings, 'Restored last saved settings from MongoDB'));
});

// 6. GET /api/admin/website-settings/history
exports.getSettingsHistory = asyncHandler(async (req, res) => {
  const history = await AuditLog.find({ targetModel: 'WebsiteSetting' })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.status(200).json(new ApiResponse(200, history, 'Website settings history retrieved'));
});

// 7. GET /api/website-settings/public (Public sanitize-only payload)
exports.getPublicSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();

  // Whitelist only public fields (omit notifications, credentials, admin IDs)
  const publicPayload = {
    general: {
      websiteName: settings.general.websiteName,
      tagline: settings.general.tagline,
      defaultLanguage: settings.general.defaultLanguage,
      supportedLanguages: settings.general.supportedLanguages,
      timezone: settings.general.timezone,
      currency: settings.general.currency,
    },
    business: {
      name: settings.business.name,
      shortDescription: settings.business.shortDescription,
      experienceYears: settings.business.experienceYears,
      address: settings.business.address,
      city: settings.business.city,
      state: settings.business.state,
      postalCode: settings.business.postalCode,
      country: settings.business.country,
      operatingHours: settings.business.operatingHours,
    },
    contact: {
      primaryPhone: settings.contact.primaryPhone,
      secondaryPhone: settings.contact.secondaryPhone,
      whatsappNumber: settings.contact.whatsappNumber,
      email: settings.contact.email,
      mapUrl: settings.contact.mapUrl,
      contactMessage: settings.contact.contactMessage,
    },
    branding: {
      logoUrl: settings.branding.logoUrl,
      faviconUrl: settings.branding.faviconUrl,
      logoAlt: settings.branding.logoAlt,
    },
    homepage: {
      heroTitle: settings.homepage.heroTitle,
      heroSubtitle: settings.homepage.heroSubtitle,
      heroImageUrl: settings.homepage.heroImageUrl,
      sectionsVisibility: settings.homepage.sectionsVisibility,
    },
    footer: {
      aboutText: settings.footer.aboutText,
      copyrightText: settings.footer.copyrightText,
    },
    socialLinks: (settings.socialLinks || []).filter((link) => link.enabled && /^https:\/\/.+/i.test(link.url || '')),
    seo: settings.seo,
    enquiry: settings.enquiry,
  };

  res.status(200).json(new ApiResponse(200, publicPayload, 'Public website settings retrieved'));
});
