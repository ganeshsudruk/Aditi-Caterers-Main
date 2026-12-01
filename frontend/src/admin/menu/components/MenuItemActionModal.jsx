import { useAdminLanguage } from '../../../context/useAdminLanguage';

export default function MenuItemActionModal({
  isOpen,
  item,
  actionType,
  onClose,
  onConfirm,
  submitting,
}) {
  const { at, adminLang } = useAdminLanguage();
  const t = at?.menuAdmin || {};

  if (!isOpen || !item) return null;

  const itemName = (adminLang === 'mr' ? item.name?.mr : item.name?.en) || item.name?.en || 'this dish';

  const configs = {
    publish: {
      title: t.publishModalTitle || 'Publish Menu Item',
      icon: 'bi-check-circle-fill text-success',
      desc: (t.confirmPublishDesc || t.publishModalDesc || 'Make "{name}" live on the website food menu? Public visitors will be able to view details and select it for catering enquiries.').replace('{name}', itemName),
      btnText: t.publishConfirmBtn || 'Yes, Publish Dish',
      btnClass: 'btn-success',
    },
    unpublish: {
      title: t.unpublishModalTitle || 'Unpublish Menu Item',
      icon: 'bi-eye-slash-fill text-warning',
      desc: (t.confirmUnpublishDesc || t.unpublishModalDesc || 'Hide "{name}" from the public food menu? It will remain safely preserved in the Admin Panel.').replace('{name}', itemName),
      btnText: t.unpublishConfirmBtn || 'Yes, Unpublish',
      btnClass: 'btn-warning',
    },
    delete: {
      title: t.confirmDeleteTitle || 'Permanently Delete Menu Item',
      icon: 'bi-exclamation-triangle-fill text-danger',
      desc: (t.confirmDeleteDesc || 'Are you sure you want to permanently delete "{name}" from MongoDB? This item will be completely erased and cannot be recovered.').replace('{name}', itemName),
      btnText: t.confirmDeleteBtn || 'Yes, Delete Permanently',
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
        aria-labelledby="item-action-title"
        aria-modal="true"
        style={{ zIndex: 1055 }}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow rounded-4">
            <div className="modal-header border-bottom px-4 py-3 bg-light rounded-top-4">
              <h5 className="modal-title fw-bold text-dark d-flex align-items-center gap-2" id="item-action-title">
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
              <p className="text-dark mb-0">{cfg.desc}</p>
              {actionType === 'delete' && (
                <div className="alert alert-danger py-2 px-3 small mt-3 mb-0 d-flex align-items-center gap-2">
                  <i className="bi bi-exclamation-octagon-fill fs-5"></i>
                  <span>
                    {t.confirmDeleteWarning || 'Warning: This will permanently delete the menu item record from the database.'}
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
                {submitting ? (t.processing || 'Processing...') : cfg.btnText}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
