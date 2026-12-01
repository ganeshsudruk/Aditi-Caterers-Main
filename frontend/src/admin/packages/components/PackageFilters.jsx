import { useAdminLanguage } from '../../../context/useAdminLanguage';

export default function PackageFilters({
  filters,
  counts,
  onFilterChange,
  onReset,
}) {
  const { at } = useAdminLanguage();
  const t = at?.packageAdmin || {};

  const isFiltered =
    filters.search ||
    filters.statusFilter !== 'all' ||
    filters.serviceTypeFilter !== 'all' ||
    filters.sortBy !== 'order_asc';

  return (
    <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
      <div className="row g-3 align-items-center">
        {/* Search */}
        <div className="col-12 col-md-5">
          <div className="input-group">
            <span className="input-group-text bg-light border-end-0">
              <i className="bi bi-search text-muted"></i>
            </span>
            <input
              type="text"
              className="form-control bg-light border-start-0"
              placeholder={t.searchPlaceholder || 'Search packages by English or Marathi name...'}
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
              aria-label={t.searchPlaceholder || 'Search packages'}
            />
            {filters.search && (
              <button
                type="button"
                className="btn btn-light border"
                onClick={() => onFilterChange('search', '')}
                title={t.clearSearch || 'Clear search'}
                aria-label={t.clearSearch || 'Clear search'}
              >
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>
        </div>

        {/* Status Filter */}
        <div className="col-6 col-md-3">
          <select
            className="form-select"
            value={filters.statusFilter}
            onChange={(e) => onFilterChange('statusFilter', e.target.value)}
            aria-label={t.statusLabel || 'Filter by package status'}
          >
            <option value="all">{t.filterAllStatuses || 'All Statuses'} ({counts.total || 0})</option>
            <option value="published">{t.statusPublished || 'Published'} ({counts.published || 0})</option>
            <option value="draft">{t.statusDraft || 'Drafts'} ({counts.draft || 0})</option>
            <option value="unpublished">{t.statusUnpublished || 'Unpublished'} ({counts.unpublished || 0})</option>
          </select>
        </div>

        {/* Service Type Filter */}
        <div className="col-6 col-md-2">
          <select
            className="form-select"
            value={filters.serviceTypeFilter}
            onChange={(e) => onFilterChange('serviceTypeFilter', e.target.value)}
            aria-label={t.serviceTypeLabel || 'Filter by service type'}
          >
            <option value="all">{t.filterAllServices || 'All Service Types'}</option>
            <option value="with_material">{t.filterWithMaterial || 'With Material'}</option>
            <option value="without_material">{t.filterWithoutMaterial || 'Without Material'}</option>
          </select>
        </div>

        {/* Sort By */}
        <div className="col-8 col-md-1">
          <select
            className="form-select px-2"
            value={filters.sortBy}
            onChange={(e) => onFilterChange('sortBy', e.target.value)}
            aria-label={t.sortLabel || 'Sort packages'}
          >
            <option value="order_asc">{t.colOrder || 'Order'}</option>
            <option value="name_asc">A-Z</option>
            <option value="price_desc">{t.sortPriceDesc || 'Price: High'}</option>
            <option value="price_asc">{t.sortPriceAsc || 'Price: Low'}</option>
            <option value="created_desc">{t.sortCreatedDesc || 'Newest'}</option>
          </select>
        </div>

        {/* Reset */}
        <div className="col-4 col-md-1 text-end">
          {isFiltered && (
            <button
              type="button"
              className="btn btn-outline-secondary w-100 px-2"
              onClick={onReset}
              title={t.resetFilters || 'Reset all filters'}
            >
              <i className="bi bi-arrow-counterclockwise"></i>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
