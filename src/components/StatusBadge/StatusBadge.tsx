import React from 'react';
import './StatusBadge.css';

interface StatusBadgeProps {
  status: string;
  size?: 'small' | 'medium' | 'large';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'medium' }) => {
  const getStatusClass = (status: string): string => {
    const statusUpper = status.toUpperCase().replace(/ /g, '_');
    
    const statusMap: { [key: string]: string } = {
      'NEW_ENQUIRY': 'status-new',
      'CONTACT_ATTEMPTED': 'status-contact-attempted',
      'CONTACTED': 'status-contacted',
      'INTERESTED': 'status-interested',
      'SITE_VISIT_SCHEDULED': 'status-visit-scheduled',
      'SITE_VISIT_COMPLETED': 'status-visit-completed',
      'FOLLOW_UP_REQUIRED': 'status-followup',
      'NEGOTIATION': 'status-negotiation',
      'BOOKING_CONFIRMED': 'status-booking',
      'CONVERTED': 'status-converted',
      'NOT_INTERESTED': 'status-not-interested',
      'CANCELLED': 'status-cancelled'
    };
    
    return statusMap[statusUpper] || 'status-default';
  };

  const formatStatusText = (status: string): string => {
    return status
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, char => char.toUpperCase());
  };

  return (
    <span className={`status-badge ${getStatusClass(status)} status-badge-${size}`}>
      {formatStatusText(status)}
    </span>
  );
};

export default StatusBadge;
