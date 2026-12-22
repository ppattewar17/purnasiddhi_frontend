import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, ChevronDown, Check } from 'lucide-react';
import { adminPlotInterestService } from '../../../services/adminPlotInterestService';
import LeadScoreBadge from '../../../components/LeadScoreBadge/LeadScoreBadge';
import './InterestedPlotUsers.css';

interface QualificationData {
  budget?: string;
  buyingTimeline?: string;
  paymentMethod?: string;
  preferredVisitDate?: string;
}

interface PlotInterest {
  _id: string;
  leadId: string;
  customerId: {
    _id: string;
    fullName: string;
    email: string;
    phoneNumber: string;
  };
  plotId: {
    _id: string;
    caseId: string;
    service: string;
    subService: string;
    requestData?: any;
    metadata?: any;
  };
  status: string;
  priority: string;
  sortingStatus: string;
  leadScore: number;
  isQualified: boolean;
  qualificationData?: QualificationData;
  createdAt: string;
  lastContactedAt?: string;
}

interface Stats {
  totalInterests: number;
  newEnquiries: number;
  hotLeads: number;
  converted: number;
  qualifiedLeads: number;
  unqualifiedLeads: number;
}

interface SortingStatusBreakdown {
  _id: string;
  count: number;
}

const InterestedPlotUsers: React.FC = () => {
  const navigate = useNavigate();
  const [interests, setInterests] = useState<PlotInterest[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalInterests: 0,
    newEnquiries: 0,
    hotLeads: 0,
    converted: 0,
    qualifiedLeads: 0,
    unqualifiedLeads: 0
  });
  const [sortingBreakdown, setSortingBreakdown] = useState<SortingStatusBreakdown[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTab, setSelectedTab] = useState('ALL');
  const [sortBy, setSortBy] = useState('leadScore');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [selectedTab, sortBy, sortOrder]);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch stats
      const statsResponse = await adminPlotInterestService.getStats();
      if (statsResponse.success) {
        setStats(statsResponse.data.summary);
        setSortingBreakdown(statsResponse.data.sortingStatusBreakdown || []);
      }

      // Fetch interests
      const filters: any = { sortBy, sortOrder };
      if (selectedTab !== 'ALL') {
        filters.sortingStatus = selectedTab;
      }

      const response = await adminPlotInterestService.getAllPlotInterests(filters);
      if (response.success) {
        setInterests(response.data.interests || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      NEW_ENQUIRY: '#ff9800',
      CONTACTED: '#2196f3',
      INTERESTED: '#4caf50',
      SITE_VISIT_SCHEDULED: '#00bcd4',
      SITE_VISIT_COMPLETED: '#009688',
      FOLLOW_UP_REQUIRED: '#ffc107',
      NEGOTIATION: '#ff5722',
      BOOKING_CONFIRMED: '#9c27b0',
      CONVERTED: '#4caf50',
      NOT_INTERESTED: '#f44336',
      CANCELLED: '#9e9e9e'
    };
    return colors[status] || '#757575';
  };

  const getSortingStatusBadge = (sortingStatus: string) => {
    const badges: { [key: string]: { text: string; color: string; bg: string } } = {
      PENDING: { text: 'Pending Review', color: '#f59e0b', bg: '#fef3c7' },
      GENUINE: { text: 'Genuine', color: '#10b981', bg: '#d1fae5' },
      MAYBE: { text: 'Maybe', color: '#3b82f6', bg: '#dbeafe' },
      NOT_INTERESTED: { text: 'Not Interested', color: '#ef4444', bg: '#fee2e2' }
    };
    return badges[sortingStatus] || { text: sortingStatus, color: '#6b7280', bg: '#f3f4f6' };
  };

  const getTabCount = (tab: string) => {
    if (tab === 'ALL') return stats.totalInterests;
    const breakdown = sortingBreakdown.find((s) => s._id === tab);
    return breakdown ? breakdown.count : 0;
  };

  const handleSortingStatusUpdate = async (interestId: string, newStatus: string) => {
    try {
      await adminPlotInterestService.updateSortingStatus(interestId, newStatus);
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error updating sorting status:', error);
      alert('Failed to update sorting status');
    }
  };

  const handleBulkUpdate = async (sortingStatus: string) => {
    if (selectedLeads.length === 0) {
      alert('Please select at least one lead');
      return;
    }

    if (!confirm(`Mark ${selectedLeads.length} lead(s) as ${sortingStatus.replace('_', ' ')}?`)) {
      return;
    }

    setBulkActionLoading(true);
    try {
      await adminPlotInterestService.bulkUpdateSortingStatus(selectedLeads, sortingStatus);
      setSelectedLeads([]);
      fetchData();
      alert('Successfully updated leads');
    } catch (error) {
      console.error('Error bulk updating:', error);
      alert('Failed to bulk update');
    } finally {
      setBulkActionLoading(false);
    }
  };

  const toggleLeadSelection = (leadId: string) => {
    setSelectedLeads((prev) =>
      prev.includes(leadId) ? prev.filter((id) => id !== leadId) : [...prev, leadId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedLeads.length === filteredInterests.length) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(filteredInterests.map((i) => i._id));
    }
  };

  const formatBudget = (budget?: string) => {
    if (!budget) return 'N/A';
    const mapping: { [key: string]: string } = {
      '10L-30L': '₹10L-₹30L',
      '30L-50L': '₹30L-₹50L',
      '50L-1CR': '₹50L-₹1Cr',
      '1CR+': '₹1Cr+'
    };
    return mapping[budget] || budget;
  };

  const formatTimeline = (timeline?: string) => {
    if (!timeline) return 'N/A';
    const mapping: { [key: string]: string } = {
      IMMEDIATE: 'Immediate',
      '1-3_MONTHS': '1-3 Months',
      '3-6_MONTHS': '3-6 Months',
      '6+_MONTHS': '6+ Months'
    };
    return mapping[timeline] || timeline;
  };

  const formatPayment = (payment?: string) => {
    if (!payment) return 'N/A';
    return payment.charAt(0) + payment.slice(1).toLowerCase();
  };

  const filteredInterests = interests.filter((interest) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      interest.customerId?.fullName?.toLowerCase().includes(searchLower) ||
      interest.customerId?.email?.toLowerCase().includes(searchLower) ||
      interest.customerId?.phoneNumber?.toLowerCase().includes(searchLower) ||
      interest.plotId?.caseId?.toLowerCase().includes(searchLower) ||
      interest.leadId?.toLowerCase().includes(searchLower)
    );
  });

  if (loading) {
    return (
      <div className="interested-plot-users-container">
        <div className="page-header">
          <h1>Interested Plot Users</h1>
        </div>
        <div className="loading-state">Loading interested users...</div>
      </div>
    );
  }

  return (
    <div className="interested-plot-users-container">
      <div className="page-header">
        <div>
          <h1>Lead Qualification Dashboard</h1>
          <p className="page-subtitle">Phase 1: Review and sort qualified plot leads</p>
        </div>
        <button className="back-btn" onClick={() => navigate('/admin/dashboard')}>
          ← Back
        </button>
      </div>

      {/* Stats Summary */}
      <div className="stats-summary-row">
        <div className="stat-box">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-label">Total Enquiries</div>
            <div className="stat-value">{stats.totalInterests}</div>
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <div className="stat-label">Qualified Leads</div>
            <div className="stat-value">{stats.qualifiedLeads}</div>
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-icon">🔥</div>
          <div className="stat-content">
            <div className="stat-label">Hot Leads (70+)</div>
            <div className="stat-value">
              {interests.filter((i) => i.leadScore >= 70).length}
            </div>
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-icon">💚</div>
          <div className="stat-content">
            <div className="stat-label">Genuine</div>
            <div className="stat-value">{getTabCount('GENUINE')}</div>
          </div>
        </div>
      </div>

      {/* Sorting Status Tabs */}
      <div className="tabs-container">
        <div className="tabs">
          {['ALL', 'PENDING', 'GENUINE', 'MAYBE', 'NOT_INTERESTED'].map((tab) => (
            <button
              key={tab}
              className={`tab ${selectedTab === tab ? 'active' : ''}`}
              onClick={() => setSelectedTab(tab)}
            >
              {tab.replace('_', ' ')}
              <span className="tab-count">{getTabCount(tab)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Filters and Sorting */}
      <div className="filters-row">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, email, phone, lead ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="sort-controls">
          <label>Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="leadScore">Lead Score</option>
            <option value="createdAt">Date</option>
            <option value="status">Status</option>
          </select>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="sort-select"
          >
            <option value="desc">High to Low</option>
            <option value="asc">Low to High</option>
          </select>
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

      {/* Select All */}
      {filteredInterests.length > 0 && (
        <div className="select-all-row">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={
                selectedLeads.length === filteredInterests.length && filteredInterests.length > 0
              }
              onChange={toggleSelectAll}
            />
            <span>Select All ({filteredInterests.length})</span>
          </label>
        </div>
      )}

      {/* Leads List */}
      <div className="leads-list">
        {filteredInterests.length > 0 ? (
          filteredInterests.map((interest) => (
            <div key={interest._id} className="lead-card">
              {/* Selection Checkbox */}
              <div className="lead-card-select">
                <input
                  type="checkbox"
                  checked={selectedLeads.includes(interest._id)}
                  onChange={() => toggleLeadSelection(interest._id)}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>

              <div className="lead-card-main">
                <div className="lead-card-header">
                  <div className="lead-title">
                    <strong>{interest.plotId?.caseId || 'N/A'}</strong>
                    <span className="lead-id">ID: {interest.leadId}</span>
                  </div>
                  <div className="lead-badges">
                    {interest.isQualified && <LeadScoreBadge score={interest.leadScore} size="small" />}
                    <span
                      className="sorting-status-badge"
                      style={{
                        color: getSortingStatusBadge(interest.sortingStatus).color,
                        backgroundColor: getSortingStatusBadge(interest.sortingStatus).bg
                      }}
                    >
                      {getSortingStatusBadge(interest.sortingStatus).text}
                    </span>
                  </div>
                </div>

                <div className="lead-card-body">
                  <div className="customer-section">
                    <div className="info-row">
                      <span className="icon">👤</span>
                      <span className="label">{interest.customerId?.fullName || 'N/A'}</span>
                    </div>
                    <div className="info-row">
                      <span className="icon">📞</span>
                      <span className="label">{interest.customerId?.phoneNumber || 'N/A'}</span>
                    </div>
                    <div className="info-row">
                      <span className="icon">✉️</span>
                      <span className="label">{interest.customerId?.email || 'N/A'}</span>
                    </div>
                    <div className="info-row">
                      <span className="icon">📅</span>
                      <span className="label">
                        {new Date(interest.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Qualification Data - Phase 1 */}
                  {interest.isQualified && interest.qualificationData && (
                    <div className="qualification-section">
                      <div className="qualification-title">Qualification Details</div>
                      <div className="qualification-grid">
                        <div className="qualification-item">
                          <span className="q-label">Budget:</span>
                          <span className="q-value">
                            {formatBudget(interest.qualificationData.budget)}
                          </span>
                        </div>
                        <div className="qualification-item">
                          <span className="q-label">Timeline:</span>
                          <span className="q-value">
                            {formatTimeline(interest.qualificationData.buyingTimeline)}
                          </span>
                        </div>
                        <div className="qualification-item">
                          <span className="q-label">Payment:</span>
                          <span className="q-value">
                            {formatPayment(interest.qualificationData.paymentMethod)}
                          </span>
                        </div>
                        <div className="qualification-item">
                          <span className="q-label">Visit Date:</span>
                          <span className="q-value">
                            {interest.qualificationData.preferredVisitDate
                              ? new Date(
                                interest.qualificationData.preferredVisitDate
                              ).toLocaleDateString('en-IN')
                              : 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sorting Status Dropdown - Phase 1 */}
                <div className="lead-card-footer">
                  <div className="sorting-dropdown">
                    <label>Sort as:</label>
                    <select
                      value={interest.sortingStatus}
                      onChange={(e) => handleSortingStatusUpdate(interest._id, e.target.value)}
                      className="sorting-select"
                    >
                      <option value="PENDING">Pending Review</option>
                      <option value="GENUINE">Genuine</option>
                      <option value="MAYBE">Maybe</option>
                      <option value="NOT_INTERESTED">Not Interested</option>
                    </select>
                  </div>

                  <div className="action-buttons">
                    <button
                      className="contact-btn"
                      onClick={async () => {
                        try {
                          await adminPlotInterestService.updatePlotInterestStatus(interest._id, {
                            status: 'CONTACTED'
                          });
                          alert('Status updated to CONTACTED');
                          fetchData();
                        } catch (error) {
                          alert('Failed to update status');
                        }
                      }}
                    >
                      📞 Contact
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="no-data">
            <p>No leads found</p>
            {searchTerm && (
              <button className="clear-btn" onClick={() => setSearchTerm('')}>
                Clear Search
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default InterestedPlotUsers;
