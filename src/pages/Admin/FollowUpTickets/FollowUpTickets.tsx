import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { followUpService } from '../../../services/followUpService';
import './FollowUpTickets.css';

interface FollowUpTicket {
  _id: string;
  ticketId: string;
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
  priority: string;
  dueDate: string;
  description: string;
  status: string;
  isOverdue: boolean;
  assignedTo?: {
    name: string;
  };
  createdBy: {
    name: string;
  };
  createdAt: string;
}

const FollowUpTickets: React.FC = () => {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<FollowUpTicket[]>([]);
  const [overdueTickets, setOverdueTickets] = useState<FollowUpTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'all' | 'overdue'>('all');

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      
      const [allData, overdueData] = await Promise.all([
        followUpService.getAllFollowUpTickets(),
        followUpService.getOverdueTickets()
      ]);

      setTickets(allData.followUpTickets || []);
      setOverdueTickets(overdueData.overdueTickets || []);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteTicket = async (ticketId: string) => {
    const resolution = prompt('Enter resolution notes:');
    if (!resolution) return;

    try {
      await followUpService.completeFollowUpTicket(ticketId, resolution);
      fetchTickets();
      alert('Ticket marked as completed');
    } catch (error) {
      console.error('Error completing ticket:', error);
      alert('Failed to complete ticket');
    }
  };

  const getPriorityClass = (priority: string) => {
    const classMap: { [key: string]: string } = {
      'HOT': 'priority-hot',
      'WARM': 'priority-warm',
      'COLD': 'priority-cold'
    };
    return classMap[priority] || 'priority-default';
  };

  const displayTickets = view === 'overdue' ? overdueTickets : tickets;

  if (loading) {
    return (
      <div className="followup-tickets">
        <div className="page-header">
          <h1>Follow-up Tickets</h1>
        </div>
        <div className="loading-spinner">Loading tickets...</div>
      </div>
    );
  }

  return (
    <div className="followup-tickets">
      <div className="page-header">
        <div>
          <h1>Follow-up Tickets</h1>
          <p className="page-subtitle">Track and manage customer follow-ups</p>
        </div>
        <button className="back-btn" onClick={() => navigate('/admin/leads/dashboard')}>
          ← Dashboard
        </button>
      </div>

      {/* Stats Cards */}
      <div className="ticket-stats">
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-content">
            <h3>Total Tickets</h3>
            <p className="stat-number">{tickets.length}</p>
          </div>
        </div>
        <div className="stat-card overdue-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <h3>Overdue</h3>
            <p className="stat-number">{overdueTickets.length}</p>
          </div>
        </div>
      </div>

      {/* View Tabs */}
      <div className="view-tabs">
        <button 
          className={`tab-btn ${view === 'all' ? 'active' : ''}`}
          onClick={() => setView('all')}
        >
          All Tickets ({tickets.length})
        </button>
        <button 
          className={`tab-btn ${view === 'overdue' ? 'active' : ''}`}
          onClick={() => setView('overdue')}
        >
          Overdue ({overdueTickets.length})
        </button>
      </div>

      {/* Tickets List */}
      <div className="tickets-container">
        {displayTickets.length > 0 ? (
          displayTickets.map((ticket) => (
            <div 
              key={ticket._id} 
              className={`ticket-card ${ticket.isOverdue ? 'overdue' : ''} ${ticket.status === 'COMPLETED' ? 'completed' : ''}`}
            >
              <div className="ticket-header">
                <div className="ticket-id-section">
                  <span className="ticket-id">{ticket.ticketId}</span>
                  {ticket.isOverdue && <span className="overdue-badge">⚠️ OVERDUE</span>}
                </div>
                <span className={`ticket-priority ${getPriorityClass(ticket.priority)}`}>
                  {ticket.priority}
                </span>
              </div>

              <div className="ticket-body">
                <div className="customer-section">
                  <h3>{ticket.lead.customer.name}</h3>
                  <p className="customer-phone">📱 {ticket.lead.customer.phone}</p>
                </div>

                <div className="plot-section">
                  <span className="plot-label">Plot:</span>
                  <span className="plot-info">
                    {ticket.lead.plot.plotNumber} - {ticket.lead.plot.location}
                  </span>
                </div>

                <div className="ticket-description">
                  <p>{ticket.description}</p>
                </div>

                <div className="ticket-details">
                  <div className="detail-item">
                    <span className="detail-label">Due Date:</span>
                    <span className="detail-value due-date">
                      {new Date(ticket.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Assigned To:</span>
                    <span className="detail-value">
                      {ticket.assignedTo?.name || 'Unassigned'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Created By:</span>
                    <span className="detail-value">{ticket.createdBy.name}</span>
                  </div>
                </div>

                <div className="ticket-status">
                  Status: <strong>{ticket.status}</strong>
                </div>
              </div>

              {ticket.status === 'PENDING' && (
                <div className="ticket-actions">
                  <button 
                    className="complete-ticket-btn"
                    onClick={() => handleCompleteTicket(ticket._id)}
                  >
                    ✓ Complete Ticket
                  </button>
                  <button 
                    className="view-lead-btn"
                    onClick={() => navigate(`/admin/leads/${ticket.lead._id}`)}
                  >
                    View Lead
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="no-tickets">
            <p>No follow-up tickets in this view</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FollowUpTickets;
