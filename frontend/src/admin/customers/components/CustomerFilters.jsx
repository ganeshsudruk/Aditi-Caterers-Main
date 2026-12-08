import { useAdminLanguage } from '../../../context/useAdminLanguage';

export default function CustomerFilters({ filters, counts, onFilterChange, onReset }) {
  const { at } = useAdminLanguage();
  const cu = at.customers || {};

  const isFiltered =
    filters.search ||
    filters.bookingFilter !== 'all' ||
    filters.archiveFilter !== 'active' ||
    filters.sortBy !== 'created_desc';

  return (
    <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
      <div className="row g-3 align-items-center">
        {/* Search Input */}
        <div className="col-12 col-md-4">
          <div className="input-group">
            <span className="input-group-text bg-light border-end-0">
              <i className="bi bi-search text-muted"></i>
            </span>
            <input
              type="text"
              className="form-control bg-light border-start-0"
              placeholder={cu.searchPlaceholder || 'Search by name, phone or email...'}
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
              aria-label={cu.searchPlaceholder || 'Search customers'}
            />
            {filters.search && (
              <button
                type="button"
                className="btn btn-light border"
                onClick={() => onFilterChange('search', '')}
                title={cu.clearSearch || 'Clear search'}
                aria-label={cu.clearSearch || 'Clear search'}
              >
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>
        </div>

        {/* Booking Filter */}
        <div className="col-6 col-md-2">
          <select
            className="form-select"
            value={filters.bookingFilter}
            onChange={(e) => onFilterChange('bookingFilter', e.target.value)}
            aria-label={cu.filterAll || 'Filter by booking activity'}
          >
            <option value="all">{cu.filterAll || 'All Bookings'}</option>
            <option value="with_bookings">{cu.filterWithBookings || 'With Bookings'}</option>
            <option value="without_bookings">{cu.filterWithoutBookings || 'Without Bookings'}</option>
          </select>
        </div>

        {/* Archive / Status Filter */}
        <div className="col-6 col-md-2">
          <select
            className="form-select"
            value={filters.archiveFilter}
            onChange={(e) => onFilterChange('archiveFilter', e.target.value)}
            aria-label={cu.colStatus || 'Filter by customer status'}
          >
            <option value="active">{cu.filterActive || 'Active Only'} ({counts.active})</option>
            <option value="archived">{cu.filterArchived || 'Archived'} ({counts.archived})</option>
            <option value="all">{cu.filterAll || 'All Statuses'} ({counts.total})</option>
          </select>
        </div>

        {/* Sort By */}
        <div className="col-6 col-md-3">
          <select
            className="form-select"
            value={filters.sortBy}
            onChange={(e) => onFilterChange('sortBy', e.target.value)}
            aria-label={cu.sortLabel || 'Sort customers'}
          >
            <option value="created_desc">{cu.sortCreatedDesc || 'Created: Newest First'}</option>
            <option value="created_asc">{cu.sortCreatedAsc || 'Created: Oldest First'}</option>
            <option value="name_asc">{cu.sortNameAsc || 'Name: A to Z'}</option>
            <option value="bookings_desc">{cu.sortBookingsDesc || 'Total Bookings: Highest'}</option>
            <option value="last_event_desc">{cu.sortLastEventDesc || 'Recent Event Date'}</option>
          </select>
        </div>

        {/* Reset Action */}
        <div className="col-6 col-md-1 text-md-end">
          {isFiltered && (
            <button
              type="button"
              className="btn btn-outline-secondary w-100 px-2"
              onClick={onReset}
              title={cu.resetFilters || 'Reset all filters'}
            >
              <i className="bi bi-arrow-counterclockwise"></i>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
