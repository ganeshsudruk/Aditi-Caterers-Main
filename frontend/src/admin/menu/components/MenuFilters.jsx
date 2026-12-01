import { useAdminLanguage } from '../../../context/useAdminLanguage';

export default function MenuFilters({
  filters,
  categories = [],
  counts,
  onFilterChange,
  onReset,
}) {
  const { at, adminLang } = useAdminLanguage();
  const t = at?.menuAdmin || {};

  const isFiltered =
    filters.search ||
    filters.categoryFilter !== 'all' ||
    filters.statusFilter !== 'all' ||
    filters.foodTypeFilter !== 'all' ||
    filters.sortBy !== 'order_asc';

  return (
    <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
      <div className="row g-3 align-items-center">
        {/* Search */}
        <div className="col-12 col-md-4">
          <div className="input-group">
            <span className="input-group-text bg-light border-end-0">
              <i className="bi bi-search text-muted"></i>
            </span>
            <input
              type="text"
              className="form-control bg-light border-start-0"
              placeholder={t.searchPlaceholder || 'Search dishes by English or Marathi name...'}
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
              aria-label={t.searchPlaceholder || 'Search dishes'}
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

        {/* Category Filter */}
        <div className="col-6 col-md-2">
          <select
            className="form-select"
            value={filters.categoryFilter}
            onChange={(e) => onFilterChange('categoryFilter', e.target.value)}
            aria-label={t.categoryLabel || 'Filter by category'}
          >
            <option value="all">{t.filterAllCategories || 'All Categories'}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {adminLang === 'mr' ? (c.name?.mr || c.name?.en) : (c.name?.en || c.name?.mr)}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="col-6 col-md-2">
          <select
            className="form-select"
            value={filters.statusFilter}
            onChange={(e) => onFilterChange('statusFilter', e.target.value)}
            aria-label={t.statusLabel || 'Filter by status'}
          >
            <option value="all">{t.filterAllStatuses || 'All Statuses'} ({counts.total})</option>
            <option value="published">{t.statusPublished || 'Published'} ({counts.published})</option>
            <option value="draft">{t.statusDraft || 'Drafts'} ({counts.draft})</option>
            <option value="unpublished">{t.statusUnpublished || 'Unpublished'} ({counts.unpublished})</option>
          </select>
        </div>

        {/* Food Type */}
        <div className="col-6 col-md-2">
          <select
            className="form-select"
            value={filters.foodTypeFilter}
            onChange={(e) => onFilterChange('foodTypeFilter', e.target.value)}
            aria-label={t.foodTypeLabel || 'Filter by dietary type'}
          >
            <option value="all">{t.filterAllFoodTypes || 'All Food Types'}</option>
            <option value="veg">{t.filterVeg || 'Pure Veg'}</option>
            <option value="non-veg">{t.filterNonVeg || 'Non-Veg'}</option>
            <option value="jain">{t.filterJain || 'Jain Friendly'}</option>
          </select>
        </div>

        {/* Sort By */}
        <div className="col-5 col-md-1">
          <select
            className="form-select px-2"
            value={filters.sortBy}
            onChange={(e) => onFilterChange('sortBy', e.target.value)}
            aria-label={t.sortLabel || 'Sort dishes'}
          >
            <option value="order_asc">{t.sortOrderAsc || 'Order'}</option>
            <option value="name_asc">{t.sortNameAsc || 'A-Z'}</option>
            <option value="category_asc">{t.sortCategoryAsc || 'Category'}</option>
            <option value="created_desc">{t.sortCreatedDesc || 'Newest'}</option>
          </select>
        </div>

        {/* Reset */}
        <div className="col-1 text-end">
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
