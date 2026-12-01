import { useAdminLanguage } from '../../../context/useAdminLanguage';

export default function MenuItemTable({
  items,
  onEdit,
  onPreview,
  onPublish,
  onUnpublish,
  onDelete,
  onReorder,
}) {
  const { at, adminLang } = useAdminLanguage();
  const t = at?.menuAdmin || {};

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
      default:
        return <span className="badge bg-light text-dark border">{status}</span>;
    }
  };

  const getFoodTypeBadge = (type) => {
    if (type === 'non-veg') {
      return (
        <span className="badge bg-danger-subtle text-danger border border-danger-subtle d-inline-flex align-items-center gap-1">
          <i className="bi bi-circle-fill" style={{ fontSize: '0.5rem' }}></i> {t.filterNonVeg || 'Non-Veg'}
        </span>
      );
    }
    if (type === 'jain') {
      return (
        <span className="badge bg-primary-subtle text-primary border border-primary-subtle d-inline-flex align-items-center gap-1">
          <i className="bi bi-circle-fill" style={{ fontSize: '0.5rem' }}></i> {t.filterJain || 'Jain'}
        </span>
      );
    }
    return (
      <span className="badge bg-success-subtle text-success border border-success-subtle d-inline-flex align-items-center gap-1">
        <i className="bi bi-circle-fill" style={{ fontSize: '0.5rem' }}></i> {t.filterVeg || 'Pure Veg'}
      </span>
    );
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light border-bottom">
            <tr>
              <th scope="col" className="ps-4" style={{ width: '80px' }}>{t.colOrder || 'Order'}</th>
              <th scope="col" style={{ width: '64px' }}>{t.colImage || 'Image'}</th>
              <th scope="col">{t.colDish || 'Dish Name'}</th>
              <th scope="col">{t.colCategory || 'Category'}</th>
              <th scope="col">{t.colDietary || 'Dietary'}</th>
              <th scope="col">{t.colStatus || 'Status'}</th>
              <th scope="col">{t.colUpdated || 'Updated'}</th>
              <th scope="col" className="text-end pe-4">{t.colActions || 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i, index) => {
              const updatedStr = i.updatedAt
                ? new Date(i.updatedAt).toLocaleDateString(adminLang === 'mr' ? 'mr-IN' : 'en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : '—';

              const primaryName = adminLang === 'mr' ? (i.name?.mr || i.name?.en) : (i.name?.en || i.name?.mr);
              const secondaryName = adminLang === 'mr' ? i.name?.en : i.name?.mr;

              return (
                <tr key={i.id}>
                  {/* Order & Reorder */}
                  <td className="ps-4">
                    <div className="d-flex align-items-center gap-1">
                      <span className="fw-bold text-dark me-1" style={{ width: '20px' }}>
                        {i.displayOrder}
                      </span>
                      <div className="btn-group-vertical btn-group-sm">
                        <button
                          type="button"
                          className="btn btn-outline-light text-secondary p-0"
                          style={{ fontSize: '0.65rem', lineHeight: 1 }}
                          onClick={() => onReorder(i.id, 'up')}
                          disabled={index === 0}
                          title={t.moveUp || 'Move Up'}
                          aria-label={`${t.moveUp || 'Move Up'} ${primaryName}`}
                        >
                          <i className="bi bi-chevron-up"></i>
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-light text-secondary p-0"
                          style={{ fontSize: '0.65rem', lineHeight: 1 }}
                          onClick={() => onReorder(i.id, 'down')}
                          disabled={index === items.length - 1}
                          title={t.moveDown || 'Move Down'}
                          aria-label={`${t.moveDown || 'Move Down'} ${primaryName}`}
                        >
                          <i className="bi bi-chevron-down"></i>
                        </button>
                      </div>
                    </div>
                  </td>

                  {/* Thumbnail */}
                  <td>
                    {i.image?.url ? (
                      <img
                        src={i.image.url}
                        alt={i.image?.alt?.[adminLang] || i.image?.alt?.en || primaryName}
                        className="rounded-3 object-fit-cover shadow-sm"
                        style={{ width: '44px', height: '44px' }}
                      />
                    ) : (
                      <div
                        className="rounded-3 bg-light border d-flex align-items-center justify-content-center text-muted"
                        style={{ width: '44px', height: '44px', fontSize: '1.1rem' }}
                      >
                        <i className="bi bi-cup-hot"></i>
                      </div>
                    )}
                  </td>

                  {/* Dish Name */}
                  <td>
                    <div className="fw-bold text-dark d-flex align-items-center gap-1">
                      <span>{primaryName || 'Untitled Item'}</span>
                      {i.featured && (
                        <span className="badge bg-danger-subtle text-danger" style={{ fontSize: '0.65rem' }}>
                          {t.specialBadge || 'Special'}
                        </span>
                      )}
                    </div>
                    <div className="text-muted small" style={{ fontSize: '0.8rem' }}>
                      {secondaryName || (
                        <span className="text-warning fst-italic">
                          {t.marathiPending || 'मराठी नाव बाकी'}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Category */}
                  <td>
                    <span className="badge bg-light text-dark border">
                      {adminLang === 'mr'
                        ? (i.categoryName?.mr || i.categoryName?.en || i.categoryId)
                        : (i.categoryName?.en || i.categoryName?.mr || i.categoryId)}
                    </span>
                  </td>

                  {/* Dietary */}
                  <td>{getFoodTypeBadge(i.foodType)}</td>

                  {/* Status */}
                  <td>{getStatusBadge(i.status)}</td>

                  {/* Updated */}
                  <td className="small text-muted">{updatedStr}</td>

                  {/* Actions */}
                  <td className="text-end pe-4">
                    <div className="btn-group btn-group-sm" role="group" aria-label={t.colActions || 'Item actions'}>
                      {/* Preview */}
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        onClick={() => onPreview(i)}
                        title={t.actionPreview || 'Preview Dish'}
                        aria-label={`${t.actionPreview || 'Preview'} ${primaryName}`}
                      >
                        <i className="bi bi-eye-fill"></i>
                      </button>

                      {/* Edit */}
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        onClick={() => onEdit(i)}
                        title={t.actionEdit || 'Edit Item'}
                        aria-label={`${t.actionEdit || 'Edit'} ${primaryName}`}
                      >
                        <i className="bi bi-pencil-fill"></i>
                      </button>

                      {/* Publish / Unpublish */}
                      {i.status === 'published' ? (
                        <button
                          type="button"
                          className="btn btn-outline-warning"
                          onClick={() => onUnpublish(i)}
                          title={t.actionUnpublish || 'Unpublish Dish'}
                          aria-label={`${t.actionUnpublish || 'Unpublish'} ${primaryName}`}
                        >
                          <i className="bi bi-eye-slash-fill"></i>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-outline-success"
                          onClick={() => onPublish(i)}
                          title={t.actionPublish || 'Publish Dish'}
                          aria-label={`${t.actionPublish || 'Publish'} ${primaryName}`}
                        >
                          <i className="bi bi-check-circle-fill"></i>
                        </button>
                      )}

                      {/* Delete */}
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => onDelete(i)}
                        title={t.actionDelete || 'Delete Dish'}
                        aria-label={`${t.actionDelete || 'Delete'} ${primaryName}`}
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
