import { useAdminLanguage } from '../../../context/useAdminLanguage';

export default function GalleryTable({
  photos,
  onEdit,
  onPreview,
  onPublish,
  onUnpublish,
  onArchive,
  onRestore,
  onDelete,
  onReorder,
}) {
  const { at, adminLang } = useAdminLanguage();
  const t = at?.galleryAdmin || {};

  const getStatusBadge = (status) => {
    switch (status) {
      case 'published':
        return (
          <span className="badge bg-success-subtle text-success border border-success-subtle">
            {t.statusPublished || 'Published'}
          </span>
        );
      case 'draft':
        return (
          <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">
            {t.statusDraft || 'Draft'}
          </span>
        );
      case 'unpublished':
        return (
          <span className="badge bg-info-subtle text-info-emphasis border border-info-subtle">
            {t.statusUnpublished || 'Unpublished'}
          </span>
        );
      case 'archived':
        return <span className="badge bg-secondary-subtle text-secondary border">{t.statusArchived || 'Archived'}</span>;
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
              <th scope="col" style={{ width: '72px' }}>{t.colThumbnail || 'Thumbnail'}</th>
              <th scope="col">{t.colCaption || 'Title / Caption'}</th>
              <th scope="col">{t.colCategory || 'Category / Event'}</th>
              <th scope="col">{t.colStatus || 'Status'}</th>
              <th scope="col">{t.colDate || 'Updated'}</th>
              <th scope="col" className="text-end pe-4">{t.colActions || 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {photos.map((photo, index) => {
              const updatedStr = photo.updatedAt
                ? new Date(photo.updatedAt).toLocaleDateString(adminLang === 'mr' ? 'mr-IN' : 'en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : '—';

              const primaryTitle = adminLang === 'mr' ? (photo.title?.mr || photo.title?.en) : (photo.title?.en || photo.title?.mr);
              const secondaryTitle = adminLang === 'mr' ? photo.title?.en : photo.title?.mr;

              return (
                <tr key={photo.id}>
                  {/* Order & Reorder */}
                  <td className="ps-4">
                    <div className="d-flex align-items-center gap-1">
                      <span className="fw-bold text-dark me-1" style={{ width: '24px' }}>
                        {photo.displayOrder}
                      </span>
                      <div className="btn-group-vertical btn-group-sm">
                        <button
                          type="button"
                          className="btn btn-outline-light text-secondary p-0"
                          style={{ fontSize: '0.65rem', lineHeight: 1 }}
                          onClick={() => onReorder(photo.id, 'up')}
                          disabled={index === 0}
                          title={adminLang === 'mr' ? 'वर हलवा' : 'Move Up'}
                          aria-label={`Move ${primaryTitle} up`}
                        >
                          <i className="bi bi-chevron-up"></i>
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-light text-secondary p-0"
                          style={{ fontSize: '0.65rem', lineHeight: 1 }}
                          onClick={() => onReorder(photo.id, 'down')}
                          disabled={index === photos.length - 1}
                          title={adminLang === 'mr' ? 'खाली हलवा' : 'Move Down'}
                          aria-label={`Move ${primaryTitle} down`}
                        >
                          <i className="bi bi-chevron-down"></i>
                        </button>
                      </div>
                    </div>
                  </td>

                  {/* Thumbnail */}
                  <td>
                    {photo.image?.url ? (
                      <img
                        src={photo.image.url}
                        alt={photo.altText?.[adminLang] || photo.altText?.en || primaryTitle}
                        className="rounded-3 object-fit-cover shadow-sm"
                        style={{ width: '56px', height: '44px' }}
                        loading="lazy"
                      />
                    ) : (
                      <div
                        className="rounded-3 bg-light border d-flex align-items-center justify-content-center text-muted"
                        style={{ width: '56px', height: '44px', fontSize: '1.1rem' }}
                      >
                        <i className="bi bi-image"></i>
                      </div>
                    )}
                  </td>

                  {/* Title / Caption */}
                  <td>
                    <div className="fw-bold text-dark d-flex align-items-center gap-1">
                      <span>{primaryTitle || 'Untitled Photo'}</span>
                      {photo.isFeatured && (
                        <span
                          className="badge bg-danger-subtle text-danger"
                          style={{ fontSize: '0.65rem' }}
                        >
                          {adminLang === 'mr' ? 'ठळक' : 'Featured'}
                        </span>
                      )}
                    </div>
                    <div className="text-muted small" style={{ fontSize: '0.8rem' }}>
                      {secondaryTitle || (
                        <span className="text-warning fst-italic">
                          {adminLang === 'mr' ? 'English title pending' : 'मराठी शीर्षक बाकी'}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Category / Event */}
                  <td>
                    <span className="badge bg-primary-subtle text-primary border border-primary-subtle text-capitalize">
                      {photo.category || '—'}
                    </span>
                    {photo.eventType && photo.eventType !== photo.category && (
                      <div className="text-muted small mt-1" style={{ fontSize: '0.75rem' }}>
                        {photo.eventType}
                      </div>
                    )}
                  </td>

                  {/* Status */}
                  <td>{getStatusBadge(photo.status)}</td>

                  {/* Updated */}
                  <td className="small text-muted">{updatedStr}</td>

                  {/* Actions */}
                  <td className="text-end pe-4">
                    <div className="btn-group btn-group-sm" role="group" aria-label={t.colActions || 'Photo actions'}>
                      {/* Preview */}
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        onClick={() => onPreview(photo)}
                        title={t.actionPreview || 'Preview Photo'}
                        aria-label={`${t.actionPreview || 'Preview'} ${primaryTitle}`}
                      >
                        <i className="bi bi-eye-fill"></i>
                      </button>

                      {/* Edit */}
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        onClick={() => onEdit(photo)}
                        title={t.actionEdit || 'Edit Photo'}
                        aria-label={`${t.actionEdit || 'Edit'} ${primaryTitle}`}
                      >
                        <i className="bi bi-pencil-fill"></i>
                      </button>

                      {/* Publish / Unpublish */}
                      {photo.status === 'published' ? (
                        <button
                          type="button"
                          className="btn btn-outline-warning"
                          onClick={() => onUnpublish(photo)}
                          title={t.actionUnpublish || 'Unpublish Photo'}
                          aria-label={`${t.actionUnpublish || 'Unpublish'} ${primaryTitle}`}
                        >
                          <i className="bi bi-eye-slash-fill"></i>
                        </button>
                      ) : photo.status !== 'archived' ? (
                        <button
                          type="button"
                          className="btn btn-outline-success"
                          onClick={() => onPublish(photo)}
                          title={t.actionPublish || 'Publish Photo'}
                          aria-label={`${t.actionPublish || 'Publish'} ${primaryTitle}`}
                        >
                          <i className="bi bi-check-circle-fill"></i>
                        </button>
                      ) : null}

                      {/* Archive / Restore */}
                      {photo.status === 'archived' ? (
                        <button
                          type="button"
                          className="btn btn-outline-success"
                          onClick={() => onRestore(photo)}
                          title={t.actionRestore || 'Restore Photo'}
                          aria-label={`${t.actionRestore || 'Restore'} ${primaryTitle}`}
                        >
                          <i className="bi bi-arrow-counterclockwise"></i>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => onArchive(photo)}
                          title={t.actionArchive || 'Archive Photo'}
                          aria-label={`${t.actionArchive || 'Archive'} ${primaryTitle}`}
                        >
                          <i className="bi bi-archive-fill"></i>
                        </button>
                      )}

                      {/* Delete Permanently — always accessible in Actions column */}
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => onDelete(photo)}
                        title={t.actionDelete || 'Delete Permanently'}
                        aria-label={`${t.actionDelete || 'Delete'} ${primaryTitle}`}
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
