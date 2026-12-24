import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Search, MapPin, BadgeCheck, RotateCcw, X } from 'lucide-react';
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
  propertyKindLabel,
  saleWord
} from './plotInterestUtils';
import './InterestedPlotUsers.css';

interface PlotCounts {
  total: number;
  genuine: number;
  pending: number;
  maybe: number;
  notInterested: number;
  sold: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasMore: boolean;
}

const PAGE_SIZE = 20;
const EMPTY_COUNTS: PlotCounts = { total: 0, genuine: 0, pending: 0, maybe: 0, notInterested: 0, sold: 0 };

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

  // Sale: who the property went to
  const [soldTarget, setSoldTarget] = useState<PlotInterestLead | null>(null);
  const [undoOpen, setUndoOpen] = useState(false);
  const [saleBusy, setSaleBusy] = useState(false);
  const [saleError, setSaleError] = useState('');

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
      if (selectedTab === 'SOLD') filters.sold = 'true';
      else if (selectedTab !== 'ALL') filters.sortingStatus = selectedTab;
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
      NOT_INTERESTED: counts.notInterested,
      SOLD: counts.sold ?? 0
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

  const word = saleWord(plot);

  // The "Sold to ..." banner shows for one minute (fresh for each sale), then hides;
  // a small Sold chip with Undo stays next to the title.
  const BANNER_MS = 60_000;
  const [bannerVisible, setBannerVisible] = useState(true);
  const [bannerLeaving, setBannerLeaving] = useState(false);
  useEffect(() => {
    if (!plot?.soldAt) return;
    setBannerVisible(true);
    setBannerLeaving(false);
    const fade = setTimeout(() => setBannerLeaving(true), BANNER_MS - 400);
    const hide = setTimeout(() => setBannerVisible(false), BANNER_MS);
    return () => {
      clearTimeout(fade);
      clearTimeout(hide);
    };
  }, [plot?.soldAt]);

  const confirmSold = async () => {
    if (!soldTarget) return;
    setSaleBusy(true);
    setSaleError('');
    try {
      await adminPlotInterestService.markSold(soldTarget._id);
      setSoldTarget(null);
      await fetchLeads();
    } catch (err) {
      setSaleError(getApiErrorMessage(err, 'Failed to mark as sold'));
    } finally {
      setSaleBusy(false);
    }
  };

  const confirmUndo = async () => {
    if (!plotId) return;
    setSaleBusy(true);
    setSaleError('');
    try {
      await adminPlotInterestService.undoSold(plotId);
      setUndoOpen(false);
      await fetchLeads();
    } catch (err) {
      setSaleError(getApiErrorMessage(err, 'Failed to undo the sale'));
    } finally {
      setSaleBusy(false);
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
            {plot?.soldAt && !bannerVisible && (
              <span className="ipu-sold-pill" title={plot.soldTo?.customerName ? `${word} to ${plot.soldTo.customerName}` : word}>
                <BadgeCheck size={13} /> {word}
                <button onClick={() => { setSaleError(''); setUndoOpen(true); }}>Undo</button>
              </span>
            )}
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

      {plot?.soldAt && bannerVisible && (
        <div className={`ipu-sold-banner ${bannerLeaving ? 'is-leaving' : ''}`}>
          <BadgeCheck size={22} />
          <div>
            <strong>
              {word}
              {plot.soldTo?.customerName ? ` to ${plot.soldTo.customerName}` : ''}
            </strong>
            <span>
              {formatDateTime(plot.soldAt)} · No longer shown on Available Properties
            </span>
          </div>
          <button className="ipu-undo-btn" onClick={() => { setSaleError(''); setUndoOpen(true); }}>
            <RotateCcw size={15} /> Undo
          </button>
          <button className="ipu-banner-close" onClick={() => setBannerVisible(false)} aria-label="Dismiss">
            <X size={16} />
          </button>
          <span className="ipu-banner-timer" style={{ animationDuration: `${BANNER_MS}ms` }} />
        </div>
      )}

      {/* Sorting Status Tabs */}
      <div className="tabs-container">
        <div className="tabs">
          {['ALL', ...SORTING_STATUSES, 'SOLD'].map((tab) => (
            <button
              key={tab}
              className={`tab ${selectedTab === tab ? 'active' : ''} ${tab === 'SOLD' ? 'tab-sold' : ''}`}
              onClick={() => handleTabChange(tab)}
            >
              {tab === 'SOLD' ? word.toUpperCase() : tab.replace('_', ' ')}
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
          <p>{selectedTab === 'SOLD' && !search ? `Not ${word.toLowerCase()} yet. Use the ${word} button on an interested customer.` : search || selectedTab !== 'ALL' ? 'No users match these filters' : `No interested users for this ${plot?.category === 'FLAT' ? 'flat' : 'plot'}`}</p>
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
                      <div className="ipu-row-actions">
                        {plot?.soldAt ? (
                          String(plot.soldTo?.interestId) === String(lead._id) && (
                            <span className="ipu-buyer-badge">
                              <BadgeCheck size={14} /> {plot.listingType === 'RENT' ? 'Tenant' : 'Buyer'}
                            </span>
                          )
                        ) : (
                          <button
                            className="ipu-sold-btn"
                            onClick={() => { setSaleError(''); setSoldTarget(lead); }}
                            title={`Mark this property as ${word.toLowerCase()} to this customer`}
                          >
                            <BadgeCheck size={15} /> {word}
                          </button>
                        )}
                        <button className="view-details-btn" onClick={() => openDetails(lead._id)}>
                          View Details
                        </button>
                      </div>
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

      {(soldTarget || undoOpen) && (
        <div className="ipu-confirm-overlay" onClick={() => !saleBusy && (setSoldTarget(null), setUndoOpen(false))}>
          <div className="ipu-confirm" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button className="ipu-confirm-close" onClick={() => { setSoldTarget(null); setUndoOpen(false); }} disabled={saleBusy} aria-label="Close">
              <X size={18} />
            </button>
            <div className={`ipu-confirm-icon ${undoOpen ? 'undo' : ''}`}>
              {undoOpen ? <RotateCcw size={26} /> : <BadgeCheck size={28} />}
            </div>
            {soldTarget ? (
              <>
                <h3>Mark as {word.toLowerCase()}?</h3>
                <p>
                  <b>{plot?.name}</b> ({plot?.caseId}) will be marked {word.toLowerCase()} to{' '}
                  <b>{soldTarget.customerId?.fullName || 'this customer'}</b> ({soldTarget.leadId}).
                </p>
                <ul>
                  <li>It is removed from Available Properties</li>
                  <li>The owner sees their request as completed</li>
                  <li>This enquiry is marked converted</li>
                </ul>
              </>
            ) : (
              <>
                <h3>Undo the sale?</h3>
                <p>
                  The property goes back on Available Properties and {plot?.soldTo?.customerName || 'the buyer'}'s enquiry returns to its
                  earlier status.
                </p>
              </>
            )}
            {saleError && <p className="ipu-confirm-error">{saleError}</p>}
            <div className="ipu-confirm-actions">
              <button className="ipu-confirm-cancel" onClick={() => { setSoldTarget(null); setUndoOpen(false); }} disabled={saleBusy}>
                Cancel
              </button>
              <button className={`ipu-confirm-ok ${undoOpen ? 'undo' : ''}`} onClick={soldTarget ? confirmSold : confirmUndo} disabled={saleBusy}>
                {saleBusy ? 'Saving…' : soldTarget ? `Yes, mark ${word.toLowerCase()}` : 'Yes, undo'}
              </button>
            </div>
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
