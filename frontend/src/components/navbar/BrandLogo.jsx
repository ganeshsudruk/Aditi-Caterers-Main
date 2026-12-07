import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { usePublicSettings } from '../../context/PublicSettingsContext';

const DEFAULT_LOGO_SRC = '/src/assets/branding/logo/logo-primary.png';

/**
 * BrandLogo – Logo with graceful text fallback, driven by Website Settings.
 */
export default function BrandLogo() {
  const { t, language } = useLanguage();
  const { settings, resolveMediaUrl, pickLocalized } = usePublicSettings();

  const logoSrc = settings?.branding?.logoUrl
    ? resolveMediaUrl(settings.branding.logoUrl)
    : DEFAULT_LOGO_SRC;
  const logoAlt = pickLocalized(settings?.branding?.logoAlt, language, t.logo.alt);
  const websiteName = pickLocalized(settings?.general?.websiteName, language, 'Aditi Caterers');
  const tagline = pickLocalized(settings?.general?.tagline, language, 'Professional Catering Services');

  const handleError = (e) => {
    e.currentTarget.classList.add('ac-img-error');
  };

  return (
    <Link to="/" className="ac-brand" aria-label={`${websiteName} – Home`}>
      <img
        src={logoSrc}
        alt={logoAlt}
        className="ac-brand-logo"
        onError={handleError}
      />
      {/* Fallback: shown via CSS when image errors */}
      <span className="ac-brand-text" aria-hidden="true">
        <strong>{websiteName}</strong>
        <small>{tagline}</small>
      </span>
    </Link>
  );
}
