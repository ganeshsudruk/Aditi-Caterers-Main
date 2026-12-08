import { REVIEW_SOURCES, REVIEW_EVENT_TYPES } from '../../../services/reviewAdminService';
import { useAdminLanguage } from '../../../context/useAdminLanguage';

export default function ReviewFilters({ filters, counts, onFilterChange, onReset }) {
  const { adminLang, at } = useAdminLanguage();
  const rv = at.reviewsAdmin || {};
  const isMr = adminLang === 'mr';

  const isFiltered =
    filters.search ||
    filters.statusFilter !== 'all' ||
    filters.ratingFilter !== 'all' ||
    filters.eventTypeFilter !== 'all' ||
    filters.sourceFilter !== 'all' ||
    filters.featuredFilter !== 'all' ||
    filters.sortBy !== 'newest';

  return (
    <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
      <div className="row g-3 align-items-center">
        {/* Search */}
        <div className="col-12 col-md-3">
          <div className="input-group">
            <span className="input-group-text bg-light border-end-0">
              <i className="bi bi-search text-muted"></i>
            </span>
            <input
              type="text"
              className="form-control bg-light border-start-0"
              placeholder={rv.searchPlaceholder || 'Search by customer, text...'}
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
              aria-label={rv.searchPlaceholder || 'Search reviews'}
            />
            {filters.search && (
              <button
                type="button"
                className="btn btn-light border"
                onClick={() => onFilterChange('search', '')}
                title={rv.clearSearch || 'Clear search'}
                aria-label={rv.clearSearch || 'Clear search'}
              >
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>
        </div>

        {/* Status Filter */}
        <div className="col-6 col-md-2">
          <select
            className="form-select"
            value={filters.statusFilter}
            onChange={(e) => onFilterChange('statusFilter', e.target.value)}
            aria-label={rv.filterAllStatuses || 'Filter by status'}
          >
            <option value="all">{rv.filterAllStatuses || 'All Statuses'} ({counts.total})</option>
            <option value="pending">{rv.statusPending || 'Pending'} ({counts.pending})</option>
            <option value="approved">{rv.statusApproved || 'Approved'} ({counts.approved})</option>
            <option value="published">{rv.statusPublished || 'Published'} ({counts.published})</option>
            <option value="rejected">{rv.statusRejected || 'Rejected'} ({counts.rejected})</option>
            <option value="unpublished">{rv.statusUnpublished || 'Unpublished'} ({counts.unpublished})</option>
            <option value="archived">{rv.statusArchived || 'Archived'} ({counts.archived})</option>
          </select>
        </div>

        {/* Rating Filter */}
        <div className="col-6 col-md-2">
          <select
            className="form-select"
            value={filters.ratingFilter}
            onChange={(e) => onFilterChange('ratingFilter', e.target.value)}
            aria-label={rv.filterAllRatings || 'Filter by rating'}
          >
            <option value="all">{rv.filterAllRatings || 'All Ratings'}</option>
            <option value="5">★★★★★ ({isMr ? '५ तारे' : '5 Stars'})</option>
            <option value="4">★★★★☆ ({isMr ? '४ तारे' : '4 Stars'})</option>
            <option value="3">★★★☆☆ ({isMr ? '३ तारे' : '3 Stars'})</option>
            <option value="2">★★☆☆☆ ({isMr ? '२ तारे' : '2 Stars'})</option>
            <option value="1">★☆☆☆☆ ({isMr ? '१ तारा' : '1 Star'})</option>
            <option value="unrated">{isMr ? 'रेटिंग नाही' : 'Unrated'}</option>
          </select>
        </div>

        {/* Event Type Filter */}
        <div className="col-6 col-md-2">
          <select
            className="form-select"
            value={filters.eventTypeFilter}
            onChange={(e) => onFilterChange('eventTypeFilter', e.target.value)}
            aria-label={rv.filterAllEvents || 'Filter by event type'}
          >
            <option value="all">{rv.filterAllEvents || 'All Event Types'}</option>
            {REVIEW_EVENT_TYPES.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {isMr ? ev.mr : ev.en}
              </option>
            ))}
          </select>
        </div>

        {/* Source Filter */}
        <div className="col-6 col-md-1">
          <select
            className="form-select px-2"
            value={filters.sourceFilter}
            onChange={(e) => onFilterChange('sourceFilter', e.target.value)}
            aria-label={rv.filterAllSources || 'Filter by source'}
          >
            <option value="all">{rv.filterAllSources || 'Source'}</option>
            {REVIEW_SOURCES.map((s) => (
              <option key={s.id} value={s.id}>
                {isMr ? s.mr : s.en}
              </option>
            ))}
          </select>
        </div>

        {/* Sort By */}
        <div className="col-8 col-md-1">
          <select
            className="form-select px-2"
            value={filters.sortBy}
            onChange={(e) => onFilterChange('sortBy', e.target.value)}
            aria-label={rv.sortLabel || 'Sort reviews'}
          >
            <option value="newest">{rv.sortNewest || 'Newest'}</option>
            <option value="oldest">{rv.sortOldest || 'Oldest'}</option>
            <option value="rating_desc">{rv.sortRatingDesc || 'Rating ↓'}</option>
            <option value="rating_asc">{rv.sortRatingAsc || 'Rating ↑'}</option>
            <option value="order_asc">{rv.sortOrderAsc || 'Order'}</option>
            <option value="updated_desc">{rv.sortUpdated || 'Updated'}</option>
          </select>
        </div>

        {/* Reset */}
        <div className="col-4 col-md-1 text-end">
          {isFiltered && (
            <button
              type="button"
              className="btn btn-outline-secondary w-100 px-2"
              onClick={onReset}
              title={rv.resetFilters || 'Reset all filters'}
              aria-label={rv.resetFilters || 'Reset filters'}
            >
              <i className="bi bi-arrow-counterclockwise"></i>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
