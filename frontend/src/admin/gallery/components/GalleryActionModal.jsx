import { useAdminLanguage } from '../../../context/useAdminLanguage';

export default function GalleryActionModal({
  isOpen,
  photo,
  actionType,
  onClose,
  onConfirm,
  submitting,
}) {
  const { at, adminLang } = useAdminLanguage();
  const t = at?.galleryAdmin || {};

  if (!isOpen || !photo) return null;

  const name = (adminLang === 'mr' ? photo.title?.mr : photo.title?.en) || photo.title?.en || 'this photo';

  const configs = {
    publish: {
      title: t.publishModalTitle || 'Publish Gallery Photo',
      icon: 'bi-check-circle-fill text-success',
      desc: (t.publishModalDesc || 'Publish "{name}" to the public website gallery? Visitors will be able to view this photograph.').replace('{name}', name),
      btnText: t.publishConfirmBtn || 'Yes, Publish Photo',
      btnClass: 'btn-success',
    },
    unpublish: {
      title: t.unpublishModalTitle || 'Unpublish Gallery Photo',
      icon: 'bi-eye-slash-fill text-warning',
      desc: (t.unpublishModalDesc || 'Hide "{name}" from the public website gallery? The photo will remain saved in the Admin Panel.').replace('{name}', name),
      btnText: t.unpublishConfirmBtn || 'Yes, Unpublish',
      btnClass: 'btn-warning',
    },
    archive: {
      title: t.archiveModalTitle || 'Archive Gallery Photo',
      icon: 'bi-archive-fill text-secondary',
      desc: (t.archiveModalDesc || 'Are you sure you want to archive "{name}"? It will be removed from the active gallery and public website.').replace('{name}', name),
      btnText: t.archiveConfirmBtn || 'Yes, Archive Photo',
      btnClass: 'btn-secondary',
    },
    restore: {
      title: t.restoreModalTitle || 'Restore Gallery Photo',
      icon: 'bi-arrow-counterclockwise text-success',
      desc: (t.restoreModalDesc || 'Restore "{name}" back to active photos as a Draft?').replace('{name}', name),
      btnText: t.restoreConfirmBtn || 'Yes, Restore as Draft',
      btnClass: 'btn-success',
    },
    delete: {
      title: t.deleteModalTitle || 'Delete Gallery Photo Permanently',
      icon: 'bi-exclamation-triangle-fill text-danger',
      desc: (t.deleteModalDesc || 'Are you sure you want to permanently delete "{name}" from MongoDB? This photo will be completely erased and cannot be recovered.').replace('{name}', name),
      btnText: t.deleteConfirmBtn || 'Yes, Delete Permanently',
      btnClass: 'btn-danger',
    },
  };

  const cfg = configs[actionType] || configs.publish;

  return (
    <>
      <div className="modal-backdrop fade show" onClick={onClose} style={{ zIndex: 1050 }}></div>

      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-labelledby="gallery-action-title"
        aria-modal="true"
        style={{ zIndex: 1055 }}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow rounded-4">
            <div className="modal-header border-bottom px-4 py-3 bg-light rounded-top-4">
              <h5
                className="modal-title fw-bold text-dark d-flex align-items-center gap-2"
                id="gallery-action-title"
              >
                <i className={`bi ${cfg.icon}`}></i>
                <span>{cfg.title}</span>
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                aria-label={t.closeBtn || 'Close modal'}
              ></button>
            </div>

            <div className="modal-body px-4 py-4">
              {photo.image?.url && (
                <div className="mb-3 text-center">
                  <img
                    src={photo.image.url}
                    alt={photo.altText?.[adminLang] || photo.altText?.en || name}
                    className="rounded-3 shadow-sm object-fit-cover"
                    style={{ maxHeight: '120px', maxWidth: '100%' }}
                  />
                </div>
              )}
              <p className="text-dark mb-0">{cfg.desc}</p>
              {actionType === 'delete' && (
                <div className="alert alert-danger py-2 px-3 small mt-3 mb-0 d-flex align-items-center gap-2">
                  <i className="bi bi-exclamation-octagon-fill fs-5"></i>
                  <span>
                    {t.deleteConfirmWarning || 'Warning: This will permanently delete the gallery record from the database.'}
                  </span>
                </div>
              )}
            </div>

            <div className="modal-footer border-top px-4 py-3 bg-light rounded-bottom-4">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onClose}
                disabled={submitting}
              >
                {t.cancelBtn || 'Cancel'}
              </button>
              <button
                type="button"
                className={`btn ${cfg.btnClass}`}
                onClick={onConfirm}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-1"
                      role="status"
                      aria-hidden="true"
                    ></span>
                    {t.processing || 'Processing...'}
                  </>
                ) : (
                  cfg.btnText
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
