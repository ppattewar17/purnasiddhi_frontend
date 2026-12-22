import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { leadService } from '../../../services/leadService';
import { meetingService } from '../../../services/meetingService';
import { followUpService } from '../../../services/followUpService';
import StatusBadge from '../../../components/StatusBadge/StatusBadge';
import PriorityBadge from '../../../components/PriorityBadge/PriorityBadge';
import './LeadDashboard.css';

interface DashboardStats {
  totalLeads: number;
  newEnquiries: number;
  hotLeads: number;
  conversionRate: string;
  todaysMeetings: number;
  overdueFollowups: number;
  statusBreakdown: { [key: string]: number };
  priorityBreakdown: { [key: string]: number };
}

const LeadDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalLeads: 0,
    newEnquiries: 0,
    hotLeads: 0,
    conversionRate: '0%',
    todaysMeetings: 0,
    overdueFollowups: 0,
    statusBreakdown: {},
    priorityBreakdown: {}
  });
  const [loading, setLoading] = useState(true);
  const [recentLeads, setRecentLeads] = useState<any[]>([]);
  const [upcomingMeetings, setUpcomingMeetings] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch overview stats
      const overviewData = await leadService.getDashboardOverview();
      setStats(overviewData);

      // Fetch recent leads (top 5)
      const leadsData = await leadService.getAllLeads({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' });
      setRecentLeads(leadsData.leads || []);

      // Fetch upcoming meetings
      const meetingsData = await meetingService.getUpcomingMeetings(5);
      setUpcomingMeetings(meetingsData.meetings || []);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="lead-dashboard">
        <div className="dashboard-header">
          <h1>Lead Management Dashboard</h1>
        </div>
        <div className="loading-spinner">Loading dashboard...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="lead-dashboard">
        <div className="dashboard-header">
          <h1>Lead Management Dashboard</h1>
        </div>
        <div className="error-message">Failed to load dashboard data</div>
      </div>
    );
  }

  return (
    <div className="lead-dashboard">
      <div className="dashboard-header">
        <h1>Lead Management Dashboard</h1>
        <p className="dashboard-subtitle">Real-time overview of your leads, meetings, and follow-ups</p>
      </div>

      {/* Key Metrics Cards */}
      <div className="stats-grid">
        <div className="stat-card stat-primary" onClick={() => navigate('/admin/leads/all')}>
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>Total Leads</h3>
            <p className="stat-number">{stats.totalLeads}</p>
          </div>
        </div>

        <div className="stat-card stat-new" onClick={() => navigate('/admin/leads/all?status=NEW_ENQUIRY')}>
          <div className="stat-icon">🆕</div>
          <div className="stat-content">
            <h3>New Enquiries</h3>
            <p className="stat-number">{stats.newEnquiries}</p>
          </div>
        </div>

        <div className="stat-card stat-hot" onClick={() => navigate('/admin/leads/all?priority=HOT')}>
          <div className="stat-icon">🔥</div>
          <div className="stat-content">
            <h3>Hot Leads</h3>
            <p className="stat-number">{stats.hotLeads}</p>
          </div>
        </div>

        <div className="stat-card stat-conversion">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Conversion Rate</h3>
            <p className="stat-number">{stats.conversionRate}</p>
          </div>
        </div>

        <div className="stat-card stat-meetings" onClick={() => navigate('/admin/calendar')}>
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <h3>Today's Meetings</h3>
            <p className="stat-number">{stats.todaysMeetings}</p>
          </div>
        </div>

        <div className="stat-card stat-followups" onClick={() => navigate('/admin/followups')}>
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <h3>Overdue Follow-ups</h3>
            <p className="stat-number">{stats.overdueFollowups}</p>
          </div>
        </div>
      </div>

      {/* Status & Priority Breakdown */}
      <div className="breakdown-section">
        <div className="breakdown-card">
          <h2>Status Breakdown</h2>
          <div className="breakdown-list">
            {stats.statusBreakdown && Object.entries(stats.statusBreakdown).map(([status, count]) => (
              <div key={status} className="breakdown-item">
                <StatusBadge status={status} size="small" />
                <span className="breakdown-count">{count}</span>
              </div>
            ))}
            {(!stats.statusBreakdown || Object.keys(stats.statusBreakdown).length === 0) && (
              <p className="no-data-text">No status data available</p>
            )}
          </div>
        </div>

        <div className="breakdown-card">
          <h2>Priority Distribution</h2>
          <div className="breakdown-list">
            {stats.priorityBreakdown && Object.entries(stats.priorityBreakdown).map(([priority, count]) => (
              <div key={priority} className="breakdown-item">
                <PriorityBadge priority={priority} size="small" />
                <span className="breakdown-count">{count}</span>
              </div>
            ))}
            {(!stats.priorityBreakdown || Object.keys(stats.priorityBreakdown).length === 0) && (
              <p className="no-data-text">No priority data available</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Leads & Upcoming Meetings */}
      <div className="dashboard-tables">
        <div className="dashboard-table-card">
          <div className="table-header">
            <h2>Recent Leads</h2>
            <button className="view-all-btn" onClick={() => navigate('/admin/leads/all')}>
              View All →
            </button>
          </div>
          <div className="table-container">
            {recentLeads.length > 0 ? (
              <table className="leads-table">
                <thead>
                  <tr>
                    <th>Lead ID</th>
                    <th>Customer</th>
                    <th>Plot</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeads.map((lead) => (
                    <tr key={lead._id} onClick={() => navigate(`/admin/leads/${lead._id}`)}>
                      <td className="lead-id">{lead.leadId}</td>
                      <td>{lead.customer?.name || 'N/A'}</td>
                      <td>{lead.plot?.plotNumber || 'N/A'}</td>
                      <td><StatusBadge status={lead.status} size="small" /></td>
                      <td><PriorityBadge priority={lead.priority} size="small" /></td>
                      <td>{new Date(lead.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="no-data">No recent leads</p>
            )}
          </div>
        </div>

        <div className="dashboard-table-card">
          <div className="table-header">
            <h2>Upcoming Meetings</h2>
            <button className="view-all-btn" onClick={() => navigate('/admin/calendar')}>
              View Calendar →
            </button>
          </div>
          <div className="table-container">
            {upcomingMeetings.length > 0 ? (
              <table className="meetings-table">
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>Customer</th>
                    <th>Type</th>
                    <th>Location</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingMeetings.map((meeting) => (
                    <tr key={meeting._id}>
                      <td>
                        {new Date(meeting.meetingDate).toLocaleDateString()}<br />
                        <small>{meeting.meetingTime}</small>
                      </td>
                      <td>{meeting.lead?.customer?.name || 'N/A'}</td>
                      <td><span className="meeting-type">{meeting.meetingType.replace(/_/g, ' ')}</span></td>
                      <td>{meeting.location || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="no-data">No upcoming meetings</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <button className="action-btn" onClick={() => navigate('/admin/leads/plot-wise')}>
            📈 Plot-wise Analysis
          </button>
          <button className="action-btn" onClick={() => navigate('/admin/leads/all')}>
            👥 View All Leads
          </button>
          <button className="action-btn" onClick={() => navigate('/admin/calendar')}>
            📅 Schedule Meeting
          </button>
          <button className="action-btn" onClick={() => navigate('/admin/followups')}>
            📝 Create Follow-up
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeadDashboard;
