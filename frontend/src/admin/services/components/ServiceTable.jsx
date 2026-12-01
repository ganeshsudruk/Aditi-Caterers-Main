import { useAdminLanguage } from '../../../context/useAdminLanguage';

export default function ServiceTable({
  services,
  onEdit,
  onPreview,
  onPublish,
  onUnpublish,
  onArchive,
  onReorder,
}) {
  const { adminLang, at } = useAdminLanguage();
  const t = at?.services || {};

  const getStatusBadge = (status) => {
    switch (status) {
      case 'published':
        return (
          <span className="badge bg-success-subtle text-success border border-success-subtle">
            <i className="bi bi-check-circle-fill me-1"></i> {t.statusPublished || 'Published'}
          </span>
        );
      case 'draft':
        return (
          <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">
            <i className="bi bi-pencil-square me-1"></i> {t.statusDraft || 'Draft'}
          </span>
        );
      case 'unpublished':
        return (
          <span className="badge bg-info-subtle text-info-emphasis border border-info-subtle">
            <i className="bi bi-eye-slash-fill me-1"></i> {t.statusUnpublished || 'Unpublished'}
          </span>
        );
      default:
        return <span className="badge bg-light text-dark border">{status}</span>;
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light border-bottom">
            <tr>
              <th scope="col" className="ps-4" style={{ width: '80px' }}>{t.colOrder || 'Order'}</th>
              <th scope="col" style={{ width: '70px' }}>{t.colImage || 'Image'}</th>
              <th scope="col">{t.colService || 'Service Name'}</th>
              <th scope="col">{t.colShortDesc || 'Short Description'}</th>
              <th scope="col">{t.colStatus || 'Status'}</th>
              <th scope="col">{t.colUpdated || 'Updated Date'}</th>
              <th scope="col" className="text-end pe-4">{t.colActions || 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {services.map((s, index) => {
              const updatedStr = s.updatedAt
                ? new Date(s.updatedAt).toLocaleDateString(adminLang === 'mr' ? 'mr-IN' : 'en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : '—';

              const primaryTitle = adminLang === 'mr'
                ? (s.title?.mr || s.name?.mr || s.title?.en || s.name?.en || 'शीर्षक नाही')
                : (s.title?.en || s.name?.en || s.title?.mr || s.name?.mr || 'Untitled Service');

              const secondaryTitle = adminLang === 'mr'
                ? (s.title?.en || s.name?.en)
                : (s.title?.mr || s.name?.mr);

              const shortDescription = adminLang === 'mr'
                ? (s.shortDescription?.mr || s.shortDescription?.en || '—')
                : (s.shortDescription?.en || s.shortDescription?.mr || '—');

              return (
                <tr key={s.id}>
                  {/* Order & Reorder arrows */}
                  <td className="ps-4">
                    <div className="d-flex align-items-center gap-1">
                      <span className="fw-bold text-dark me-1" style={{ width: '20px' }}>
                        {s.displayOrder}
                      </span>
                      <div className="btn-group-vertical btn-group-sm">
                        <button
                          type="button"
                          className="btn btn-outline-light text-secondary p-0"
                          style={{ fontSize: '0.65rem', lineHeight: 1 }}
                          onClick={() => onReorder(s.id, 'up')}
                          disabled={index === 0}
                          title={t.moveUp || 'Move Up'}
                          aria-label={`Move ${s.name?.en || s.title?.en} up`}
                        >
                          <i className="bi bi-chevron-up"></i>
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-light text-secondary p-0"
                          style={{ fontSize: '0.65rem', lineHeight: 1 }}
                          onClick={() => onReorder(s.id, 'down')}
                          disabled={index === services.length - 1}
                          title={t.moveDown || 'Move Down'}
                          aria-label={`Move ${s.name?.en || s.title?.en} down`}
                        >
                          <i className="bi bi-chevron-down"></i>
                        </button>
                      </div>
                    </div>
                  </td>

                  {/* Thumbnail */}
                  <td>
                    {s.image?.url ? (
                      <img
                        src={s.image.url}
                        alt={s.image?.alt?.en || s.image?.altText?.en || s.name?.en || s.title?.en}
                        className="rounded-3 object-fit-cover shadow-sm"
                        style={{ width: '48px', height: '48px' }}
                      />
                    ) : (
                      <div
                        className="rounded-3 bg-light border d-flex align-items-center justify-content-center text-muted"
                        style={{ width: '48px', height: '48px', fontSize: '1.2rem' }}
                      >
                        <i className="bi bi-image"></i>
                      </div>
                    )}
                  </td>

                  {/* Service Names */}
                  <td>
                    <div className="fw-bold text-dark">{primaryTitle}</div>
                    <div className="text-muted small" style={{ fontSize: '0.8rem' }}>
                      {secondaryTitle ? secondaryTitle : <span className="text-warning fst-italic">{t.marathiPending || 'मराठी भाषांतर बाकी'}</span>}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                      {t.colSlug || 'Slug'}: <code>{s.slug}</code>
                    </div>
                  </td>

                  {/* Short Description */}
                  <td>
                    <div
                      className="text-truncate small text-dark"
                      style={{ maxWidth: '280px' }}
                      title={shortDescription}
                    >
                      {shortDescription}
                    </div>
                  </td>

                  {/* Status */}
                  <td>{getStatusBadge(s.status)}</td>

                  {/* Updated */}
                  <td className="small text-muted">{updatedStr}</td>

                  {/* Actions */}
                  <td className="text-end pe-4">
                    <div className="btn-group btn-group-sm" role="group" aria-label="Service actions">
                      {/* Preview Button */}
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        onClick={() => onPreview(s)}
                        title={t.actionPreview || 'Preview Service'}
                        aria-label={`Preview ${s.name?.en || s.title?.en}`}
                      >
                        <i className="bi bi-eye-fill"></i>
                      </button>

                      {/* Edit Button */}
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        onClick={() => onEdit(s)}
                        title={t.actionEdit || 'Edit Service Details'}
                        aria-label={`Edit ${s.name?.en || s.title?.en}`}
                      >
                        <i className="bi bi-pencil-fill"></i>
                      </button>

                      {/* Publish / Unpublish Toggle */}
                      {s.status === 'published' ? (
                        <button
                          type="button"
                          className="btn btn-outline-warning"
                          onClick={() => onUnpublish(s)}
                          title={t.actionUnpublish || 'Unpublish Service'}
                          aria-label={`Unpublish ${s.name?.en || s.title?.en}`}
                        >
                          <i className="bi bi-eye-slash-fill"></i>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-outline-success"
                          onClick={() => onPublish(s)}
                          title={t.actionPublish || 'Publish Service'}
                          aria-label={`Publish ${s.name?.en || s.title?.en}`}
                        >
                          <i className="bi bi-check-circle-fill"></i>
                        </button>
                      )}

                      {/* Delete Button — always shows a single trash button */}
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => onArchive(s, 'delete')}
                        title={t.optDeleteTitle || 'Delete Service'}
                        aria-label={`Delete ${s.title?.en || s.name?.en}`}
                      >
                        <i className="bi bi-trash-fill"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
