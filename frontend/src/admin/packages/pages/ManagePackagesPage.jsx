import { useState, useEffect } from 'react';
import { useAdminLanguage } from '../../../context/useAdminLanguage';
import {
  fetchAdminPackages,
  createPackage,
  updatePackage,
  updatePackageStatus,
  deletePackagePermanently,
  reorderPackage,
} from '../../../services/packageAdminService';
import PackageTable from '../components/PackageTable';
import PackageFilters from '../components/PackageFilters';
import PackageModal from '../components/PackageModal';
import PackagePreviewModal from '../components/PackagePreviewModal';
import PackageActionModal from '../components/PackageActionModal';

const DEFAULT_FILTERS = {
  search: '',
  statusFilter: 'all',
  serviceTypeFilter: 'all',
  sortBy: 'order_asc',
  page: 1,
  limit: 10,
};

export default function ManagePackagesPage() {
  const { at, adminLang } = useAdminLanguage();
  const t = at?.packageAdmin || {};

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [data, setData] = useState({
    items: [],
    pagination: { total: 0, page: 1, limit: 10, totalPages: 1 },
    counts: { total: 0, published: 0, draft: 0, unpublished: 0 },
  });
  const [loading, setLoading] = useState(true);

  // Modals state
  const [pkgModal, setPkgModal] = useState({ isOpen: false, data: null });
  const [previewModal, setPreviewModal] = useState({ isOpen: false, pkg: null });
  const [actionModal, setActionModal] = useState({
    isOpen: false,
    pkg: null,
    actionType: 'publish',
  });
  const [submittingAction, setSubmittingAction] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const handler = () => setRefreshTrigger((prev) => prev + 1);
    window.addEventListener('admin-refresh', handler);
    return () => window.removeEventListener('admin-refresh', handler);
  }, []);

  useEffect(() => {
    document.title = `${t.title || 'Package Management'} | Aditi Caterers Admin`;
  }, [t.title]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchAdminPackages(filters)
      .then((result) => {
        if (isMounted) {
          setData(result);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [filters, refreshTrigger]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1,
    }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleSavePackage = async (payload, editId) => {
    try {
      if (editId) {
        await updatePackage(editId, payload);
        setFeedback({
          type: 'success',
          message: t.pkgUpdatedSuccess || 'Package updated successfully in MongoDB.',
        });
      } else {
        await createPackage(payload);
        setFeedback({
          type: 'success',
          message: t.pkgSavedSuccess || 'Package saved successfully to MongoDB.',
        });
      }
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || (t.errSavePkg || 'Failed to save package.');
      setFeedback({ type: 'danger', message: msg });
      throw err;
    }
  };

  const handleOpenEdit = (pkg) => {
    setPkgModal({ isOpen: true, data: pkg });
  };

  const handleOpenPreview = (pkg) => {
    setPreviewModal({ isOpen: true, pkg });
  };

  const handleOpenAction = (pkg, actionType) => {
    setActionModal({ isOpen: true, pkg, actionType });
  };

  const handleConfirmAction = async () => {
    if (!actionModal.pkg) return;
    setSubmittingAction(true);
    try {
      const { pkg, actionType } = actionModal;
      const pkgName = (adminLang === 'mr' ? pkg.name?.mr : pkg.name?.en) || pkg.name?.en || '';

      if (actionType === 'delete') {
        await deletePackagePermanently(pkg.id);
        setActionModal({ isOpen: false, pkg: null, actionType: 'publish' });

        // Remove deleted package from list and update counts immediately
        const remainingItems = data.items.filter((p) => p.id !== pkg.id);
        setData((prev) => {
          const prevStatus = pkg.status;
          const nextCounts = { ...(prev.counts || {}) };
          if (typeof nextCounts.total === 'number') {
            nextCounts.total = Math.max(0, nextCounts.total - 1);
          }
          if (prevStatus && typeof nextCounts[prevStatus] === 'number') {
            nextCounts[prevStatus] = Math.max(0, nextCounts[prevStatus] - 1);
          }
          return {
            ...prev,
            items: prev.items.filter((p) => p.id !== pkg.id),
            counts: nextCounts,
            pagination: {
              ...prev.pagination,
              total: Math.max(0, (prev.pagination?.total || 1) - 1),
            },
          };
        });

        if (remainingItems.length === 0 && filters.page > 1) {
          setFilters((prev) => ({ ...prev, page: prev.page - 1 }));
        }

        const successMsg = t.pkgDeletedSuccess
          ? t.pkgDeletedSuccess.replace('{name}', pkgName)
          : `Package "${pkgName}" deleted permanently from MongoDB.`;
        setFeedback({ type: 'success', message: successMsg });
        setRefreshTrigger((prev) => prev + 1);
      } else {
        let targetStatus = 'draft';
        if (actionType === 'publish') targetStatus = 'published';
        else if (actionType === 'unpublish') targetStatus = 'unpublished';

        await updatePackageStatus(pkg.id, targetStatus);
        setActionModal({ isOpen: false, pkg: null, actionType: 'publish' });
        const successMsg = t.pkgStatusUpdated
          ? t.pkgStatusUpdated.replace('{name}', pkgName).replace('{status}', targetStatus)
          : `Package "${pkgName}" status updated to ${targetStatus}.`;
        setFeedback({ type: 'success', message: successMsg });
        setRefreshTrigger((prev) => prev + 1);
      }
    } catch (err) {
      const fallbackErr =
        actionModal.actionType === 'delete'
          ? (t.errDeletePkg || 'Failed to delete package.')
          : (t.errUpdateStatus || 'Failed to update package status.');
      const detailMsg = err?.response?.data?.errors?.[0]?.message;
      const msg = detailMsg || err?.userMessage || err?.response?.data?.message || err.message || fallbackErr;
      setFeedback({ type: 'danger', message: msg });
      setActionModal({ isOpen: false, pkg: null, actionType: 'publish' });
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleReorder = async (id, direction) => {
    await reorderPackage(id, direction);
    setRefreshTrigger((prev) => prev + 1);
  };

  const pagination = data.pagination || { total: 0, page: 1, totalPages: 1 };

  return (
    <div>
      {feedback && (
        <div
          className={`alert alert-${feedback.type} alert-dismissible fade show d-flex align-items-center mb-3`}
          role="alert"
        >
          <i className={`bi ${feedback.type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'} me-2`} />
          <div>{feedback.message}</div>
          <button
            type="button"
            className="btn-close"
            onClick={() => setFeedback(null)}
            aria-label={t.closeBtn || 'Close'}
          />
        </div>
      )}

      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h1 className="h3 fw-bold text-dark mb-1">
            <i className="bi bi-box-seam-fill me-2" style={{ color: '#641e2b' }}></i>
            {t.title || 'Package Management'}
          </h1>
          <p className="text-muted small mb-0">
            {t.description || 'Configure catering packages, guest capacities, pricing, inclusions, and menu choices.'}
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-primary d-flex align-items-center gap-2"
            style={{ backgroundColor: '#641e2b', borderColor: '#641e2b' }}
            onClick={() => setPkgModal({ isOpen: true, data: null })}
          >
            <i className="bi bi-plus-circle-fill"></i>
            <span>{t.addPackageBtn || 'Add Package'}</span>
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <PackageFilters
        filters={filters}
        counts={data.counts || { total: 0, published: 0, draft: 0, unpublished: 0 }}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {/* Loading State */}
      {loading ? (
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white my-4">
          <div className="spinner-border text-maroon mx-auto mb-3" style={{ color: '#641e2b' }} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted mb-0">{adminLang === 'mr' ? 'कॅटरिंग पॅकेजेस लोड होत आहेत...' : 'Loading catering packages...'}</p>
        </div>
      ) : data.items.length === 0 ? (
        /* Empty / No Results State */
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white my-4">
          <div
            className="rounded-circle bg-light d-inline-flex align-items-center justify-content-center mx-auto mb-3"
            style={{ width: '64px', height: '64px' }}
          >
            <i className="bi bi-box-seam text-muted fs-2"></i>
          </div>
          <h3 className="h5 fw-bold text-dark mb-2">
            {filters.search || filters.statusFilter !== 'all' || filters.serviceTypeFilter !== 'all'
              ? (t.noSearchResultsTitle || 'No matching packages found')
              : (t.noPackagesTitle || 'No catering packages yet')}
          </h3>
          <p className="text-muted small mb-3">
            {filters.search || filters.statusFilter !== 'all' || filters.serviceTypeFilter !== 'all'
              ? (t.noSearchResultsDesc || 'Try modifying your search query or filter options.')
              : (t.noPackagesDesc || 'Create your first catering package to display options on the website.')}
          </p>
          {(filters.search || filters.statusFilter !== 'all' || filters.serviceTypeFilter !== 'all') && (
            <div>
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleResetFilters}>
                <i className="bi bi-arrow-counterclockwise me-1"></i> {t.resetFilters || 'Reset Filters'}
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Table of Packages */
        <>
          <PackageTable
            packages={data.items}
            onEdit={handleOpenEdit}
            onPreview={handleOpenPreview}
            onPublish={(p) => handleOpenAction(p, 'publish')}
            onUnpublish={(p) => handleOpenAction(p, 'unpublish')}
            onDelete={(p) => handleOpenAction(p, 'delete')}
            onReorder={handleReorder}
          />

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3 mt-3">
              <span className="small text-muted">
                {adminLang === 'mr'
                  ? `पृष्ठ ${pagination.page} पैकी ${pagination.totalPages} (${pagination.total} पॅकेजेस)`
                  : `Showing page ${pagination.page} of ${pagination.totalPages} (${pagination.total} packages)`}
              </span>

              <nav aria-label="Package pagination">
                <ul className="pagination pagination-sm mb-0">
                  <li className={`page-item ${pagination.page <= 1 ? 'disabled' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => handleFilterChange('page', pagination.page - 1)}
                      disabled={pagination.page <= 1}
                      aria-label="Previous page"
                    >
                      <i className="bi bi-chevron-left"></i>
                    </button>
                  </li>

                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <li
                      key={pageNum}
                      className={`page-item ${pageNum === pagination.page ? 'active' : ''}`}
                    >
                      <button
                        className="page-link"
                        onClick={() => handleFilterChange('page', pageNum)}
                        style={
                          pageNum === pagination.page
                            ? { backgroundColor: '#641e2b', borderColor: '#641e2b' }
                            : {}
                        }
                      >
                        {pageNum}
                      </button>
                    </li>
                  ))}

                  <li className={`page-item ${pagination.page >= pagination.totalPages ? 'disabled' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => handleFilterChange('page', pagination.page + 1)}
                      disabled={pagination.page >= pagination.totalPages}
                      aria-label="Next page"
                    >
                      <i className="bi bi-chevron-right"></i>
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </>
      )}

      {/* Add / Edit Package Modal */}
      <PackageModal
        isOpen={pkgModal.isOpen}
        initialData={pkgModal.data}
        onClose={() => setPkgModal({ isOpen: false, data: null })}
        onSave={handleSavePackage}
      />

      {/* Public Preview Modal */}
      <PackagePreviewModal
        isOpen={previewModal.isOpen}
        pkg={previewModal.pkg}
        onClose={() => setPreviewModal({ isOpen: false, pkg: null })}
      />

      {/* Action Modal (Publish / Unpublish / Delete) */}
      <PackageActionModal
        isOpen={actionModal.isOpen}
        pkg={actionModal.pkg}
        actionType={actionModal.actionType}
        submitting={submittingAction}
        onClose={() => setActionModal({ isOpen: false, pkg: null, actionType: 'publish' })}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}
