import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { meetingService } from '../../../services/meetingService';
import './AdminCalendar.css';

interface Meeting {
  _id: string;
  meetingId: string;
  lead: {
    _id: string;
    leadId: string;
    customer: {
      name: string;
      phone: string;
    };
    plot: {
      plotNumber: string;
      location: string;
    };
  };
  meetingType: string;
  meetingDate: string;
  meetingTime: string;
  location?: string;
  description?: string;
  status: string;
  createdBy: {
    name: string;
  };
}

const AdminCalendar: React.FC = () => {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [todaysMeetings, setTodaysMeetings] = useState<Meeting[]>([]);
  const [upcomingMeetings, setUpcomingMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'all' | 'today' | 'upcoming'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      setLoading(true);
      
      const [allData, todayData, upcomingData] = await Promise.all([
        meetingService.getAllMeetings(),
        meetingService.getTodaysMeetings(),
        meetingService.getUpcomingMeetings(10)
      ]);

      setMeetings(allData.meetings || []);
      setTodaysMeetings(todayData.meetings || []);
      setUpcomingMeetings(upcomingData.meetings || []);
    } catch (error) {
      console.error('Error fetching meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDisplayMeetings = () => {
    if (view === 'today') return todaysMeetings;
    if (view === 'upcoming') return upcomingMeetings;
    return meetings;
  };

  const getMeetingTypeIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      'SITE_VISIT': '🏘️',
      'PHONE_CALL': '📞',
      'ONLINE_MEETING': '💻',
      'OFFICE_MEETING': '🏢',
      'DOCUMENT_VERIFICATION': '📄',
      'PAYMENT_DISCUSSION': '💰',
      'FOLLOW_UP_MEETING': '🔄'
    };
    return icons[type] || '📅';
  };

  const getMeetingStatusClass = (status: string) => {
    const classMap: { [key: string]: string } = {
      'SCHEDULED': 'status-scheduled',
      'COMPLETED': 'status-completed',
      'CANCELLED': 'status-cancelled',
      'RESCHEDULED': 'status-rescheduled'
    };
    return classMap[status] || 'status-default';
  };

  const handleCompleteMeeting = async (meetingId: string) => {
    try {
      await meetingService.completeMeeting(meetingId, 'Meeting completed successfully');
      fetchMeetings();
      alert('Meeting marked as completed');
    } catch (error) {
      console.error('Error completing meeting:', error);
      alert('Failed to complete meeting');
    }
  };

  const handleCancelMeeting = async (meetingId: string) => {
    const reason = prompt('Enter cancellation reason:');
    if (!reason) return;

    try {
      await meetingService.cancelMeeting(meetingId, reason);
      fetchMeetings();
      alert('Meeting cancelled');
    } catch (error) {
      console.error('Error cancelling meeting:', error);
      alert('Failed to cancel meeting');
    }
  };

  const groupMeetingsByDate = (meetings: Meeting[]) => {
    const grouped: { [key: string]: Meeting[] } = {};
    
    meetings.forEach(meeting => {
      const date = new Date(meeting.meetingDate).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(meeting);
    });

    return grouped;
  };

  const displayMeetings = getDisplayMeetings();
  const groupedMeetings = groupMeetingsByDate(displayMeetings);

  if (loading) {
    return (
      <div className="admin-calendar">
        <div className="page-header">
          <h1>Meeting Calendar</h1>
        </div>
        <div className="loading-spinner">Loading meetings...</div>
      </div>
    );
  }

  return (
    <div className="admin-calendar">
      <div className="page-header">
        <div>
          <h1>Meeting Calendar</h1>
          <p className="page-subtitle">Schedule and manage customer meetings</p>
        </div>
        <div className="header-actions">
          <button className="create-meeting-btn" onClick={() => setShowCreateModal(true)}>
            + Schedule Meeting
          </button>
          <button className="back-btn" onClick={() => navigate('/admin/leads/dashboard')}>
            ← Dashboard
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="calendar-stats">
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <h3>Total Meetings</h3>
            <p className="stat-number">{meetings.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📆</div>
          <div className="stat-content">
            <h3>Today's Meetings</h3>
            <p className="stat-number">{todaysMeetings.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏰</div>
          <div className="stat-content">
            <h3>Upcoming Meetings</h3>
            <p className="stat-number">{upcomingMeetings.length}</p>
          </div>
        </div>
      </div>

      {/* View Tabs */}
      <div className="view-tabs">
        <button 
          className={`tab-btn ${view === 'all' ? 'active' : ''}`}
          onClick={() => setView('all')}
        >
          All Meetings ({meetings.length})
        </button>
        <button 
          className={`tab-btn ${view === 'today' ? 'active' : ''}`}
          onClick={() => setView('today')}
        >
          Today ({todaysMeetings.length})
        </button>
        <button 
          className={`tab-btn ${view === 'upcoming' ? 'active' : ''}`}
          onClick={() => setView('upcoming')}
        >
          Upcoming ({upcomingMeetings.length})
        </button>
      </div>

      {/* Meetings List - Grouped by Date */}
      <div className="meetings-container">
        {Object.keys(groupedMeetings).length > 0 ? (
          Object.entries(groupedMeetings).map(([date, dateMeetings]) => (
            <div key={date} className="date-group">
              <div className="date-header">
                <h2>{date}</h2>
                <span className="meeting-count">{dateMeetings.length} meeting(s)</span>
              </div>

              <div className="meetings-list">
                {dateMeetings.map((meeting) => (
                  <div key={meeting._id} className="meeting-card">
                    <div className="meeting-time">
                      <span className="time-icon">🕐</span>
                      <span className="time-text">{meeting.meetingTime}</span>
                    </div>

                    <div className="meeting-details">
                      <div className="meeting-header-row">
                        <div className="meeting-type">
                          <span className="type-icon">{getMeetingTypeIcon(meeting.meetingType)}</span>
                          <span className="type-text">{meeting.meetingType.replace(/_/g, ' ')}</span>
                        </div>
                        <span className={`meeting-status ${getMeetingStatusClass(meeting.status)}`}>
                          {meeting.status}
                        </span>
                      </div>

                      <div className="meeting-customer">
                        <strong>{meeting.lead.customer.name}</strong>
                        <span className="customer-phone">📱 {meeting.lead.customer.phone}</span>
                      </div>

                      <div className="meeting-plot">
                        <span className="plot-label">Plot:</span>
                        <span className="plot-value">
                          {meeting.lead.plot.plotNumber} - {meeting.lead.plot.location}
                        </span>
                      </div>

                      {meeting.location && (
                        <div className="meeting-location">
                          📍 {meeting.location}
                        </div>
                      )}

                      {meeting.description && (
                        <div className="meeting-description">
                          <p>{meeting.description}</p>
                        </div>
                      )}

                      <div className="meeting-meta">
                        <span className="meeting-id">ID: {meeting.meetingId}</span>
                        <span className="created-by">Created by: {meeting.createdBy.name}</span>
                      </div>
                    </div>

                    {meeting.status === 'SCHEDULED' && (
                      <div className="meeting-actions">
                        <button 
                          className="action-btn complete-btn"
                          onClick={() => handleCompleteMeeting(meeting._id)}
                        >
                          ✓ Complete
                        </button>
                        <button 
                          className="action-btn cancel-btn"
                          onClick={() => handleCancelMeeting(meeting._id)}
                        >
                          ✕ Cancel
                        </button>
                        <button 
                          className="action-btn view-btn"
                          onClick={() => navigate(`/admin/leads/${meeting.lead._id}`)}
                        >
                          View Lead
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="no-meetings">
            <p>No meetings scheduled for this view</p>
            <button className="create-meeting-btn" onClick={() => setShowCreateModal(true)}>
              + Schedule Your First Meeting
            </button>
          </div>
        )}
      </div>

      {/* Create Meeting Modal - Placeholder */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Schedule Meeting</h2>
              <button className="close-modal-btn" onClick={() => setShowCreateModal(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p>Meeting scheduling form will be implemented here.</p>
              <p>For now, meetings are created when updating lead status or via API.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCalendar;
