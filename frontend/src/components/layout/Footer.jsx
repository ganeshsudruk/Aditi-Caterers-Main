import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { usePublicSettings } from '../../context/PublicSettingsContext';
import { getAllServices } from '../../services/serviceService';

const SOCIAL_ICON_MAP = {
  facebook: { icon: 'bi-facebook', label: 'Facebook' },
  instagram: { icon: 'bi-instagram', label: 'Instagram' },
  youtube: { icon: 'bi-youtube', label: 'YouTube' },
  whatsapp: { icon: 'bi-whatsapp', label: 'WhatsApp' },
  twitter: { icon: 'bi-twitter-x', label: 'Twitter' },
  linkedin: { icon: 'bi-linkedin', label: 'LinkedIn' },
};

export default function Footer() {
  const { t, language } = useLanguage();
  const { settings, resolveMediaUrl, pickLocalized } = usePublicSettings();
  const currentYear = new Date().getFullYear();
  const [services, setServices] = useState([]);

  useEffect(() => {
    let isMounted = true;
    const loadServices = () => {
      getAllServices()
        .then((data) => {
          if (isMounted && Array.isArray(data)) {
            setServices(data.slice(0, 8));
          }
        })
        .catch(() => {});
    };

    loadServices();
    window.addEventListener('services-updated', loadServices);

    return () => {
      isMounted = false;
      window.removeEventListener('services-updated', loadServices);
    };
  }, []);

  const websiteName = pickLocalized(settings?.general?.websiteName, language, 'Aditi Caterers');
  const tagline = pickLocalized(settings?.general?.tagline, language, t.logo?.alt || 'Professional Catering Services');
  const aboutText = pickLocalized(settings?.footer?.aboutText, language, t.footer.brandDesc);
  const copyrightText = pickLocalized(settings?.footer?.copyrightText, language, `${websiteName}. ${t.footer.rights}`);
  const logoUrl = settings?.branding?.logoUrl ? resolveMediaUrl(settings.branding.logoUrl) : '';

  const rawPhone = settings?.contact?.primaryPhone || '+91 9975959391';
  const telDigits = rawPhone.replace(/[^+\d]/g, '');
  const rawSecondaryPhone = settings?.contact?.secondaryPhone || '+91 9975869391';
  const secondaryTelDigits = rawSecondaryPhone.replace(/[^+\d]/g, '');
  const rawWhatsapp = settings?.contact?.whatsappNumber || rawPhone;
  const waDigits = rawWhatsapp.replace(/\D/g, '');
  const email = settings?.contact?.email || '';
  const defaultAddress =
    language === 'mr'
      ? 'वरूर बुद्रुक, शेवगाव - ४१४५०२, महाराष्ट्र'
      : 'Warur Bk, Shevgaon - 414502, Maharashtra';
  const address = pickLocalized(settings?.business?.address, language, defaultAddress);
  const operatingHours = pickLocalized(settings?.business?.operatingHours, language, 'Mon–Sun: 9:00 AM – 8:00 PM');

  const socialLinks = (settings?.socialLinks || [])
    .filter((l) => l.enabled && l.url)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
    .map((l) => ({
      key: l.platform,
      icon: SOCIAL_ICON_MAP[l.platform]?.icon || 'bi-globe',
      label: SOCIAL_ICON_MAP[l.platform]?.label || l.platform,
      url: l.url,
    }));

  return (
    <footer className="ac-footer" role="contentinfo">
      {/* Main Footer Content */}
      <div className="container-xl py-5">
        <div className="row g-4 justify-content-between">
          {/* Col 1: Brand & About */}
          <div className="col-lg-4 col-md-6">
            <div className="ac-footer-brand mb-3">
              {logoUrl && (
                <img
                  src={logoUrl}
                  alt={websiteName}
                  style={{ maxHeight: '42px', objectFit: 'contain' }}
                  className="mb-2 d-block rounded"
                />
              )}
              <span className="ac-footer-logo-text">{websiteName}</span>
              <span className="ac-footer-tagline d-block">{tagline}</span>
            </div>
            <p className="ac-footer-desc text-white-50 mb-4">{aboutText}</p>
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <a
                href={`tel:${telDigits}`}
                className="btn btn-sm btn-outline-light rounded-pill px-3 py-1 d-inline-flex align-items-center gap-2"
                aria-label={`Call ${websiteName}`}
              >
                <i className="bi bi-telephone-fill" aria-hidden="true" />
                <span>{rawPhone}</span>
              </a>
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-success rounded-pill px-3 py-1 d-inline-flex align-items-center gap-2"
                aria-label={`WhatsApp ${websiteName}`}
              >
                <i className="bi bi-whatsapp" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="col-lg-2 col-md-3 col-6">
            <h5 className="ac-footer-heading">{t.footer.quickLinks}</h5>
            <ul className="ac-footer-links">
              <li><Link to="/">{t.nav.home}</Link></li>
              <li><Link to="/about">{t.nav.about}</Link></li>
              <li><Link to="/services">{t.nav.services}</Link></li>
              <li><Link to="/menu">{t.nav.menu}</Link></li>
              <li><Link to="/packages">{t.nav.packages}</Link></li>
              <li><Link to="/gallery">{t.nav.gallery}</Link></li>
              <li><Link to="/contact">{t.nav.contact}</Link></li>
              <li><Link to="/booking" className="text-warning fw-semibold">{t.nav.bookNow}</Link></li>
            </ul>
          </div>

          {/* Col 3: Services */}
          <div className="col-lg-3 col-md-3 col-6">
            <h5 className="ac-footer-heading">{t.footer.servicesTitle}</h5>
            <ul className="ac-footer-links">
              {services.length > 0 ? (
                services.map((s) => (
                  <li key={s.slug}>
                    <Link to={`/services/${s.slug}`}>
                      {(language === 'mr' ? s.title?.mr || s.name?.mr : s.title?.en || s.name?.en) || s.title?.en || s.name?.en}
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link to="/services">{t.nav.services}</Link>
                </li>
              )}
            </ul>
          </div>

          {/* Col 4: Contact Info */}
          <div className="col-lg-3 col-md-6">
            <h5 className="ac-footer-heading">{t.footer.contactTitle}</h5>
            <div className="ac-footer-contact-list">
              <div className="d-flex align-items-start gap-3 mb-3">
                <i className="bi bi-telephone-fill ac-footer-icon" aria-hidden="true" />
                <div>
                  <small className="text-white-50 d-block">{t.home?.contact?.phone || 'Phone Number'}</small>
                  <a href={`tel:${telDigits}`} className="text-white text-decoration-none fw-medium d-block">
                    {rawPhone}
                  </a>
                  {rawSecondaryPhone && (
                    <a href={`tel:${secondaryTelDigits}`} className="text-white text-decoration-none fw-medium d-block">
                      {rawSecondaryPhone}
                    </a>
                  )}
                </div>
              </div>
              <div className="d-flex align-items-start gap-3 mb-3">
                <i className="bi bi-whatsapp ac-footer-icon text-success" aria-hidden="true" />
                <div>
                  <small className="text-white-50 d-block">{t.home?.contact?.whatsapp || 'WhatsApp'}</small>
                  <a
                    href={`https://wa.me/${waDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white text-decoration-none fw-medium"
                  >
                    {rawWhatsapp}
                  </a>
                </div>
              </div>
              {email && (
                <div className="d-flex align-items-start gap-3 mb-3">
                  <i className="bi bi-envelope-fill ac-footer-icon" aria-hidden="true" />
                  <div>
                    <small className="text-white-50 d-block">Email</small>
                    <a href={`mailto:${email}`} className="text-white text-decoration-none small">
                      {email}
                    </a>
                  </div>
                </div>
              )}
              {address && (
                <div className="d-flex align-items-start gap-3 mb-3">
                  <i className="bi bi-geo-alt-fill ac-footer-icon" aria-hidden="true" />
                  <div>
                    <small className="text-white-50 d-block">{language === 'mr' ? 'पत्ता' : 'Address'}</small>
                    <span className="text-white-50 small">{address}</span>
                  </div>
                </div>
              )}
              <div className="d-flex align-items-start gap-3">
                <i className="bi bi-clock-fill ac-footer-icon text-warning" aria-hidden="true" />
                <div>
                  <small className="text-white-50 d-block">{t.topbar?.hours || 'Business Hours'}</small>
                  <span className="text-white-50 small">{operatingHours}</span>
                </div>
              </div>

              {socialLinks.length > 0 && (
                <div className="mt-4 d-flex gap-2">
                  {socialLinks.map(({ key, icon, url, label }) => (
                    <a
                      key={key}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ac-social-btn"
                      aria-label={label}
                    >
                      <i className={`bi ${icon}`} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="ac-footer-bottom border-top border-white-10 py-3">
        <div className="container-xl d-flex flex-wrap justify-content-between align-items-center gap-2 small text-white-50">
          <div>
            © {currentYear} {copyrightText}
          </div>
          <div className="d-flex gap-3">
            <Link to="/about" className="text-white-50 text-decoration-none hover-white">
              {t.nav.about}
            </Link>
            <span>•</span>
            <Link to="/contact" className="text-white-50 text-decoration-none hover-white">
              {t.nav.contact}
            </Link>
            <span>•</span>
            <Link to="/booking" className="text-warning text-decoration-none">
              {t.nav.bookNow}
            </Link>
            <span>•</span>
            <Link to="/admin/login" className="text-warning text-decoration-none">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
