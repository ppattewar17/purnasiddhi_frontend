import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { leadService } from '../../../services/leadService';
import './PlotWiseEnquiries.css';

interface PlotAnalytics {
  plot: {
    _id: string;
    plotNumber: string;
    location: string;
    area: string;
    price: number;
    dimensions: string;
  };
  totalEnquiries: number;
  hotLeads: number;
  warmLeads: number;
  coldLeads: number;
  convertedLeads: number;
  conversionRate: string;
  statusBreakdown: { [key: string]: number };
}

const PlotWiseEnquiries: React.FC = () => {
  const navigate = useNavigate();
  const [plotsData, setPlotsData] = useState<PlotAnalytics[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'enquiries' | 'conversion' | 'hot'>('enquiries');

  useEffect(() => {
    fetchPlotWiseData();
  }, []);

  const fetchPlotWiseData = async () => {
    try {
      setLoading(true);
      const data = await leadService.getPlotWiseAnalytics();
      setPlotsData(data.plotAnalytics || []);
    } catch (error) {
      console.error('Error fetching plot-wise data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPlots = plotsData
    .filter(item => 
      item.plot?.plotNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.plot?.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.plot?.area?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'enquiries') {
        return b.totalEnquiries - a.totalEnquiries;
      } else if (sortBy === 'conversion') {
        return parseFloat(b.conversionRate) - parseFloat(a.conversionRate);
      } else if (sortBy === 'hot') {
        return b.hotLeads - a.hotLeads;
      }
      return 0;
    });

  const handlePlotClick = (plotId: string) => {
    navigate(`/admin/leads/all?plotId=${plotId}`);
  };

  if (loading) {
    return (
      <div className="plot-wise-enquiries">
        <div className="page-header">
          <h1>Plot-wise Enquiries</h1>
        </div>
        <div className="loading-spinner">Loading plot analytics...</div>
      </div>
    );
  }

  return (
    <div className="plot-wise-enquiries">
      <div className="page-header">
        <div>
          <h1>Plot-wise Enquiries</h1>
          <p className="page-subtitle">Analyze enquiries and conversions for each plot</p>
        </div>
        <button className="back-btn" onClick={() => navigate('/admin/leads/dashboard')}>
          ← Back to Dashboard
        </button>
      </div>

      {/* Filters and Search */}
      <div className="controls-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by plot number, location, or area..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="sort-controls">
          <label>Sort by:</label>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value as 'enquiries' | 'conversion' | 'hot')}
            className="sort-select"
          >
            <option value="enquiries">Total Enquiries</option>
            <option value="hot">Hot Leads</option>
            <option value="conversion">Conversion Rate</option>
          </select>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="summary-stats">
        <div className="summary-card">
          <h3>Total Plots with Enquiries</h3>
          <p className="summary-number">{plotsData.length}</p>
        </div>
        <div className="summary-card">
          <h3>Total Enquiries</h3>
          <p className="summary-number">{plotsData.reduce((sum, item) => sum + item.totalEnquiries, 0)}</p>
        </div>
        <div className="summary-card">
          <h3>Total Conversions</h3>
          <p className="summary-number">{plotsData.reduce((sum, item) => sum + item.convertedLeads, 0)}</p>
        </div>
        <div className="summary-card">
          <h3>Avg. Conversion Rate</h3>
          <p className="summary-number">
            {plotsData.length > 0 
              ? (plotsData.reduce((sum, item) => sum + parseFloat(item.conversionRate), 0) / plotsData.length).toFixed(1)
              : '0'}%
          </p>
        </div>
      </div>

      {/* Plot Cards Grid */}
      <div className="plots-grid">
        {filteredPlots.length > 0 ? (
          filteredPlots.map((item) => (
            <div 
              key={item.plot._id} 
              className="plot-card"
              onClick={() => handlePlotClick(item.plot._id)}
            >
              <div className="plot-card-header">
                <div className="plot-number">
                  <span className="plot-icon">🏘️</span>
                  <h3>Plot {item.plot.plotNumber}</h3>
                </div>
                <div className="enquiry-badge">
                  {item.totalEnquiries} Enquiries
                </div>
              </div>

              <div className="plot-info">
                <p className="plot-location">📍 {item.plot.location}, {item.plot.area}</p>
                <p className="plot-details">
                  <span>₹{item.plot.price?.toLocaleString()}</span>
                  <span className="separator">•</span>
                  <span>{item.plot.dimensions}</span>
                </p>
              </div>

              <div className="priority-stats">
                <div className="priority-item hot">
                  <span className="priority-dot"></span>
                  <span className="priority-label">Hot:</span>
                  <span className="priority-count">{item.hotLeads}</span>
                </div>
                <div className="priority-item warm">
                  <span className="priority-dot"></span>
                  <span className="priority-label">Warm:</span>
                  <span className="priority-count">{item.warmLeads}</span>
                </div>
                <div className="priority-item cold">
                  <span className="priority-dot"></span>
                  <span className="priority-label">Cold:</span>
                  <span className="priority-count">{item.coldLeads}</span>
                </div>
              </div>

              <div className="conversion-section">
                <div className="conversion-bar">
                  <div 
                    className="conversion-fill" 
                    style={{ width: item.conversionRate }}
                  ></div>
                </div>
                <div className="conversion-info">
                  <span className="conversion-label">Conversion Rate</span>
                  <span className="conversion-rate">{item.conversionRate}</span>
                </div>
              </div>

              <div className="status-breakdown-mini">
                {Object.entries(item.statusBreakdown).map(([status, count]) => (
                  count > 0 && (
                    <div key={status} className="status-mini-item">
                      <span className="status-mini-label">{status.replace(/_/g, ' ')}</span>
                      <span className="status-mini-count">{count}</span>
                    </div>
                  )
                ))}
              </div>

              <div className="plot-card-footer">
                <button className="view-leads-btn">
                  View All Leads →
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-results">
            <p>No plots found matching your search criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlotWiseEnquiries;
