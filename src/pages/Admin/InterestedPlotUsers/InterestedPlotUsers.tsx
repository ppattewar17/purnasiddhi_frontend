import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  Maximize,
  Users,
  ArrowLeft,
  ArrowRight,
  LandPlot,
  Building2,
  Camera,
  BarChart3,
  BadgeCheck,
  Hourglass,
  Clock,
  RefreshCw,
  X
} from 'lucide-react';
import { adminPlotInterestService } from '../../../services/adminPlotInterestService';
import { PlotSummary, SortingCounts, formatPrice, getApiErrorMessage, propertyKindLabel, saleWord } from './plotInterestUtils';
import './InterestedPlotUsersPage.css';

interface PlotGroup {
  _id: string;
  totalInterests: number;
  latestInterestAt?: string;
  plot: PlotSummary;
  sortingCounts: SortingCounts;
}

type CategoryFilter = 'ALL' | 'PLOT' | 'FLAT';

const parseCategory = (value: string | null): CategoryFilter => {
  const upper = (value || '').toUpperCase();
  return upper === 'PLOT' || upper === 'FLAT' ? upper : 'ALL';
};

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
  const [searchParams, setSearchParams] = useSearchParams();
  const category = parseCategory(searchParams.get('type'));
  const [plots, setPlots] = useState<PlotGroup[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<{ PLOT: number; FLAT: number }>({ PLOT: 0, FLAT: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('latest');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const plotWiseResponse = await adminPlotInterestService.getPlotWiseInterests(
        category === 'ALL' ? undefined : category
      );

      if (plotWiseResponse.success) {
        setPlots(plotWiseResponse.data.plots || []);
        setCategoryCounts(plotWiseResponse.data.categoryCounts || { PLOT: 0, FLAT: 0 });
      }
    } catch (err) {
      console.error('Error fetching plot-wise interests:', err);
      setError(getApiErrorMessage(err, 'Failed to load interested users'));
    } finally {
      setLoading(false);
    }
  }, [category]);

  const handleCategoryChange = (next: CategoryFilter) => {
    const params = new URLSearchParams(searchParams);
    if (next === 'ALL') params.delete('type');
    else params.set('type', next.toLowerCase());
    setSearchParams(params, { replace: true });
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Stats follow the Plot / Flat filter
  const totals = useMemo(
    () =>
      plots.reduce(
        (acc, g) => ({
          enquiries: acc.enquiries + (g.totalInterests || 0),
          genuine: acc.genuine + (g.sortingCounts?.genuine || 0),
          pending: acc.pending + (g.sortingCounts?.pending || 0)
        }),
        { enquiries: 0, genuine: 0, pending: 0 }
      ),
    [plots]
  );
  const noun = category === 'FLAT' ? 'flat' : category === 'PLOT' ? 'plot' : 'property';
  const nouns = noun === 'property' ? 'properties' : `${noun}s`;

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
    {
      label: `${nouns.charAt(0).toUpperCase()}${nouns.slice(1)} with interest`,
      value: plots.length,
      hint: `unique ${nouns}`,
      icon: category === 'FLAT' ? <Building2 size={22} /> : <LandPlot size={22} />,
      tone: 'blue'
    },
    { label: 'Total enquiries', value: totals.enquiries, hint: `across all ${nouns}`, icon: <BarChart3 size={22} />, tone: 'violet' },
    { label: 'Genuine leads', value: totals.genuine, hint: 'ready to follow up', icon: <BadgeCheck size={22} />, tone: 'green' },
    { label: 'Pending review', value: totals.pending, hint: 'need sorting', icon: <Hourglass size={22} />, tone: 'amber' }
  ];

  return (
    <div className="ipu-page">
      {/* Header */}
      <div className="ipu-header">
        <div>
          <span className="ipu-eyebrow">Lead Management</span>
          <h1>Interested Users</h1>
          <p>Every plot and flat that customers have shown interest in, with their lead status at a glance.</p>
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
        <div className="ipu-sort">
          <label htmlFor="ipu-type">Property type</label>
          <select
            id="ipu-type"
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value as CategoryFilter)}
          >
            <option value="ALL">All ({categoryCounts.PLOT + categoryCounts.FLAT})</option>
            <option value="PLOT">Plots ({categoryCounts.PLOT})</option>
            <option value="FLAT">Flats ({categoryCounts.FLAT})</option>
          </select>
        </div>
        <div className="ipu-search">
          <Search size={18} />
          <input
            type="text"
            placeholder={`Search by ${noun} name, ID, area or city...`}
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
            {visiblePlots.length} {visiblePlots.length === 1 ? noun : nouns}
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
          {category === 'FLAT' ? <Building2 size={44} /> : <LandPlot size={44} />}
          <p>{searchTerm ? `No ${nouns} match your search` : `No interest requests for ${nouns} yet`}</p>
          <span>
            {searchTerm
              ? 'Try a different ID, area or city.'
              : `When a customer taps “I am interested” on a ${noun === 'property' ? 'plot or flat' : noun}, it will appear here.`}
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
                  <span className="ipu-id-group">
                    <span className="ipu-plot-id">{plot.caseId || 'No ID'}</span>
                    <span className={`ipu-kind ${plot.category === 'FLAT' ? 'flat' : 'plot'}`}>
                      {propertyKindLabel(plot)}
                    </span>
                    {plot.soldAt && <span className="ipu-sold-chip">{saleWord(plot)}</span>}
                  </span>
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
                  {plot.category === 'FLAT' && !!plot.photoCount && (
                    <span className="ipu-size">
                      <Camera size={13} /> {plot.photoCount}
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
