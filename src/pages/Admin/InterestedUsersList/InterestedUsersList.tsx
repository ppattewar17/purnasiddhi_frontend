import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { leadService } from '../../../services/leadService';
import StatusBadge from '../../../components/StatusBadge/StatusBadge';
import PriorityBadge from '../../../components/PriorityBadge/PriorityBadge';
import './InterestedUsersList.css';

interface Lead {
  _id: string;
  leadId: string;
  customer: {
    _id: string;
    name: string;
    email: string;
    phone: string;
  };
  plot: {
    _id: string;
    plotNumber: string;
    location: string;
    area: string;
    price: number;
  };
  status: string;
  priority: string;
  assignedTo?: {
    name: string;
  };
  createdAt: string;
  lastContactedAt?: string;
}

const InterestedUsersList: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalLeads, setTotalLeads] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(20);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [priorityFilter, setPriorityFilter] = useState(searchParams.get('priority') || '');
  const [plotFilter, setPlotFilter] = useState(searchParams.get('plotId') || '');
  
  // Bulk Actions
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState('');

  useEffect(() => {
    fetchLeads();
  }, [currentPage, statusFilter, priorityFilter, plotFilter, searchTerm]);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      
      const filters: any = {
        page: currentPage,
        limit: pageSize,
        sortBy: 'createdAt',
        sortOrder: 'desc'
      };

      if (statusFilter) filters.status = statusFilter;
      if (priorityFilter) filters.priority = priorityFilter;
      if (plotFilter) filters.plotId = plotFilter;
      if (searchTerm) filters.search = searchTerm;

      const data = await leadService.getAllLeads(filters);
      setLeads(data.leads || []);
      setTotalLeads(data.total || 0);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedLeads(leads.map(lead => lead._id));
    } else {
      setSelectedLeads([]);
    }
  };

  const handleSelectLead = (leadId: string) => {
    if (selectedLeads.includes(leadId)) {
      setSelectedLeads(selectedLeads.filter(id => id !== leadId));
    } else {
      setSelectedLeads([...selectedLeads, leadId]);
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedLeads.length === 0) {
      alert('Please select leads and an action');
      return;
    }

    try {
      if (bulkAction.startsWith('status:')) {
        const newStatus = bulkAction.replace('status:', '');
        for (const leadId of selectedLeads) {
          await leadService.updateLeadStatus(leadId, newStatus);
        }
        alert(`Status updated for ${selectedLeads.length} leads`);
      } else if (bulkAction.startsWith('priority:')) {
        const newPriority = bulkAction.replace('priority:', '');
        for (const leadId of selectedLeads) {
          await leadService.updateLeadPriority(leadId, newPriority);
        }
        alert(`Priority updated for ${selectedLeads.length} leads`);
      }
      
      setSelectedLeads([]);
      setBulkAction('');
      fetchLeads();
    } catch (error) {
      console.error('Error performing bulk action:', error);
      alert('Failed to perform bulk action');
    }
  };

  const handleLeadClick = (leadId: string) => {
    navigate(`/admin/leads/${leadId}`);
  };

  const totalPages = Math.ceil(totalLeads / pageSize);

  if (loading && leads.length === 0) {
    return (
      <div className="interested-users-list">
        <div className="page-header">
          <h1>All Interested Users</h1>
        </div>
        <div className="loading-spinner">Loading leads...</div>
      </div>
    );
  }

  return (
    <div className="interested-users-list">
      <div className="page-header">
        <div>
          <h1>All Interested Users</h1>
          <p className="page-subtitle">Manage and track all plot enquiries</p>
        </div>
        <button className="back-btn" onClick={() => navigate('/admin/leads/dashboard')}>
          ← Back to Dashboard
        </button>
      </div>

      {/* Stats Summary */}
      <div className="stats-summary">
        <div className="stat-item">
          <span className="stat-label">Total Leads</span>
          <span className="stat-value">{totalLeads}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Selected</span>
          <span className="stat-value">{selectedLeads.length}</span>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="filters-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by lead ID, customer name, email, phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-controls">
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Status</option>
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

          <select 
            value={priorityFilter} 
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Priority</option>
            <option value="HOT">🔥 Hot</option>
            <option value="WARM">⚡ Warm</option>
            <option value="COLD">❄️ Cold</option>
          </select>

          <button 
            className="clear-filters-btn"
            onClick={() => {
              setStatusFilter('');
              setPriorityFilter('');
              setPlotFilter('');
              setSearchTerm('');
            }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedLeads.length > 0 && (
        <div className="bulk-actions-bar">
          <span className="bulk-info">{selectedLeads.length} lead(s) selected</span>
          <div className="bulk-actions-controls">
            <select 
              value={bulkAction} 
              onChange={(e) => setBulkAction(e.target.value)}
              className="bulk-action-select"
            >
              <option value="">Select Action</option>
              <optgroup label="Change Status">
                <option value="status:CONTACTED">Mark as Contacted</option>
                <option value="status:INTERESTED">Mark as Interested</option>
                <option value="status:FOLLOW_UP_REQUIRED">Need Follow-up</option>
                <option value="status:NOT_INTERESTED">Mark Not Interested</option>
              </optgroup>
              <optgroup label="Change Priority">
                <option value="priority:HOT">Set as Hot</option>
                <option value="priority:WARM">Set as Warm</option>
                <option value="priority:COLD">Set as Cold</option>
              </optgroup>
            </select>
            <button className="apply-bulk-btn" onClick={handleBulkAction}>
              Apply
            </button>
          </div>
        </div>
      )}

      {/* Leads Table */}
      <div className="table-container">
        <table className="leads-table">
          <thead>
            <tr>
              <th className="checkbox-col">
                <input 
                  type="checkbox" 
                  checked={selectedLeads.length === leads.length && leads.length > 0}
                  onChange={handleSelectAll}
                />
              </th>
              <th>Lead ID</th>
              <th>Customer</th>
              <th>Contact</th>
              <th>Plot</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Assigned To</th>
              <th>Created</th>
              <th>Last Contact</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead._id}>
                <td className="checkbox-col">
                  <input 
                    type="checkbox"
                    checked={selectedLeads.includes(lead._id)}
                    onChange={() => handleSelectLead(lead._id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                </td>
                <td 
                  className="lead-id-cell"
                  onClick={() => handleLeadClick(lead._id)}
                >
                  {lead.leadId}
                </td>
                <td onClick={() => handleLeadClick(lead._id)}>
                  <div className="customer-info">
                    <div className="customer-name">{lead.customer.name}</div>
                  </div>
                </td>
                <td onClick={() => handleLeadClick(lead._id)}>
                  <div className="contact-info">
                    <div className="contact-email">{lead.customer.email}</div>
                    <div className="contact-phone">{lead.customer.phone}</div>
                  </div>
                </td>
                <td onClick={() => handleLeadClick(lead._id)}>
                  <div className="plot-info">
                    <div className="plot-number">Plot {lead.plot.plotNumber}</div>
                    <div className="plot-location">{lead.plot.location}</div>
                  </div>
                </td>
                <td onClick={() => handleLeadClick(lead._id)}>
                  <StatusBadge status={lead.status} size="small" />
                </td>
                <td onClick={() => handleLeadClick(lead._id)}>
                  <PriorityBadge priority={lead.priority} size="small" />
                </td>
                <td onClick={() => handleLeadClick(lead._id)}>
                  {lead.assignedTo?.name || <span className="unassigned">Unassigned</span>}
                </td>
                <td onClick={() => handleLeadClick(lead._id)}>
                  {new Date(lead.createdAt).toLocaleDateString()}
                </td>
                <td onClick={() => handleLeadClick(lead._id)}>
                  {lead.lastContactedAt 
                    ? new Date(lead.lastContactedAt).toLocaleDateString()
                    : <span className="no-contact">Not contacted</span>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button 
            className="pagination-btn"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            ← Previous
          </button>
          <span className="pagination-info">
            Page {currentPage} of {totalPages} ({totalLeads} total leads)
          </span>
          <button 
            className="pagination-btn"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default InterestedUsersList;
