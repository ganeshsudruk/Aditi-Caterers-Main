import { useAdminLanguage } from '../../../context/useAdminLanguage';

export default function PackageTable({
  packages,
  onEdit,
  onPreview,
  onPublish,
  onUnpublish,
  onDelete,
  onReorder,
}) {
  const { at, adminLang } = useAdminLanguage();
  const t = at?.packageAdmin || {};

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

  return (
    <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light border-bottom">
            <tr>
              <th scope="col" className="ps-4" style={{ width: '80px' }}>{t.colOrder || 'Order'}</th>
              <th scope="col" style={{ width: '64px' }}>{t.colImage || 'Image'}</th>
              <th scope="col">{t.colPackage || 'Package Name'}</th>
              <th scope="col">{t.colGuests || 'Guest Capacity'}</th>
              <th scope="col">{t.colPrice || 'Price & Basis'}</th>
              <th scope="col">{t.colServiceType || 'Service Type'}</th>
              <th scope="col">{t.colStatus || 'Status'}</th>
              <th scope="col">{t.colUpdated || 'Updated'}</th>
              <th scope="col" className="text-end pe-4">{t.colActions || 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {packages.map((pkg, index) => {
              const updatedStr = pkg.updatedAt
                ? new Date(pkg.updatedAt).toLocaleDateString(adminLang === 'mr' ? 'mr-IN' : 'en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : '—';

              const amount = pkg.price?.amount ?? pkg.pricing?.amount ?? 0;
              const priceStr =
                amount > 0
                  ? `₹${Number(amount).toLocaleString('en-IN')}`
                  : (adminLang === 'mr' ? 'कोटेशननुसार' : 'Contact for Quote');

              const guestBase = pkg.price?.guestBase || pkg.guestCount?.fixed || pkg.minimumGuests || 100;
              const basisStr =
                pkg.price?.pricingBasis === 'per_person'
                  ? (adminLang === 'mr' ? 'प्रति व्यक्ती / प्लेट' : 'Per Person / Plate')
                  : amount > 0
                  ? (adminLang === 'mr' ? `${guestBase} पाहुण्यांसाठी निश्चित` : `Fixed for ${guestBase} guests`)
                  : (adminLang === 'mr' ? 'कस्टम' : 'Custom');

              const isWithMaterial = (pkg.serviceTypes || []).includes('with_material') || pkg.packageType === 'with-material';
              const isWithoutMaterial = (pkg.serviceTypes || []).includes('without_material') || pkg.packageType === 'without-material';

              const primaryName = adminLang === 'mr' ? (pkg.name?.mr || pkg.name?.en) : (pkg.name?.en || pkg.name?.mr);
              const secondaryName = adminLang === 'mr' ? pkg.name?.en : pkg.name?.mr;

              return (
                <tr key={pkg.id}>
                  {/* Order & Reorder */}
                  <td className="ps-4">
                    <div className="d-flex align-items-center gap-1">
                      <span className="fw-bold text-dark me-1" style={{ width: '20px' }}>
                        {pkg.displayOrder}
                      </span>
                      <div className="btn-group-vertical btn-group-sm">
                        <button
                          type="button"
                          className="btn btn-outline-light text-secondary p-0"
                          style={{ fontSize: '0.65rem', lineHeight: 1 }}
                          onClick={() => onReorder(pkg.id, 'up')}
                          disabled={index === 0}
                          title={adminLang === 'mr' ? 'वर हलवा' : 'Move Up'}
                          aria-label={`Move ${primaryName} up`}
                        >
                          <i className="bi bi-chevron-up"></i>
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-light text-secondary p-0"
                          style={{ fontSize: '0.65rem', lineHeight: 1 }}
                          onClick={() => onReorder(pkg.id, 'down')}
                          disabled={index === packages.length - 1}
                          title={adminLang === 'mr' ? 'खाली हलवा' : 'Move Down'}
                          aria-label={`Move ${primaryName} down`}
                        >
                          <i className="bi bi-chevron-down"></i>
                        </button>
                      </div>
                    </div>
                  </td>

                  {/* Thumbnail */}
                  <td>
                    {pkg.image?.url ? (
                      <img
                        src={pkg.image.url}
                        alt={pkg.image?.alt?.[adminLang] || pkg.image?.alt?.en || primaryName}
                        className="rounded-3 object-fit-cover shadow-sm"
                        style={{ width: '44px', height: '44px' }}
                      />
                    ) : (
                      <div
                        className="rounded-3 bg-light border d-flex align-items-center justify-content-center text-muted"
                        style={{ width: '44px', height: '44px', fontSize: '1.1rem' }}
                      >
                        <i className="bi bi-box-seam"></i>
                      </div>
                    )}
                  </td>

                  {/* Package Name */}
                  <td>
                    <div className="fw-bold text-dark d-flex align-items-center gap-1">
                      <span>{primaryName || 'Untitled Package'}</span>
                      {(pkg.featured || pkg.isFeatured) && (
                        <span className="badge bg-danger-subtle text-danger" style={{ fontSize: '0.65rem' }}>
                          {adminLang === 'mr' ? 'विशेष' : 'Featured'}
                        </span>
                      )}
                    </div>
                    <div className="text-muted small" style={{ fontSize: '0.8rem' }}>
                      {secondaryName || (
                        <span className="text-warning fst-italic">
                          {adminLang === 'mr' ? 'English name pending' : 'मराठी नाव बाकी'}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Guest Capacity */}
                  <td>
                    <span className="small text-dark fw-medium">
                      {pkg.guestCount?.fixed
                        ? `${pkg.guestCount.fixed} ${adminLang === 'mr' ? 'पाहुणे' : 'Guests'}`
                        : `${pkg.guestCount?.min || pkg.minimumGuests || 50} - ${pkg.guestCount?.max || 1000}`}
                    </span>
                  </td>

                  {/* Price */}
                  <td>
                    <div className="fw-bold text-dark">{priceStr}</div>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                      {basisStr}
                    </div>
                  </td>

                  {/* Service Type */}
                  <td>
                    <div className="d-flex flex-column gap-1">
                      {isWithMaterial && (
                        <span className="badge bg-primary-subtle text-primary border border-primary-subtle" style={{ fontSize: '0.7rem' }}>
                          {t.filterWithMaterial || 'With Material'}
                        </span>
                      )}
                      {isWithoutMaterial && (
                        <span className="badge bg-secondary-subtle text-secondary border" style={{ fontSize: '0.7rem' }}>
                          {t.filterWithoutMaterial || 'Without Material'}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Status */}
                  <td>{getStatusBadge(pkg.status)}</td>

                  {/* Updated */}
                  <td className="small text-muted">{updatedStr}</td>

                  {/* Actions */}
                  <td className="text-end pe-4">
                    <div className="btn-group btn-group-sm" role="group" aria-label={t.colActions || 'Package actions'}>
                      {/* Preview */}
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        onClick={() => onPreview(pkg)}
                        title={t.actionPreview || 'Preview Package'}
                        aria-label={`${t.actionPreview || 'Preview'} ${primaryName}`}
                      >
                        <i className="bi bi-eye-fill"></i>
                      </button>

                      {/* Edit */}
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        onClick={() => onEdit(pkg)}
                        title={t.actionEdit || 'Edit Package'}
                        aria-label={`${t.actionEdit || 'Edit'} ${primaryName}`}
                      >
                        <i className="bi bi-pencil-fill"></i>
                      </button>

                      {/* Publish / Unpublish */}
                      {pkg.status === 'published' ? (
                        <button
                          type="button"
                          className="btn btn-outline-warning"
                          onClick={() => onUnpublish(pkg)}
                          title={t.actionUnpublish || 'Unpublish Package'}
                          aria-label={`${t.actionUnpublish || 'Unpublish'} ${primaryName}`}
                        >
                          <i className="bi bi-eye-slash-fill"></i>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-outline-success"
                          onClick={() => onPublish(pkg)}
                          title={t.actionPublish || 'Publish Package'}
                          aria-label={`${t.actionPublish || 'Publish'} ${primaryName}`}
                        >
                          <i className="bi bi-check-circle-fill"></i>
                        </button>
                      )}

                      {/* Delete */}
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => onDelete(pkg)}
                        title={t.actionDelete || 'Delete Package'}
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
