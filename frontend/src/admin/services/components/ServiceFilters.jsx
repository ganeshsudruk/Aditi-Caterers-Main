import { useAdminLanguage } from '../../../context/useAdminLanguage';

export default function ServiceFilters({ filters, counts, onFilterChange, onReset }) {
  const { at } = useAdminLanguage();
  const t = at?.services || {};

  const isFiltered =
    filters.search ||
    filters.statusFilter !== 'all' ||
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
              placeholder={t.searchPlaceholder || 'Search services by English or Marathi name...'}
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
              aria-label="Search services"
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
            aria-label="Filter by service status"
          >
            <option value="all">{t.filterAll || 'All Statuses'} ({counts.total})</option>
            <option value="published">{t.filterPublished || 'Published Only'} ({counts.published})</option>
            <option value="draft">{t.filterDraft || 'Drafts Only'} ({counts.draft})</option>
            <option value="unpublished">{t.filterUnpublished || 'Unpublished'} ({counts.unpublished})</option>
          </select>
        </div>

        {/* Sort By */}
        <div className="col-6 col-md-3">
          <select
            className="form-select"
            value={filters.sortBy}
            onChange={(e) => onFilterChange('sortBy', e.target.value)}
            aria-label="Sort services"
          >
            <option value="order_asc">{t.sortOrderAsc || 'Display Order (Ascending)'}</option>
            <option value="name_asc">{t.sortNameAsc || 'Service Name (A-Z)'}</option>
            <option value="created_desc">{t.sortCreatedDesc || 'Recently Created'}</option>
            <option value="updated_desc">{t.sortUpdatedDesc || 'Recently Updated'}</option>
          </select>
        </div>

        {/* Reset */}
        <div className="col-12 col-md-1 text-md-end">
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
