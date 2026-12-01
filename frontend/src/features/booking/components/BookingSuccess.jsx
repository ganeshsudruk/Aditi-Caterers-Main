import { Link } from 'react-router-dom';
import { useLanguage } from '../../../context/LanguageContext';
import { eventTypesList } from '../../../services/bookingService';

export default function BookingSuccess({ enquiryData, onResetForm }) {
  const { language, t } = useLanguage();
  const succ = t.bookingPage?.success || {};

  const refNumber =
    enquiryData?.enquiryNumber ||
    enquiryData?.bookingNumber ||
    enquiryData?.referenceId ||
    enquiryData?.id ||
    'AC-ENQ-SUBMITTED';

  const customerName =
    enquiryData?.customerName ||
    enquiryData?.customerSnapshot?.name ||
    enquiryData?.customerSnapshot?.fullName ||
    enquiryData?.customer?.name ||
    '—';

  const rawEventType =
    enquiryData?.eventType ||
    enquiryData?.eventDetails?.eventType ||
    '';
  const eventMatch = eventTypesList?.find((e) => e.id === rawEventType);
  const eventDisplay = eventMatch
    ? (language === 'mr' ? eventMatch.label.mr : eventMatch.label.en)
    : (rawEventType || '—');

  const rawDate =
    enquiryData?.eventDate ||
    enquiryData?.eventDetails?.eventDate ||
    '';
  const eventDateDisplay =
    rawDate && typeof rawDate === 'string' && rawDate.includes('T')
      ? rawDate.split('T')[0]
      : (rawDate || '—');

  const guestCountDisplay =
    enquiryData?.guestCount !== undefined && enquiryData?.guestCount !== null && enquiryData?.guestCount !== ''
      ? enquiryData.guestCount
      : enquiryData?.eventDetails?.guestCount !== undefined && enquiryData?.eventDetails?.guestCount !== null
      ? enquiryData.eventDetails.guestCount
      : '—';

  const rawCatering =
    enquiryData?.cateringType ||
    enquiryData?.serviceType ||
    '';

  const formatCatering = (cat) => {
    if (!cat) return '—';
    if (cat === 'with-material' || cat === 'with_material') {
      return language === 'mr' ? 'साहित्यासह' : 'With Material';
    }
    if (cat === 'without-material' || cat === 'without_material') {
      return language === 'mr' ? 'साहित्याशिवाय' : 'Without Material';
    }
    if (cat === 'need-guidance') {
      return language === 'mr' ? 'मार्गदर्शन हवे आहे' : 'Need Guidance';
    }
    return cat;
  };
  const cateringDisplay = formatCatering(rawCatering);

  const waMsg =
    language === 'mr'
      ? `नमस्कार अदिती केटरर्स, मी वेबसाइटवरून केटरिंग चौकशी पाठवली आहे.\nसंदर्भ क्रमांक: ${refNumber}\nकार्यक्रम: ${eventDisplay}\nतारीख: ${eventDateDisplay}\nपाहुणे: ${guestCountDisplay}\nकृपया कोटेशन आणि उपलब्धतेबद्दल सांगा.`
      : `Hello Aditi Caterers, I submitted a catering booking enquiry on your website.\nReference: ${refNumber}\nEvent: ${eventDisplay}\nDate: ${eventDateDisplay}\nGuests: ${guestCountDisplay}\nPlease share availability and quotation.`;

  const waUrl = `https://wa.me/919975959391?text=${encodeURIComponent(waMsg)}`;

  return (
    <div className="container-xl py-5">
      <div className="ac-success-card">
        {/* Animated Check Icon */}
        <div className="ac-success-icon-circle">
          <i className="bi bi-check-lg" aria-hidden="true" />
        </div>

        {/* Title */}
        <h1 className="h3 fw-bold text-dark mb-2">
          {succ.title || (language === 'mr' ? 'तुमची चौकशी यशस्वीरीत्या पाठवली आहे' : 'Your Enquiry Has Been Submitted')}
        </h1>

        {/* Subtitle */}
        <p className="text-muted mb-3 mx-auto" style={{ maxWidth: '600px' }}>
          {succ.subtitle ||
            (language === 'mr'
              ? 'Aditi Caterers शी संपर्क साधल्याबद्दल धन्यवाद. तुमची चौकशी आम्हाला प्राप्त झाली आहे. आमची टीम दिलेल्या माहितीचा आढावा घेऊन पुढील चर्चेसाठी तुमच्याशी संपर्क साधेल.'
              : 'Thank you for contacting Aditi Caterers. Your enquiry has been received. Our team will review the details and contact you to discuss your requirements.')}
        </p>

        {/* Reference Box */}
        <div className="ac-ref-box">
          <span className="d-block small text-muted text-uppercase fw-semibold mb-1">
            {succ.refLabel || (language === 'mr' ? 'चौकशी संदर्भ क्रमांक' : 'Enquiry Reference Number')}
          </span>
          <span className="ac-ref-num">{refNumber}</span>
        </div>

        {/* Summary Table */}
        <div className="card text-start mb-4 border-0 bg-light rounded-3 p-3 mx-auto" style={{ maxWidth: '540px' }}>
          <h2 className="h6 fw-bold text-dark border-bottom pb-2 mb-3">
            <i className="bi bi-clipboard2-check me-2 text-maroon" />
            {succ.detailsSummary || (language === 'mr' ? 'चौकशी सारांश' : 'Enquiry Summary')}
          </h2>

          <div className="row g-2 small">
            <div className="col-5 text-muted">{succ.customer || 'Customer'}:</div>
            <div className="col-7 fw-semibold text-dark">{customerName}</div>

            <div className="col-5 text-muted">{succ.event || 'Event'}:</div>
            <div className="col-7 fw-semibold text-dark text-capitalize">{eventDisplay}</div>

            <div className="col-5 text-muted">{succ.date || 'Date'}:</div>
            <div className="col-7 fw-semibold text-dark">{eventDateDisplay}</div>

            <div className="col-5 text-muted">{succ.guests || 'Guests'}:</div>
            <div className="col-7 fw-semibold text-dark">{guestCountDisplay}</div>

            <div className="col-5 text-muted">{succ.catering || 'Catering'}:</div>
            <div className="col-7 fw-semibold text-dark text-capitalize">{cateringDisplay}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="d-flex flex-wrap justify-content-center gap-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-success px-4 py-2 rounded-pill fw-semibold d-inline-flex align-items-center gap-2 shadow-sm"
          >
            <i className="bi bi-whatsapp" aria-hidden="true" />
            <span>{succ.chatOnWhatsapp || (language === 'mr' ? 'WhatsApp वर फॉलो-अप करा' : 'Follow up on WhatsApp')}</span>
          </a>

          <Link
            to="/"
            className="btn btn-outline-secondary px-4 py-2 rounded-pill fw-semibold d-inline-flex align-items-center gap-2"
          >
            <i className="bi bi-house-door" aria-hidden="true" />
            <span>{succ.homeBtn || (language === 'mr' ? 'मुख्यपृष्ठावर जा' : 'Return to Home')}</span>
          </Link>

          <button
            type="button"
            className="btn btn-link text-decoration-none text-muted small p-2"
            onClick={onResetForm}
          >
            <i className="bi bi-plus-circle me-1" />
            {succ.anotherBtn || (language === 'mr' ? 'दुसरी चौकशी पाठवा' : 'Submit Another Enquiry')}
          </button>
        </div>
      </div>
    </div>
  );
}
