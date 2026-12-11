import { useLanguage } from '../../../context/LanguageContext';
import { usePublicSettings } from '../../../context/PublicSettingsContext';

export default function ContactInfoCards() {
  const { language, t } = useLanguage();
  const { settings, pickLocalized } = usePublicSettings();
  const info = t.contactPage?.info || {};

  const rawPhone = settings?.contact?.primaryPhone || info.phoneVal || '+91 9975959391';
  const telDigits = rawPhone.replace(/[^+\d]/g, '');
  const rawSecondaryPhone = settings?.contact?.secondaryPhone || '+91 9975869391';
  const secondaryTelDigits = rawSecondaryPhone.replace(/[^+\d]/g, '');
  const rawWhatsapp = settings?.contact?.whatsappNumber || info.whatsappVal || rawPhone;
  const waDigits = rawWhatsapp.replace(/\D/g, '');
  const defaultAddress =
    language === 'mr'
      ? 'वरूर बुद्रुक, शेवगाव - ४१४५०२, महाराष्ट्र'
      : 'Warur Bk, Shevgaon - 414502, Maharashtra';
  const businessAddress = pickLocalized(settings?.business?.address, language, defaultAddress);
  const subtitle = pickLocalized(
    settings?.contact?.contactMessage,
    language,
    info.subtitle || 'Reach out directly via phone or WhatsApp, or submit the catering enquiry form below.'
  );

  const waMessage =
    language === 'mr'
      ? 'नमस्कार आदिती केटरर्स, मला माझ्या कार्यक्रमासाठी केटरिंग सेवेबद्दल विचारणा करायची आहे.'
      : 'Hello Aditi Caterers, I would like to enquire about catering services for my event.';

  const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(waMessage)}`;

  return (
    <section className="mb-5" aria-labelledby="contact-info-title">
      <div className="mb-4">
        <h2 id="contact-info-title" className="h3 fw-bold text-dark mb-2">
          {info.title || 'Get in Touch'}
        </h2>
        <p className="text-muted mb-0">{subtitle}</p>
      </div>

      <div className="row g-4">
        {/* Phone Card */}
        <div className="col-md-4">
          <div className="ac-contact-card">
            <div className="ac-contact-card-icon" aria-hidden="true">
              <i className="bi bi-telephone-fill"></i>
            </div>
            <h3 className="ac-contact-card-title">{info.phoneLabel || 'Phone Call'}</h3>
            <div className="ac-contact-card-value">
              <a
                href={`tel:${telDigits}`}
                className="text-decoration-none text-reset d-block"
                aria-label={`Call ${rawPhone}`}
              >
                {rawPhone}
              </a>
              {rawSecondaryPhone && (
                <a
                  href={`tel:${secondaryTelDigits}`}
                  className="text-decoration-none text-reset d-block mt-1"
                  aria-label={`Call ${rawSecondaryPhone}`}
                >
                  {rawSecondaryPhone}
                </a>
              )}
            </div>
            <p className="ac-contact-card-desc">
              {info.phoneNote || 'Available 7 days a week for enquiries'}
            </p>
            <a
              href={`tel:${telDigits}`}
              className="ac-btn-contact-action ac-btn-phone"
              aria-label="Call Aditi Caterers directly"
            >
              <i className="bi bi-telephone-fill" aria-hidden="true"></i>
              <span>{info.phoneBtn || 'Call Now'}</span>
            </a>
          </div>
        </div>

        {/* WhatsApp Card */}
        <div className="col-md-4">
          <div className="ac-contact-card">
            <div className="ac-contact-card-icon whatsapp" aria-hidden="true">
              <i className="bi bi-whatsapp"></i>
            </div>
            <h3 className="ac-contact-card-title">{info.whatsappLabel || 'WhatsApp Chat'}</h3>
            <div className="ac-contact-card-value">{rawWhatsapp}</div>
            <p className="ac-contact-card-desc">
              {info.whatsappNote || 'Quick responses for event enquiries'}
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ac-btn-contact-action ac-btn-whatsapp"
              aria-label="Chat with Aditi Caterers on WhatsApp (opens in a new window)"
            >
              <i className="bi bi-whatsapp" aria-hidden="true"></i>
              <span>{info.whatsappBtn || 'Chat on WhatsApp'}</span>
            </a>
          </div>
        </div>

        {/* Service Coverage Card */}
        <div className="col-md-4">
          <div className="ac-contact-card">
            <div className="ac-contact-card-icon" aria-hidden="true">
              <i className="bi bi-geo-alt-fill"></i>
            </div>
            <h3 className="ac-contact-card-title">
              {info.locationLabel || 'Service Coverage Area'}
            </h3>
            <div className="ac-contact-card-value text-dark">{businessAddress}</div>
            <p className="ac-contact-card-desc">
              {info.locationNote || 'Serving Ahilyanaga and surrounding districts'}
            </p>
            <div className="mt-auto">
              <span className="badge bg-light text-secondary border px-3 py-2 w-100 text-wrap">
                <i className="bi bi-truck me-1" aria-hidden="true"></i>
                {language === 'mr' ? 'थेट कार्यक्रम स्थळी सेवा' : 'On-Site Catering Service'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Verified Status & Unconfirmed Details Notice */}
      <div className="ac-service-notice-banner" role="region" aria-label="Service Notice">
        <div className="ac-service-notice-title">
          <i className="bi bi-info-circle-fill text-warning me-1" aria-hidden="true"></i>
          {info.statusNoticeTitle || 'Direct Consultation Available'}
        </div>
        <p className="ac-service-notice-text">
          {info.statusNoticeText ||
            'Aditi Caterers provides on-site catering services across Maharashtra. Official office address and physical showroom visits remain pending business-owner confirmation. For immediate bookings and consultations, please call or message directly.'}
        </p>
      </div>
    </section>
  );
}
