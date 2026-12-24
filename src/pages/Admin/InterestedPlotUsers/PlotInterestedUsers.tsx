import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Search, MapPin } from 'lucide-react';
import { adminPlotInterestService } from '../../../services/adminPlotInterestService';
import LeadScoreBadge from '../../../components/LeadScoreBadge/LeadScoreBadge';
import InterestDetailsModal from './InterestDetailsModal';
import {
  PlotSummary,
  PlotInterestLead,
  SORTING_STATUSES,
  getSortingStatusBadge,
  formatBudget,
  formatDateTime,
  getApiErrorMessage,
  propertyKindLabel
} from './plotInterestUtils';
import './InterestedPlotUsers.css';

interface PlotCounts {
  total: number;
  genuine: number;
  pending: number;
  maybe: number;
  notInterested: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasMore: boolean;
}

const PAGE_SIZE = 20;
const EMPTY_COUNTS: PlotCounts = { total: 0, genuine: 0, pending: 0, maybe: 0, notInterested: 0 };

const PlotInterestedUsers: React.FC = () => {
  const { plotId } = useParams<{ plotId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [plot, setPlot] = useState<PlotSummary | null>(null);
  const [counts, setCounts] = useState<PlotCounts>(EMPTY_COUNTS);
  const [leads, setLeads] = useState<PlotInterestLead[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    pages: 0,
    hasMore: false
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedTab, setSelectedTab] = useState('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [detailsTab, setDetailsTab] = useState<'details' | 'followup'>('details');

  // Opened from elsewhere (e.g. the calendar's "Add Follow-up") with
  // ?lead=<id>&tab=followup: open that lead's modal on the requested tab.
  useEffect(() => {
    const leadParam = searchParams.get('lead');
    if (!leadParam) return;
    setDetailsTab(searchParams.get('tab') === 'followup' ? 'followup' : 'details');
    setDetailsId(leadParam);
  }, [searchParams]);

  const openDetails = (id: string) => {
    setDetailsTab('details');
    setDetailsId(id);
  };

  const closeDetails = () => {
    setDetailsId(null);
    // Drop the deep-link params so a refresh doesn't reopen the modal.
    if (searchParams.has('lead') || searchParams.has('tab')) {
      setSearchParams({}, { replace: true });
    }
  };

  const requestSeq = useRef(0);

  // Debounce server-side search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchLeads = useCallback(async () => {
    if (!plotId) return;
    const seq = ++requestSeq.current;
    try {
      setLoading(true);
      setError('');
      const filters: Parameters<typeof adminPlotInterestService.getLeadsByPlot>[1] = {
        sortBy: 'createdAt',
        sortOrder: 'desc',
        page,
        limit: PAGE_SIZE
      };
      if (selectedTab !== 'ALL') filters.sortingStatus = selectedTab;
      if (search) filters.search = search;

      const response = await adminPlotInterestService.getLeadsByPlot(plotId, filters);
      if (seq !== requestSeq.current) return; // a newer request superseded this one
      if (response.success) {
        const { pages } = response.data.pagination;
        // Page emptied by a status change/filter: jump back to the last page that still has data
        if (page > 1 && page > pages) {
          setPage(Math.max(pages, 1));
          return;
        }
        setPlot(response.data.plot);
        setCounts(response.data.counts || EMPTY_COUNTS);
        setLeads(response.data.leads || []);
        setPagination(response.data.pagination);
      }
    } catch (err) {
      if (seq !== requestSeq.current) return;
      console.error('Error fetching interested users:', err);
      setError(getApiErrorMessage(err, 'Failed to load interested users'));
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [plotId, page, selectedTab, search]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  // Clear selection whenever the visible list changes
  useEffect(() => {
    setSelectedLeads([]);
  }, [plotId, page, selectedTab, search]);

  const getTabCount = (tab: string) => {
    const map: { [key: string]: number } = {
      ALL: counts.total,
      PENDING: counts.pending,
      GENUINE: counts.genuine,
      MAYBE: counts.maybe,
      NOT_INTERESTED: counts.notInterested
    };
    return map[tab] ?? 0;
  };

  const handleTabChange = (tab: string) => {
    setSelectedTab(tab);
    setPage(1);
  };

  const handleSortingStatusUpdate = async (interestId: string, newStatus: string) => {
    setUpdatingId(interestId);
    try {
      await adminPlotInterestService.updateSortingStatus(interestId, newStatus);
      await fetchLeads();
    } catch (err) {
      console.error('Error updating sorting status:', err);
      alert(getApiErrorMessage(err, 'Failed to update sorting status'));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleBulkUpdate = async (sortingStatus: string) => {
    if (selectedLeads.length === 0) return;
    if (!confirm(`Mark ${selectedLeads.length} lead(s) as ${sortingStatus.replace('_', ' ')}?`)) {
      return;
    }

    setBulkActionLoading(true);
    try {
      await adminPlotInterestService.bulkUpdateSortingStatus(selectedLeads, sortingStatus);
      setSelectedLeads([]);
      await fetchLeads();
    } catch (err) {
      console.error('Error bulk updating:', err);
      alert(getApiErrorMessage(err, 'Failed to bulk update'));
    } finally {
      setBulkActionLoading(false);
    }
  };

  const toggleLeadSelection = (id: string) => {
    setSelectedLeads((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const allSelected = leads.length > 0 && selectedLeads.length === leads.length;
  const toggleSelectAll = () => {
    setSelectedLeads(allSelected ? [] : leads.map((l) => l._id));
  };

  const firstItem = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const lastItem = Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <div className="interested-plot-users-container">
      {/* Plot Header */}
      <div className="page-header">
        <div>
          <h1>{plot?.name || 'Interested Users'}</h1>
          <p className="page-subtitle plot-header-meta">
            <span className={`ipu-kind ${plot?.category === 'FLAT' ? 'flat' : 'plot'}`}>{propertyKindLabel(plot)}</span>
            <span className="lead-id">{plot?.category === 'FLAT' ? 'Flat' : 'Plot'} ID: {plot?.caseId || 'N/A'}</span>
            {plot?.address && (
              <span className="plot-header-address">
                <MapPin size={14} /> {plot.address}
              </span>
            )}
            <span className="plot-header-total">{counts.total} interested users</span>
          </p>
        </div>
        <button
          className="back-btn"
          onClick={() =>
            navigate(`/admin/leads/interested-plot-users?type=${plot?.category === 'FLAT' ? 'flat' : 'plot'}`)
          }
        >
          ← Back to {plot?.category === 'FLAT' ? 'Flats' : 'Plots'}
        </button>
      </div>

      {/* Sorting Status Tabs */}
      <div className="tabs-container">
        <div className="tabs">
          {['ALL', ...SORTING_STATUSES].map((tab) => (
            <button
              key={tab}
              className={`tab ${selectedTab === tab ? 'active' : ''}`}
              onClick={() => handleTabChange(tab)}
            >
              {tab.replace('_', ' ')}
              <span className="tab-count">{getTabCount(tab)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="filters-row">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, email, phone, lead ID..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedLeads.length > 0 && (
        <div className="bulk-actions-bar">
          <span className="bulk-selected-count">{selectedLeads.length} selected</span>
          <div className="bulk-actions">
            <button
              className="bulk-action-btn genuine"
              onClick={() => handleBulkUpdate('GENUINE')}
              disabled={bulkActionLoading}
            >
              Mark as Genuine
            </button>
            <button
              className="bulk-action-btn maybe"
              onClick={() => handleBulkUpdate('MAYBE')}
              disabled={bulkActionLoading}
            >
              Mark as Maybe
            </button>
            <button
              className="bulk-action-btn not-interested"
              onClick={() => handleBulkUpdate('NOT_INTERESTED')}
              disabled={bulkActionLoading}
            >
              Mark as Not Interested
            </button>
            <button className="bulk-cancel-btn" onClick={() => setSelectedLeads([])}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Users Table */}
      {error ? (
        <div className="no-data">
          <p>{error}</p>
          <button className="clear-btn" onClick={fetchLeads}>
            Retry
          </button>
        </div>
      ) : loading && leads.length === 0 ? (
        <div className="loading-state">Loading interested users...</div>
      ) : leads.length === 0 ? (
        <div className="no-data">
          <p>{search || selectedTab !== 'ALL' ? 'No users match these filters' : `No interested users for this ${plot?.category === 'FLAT' ? 'flat' : 'plot'}`}</p>
          {(search || selectedTab !== 'ALL') && (
            <button
              className="clear-btn"
              onClick={() => {
                setSearchInput('');
                setSearch('');
                setSelectedTab('ALL');
                setPage(1);
              }}
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className={`interest-table-wrapper ${loading ? 'is-refreshing' : ''}`}>
          <table className="interest-table">
            <thead>
              <tr>
                <th className="col-select">
                  <input type="checkbox" checked={allSelected} onChange={toggleSelectAll} />
                </th>
                <th>Customer</th>
                <th>Contact</th>
                <th>Budget</th>
                <th>Submitted</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => {
                const badge = getSortingStatusBadge(lead.sortingStatus);
                return (
                  <tr key={lead._id}>
                    <td className="col-select" data-label="Select">
                      <input
                        type="checkbox"
                        checked={selectedLeads.includes(lead._id)}
                        onChange={() => toggleLeadSelection(lead._id)}
                      />
                    </td>
                    <td data-label="Customer">
                      <div className="lead-title">
                        <strong>{lead.customerId?.fullName || 'N/A'}</strong>
                        <span className="lead-id">{lead.leadId}</span>
                      </div>
                    </td>
                    <td data-label="Contact">
                      <div className="contact-cell">
                        <span>📞 {lead.customerId?.phoneNumber || 'N/A'}</span>
                        <span>✉️ {lead.customerId?.email || 'N/A'}</span>
                      </div>
                    </td>
                    <td data-label="Budget">
                      <div className="budget-cell">
                        {formatBudget(lead.qualificationData?.budget || lead.metadata?.customerBudget)}
                        {lead.isQualified && <LeadScoreBadge score={lead.leadScore} size="small" />}
                      </div>
                    </td>
                    <td data-label="Submitted">{formatDateTime(lead.createdAt)}</td>
                    <td data-label="Status">
                      <div className="status-cell">
                        <span
                          className="sorting-status-badge"
                          style={{ color: badge.color, backgroundColor: badge.bg }}
                        >
                          {badge.text}
                        </span>
                        <select
                          value={lead.sortingStatus}
                          onChange={(e) => handleSortingStatusUpdate(lead._id, e.target.value)}
                          className="sorting-select"
                          disabled={updatingId === lead._id}
                          aria-label="Update status"
                        >
                          <option value="PENDING">Pending Review</option>
                          <option value="GENUINE">Genuine</option>
                          <option value="MAYBE">Maybe</option>
                          <option value="NOT_INTERESTED">Not Interested</option>
                        </select>
                      </div>
                    </td>
                    <td className="col-actions">
                      <button className="view-details-btn" onClick={() => openDetails(lead._id)}>
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && !error && (
        <div className="pagination-bar">
          <span>
            Showing {firstItem}–{lastItem} of {pagination.total}
          </span>
          <div className="pagination-controls">
            <button
              className="back-btn"
              disabled={pagination.page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
            >
              ← Prev
            </button>
            <span className="pagination-page">
              Page {pagination.page} of {pagination.pages}
            </span>
            <button
              className="back-btn"
              disabled={!pagination.hasMore || loading}
              onClick={() => setPage((p) => p + 1)}
            >
              Next →
            </button>
          </div>
        </div>
      )}

      <InterestDetailsModal
        interestId={detailsId}
        initialTab={detailsTab}
        onClose={closeDetails}
        onUpdated={fetchLeads}
      />
    </div>
  );
};

export default PlotInterestedUsers;
