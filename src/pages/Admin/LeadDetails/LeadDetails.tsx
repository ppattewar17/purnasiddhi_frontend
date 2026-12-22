import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { leadService } from '../../../services/leadService';
import { meetingService } from '../../../services/meetingService';
import { followUpService } from '../../../services/followUpService';
import StatusBadge from '../../../components/StatusBadge/StatusBadge';
import PriorityBadge from '../../../components/PriorityBadge/PriorityBadge';
import './LeadDetails.css';

interface LeadData {
  _id: string;
  leadId: string;
  customer: {
    _id: string;
    name: string;
    email: string;
    phone: string;
    profilePicture?: string;
    address?: string;
  };
  plot: {
    _id: string;
    plotNumber: string;
    location: string;
    area: string;
    price: number;
    dimensions: string;
    images?: string[];
  };
  status: string;
  priority: string;
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  lastContactedAt?: string;
  nextFollowUpDate?: string;
  notes?: any[];
  meetings?: any[];
  followUpTickets?: any[];
  activities?: any[];
}

const LeadDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [lead, setLead] = useState<LeadData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'notes' | 'timeline' | 'meetings'>('overview');
  
  // Modals
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showPriorityModal, setShowPriorityModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [showFollowUpModal, setShowFollowUpModal] = useState(false);
  
  // Form states
  const [newStatus, setNewStatus] = useState('');
  const [statusNotes, setStatusNotes] = useState('');
  const [newPriority, setNewPriority] = useState('');
  const [noteType, setNoteType] = useState('GENERAL');
  const [noteDescription, setNoteDescription] = useState('');
  const [noteOutcome, setNoteOutcome] = useState('');

  useEffect(() => {
    if (id) {
      fetchLeadDetails();
    }
  }, [id]);

  const fetchLeadDetails = async () => {
    try {
      setLoading(true);
      const data = await leadService.getLeadById(id!);
      setLead(data.lead);
      setNewStatus(data.lead.status);
      setNewPriority(data.lead.priority);
    } catch (error) {
      console.error('Error fetching lead details:', error);
      alert('Failed to load lead details');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    try {
      await leadService.updateLeadStatus(id!, newStatus, statusNotes);
      alert('Status updated successfully');
      setShowStatusModal(false);
      setStatusNotes('');
      fetchLeadDetails();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  const handleUpdatePriority = async () => {
    try {
      await leadService.updateLeadPriority(id!, newPriority);
      alert('Priority updated successfully');
      setShowPriorityModal(false);
      fetchLeadDetails();
    } catch (error) {
      console.error('Error updating priority:', error);
      alert('Failed to update priority');
    }
  };

  const handleAddNote = async () => {
    if (!noteDescription.trim()) {
      alert('Please enter note description');
      return;
    }

    try {
      await leadService.addLeadNote(id!, {
        noteType,
        description: noteDescription,
        outcome: noteOutcome || undefined,
      });
      alert('Note added successfully');
      setShowNoteModal(false);
      setNoteDescription('');
      setNoteOutcome('');
      setNoteType('GENERAL');
      fetchLeadDetails();
    } catch (error) {
      console.error('Error adding note:', error);
      alert('Failed to add note');
    }
  };

  if (loading) {
    return (
      <div className="lead-details">
        <div className="loading-spinner">Loading lead details...</div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="lead-details">
        <div className="error-message">Lead not found</div>
      </div>
    );
  }

  return (
    <div className="lead-details">
      {/* Header */}
      <div className="lead-header">
        <button className="back-btn" onClick={() => navigate('/admin/leads/all')}>
          ← Back to Leads
        </button>
        <h1>Lead Details</h1>
      </div>

      {/* Top Info Card */}
      <div className="lead-info-card">
        <div className="lead-id-section">
          <span className="lead-id-label">Lead ID:</span>
          <span className="lead-id-value">{lead.leadId}</span>
        </div>
        <div className="status-priority-section">
          <div className="status-container">
            <StatusBadge status={lead.status} />
            <button className="edit-btn" onClick={() => setShowStatusModal(true)}>
              ✏️ Change
            </button>
          </div>
          <div className="priority-container">
            <PriorityBadge priority={lead.priority} />
            <button className="edit-btn" onClick={() => setShowPriorityModal(true)}>
              ✏️ Change
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions-bar">
        <button className="action-btn" onClick={() => setShowNoteModal(true)}>
          📝 Add Note
        </button>
        <button className="action-btn" onClick={() => setShowMeetingModal(true)}>
          📅 Schedule Meeting
        </button>
        <button className="action-btn" onClick={() => setShowFollowUpModal(true)}>
          🔔 Create Follow-up
        </button>
        <button className="action-btn">
          📞 Call Customer
        </button>
        <button className="action-btn">
          ✉️ Send Email
        </button>
      </div>

      {/* Main Content */}
      <div className="lead-content">
        {/* Left Column - Customer & Plot Info */}
        <div className="left-column">
          {/* Customer Information */}
          <div className="info-section">
            <h2>👤 Customer Information</h2>
            <div className="customer-details">
              {lead.customer.profilePicture && (
                <img src={lead.customer.profilePicture} alt={lead.customer.name} className="customer-avatar" />
              )}
              <div className="customer-info-grid">
                <div className="info-item">
                  <label>Name:</label>
                  <span>{lead.customer.name}</span>
                </div>
                <div className="info-item">
                  <label>Email:</label>
                  <span>{lead.customer.email}</span>
                </div>
                <div className="info-item">
                  <label>Phone:</label>
                  <span>{lead.customer.phone}</span>
                </div>
                {lead.customer.address && (
                  <div className="info-item">
                    <label>Address:</label>
                    <span>{lead.customer.address}</span>
                  </div>
                )}
                <div className="info-item">
                  <label>Enquiry Date:</label>
                  <span>{new Date(lead.createdAt).toLocaleString()}</span>
                </div>
                {lead.lastContactedAt && (
                  <div className="info-item">
                    <label>Last Contacted:</label>
                    <span>{new Date(lead.lastContactedAt).toLocaleString()}</span>
                  </div>
                )}
                {lead.assignedTo && (
                  <div className="info-item">
                    <label>Assigned To:</label>
                    <span>{lead.assignedTo.name}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Plot Information */}
          <div className="info-section">
            <h2>🏘️ Plot Information</h2>
            <div className="plot-details">
              {lead.plot.images && lead.plot.images.length > 0 && (
                <img src={lead.plot.images[0]} alt={`Plot ${lead.plot.plotNumber}`} className="plot-image" />
              )}
              <div className="plot-info-grid">
                <div className="info-item">
                  <label>Plot Number:</label>
                  <span>{lead.plot.plotNumber}</span>
                </div>
                <div className="info-item">
                  <label>Location:</label>
                  <span>{lead.plot.location}, {lead.plot.area}</span>
                </div>
                <div className="info-item">
                  <label>Price:</label>
                  <span className="price">₹{lead.plot.price.toLocaleString()}</span>
                </div>
                <div className="info-item">
                  <label>Dimensions:</label>
                  <span>{lead.plot.dimensions}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Tabs */}
        <div className="right-column">
          {/* Tabs */}
          <div className="tabs-container">
            <div className="tabs-header">
              <button 
                className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                Overview
              </button>
              <button 
                className={`tab ${activeTab === 'notes' ? 'active' : ''}`}
                onClick={() => setActiveTab('notes')}
              >
                Notes ({lead.notes?.length || 0})
              </button>
              <button 
                className={`tab ${activeTab === 'meetings' ? 'active' : ''}`}
                onClick={() => setActiveTab('meetings')}
              >
                Meetings ({lead.meetings?.length || 0})
              </button>
              <button 
                className={`tab ${activeTab === 'timeline' ? 'active' : ''}`}
                onClick={() => setActiveTab('timeline')}
              >
                Timeline
              </button>
            </div>

            <div className="tabs-content">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="overview-content">
                  <div className="overview-stats">
                    <div className="stat-box">
                      <span className="stat-label">Total Notes</span>
                      <span className="stat-value">{lead.notes?.length || 0}</span>
                    </div>
                    <div className="stat-box">
                      <span className="stat-label">Meetings</span>
                      <span className="stat-value">{lead.meetings?.length || 0}</span>
                    </div>
                    <div className="stat-box">
                      <span className="stat-label">Follow-ups</span>
                      <span className="stat-value">{lead.followUpTickets?.length || 0}</span>
                    </div>
                  </div>
                  <div className="overview-info">
                    <h3>Lead Summary</h3>
                    <p>This lead was created on {new Date(lead.createdAt).toLocaleDateString()}. 
                       Current status is <strong>{lead.status.replace(/_/g, ' ')}</strong> with 
                       priority level <strong>{lead.priority}</strong>.</p>
                    {lead.nextFollowUpDate && (
                      <p className="next-followup">
                        <strong>Next Follow-up:</strong> {new Date(lead.nextFollowUpDate).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Notes Tab */}
              {activeTab === 'notes' && (
                <div className="notes-content">
                  {lead.notes && lead.notes.length > 0 ? (
                    lead.notes.map((note: any) => (
                      <div key={note._id} className="note-item">
                        <div className="note-header">
                          <span className="note-type">{note.noteType}</span>
                          <span className="note-date">{new Date(note.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="note-description">{note.description}</p>
                        {note.outcome && (
                          <p className="note-outcome"><strong>Outcome:</strong> {note.outcome}</p>
                        )}
                        <p className="note-author">By: {note.createdBy?.name || 'Unknown'}</p>
                      </div>
                    ))
                  ) : (
                    <div className="empty-state">
                      <p>No notes added yet</p>
                      <button className="add-note-btn" onClick={() => setShowNoteModal(true)}>
                        + Add First Note
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Meetings Tab */}
              {activeTab === 'meetings' && (
                <div className="meetings-content">
                  {lead.meetings && lead.meetings.length > 0 ? (
                    lead.meetings.map((meeting: any) => (
                      <div key={meeting._id} className="meeting-item">
                        <div className="meeting-header">
                          <span className="meeting-type">{meeting.meetingType}</span>
                          <span className="meeting-status">{meeting.status}</span>
                        </div>
                        <p className="meeting-datetime">
                          📅 {new Date(meeting.meetingDate).toLocaleDateString()} at {meeting.meetingTime}
                        </p>
                        {meeting.location && <p className="meeting-location">📍 {meeting.location}</p>}
                        {meeting.description && <p className="meeting-description">{meeting.description}</p>}
                      </div>
                    ))
                  ) : (
                    <div className="empty-state">
                      <p>No meetings scheduled</p>
                      <button className="add-meeting-btn" onClick={() => setShowMeetingModal(true)}>
                        + Schedule Meeting
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Timeline Tab */}
              {activeTab === 'timeline' && (
                <div className="timeline-content">
                  {lead.activities && lead.activities.length > 0 ? (
                    lead.activities.map((activity: any) => (
                      <div key={activity._id} className="timeline-item">
                        <div className="timeline-marker"></div>
                        <div className="timeline-content-item">
                          <span className="timeline-type">{activity.activityType}</span>
                          <p className="timeline-description">{activity.description}</p>
                          <span className="timeline-date">{new Date(activity.createdAt).toLocaleString()}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="empty-state">
                      <p>No activity history available</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {/* Status Update Modal */}
      {showStatusModal && (
        <div className="modal-overlay" onClick={() => setShowStatusModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Update Lead Status</h2>
            <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="form-select">
              <option value="NEW_ENQUIRY">New Enquiry</option>
              <option value="CONTACT_ATTEMPTED">Contact Attempted</option>
              <option value="CONTACTED">Contacted</option>
              <option value="INTERESTED">Interested</option>
              <option value="SITE_VISIT_SCHEDULED">Site Visit Scheduled</option>
              <option value="SITE_VISIT_COMPLETED">Site Visit Completed</option>
              <option value="FOLLOW_UP_REQUIRED">Follow-up Required</option>
              <option value="NEGOTIATION">Negotiation</option>
              <option value="BOOKING_CONFIRMED">Booking Confirmed</option>
              <option value="CONVERTED">Converted</option>
              <option value="NOT_INTERESTED">Not Interested</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            <textarea 
              placeholder="Add notes about this status change (optional)"
              value={statusNotes}
              onChange={(e) => setStatusNotes(e.target.value)}
              className="form-textarea"
            />
            <div className="modal-actions">
              <button className="btn-primary" onClick={handleUpdateStatus}>Update Status</button>
              <button className="btn-secondary" onClick={() => setShowStatusModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Priority Update Modal */}
      {showPriorityModal && (
        <div className="modal-overlay" onClick={() => setShowPriorityModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Update Lead Priority</h2>
            <select value={newPriority} onChange={(e) => setNewPriority(e.target.value)} className="form-select">
              <option value="HOT">🔥 Hot Lead</option>
              <option value="WARM">⚡ Warm Lead</option>
              <option value="COLD">❄️ Cold Lead</option>
            </select>
            <div className="modal-actions">
              <button className="btn-primary" onClick={handleUpdatePriority}>Update Priority</button>
              <button className="btn-secondary" onClick={() => setShowPriorityModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Note Modal */}
      {showNoteModal && (
        <div className="modal-overlay" onClick={() => setShowNoteModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Add Note</h2>
            <select value={noteType} onChange={(e) => setNoteType(e.target.value)} className="form-select">
              <option value="GENERAL">General</option>
              <option value="CALL">Phone Call</option>
              <option value="EMAIL">Email</option>
              <option value="WHATSAPP">WhatsApp</option>
              <option value="SMS">SMS</option>
              <option value="SITE_VISIT">Site Visit</option>
              <option value="MEETING">Meeting</option>
            </select>
            <textarea 
              placeholder="Enter note description"
              value={noteDescription}
              onChange={(e) => setNoteDescription(e.target.value)}
              className="form-textarea"
              rows={4}
            />
            <input 
              type="text"
              placeholder="Outcome (optional)"
              value={noteOutcome}
              onChange={(e) => setNoteOutcome(e.target.value)}
              className="form-input"
            />
            <div className="modal-actions">
              <button className="btn-primary" onClick={handleAddNote}>Add Note</button>
              <button className="btn-secondary" onClick={() => setShowNoteModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Meeting & Follow-up modals - placeholder */}
      {showMeetingModal && (
        <div className="modal-overlay" onClick={() => setShowMeetingModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Schedule Meeting</h2>
            <p>Meeting scheduling form will be implemented here</p>
            <button className="btn-secondary" onClick={() => setShowMeetingModal(false)}>Close</button>
          </div>
        </div>
      )}

      {showFollowUpModal && (
        <div className="modal-overlay" onClick={() => setShowFollowUpModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Create Follow-up Ticket</h2>
            <p>Follow-up form will be implemented here</p>
            <button className="btn-secondary" onClick={() => setShowFollowUpModal(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadDetails;
