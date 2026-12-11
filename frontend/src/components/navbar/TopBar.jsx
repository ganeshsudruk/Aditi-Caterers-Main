import { useLanguage } from '../../context/LanguageContext';
import { usePublicSettings } from '../../context/PublicSettingsContext';

const SOCIAL_ICON_MAP = {
  facebook: { icon: 'bi-facebook', label: 'Facebook' },
  instagram: { icon: 'bi-instagram', label: 'Instagram' },
  youtube: { icon: 'bi-youtube', label: 'YouTube' },
  whatsapp: { icon: 'bi-whatsapp', label: 'WhatsApp' },
  twitter: { icon: 'bi-twitter-x', label: 'Twitter' },
  linkedin: { icon: 'bi-linkedin', label: 'LinkedIn' },
};

/**
 * TopBar – Full-width maroon information bar driven by Website Settings
 */
export default function TopBar() {
  const { t, language } = useLanguage();
  const { settings, pickLocalized } = usePublicSettings();

  const rawPhone = settings?.contact?.primaryPhone || '+91 9975959391';
  const telDigits = rawPhone.replace(/[^+\d]/g, '');
  const rawSecondaryPhone = settings?.contact?.secondaryPhone || '+91 9975869391';
  const secondaryTelDigits = rawSecondaryPhone.replace(/[^+\d]/g, '');
  const rawWhatsapp = settings?.contact?.whatsappNumber || rawPhone;
  const waDigits = rawWhatsapp.replace(/\D/g, '');
  const operatingHours = pickLocalized(settings?.business?.operatingHours, language, '');

  const socialLinks = (settings?.socialLinks || [])
    .filter((l) => l.enabled && l.url && l.platform !== 'whatsapp')
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
    .map((l) => ({
      key: l.platform,
      icon: SOCIAL_ICON_MAP[l.platform]?.icon || 'bi-globe',
      label: SOCIAL_ICON_MAP[l.platform]?.label || l.platform,
      url: l.url,
    }));

  return (
    <div className="ac-topbar" role="complementary" aria-label={t.aria.topBar}>
      <div className="ac-topbar-inner">
        {/* Left: Phone (+ Hours) */}
        <div className="ac-topbar-left">
          <a
            href={`tel:${telDigits}`}
            className="ac-topbar-link"
            aria-label="Call Aditi Caterers"
          >
            <i className="bi bi-telephone-fill" aria-hidden="true" />
            <span>{rawPhone}</span>
          </a>

          {rawSecondaryPhone && (
            <a
              href={`tel:${secondaryTelDigits}`}
              className="ac-topbar-link d-none d-sm-flex"
              aria-label="Call Aditi Caterers alternate number"
            >
              <i className="bi bi-telephone-fill" aria-hidden="true" />
              <span>{rawSecondaryPhone}</span>
            </a>
          )}

          {operatingHours && (
            <>
              <span className="ac-topbar-sep" aria-hidden="true">|</span>
              <span className="ac-topbar-link ac-topbar-hours">
                <i className="bi bi-clock" aria-hidden="true" />
                {operatingHours}
              </span>
            </>
          )}
        </div>

        {/* Right: WhatsApp + Social */}
        <div className="ac-topbar-right">
          <a
            href={`https://wa.me/${waDigits}`}
            className="ac-topbar-link"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
          >
            <i className="bi bi-whatsapp" aria-hidden="true" />
            <span>{t.topbar.whatsapp}</span>
          </a>

          {socialLinks.length > 0 && (
            <>
              <span className="ac-topbar-sep" aria-hidden="true">|</span>
              {socialLinks.map(({ key, icon, url, label }) => (
                <a
                  key={key}
                  href={url}
                  className="ac-social-btn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                >
                  <i className={`bi ${icon}`} aria-hidden="true" />
                </a>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
