import { useEffect } from 'react';
import { useAdminLanguage } from '../../../context/useAdminLanguage';

export default function ServiceActionModal({
  isOpen,
  service,
  actionType, // 'publish', 'unpublish', 'restore', 'delete'
  onClose,
  onConfirm,
  submitting,
}) {
  const { at } = useAdminLanguage();
  const t = at?.services || {};

  useEffect(() => {
    // Reset scroll when modal opens
  }, [isOpen]);

  if (!isOpen || !service) return null;

  const serviceName = service.title?.en || service.name?.en || 'this service';

  const configs = {
    publish: {
      title: t.publishModalTitle || 'Publish Catering Service',
      icon: 'bi-check-circle-fill text-success',
      desc: t.publishModalDesc
        ? t.publishModalDesc.replace('{name}', serviceName)
        : `Are you sure you want to publish "${serviceName}"? It will become publicly visible to website visitors on the Services page and in the services dropdown.`,
      btnText: t.publishConfirmBtn || 'Yes, Publish Service',
      btnClass: 'btn-success',
    },
    unpublish: {
      title: t.unpublishModalTitle || 'Unpublish Catering Service',
      icon: 'bi-eye-slash-fill text-warning',
      desc: t.unpublishModalDesc
        ? t.unpublishModalDesc.replace('{name}', serviceName)
        : `Remove "${serviceName}" from public display? The service will be hidden from website visitors and the dropdown but preserved in the Admin Panel.`,
      btnText: t.unpublishConfirmBtn || 'Yes, Unpublish',
      btnClass: 'btn-warning',
    },
    delete: {
      title: t.confirmDeleteTitle || 'Permanently Delete Service',
      icon: 'bi-exclamation-triangle-fill text-danger',
      desc: t.confirmDeleteDesc
        ? t.confirmDeleteDesc.replace('{name}', serviceName)
        : `Are you sure you want to permanently delete "${serviceName}" from MongoDB? This record will be completely erased and cannot be recovered.`,
      btnText: t.confirmDeleteBtn || 'Yes, Delete Permanently',
      btnClass: 'btn-danger',
    },
    restore: {
      title: t.restoreModalTitle || 'Restore Catering Service',
      icon: 'bi-arrow-counterclockwise text-success',
      desc: t.restoreModalDesc
        ? t.restoreModalDesc.replace('{name}', serviceName)
        : `Restore "${serviceName}" to active Draft status? You can review its content before publishing it live.`,
      btnText: t.restoreConfirmBtn || 'Yes, Restore to Draft',
      btnClass: 'btn-success',
    },
  };

  const cfg = configs[actionType] || configs.publish;

  const handleFinalConfirm = () => {
    if (actionType === 'delete') {
      onConfirm('permanent-delete');
    } else {
      onConfirm();
    }
  };

  return (
    <>
      <div className="modal-backdrop fade show" onClick={onClose} style={{ zIndex: 1050 }}></div>

      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-labelledby="service-action-title"
        aria-modal="true"
        style={{ zIndex: 1055 }}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow rounded-4 overflow-hidden">
            <div className="modal-header border-bottom px-4 py-3 bg-light">
              <h5 className="modal-title fw-bold text-dark d-flex align-items-center gap-2" id="service-action-title">
                <i className={`bi ${cfg.icon}`}></i>
                <span>{cfg.title}</span>
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                aria-label="Close modal"
              ></button>
            </div>

            <div className="modal-body px-4 py-4">
              <p className="text-dark mb-0">{cfg.desc}</p>
              {actionType === 'delete' && (
                <div className="alert alert-danger py-2 px-3 small mt-3 mb-0 d-flex align-items-center gap-2">
                  <i className="bi bi-exclamation-octagon-fill fs-5"></i>
                  <span>
                    <strong>{t.confirmDeleteWarning ? '' : 'Warning: '}</strong>
                    {t.confirmDeleteWarning || 'This will permanently delete the service record from the database.'}
                  </span>
                </div>
              )}
            </div>

            <div className="modal-footer border-top px-4 py-3 bg-light">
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
                onClick={handleFinalConfirm}
                disabled={submitting}
              >
                {submitting ? (t.processing || 'Processing...') : cfg.btnText}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
