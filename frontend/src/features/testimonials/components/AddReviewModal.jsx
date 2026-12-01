import { useState } from 'react';
import api from '../../../services/api';
import { REVIEW_EVENT_TYPES } from '../../../services/reviewAdminService';

export default function AddReviewModal({ show, onClose, language }) {
  const isMr = language === 'mr';
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewMessage, setReviewMessage] = useState('');
  const [eventType, setEventType] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!show) return null;

  const resetForm = () => {
    setCustomerName('');
    setMobileNumber('');
    setEmail('');
    setRating(5);
    setReviewMessage('');
    setEventType('');
    setEventDate('');
    setConsent(false);
    setError('');
    setSubmitted(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = customerName.trim();
    const trimmedMobile = mobileNumber.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = reviewMessage.trim();

    if (!trimmedName) {
      setError(isMr ? 'कृपया तुमचे नाव प्रविष्ट करा.' : 'Please enter your name.');
      return;
    }
    const digitsOnly = trimmedMobile.replace(/\D/g, '');
    if (!trimmedMobile || digitsOnly.length < 10 || digitsOnly.length > 15) {
      setError(
        isMr
          ? 'कृपया वैध १०-अंकी मोबाईल नंबर प्रविष्ट करा.'
          : 'Please enter a valid 10-digit mobile number.'
      );
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError(
        isMr ? 'कृपया वैध ईमेल पत्ता प्रविष्ट करा.' : 'Please enter a valid email address.'
      );
      return;
    }
    if (trimmedMsg.length < 10) {
      setError(
        isMr
          ? 'कृपया किमान १० अक्षरांचा अभिप्राय लिहा.'
          : 'Please write at least 10 characters for your review.'
      );
      return;
    }
    if (!consent) {
      setError(
        isMr
          ? 'अभिप्राय सबमिट करण्यासाठी कृपया संमती द्या.'
          : 'Please agree to the consent checkbox to submit your review.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/public/reviews', {
        customerName: trimmedName,
        mobileNumber: trimmedMobile,
        email: trimmedEmail,
        rating,
        reviewMessage: trimmedMsg,
        originalLanguage: isMr ? 'mr' : 'en',
        eventType,
        eventDate: eventDate || null,
        consent: true,
      });
      setSubmitted(true);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        (isMr
          ? 'अभिप्राय पाठवताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.'
          : 'Failed to submit your review. Please try again.');
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1055 }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content rounded-4 border-0 shadow">
          <div className="modal-header border-bottom-0 pb-0 px-4 pt-4">
            <h5 className="modal-title fw-bold" style={{ color: '#641e2b' }}>
              <i className="bi bi-chat-square-quote me-2"></i>
              {isMr ? 'तुमचा अभिप्राय द्या' : 'Add Your Review'}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={handleClose}
              aria-label="Close"
            ></button>
          </div>

          <div className="modal-body px-4 pb-4 pt-3">
            {submitted ? (
              <div className="text-center py-4">
                <div className="rounded-circle bg-success-subtle text-success d-inline-flex align-items-center justify-content-center p-3 mb-3">
                  <i className="bi bi-check-circle-fill fs-2"></i>
                </div>
                <h5 className="fw-bold text-dark mb-2">
                  {isMr ? 'धन्यवाद! तुमचा अभिप्राय प्राप्त झाला आहे.' : 'Thank you for your review!'}
                </h5>
                <p className="text-muted small mb-4">
                  {isMr
                    ? 'तुमचा अभिप्राय मंजुरीसाठी पाठवला आहे. तपासणीनंतर तो वेबसाइटवर प्रसिद्ध केला जाईल.'
                    : 'Your review has been submitted and is awaiting admin approval before appearing publicly.'}
                </p>
                <button
                  type="button"
                  className="btn text-white px-4 rounded-pill"
                  style={{ backgroundColor: '#641e2b' }}
                  onClick={handleClose}
                >
                  {isMr ? 'बंद करा' : 'Close'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {error && (
                  <div className="alert alert-danger py-2 small" role="alert">
                    {error}
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label fw-semibold small">
                    {isMr ? 'तुमचे नाव' : 'Your Name'} <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    maxLength={100}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={isMr ? 'उदा. राहुल देशमुख' : 'e.g. Rahul Deshmukh'}
                    required
                  />
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">
                      {isMr ? 'मोबाईल नंबर' : 'Mobile Number'} <span className="text-danger">*</span>
                    </label>
                    <input
                      type="tel"
                      className="form-control"
                      maxLength={20}
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder={isMr ? 'उदा. 9876543210' : 'e.g. 9876543210'}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">
                      {isMr ? 'ईमेल पत्ता (ऐच्छिक)' : 'Email Address (Optional)'}
                    </label>
                    <input
                      type="email"
                      className="form-control"
                      maxLength={150}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={isMr ? 'उदा. rahul@example.com' : 'e.g. rahul@example.com'}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold small d-block">
                    {isMr ? 'रेटिंग' : 'Star Rating'} <span className="text-danger">*</span>
                  </label>
                  <div className="d-flex align-items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className="btn btn-link p-0 text-warning text-decoration-none fs-4"
                        onClick={() => setRating(star)}
                        aria-label={`${star} star`}
                      >
                        <i className={`bi ${star <= rating ? 'bi-star-fill' : 'bi-star'}`}></i>
                      </button>
                    ))}
                    <span className="ms-2 small text-muted">{rating} / 5</span>
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">
                      {isMr ? 'कार्यक्रमाचा प्रकार (ऐच्छिक)' : 'Event Type (Optional)'}
                    </label>
                    <select
                      className="form-select"
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                    >
                      <option value="">{isMr ? 'निवडा...' : 'Select...'}</option>
                      {REVIEW_EVENT_TYPES.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {isMr ? ev.mr : ev.en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">
                      {isMr ? 'कार्यक्रमाची तारीख (ऐच्छिक)' : 'Event Date (Optional)'}
                    </label>
                    <input
                      type="date"
                      className="form-control"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold small">
                    {isMr ? 'तुमचा अनुभव / अभिप्राय' : 'Your Review'} <span className="text-danger">*</span>
                  </label>
                  <textarea
                    className="form-control"
                    rows={4}
                    maxLength={2000}
                    value={reviewMessage}
                    onChange={(e) => setReviewMessage(e.target.value)}
                    placeholder={
                      isMr
                        ? 'अदिती केटरर्सच्या भोजनाबद्दल आणि सेवेबद्दल तुमचा अनुभव लिहा...'
                        : 'Share your experience with Aditi Caterers food and service...'
                    }
                    required
                  />
                </div>

                <div className="form-check mb-4">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="reviewConsentCheck"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    required
                  />
                  <label className="form-check-label small text-muted" htmlFor="reviewConsentCheck">
                    {isMr
                      ? 'माझा अभिप्राय तपासणीनंतर वेबसाइटवर प्रसिद्ध करण्यास माझी संमती आहे.'
                      : 'I agree to submit my review and allow it to be displayed publicly after approval.'}
                  </label>
                </div>

                <div className="d-flex justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-pill px-4"
                    onClick={handleClose}
                    disabled={submitting}
                  >
                    {isMr ? 'रद्द करा' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="btn text-white rounded-pill px-4"
                    style={{ backgroundColor: '#641e2b' }}
                    disabled={submitting}
                  >
                    {submitting
                      ? isMr
                        ? 'पाठवत आहे...'
                        : 'Submitting...'
                      : isMr
                        ? 'अभिप्राय पाठवा'
                        : 'Submit Review'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
