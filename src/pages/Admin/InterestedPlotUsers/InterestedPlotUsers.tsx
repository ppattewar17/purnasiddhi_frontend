import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Maximize,
  Users,
  ArrowLeft,
  ArrowRight,
  LandPlot,
  BarChart3,
  BadgeCheck,
  Hourglass,
  Clock,
  RefreshCw,
  X
} from 'lucide-react';
import { adminPlotInterestService } from '../../../services/adminPlotInterestService';
import { PlotSummary, SortingCounts, formatPrice, getApiErrorMessage } from './plotInterestUtils';
import './InterestedPlotUsersPage.css';

interface PlotGroup {
  _id: string;
  totalInterests: number;
  latestInterestAt?: string;
  plot: PlotSummary;
  sortingCounts: SortingCounts;
}

interface Stats {
  totalInterests: number;
  qualifiedLeads: number;
}

interface SortingStatusBreakdown {
  _id: string;
  count: number;
}

type SortKey = 'latest' | 'most' | 'genuine' | 'pending';

const SEGMENTS: { key: keyof SortingCounts; label: string; className: string }[] = [
  { key: 'genuine', label: 'Genuine', className: 'genuine' },
  { key: 'maybe', label: 'Maybe', className: 'maybe' },
  { key: 'pending', label: 'Pending', className: 'pending' },
  { key: 'notInterested', label: 'Not Int.', className: 'not-interested' }
];

const timeAgo = (value?: string) => {
  if (!value) return 'No activity';
  const diff = Date.now() - new Date(value).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hr${hours > 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`;
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const InterestedPlotUsers: React.FC = () => {
  const navigate = useNavigate();
  const [plots, setPlots] = useState<PlotGroup[]>([]);
  const [stats, setStats] = useState<Stats>({ totalInterests: 0, qualifiedLeads: 0 });
  const [sortingBreakdown, setSortingBreakdown] = useState<SortingStatusBreakdown[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('latest');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const [statsResponse, plotWiseResponse] = await Promise.all([
        adminPlotInterestService.getStats(),
        adminPlotInterestService.getPlotWiseInterests()
      ]);

      if (statsResponse.success) {
        setStats(statsResponse.data.summary);
        setSortingBreakdown(statsResponse.data.sortingStatusBreakdown || []);
      }
      if (plotWiseResponse.success) {
        setPlots(plotWiseResponse.data.plots || []);
      }
    } catch (err) {
      console.error('Error fetching plot-wise interests:', err);
      setError(getApiErrorMessage(err, 'Failed to load interested plot users'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getSortingCount = (status: string) =>
    sortingBreakdown.find((s) => s._id === status)?.count || 0;

  const visiblePlots = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = plots.filter((group) => {
      if (!q) return true;
      const { plot } = group;
      return [plot.name, plot.caseId, plot.address, plot.area, plot.city]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q));
    });
    const sorters: { [key in SortKey]: (a: PlotGroup, b: PlotGroup) => number } = {
      latest: (a, b) =>
        new Date(b.latestInterestAt || 0).getTime() - new Date(a.latestInterestAt || 0).getTime(),
      most: (a, b) => b.totalInterests - a.totalInterests,
      genuine: (a, b) => b.sortingCounts.genuine - a.sortingCounts.genuine,
      pending: (a, b) => b.sortingCounts.pending - a.sortingCounts.pending
    };
    return [...filtered].sort(sorters[sortKey]);
  }, [plots, searchTerm, sortKey]);

  const statCards = [
    { label: 'Plots with interest', value: plots.length, hint: 'unique plots', icon: <LandPlot size={22} />, tone: 'blue' },
    { label: 'Total enquiries', value: stats.totalInterests, hint: 'across all plots', icon: <BarChart3 size={22} />, tone: 'violet' },
    { label: 'Genuine leads', value: getSortingCount('GENUINE'), hint: 'ready to follow up', icon: <BadgeCheck size={22} />, tone: 'green' },
    { label: 'Pending review', value: getSortingCount('PENDING'), hint: 'need sorting', icon: <Hourglass size={22} />, tone: 'amber' }
  ];

  return (
    <div className="ipu-page">
      {/* Header */}
      <div className="ipu-header">
        <div>
          <span className="ipu-eyebrow">Lead Management</span>
          <h1>Interested Plot Users</h1>
          <p>Every plot that customers have shown interest in, with their lead status at a glance.</p>
        </div>
        <div className="ipu-header-actions">
          <button className="ipu-btn ghost" onClick={fetchData} disabled={loading} title="Refresh">
            <RefreshCw size={16} className={loading ? 'spin' : ''} /> Refresh
          </button>
          <button className="ipu-btn ghost" onClick={() => navigate('/admin/dashboard')}>
            <ArrowLeft size={16} /> Dashboard
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="ipu-stats">
        {statCards.map((s) => (
          <div key={s.label} className={`ipu-stat tone-${s.tone}`}>
            <div className="ipu-stat-icon">{s.icon}</div>
            <div className="ipu-stat-text">
              <span className="ipu-stat-label">{s.label}</span>
              <span className="ipu-stat-value">{loading && !plots.length ? '–' : s.value}</span>
              <span className="ipu-stat-hint">{s.hint}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="ipu-toolbar">
        <div className="ipu-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by plot name, plot ID, area or city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>
        <div className="ipu-sort">
          <label htmlFor="ipu-sort">Sort by</label>
          <select id="ipu-sort" value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey)}>
            <option value="latest">Latest enquiry</option>
            <option value="most">Most interested</option>
            <option value="genuine">Most genuine</option>
            <option value="pending">Most pending</option>
          </select>
        </div>
        {!loading && !error && (
          <span className="ipu-count">
            {visiblePlots.length} plot{visiblePlots.length === 1 ? '' : 's'}
          </span>
        )}
      </div>

      {/* Cards */}
      {loading && plots.length === 0 ? (
        <div className="ipu-grid">
          {[0, 1, 2].map((i) => (
            <div key={i} className="ipu-card ipu-skeleton">
              <span />
              <span />
              <span />
              <span />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="ipu-empty error">
          <p>{error}</p>
          <button className="ipu-btn primary" onClick={fetchData}>
            <RefreshCw size={16} /> Try again
          </button>
        </div>
      ) : visiblePlots.length === 0 ? (
        <div className="ipu-empty">
          <LandPlot size={44} />
          <p>{searchTerm ? 'No plots match your search' : 'No interest requests yet'}</p>
          <span>
            {searchTerm
              ? 'Try a different plot ID, area or city.'
              : 'When a customer taps “I am interested” on a plot, it will appear here.'}
          </span>
          {searchTerm && (
            <button className="ipu-btn ghost" onClick={() => setSearchTerm('')}>
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="ipu-grid">
          {visiblePlots.map((group) => {
            const { plot, sortingCounts } = group;
            const total = group.totalInterests || 1;
            return (
              <article key={group._id} className="ipu-card">
                <div className="ipu-card-top">
                  <span className="ipu-plot-id">{plot.caseId || 'No plot ID'}</span>
                  <span className="ipu-interest-badge">
                    <Users size={14} /> {group.totalInterests} interested
                  </span>
                </div>

                <h3 className="ipu-card-title" title={plot.name}>
                  {plot.name}
                </h3>

                <div className="ipu-location">
                  <MapPin size={15} />
                  <span>{plot.address || 'Address not available'}</span>
                </div>

                <div className="ipu-facts">
                  <div className="ipu-price">{formatPrice(plot.price)}</div>
                  {plot.size && (
                    <span className="ipu-size">
                      <Maximize size={13} /> {plot.size}
                    </span>
                  )}
                </div>

                <div className="ipu-breakdown">
                  <div className="ipu-bar" aria-hidden="true">
                    {SEGMENTS.map((s) =>
                      sortingCounts[s.key] > 0 ? (
                        <span
                          key={s.key}
                          className={s.className}
                          style={{ width: `${(sortingCounts[s.key] / total) * 100}%` }}
                        />
                      ) : null
                    )}
                  </div>
                  <div className="ipu-counts">
                    {SEGMENTS.map((s) => (
                      <div key={s.key} className={`ipu-count-item ${s.className}`}>
                        <span className="ipu-count-value">{sortingCounts[s.key]}</span>
                        <span className="ipu-count-label">
                          <i /> {s.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="ipu-card-footer">
                  <span className="ipu-latest" title={group.latestInterestAt}>
                    <Clock size={13} /> {timeAgo(group.latestInterestAt)}
                  </span>
                  <button
                    className="ipu-btn primary"
                    onClick={() => navigate(`/admin/leads/interested-plot-users/${group._id}`)}
                  >
                    View interested users <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default InterestedPlotUsers;
