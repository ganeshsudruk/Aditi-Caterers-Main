import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  fetchBookingById,
  updateBookingStatus,
  addInternalNote,
  BOOKING_STATUSES,
} from '../../../services/bookingAdminService';
import { useAuth } from '../../../context/useAuth';
import { useAdminLanguage } from '../../../context/useAdminLanguage';

export default function BookingDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { admin } = useAuth();
  const { adminLang, at } = useAdminLanguage();
  const t = at?.bookings?.details || {};
  const cd = at?.bookings?.confirmDialog || {};

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form states
  const [newNote, setNewNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  // Status dropdown & dialog state
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const statusDropdownRef = useRef(null);
  const [statusDialog, setStatusDialog] = useState(null); // { newStatus, reason }

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const handler = () => setRefreshTrigger((prev) => prev + 1);
    window.addEventListener('admin-refresh', handler);
    return () => window.removeEventListener('admin-refresh', handler);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(e.target)) {
        setStatusDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;
    document.title = `Booking ${id} | Aditi Caterers Admin`;

    fetchBookingById(id)
      .then((data) => {
        if (isMounted) {
          setBooking(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Failed to load booking details.');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id, refreshTrigger]);

  const reloadBooking = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    setAddingNote(true);
    try {
      await addInternalNote(id, newNote, admin?.name || 'Administrator');
      setNewNote('');
      reloadBooking();
    } finally {
      setAddingNote(false);
    }
  };

  const handleStatusChangeClick = (newStatus) => {
    setStatusDropdownOpen(false);
    if (newStatus === 'confirmed' || newStatus === 'cancelled') {
      setStatusDialog({ newStatus, reason: '' });
    } else {
      executeStatusChange(newStatus, '');
    }
  };

  const executeStatusChange = async (newStatus, reason) => {
    await updateBookingStatus(id, newStatus, reason, admin?.name || 'Administrator');
    setStatusDialog(null);
    reloadBooking();
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-maroon" role="status" style={{ color: '#641e2b' }}>
          <span className="visually-hidden">{t.loadingText || 'Loading booking...'}</span>
        </div>
        <p className="text-muted small mt-2">{t.loadingText || 'Loading booking details...'}</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="card border-0 shadow-sm rounded-4 p-5 text-center my-4">
        <i className="bi bi-exclamation-triangle text-danger fs-1 mb-2"></i>
        <h2 className="h4 fw-bold text-dark mb-2">{t.notFoundTitle || 'Booking Not Found'}</h2>
        <p className="text-muted small mb-3">{error || t.notFoundDesc || `No booking found with reference ${id}.`}</p>
        <div>
          <button
            type="button"
            className="btn btn-sm btn-outline-dark me-2"
            onClick={() => navigate('/admin/bookings')}
          >
            <i className="bi bi-arrow-left me-1"></i> {t.backToList || 'Back to Bookings'}
          </button>
          <button type="button" className="btn btn-sm btn-maroon" onClick={reloadBooking}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const statusCfg = BOOKING_STATUSES[booking.status] || BOOKING_STATUSES.pending_review;
  const statusLabel = statusCfg.label[adminLang] || statusCfg.label.en;
  const cleanMobile = booking.customer?.mobile ? booking.customer.mobile.replace(/\D/g, '') : '';
  const waUrl = cleanMobile
    ? `https://wa.me/91${cleanMobile.slice(-10)}?text=${encodeURIComponent(
        `Hello ${booking.customer?.name || ''}, regarding your catering enquiry ${booking.bookingNumber || booking.id} with Aditi Caterers...`
      )}`
    : null;

  return (
    <div>
      {/* Breadcrumb Navigation */}
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb small mb-0">
          <li className="breadcrumb-item">
            <Link to="/admin/dashboard" className="text-decoration-none text-muted">
              {at?.sidebar?.dashboard || 'Dashboard'}
            </Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/admin/bookings" className="text-decoration-none text-muted">
              {at?.sidebar?.bookings || 'Bookings'}
            </Link>
          </li>
          <li className="breadcrumb-item active text-dark fw-semibold" aria-current="page">
            {booking.bookingNumber || booking.id}
          </li>
        </ol>
      </nav>

      {/* Top Banner / Summary Bar */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <h1 className="h3 fw-bold text-dark mb-0">{booking.bookingNumber || booking.id}</h1>
              <span className={`badge ${statusCfg.badgeClass} d-inline-flex align-items-center gap-1`}>
                <i className={`bi ${statusCfg.icon}`} aria-hidden="true"></i>
                <span>{statusLabel}</span>
              </span>
              <span className="badge bg-light text-secondary border">
                {t.source || 'Source'}: {booking.source || 'Website'}
              </span>
            </div>
            <p className="text-muted small mb-0">
              {t.submittedOn || 'Submitted on'}{' '}
              {new Date(booking.createdAt).toLocaleDateString(adminLang === 'mr' ? 'mr-IN' : 'en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="d-flex flex-wrap align-items-center gap-2">
            <a
              href={`tel:${booking.customer?.mobile}`}
              className="btn btn-sm btn-outline-dark d-flex align-items-center gap-1"
            >
              <i className="bi bi-telephone-fill"></i>
              <span>{booking.customer?.mobile || 'Call Customer'}</span>
            </a>

            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-success d-flex align-items-center gap-1"
              >
                <i className="bi bi-whatsapp"></i>
                <span>WhatsApp</span>
              </a>
            )}

            {/* Status Transition Dropdown */}
            <div className="dropdown position-relative" ref={statusDropdownRef}>
              <button
                type="button"
                className={`btn btn-sm btn-maroon dropdown-toggle ${statusDropdownOpen ? 'show' : ''}`}
                style={{ backgroundColor: '#641e2b', color: '#fff' }}
                onClick={() => setStatusDropdownOpen(!statusDropdownOpen)}
                aria-expanded={statusDropdownOpen}
              >
                <i className="bi bi-arrow-repeat me-1"></i> {t.changeStatus || 'Change Status'}
              </button>
              <ul
                className={`dropdown-menu dropdown-menu-end shadow ${statusDropdownOpen ? 'show' : ''}`}
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '100%',
                  zIndex: 1050,
                  minWidth: '200px',
                  display: statusDropdownOpen ? 'block' : 'none',
                }}
              >
                {Object.values(BOOKING_STATUSES).map((st) => (
                  <li key={st.id}>
                    <button
                      type="button"
                      className={`dropdown-item small d-flex align-items-center gap-2 ${
                        booking.status === st.id ? 'active' : ''
                      }`}
                      onClick={() => handleStatusChangeClick(st.id)}
                    >
                      <i className={`bi ${st.icon}`}></i>
                      <span>{st.label[adminLang] || st.label.en}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Left Column (Customer & Event Details + Catering) */}
        <div className="col-lg-8">
          {/* Customer & Event Info */}
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
            <h2 className="h5 fw-bold text-dark mb-3 border-bottom pb-2">
              <i className="bi bi-person-circle me-2 text-maroon" style={{ color: '#641e2b' }}></i>
              {t.customerInfo || 'Customer Information'} & {t.eventDetails || 'Event Details'}
            </h2>

            <div className="row g-3">
              <div className="col-sm-6">
                <span className="small text-muted d-block">{t.fullName || 'Customer Name'}</span>
                <div className="d-flex align-items-center gap-2">
                  <span className="fw-semibold text-dark">{booking.customer?.name}</span>
                  <Link
                    to="/admin/customers"
                    className="badge bg-light text-primary border text-decoration-none"
                    title="View Customer Profiles"
                  >
                    <i className="bi bi-person-badge me-1"></i> Directory
                  </Link>
                </div>
              </div>
              <div className="col-sm-6">
                <span className="small text-muted d-block">{t.mobile || 'Mobile Number'}</span>
                <a href={`tel:${booking.customer?.mobile}`} className="fw-semibold text-dark text-decoration-none">
                  {booking.customer?.mobile}
                </a>
              </div>
              {booking.customer?.email && (
                <div className="col-sm-6">
                  <span className="small text-muted d-block">{t.email || 'Email Address'}</span>
                  <a href={`mailto:${booking.customer.email}`} className="text-decoration-none">
                    {booking.customer.email}
                  </a>
                </div>
              )}
              <div className="col-sm-6">
                <span className="small text-muted d-block">{t.preferredContact || 'Preferred Contact Method'}</span>
                <span className="text-capitalize">{booking.customer?.preferredContactMethod || 'Phone'}</span>
              </div>
              <div className="col-sm-6">
                <span className="small text-muted d-block">{t.city || 'City / Location'}</span>
                <span className="fw-medium text-dark">{booking.event?.city || 'Not specified'}</span>
              </div>
              <div className="col-sm-6">
                <span className="small text-muted d-block">{t.eventType || 'Event Type'}</span>
                <span className="badge bg-light text-dark border text-capitalize">
                  {booking.event?.type === 'other' ? booking.event?.otherType || 'Other' : booking.event?.type}
                </span>
              </div>
              <div className="col-sm-6">
                <span className="small text-muted d-block">{t.eventDate || 'Event Date'}</span>
                <span className="fw-semibold text-dark">
                  {booking.event?.dateNotDecided ? (t.dateNotDecided || 'Date not decided yet') : booking.event?.date || 'N/A'}
                </span>
              </div>
              <div className="col-sm-6">
                <span className="small text-muted d-block">{t.guestCount || 'Guest Count'}</span>
                <span className="fw-bold text-dark fs-6">{booking.event?.guestCount}</span>
              </div>
              {booking.event?.venueAddress && (
                <div className="col-12">
                  <span className="small text-muted d-block">{t.venue || 'Venue Address'}</span>
                  <span className="text-dark">{booking.event.venueAddress}</span>
                </div>
              )}
            </div>
          </div>

          {/* Catering Requirements */}
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
            <h2 className="h5 fw-bold text-dark mb-3 border-bottom pb-2">
              <i className="bi bi-egg-fried me-2 text-maroon" style={{ color: '#641e2b' }}></i>
              {t.cateringType || 'Catering Requirements'}
            </h2>

            <div className="row g-3">
              <div className="col-sm-6">
                <span className="small text-muted d-block">{t.cateringType || 'Catering Service Type'}</span>
                <span className="badge bg-light text-dark border p-2 mt-1">
                  {booking.catering?.type === 'with-material' || booking.catering?.type === 'with_material'
                    ? (t.withMaterial || 'With Material (साहित्यासह)')
                    : booking.catering?.type === 'without-material' || booking.catering?.type === 'without_material'
                      ? (t.withoutMaterial || 'Without Material (साहित्याशिवाय)')
                      : booking.catering?.type || 'Not specified'}
                </span>
              </div>
              {booking.catering?.packageId && (
                <div className="col-sm-6">
                  <span className="small text-muted d-block">Selected Package</span>
                  <span className="fw-medium text-capitalize">{booking.catering.packageId}</span>
                </div>
              )}
              {booking.catering?.budgetRange && (
                <div className="col-sm-6">
                  <span className="small text-muted d-block">{t.budget || 'Estimated Budget'}</span>
                  <span>{booking.catering.budgetRange}</span>
                </div>
              )}
              {booking.catering?.selectedDishes && (
                <div className="col-12">
                  <span className="small text-muted d-block">Desired Dishes / Menu Items</span>
                  <div className="p-2 bg-light rounded small mt-1">{booking.catering.selectedDishes}</div>
                </div>
              )}
              {booking.catering?.specialDietary && (
                <div className="col-12">
                  <span className="small text-muted d-block">Special Dietary / Fasting Requirements</span>
                  <div className="p-2 bg-light rounded small mt-1 text-secondary">
                    {booking.catering.specialDietary}
                  </div>
                </div>
              )}
              {booking.event?.notes && (
                <div className="col-12">
                  <span className="small text-muted d-block">{t.message || 'Customer Notes & Requirements'}</span>
                  <div className="p-3 bg-light rounded-3 small mt-1 text-dark">
                    {booking.event.notes}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (Internal Notes, Communication Log, Audit Timeline) */}
        <div className="col-lg-4">
          {/* Internal Notes */}
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
            <h3 className="h6 fw-bold text-dark mb-1">
              <i className="bi bi-sticky-fill me-1 text-warning"></i>
              {t.internalNotes || 'Internal Admin Notes'}
            </h3>
            <p className="text-muted small mb-3" style={{ fontSize: '0.75rem' }}>
              Private notes visible only to administrators.
            </p>

            {/* Add Note Form */}
            <form onSubmit={handleAddNote} className="mb-3">
              <textarea
                className="form-control form-control-sm mb-2"
                rows="2"
                placeholder={t.notePlaceholder || 'Write an internal note...'}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
              ></textarea>
              <button
                type="submit"
                disabled={addingNote || !newNote.trim()}
                className="btn btn-sm btn-outline-dark w-100"
              >
                {addingNote ? (t.adding || 'Saving...') : (t.addNoteBtn || 'Add Note')}
              </button>
            </form>

            {/* Notes List */}
            <div className="d-flex flex-column gap-2" style={{ maxHeight: '250px', overflowY: 'auto' }}>
              {booking.internalNotes && booking.internalNotes.length > 0 ? (
                booking.internalNotes.map((note) => (
                  <div key={note.id || note._id} className="p-2 bg-light rounded-3 small">
                    <div className="d-flex justify-content-between text-muted" style={{ fontSize: '0.7rem' }}>
                      <span className="fw-semibold">{note.author || 'Admin'}</span>
                      <span>
                        {new Date(note.createdAt).toLocaleDateString(adminLang === 'mr' ? 'mr-IN' : 'en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="text-dark mt-1">{note.message}</div>
                  </div>
                ))
              ) : (
                <div className="text-muted small text-center py-2">No internal notes added yet.</div>
              )}
            </div>
          </div>

          {/* Audit History Timeline */}
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
            <h3 className="h6 fw-bold text-dark mb-2">
              <i className="bi bi-clock-history me-1 text-maroon" style={{ color: '#641e2b' }}></i>
              {t.auditTrail || 'Audit History'}
            </h3>
            <div className="d-flex flex-column gap-2" style={{ maxHeight: '250px', overflowY: 'auto' }}>
              {booking.auditHistory && booking.auditHistory.length > 0 ? (
                booking.auditHistory.map((item) => (
                  <div key={item.id} className="small border-start border-2 ps-3 py-1 border-secondary">
                    <div className="fw-medium text-dark">{item.action}</div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                      By {item.changedBy} on{' '}
                      {new Date(item.createdAt).toLocaleDateString(adminLang === 'mr' ? 'mr-IN' : 'en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-muted small py-2">No status changes recorded yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Status Confirmation Modal */}
      {statusDialog && (
        <>
          <div className="modal-backdrop fade show"></div>
          <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg rounded-4">
                <div className="modal-header border-bottom px-4 py-3">
                  <h3 className="modal-title h6 fw-bold text-dark mb-0">
                    {statusDialog.newStatus === 'confirmed'
                      ? (cd.confirmTitle || 'Confirm This Booking?')
                      : (cd.cancelTitle || 'Cancel This Booking?')}
                  </h3>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setStatusDialog(null)}
                    aria-label="Close dialog"
                  ></button>
                </div>
                <div className="modal-body px-4 py-3">
                  {statusDialog.newStatus === 'confirmed' ? (
                    <div>
                      <p className="small text-muted mb-2">
                        {cd.confirmDesc || 'Marking this booking as'}{' '}
                        <strong>{cd.confirmed || 'Confirmed'}</strong>{' '}
                        {cd.confirmNote || 'signifies that menu arrangements, dates, and quotation have been agreed with the customer.'}
                      </p>
                      <div className="alert alert-info py-2 px-3 small mb-0">
                        <i className="bi bi-info-circle me-1" aria-hidden="true"></i>
                        {cd.bookingId || 'Booking ID:'} <strong>{booking.bookingNumber || booking.id}</strong>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p className="small text-muted mb-2">
                        {cd.cancelDesc || 'Please provide a reason for cancelling this booking:'}
                      </p>
                      <textarea
                        className="form-control form-control-sm"
                        rows="3"
                        placeholder={cd.cancelPlaceholder || 'e.g. Customer cancelled due to date clash, alternate caterer chosen...'}
                        value={statusDialog.reason}
                        onChange={(e) =>
                          setStatusDialog((prev) => ({
                            ...prev,
                            reason: e.target.value,
                          }))
                        }
                      ></textarea>
                    </div>
                  )}
                </div>
                <div className="modal-footer border-top px-4 py-3">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setStatusDialog(null)}
                  >
                    {cd.close || 'Close'}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      statusDialog.newStatus === 'confirmed' ? 'btn-success' : 'btn-danger'
                    }`}
                    onClick={() => executeStatusChange(statusDialog.newStatus, statusDialog.reason)}
                  >
                    {statusDialog.newStatus === 'confirmed'
                      ? (cd.yesConfirm || 'Yes, Mark Confirmed')
                      : (cd.yesCancel || 'Yes, Cancel Booking')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}