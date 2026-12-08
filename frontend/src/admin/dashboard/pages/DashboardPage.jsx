import { useEffect, useState, useCallback, useRef } from 'react';
import { useAdminRefresh } from '../../../hooks/useAdminRefresh';
import { useAdminLanguage } from '../../../context/useAdminLanguage';
import {
  fetchDashboardOverview,
  fetchDashboardAnalytics,
  updateEnquiryStatus,
} from '../../../services/dashboardService';
import DashboardHeader from '../components/DashboardHeader';
import DashboardSummaryCards from '../components/DashboardSummaryCards';
import DashboardStatusBreakdown from '../components/DashboardStatusBreakdown';
import RecentEnquiriesTable from '../components/RecentEnquiriesTable';
import UpcomingEventsList from '../components/UpcomingEventsList';
import DashboardQuickActions from '../components/DashboardQuickActions';
import EnquiryDetailModal from '../components/EnquiryDetailModal';

export default function DashboardPage() {
  const { adminLang } = useAdminLanguage();
  const isMr = adminLang === 'mr';
  const [data, setData] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsRange, setAnalyticsRange] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [analyticsError, setAnalyticsError] = useState('');
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    document.title = 'Dashboard | Aditi Caterers Admin';
  }, []);

  const loadDashboard = useCallback(async (range = analyticsRange, isManualRefresh = false) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    setAnalyticsError('');

    try {
      const [overviewRes, analyticsRes] = await Promise.allSettled([
        fetchDashboardOverview(),
        fetchDashboardAnalytics({ range }),
      ]);

      if (overviewRes.status === 'fulfilled') {
        setData(overviewRes.value);
      } else {
        setError(
          isMr
            ? 'सर्व्हरवरून डॅशबोर्ड माहिती लोड करता आली नाही. कृपया पुन्हा प्रयत्न करा.'
            : 'Unable to load dashboard data from the server. Please try again.'
        );
      }

      if (analyticsRes.status === 'fulfilled') {
        setAnalytics(analyticsRes.value);
      } else {
        setAnalyticsError(
          isMr ? 'विश्लेषण माहिती तात्पुरती उपलब्ध नाही.' : 'Analytics data is temporarily unavailable.'
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
      inFlightRef.current = false;
    }
  }, [analyticsRange]);

  useEffect(() => {
    loadDashboard(analyticsRange, false);
  }, [analyticsRange, loadDashboard]);

  const handleRefresh = useCallback(() => {
    loadDashboard(analyticsRange, true);
  }, [analyticsRange, loadDashboard]);

  useAdminRefresh(handleRefresh);

  const handleStatusUpdated = async (enquiry, newStatus, notes) => {
    const targetId = enquiry?._id || enquiry?.id || enquiry;
    await updateEnquiryStatus(targetId, newStatus, notes);
    await loadDashboard(analyticsRange, true);
  };

  if (loading && !data) {
    return (
      <div className="py-5 text-center">
        <div className="spinner-border" style={{ color: '#641E2B' }} role="status">
          <span className="visually-hidden">{isMr ? 'लोड होत आहे...' : 'Loading dashboard...'}</span>
        </div>
        <p className="text-muted small mt-2 mb-0">
          {isMr ? 'डॅशबोर्ड माहिती लोड होत आहे...' : 'Loading real-time dashboard metrics...'}
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Header with Title, Welcome, and Refresh Button */}
      <DashboardHeader
        onRefresh={handleRefresh}
        refreshing={refreshing}
        lastUpdatedAt={data?.lastUpdatedAt}
      />

      {/* Overview Error Banner */}
      {error && (
        <div className="alert alert-danger d-flex align-items-center justify-content-between mb-4" role="alert">
          <div>
            <i className="bi bi-exclamation-triangle-fill me-2" aria-hidden="true"></i>
            {error}
          </div>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={handleRefresh}>
            <i className="bi bi-arrow-clockwise me-1"></i> {isMr ? 'पुन्हा प्रयत्न करा' : 'Retry'}
          </button>
        </div>
      )}

      {data && (
        <>
          {/* Summary Cards (Total, New, Contacted, Quotations, Confirmed, Upcoming) */}
          <DashboardSummaryCards summary={data.summary} />

          {/* Enquiry Status Distribution Progress & Pills */}
          <DashboardStatusBreakdown
            breakdown={data.statusBreakdown}
            total={data.summary?.totalEnquiries || 0}
          />

          {/* Analytics Section */}
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h2 className="h5 fw-bold text-dark mb-0">
                <i className="bi bi-graph-up-arrow me-2" style={{ color: '#641E2B' }}></i>
                {isMr ? 'चौकशी विश्लेषण' : 'Enquiries Analytics'}
              </h2>
              <div className="btn-group btn-group-sm" role="group" aria-label="Analytics range">
                {[
                  { id: '7d', label: isMr ? '७ दिवस' : '7 Days' },
                  { id: '30d', label: isMr ? '३० दिवस' : '30 Days' },
                  { id: '90d', label: isMr ? '९० दिवस' : '90 Days' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`btn ${analyticsRange === opt.id ? 'text-white' : 'btn-outline-secondary'}`}
                    style={analyticsRange === opt.id ? { backgroundColor: '#641E2B', borderColor: '#641E2B' } : {}}
                    onClick={() => setAnalyticsRange(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {analyticsError ? (
              <div className="alert alert-warning small mb-0">{analyticsError}</div>
            ) : !analytics || (analytics.enquiriesOverTime?.length === 0 && analytics.enquiriesByEventType?.length === 0) ? (
              <div className="text-center py-3 text-muted small">
                {isMr ? 'निवडलेल्या कालावधीत कोणतीही चौकशी आढळली नाही.' : 'No enquiry activity recorded in the selected date range.'}
              </div>
            ) : (
              <div className="row g-4">
                <div className="col-12 col-lg-6">
                  <h6 className="fw-semibold text-muted small text-uppercase mb-2">
                    {isMr ? 'कार्यक्रमाच्या प्रकारानुसार चौकशी' : 'Enquiries by Event Type'}
                  </h6>
                  {(analytics.enquiriesByEventType || []).slice(0, 6).map((item) => {
                    const maxCount = Math.max(1, ...(analytics.enquiriesByEventType || []).map((x) => x.count));
                    const pct = Math.round((item.count / maxCount) * 100);
                    return (
                      <div key={item.eventType || 'other'} className="mb-2">
                        <div className="d-flex justify-content-between small mb-1">
                          <span className="text-capitalize">{item.eventType || (isMr ? 'इतर' : 'Other')}</span>
                          <span className="fw-bold">{item.count}</span>
                        </div>
                        <div className="progress" style={{ height: '6px' }}>
                          <div
                            className="progress-bar"
                            style={{ width: `${pct}%`, backgroundColor: '#641E2B' }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="col-12 col-lg-6">
                  <h6 className="fw-semibold text-muted small text-uppercase mb-2">
                    {isMr ? 'अलीकडील दैनिक संख्या' : 'Recent Daily Volume'}
                  </h6>
                  {(analytics.enquiriesOverTime || []).slice(-7).map((item) => {
                    const maxDay = Math.max(1, ...(analytics.enquiriesOverTime || []).map((x) => x.count));
                    const pct = Math.round((item.count / maxDay) * 100);
                    return (
                      <div key={item.date} className="mb-2">
                        <div className="d-flex justify-content-between small mb-1">
                          <span>{item.date}</span>
                          <span className="fw-bold">{item.count}</span>
                        </div>
                        <div className="progress" style={{ height: '6px' }}>
                          <div
                            className="progress-bar"
                            style={{ width: `${pct}%`, backgroundColor: '#C9A45C' }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Upcoming Confirmed Events */}
          <UpcomingEventsList
            events={data.upcomingEventsList}
            onViewDetails={(ev) => setSelectedEnquiry(ev)}
          />

          {/* Recent Enquiries Table */}
          <RecentEnquiriesTable
            enquiries={data.recentEnquiries}
            onViewDetails={(enq) => setSelectedEnquiry(enq)}
          />
        </>
      )}

      {/* Quick Action Shortcuts */}
      <DashboardQuickActions />

      {/* Enquiry Detail & Status Workflow Modal */}
      {selectedEnquiry && (
        <EnquiryDetailModal
          enquiry={selectedEnquiry}
          onClose={() => setSelectedEnquiry(null)}
          onStatusUpdated={handleStatusUpdated}
        />
      )}
    </div>
  );
}
