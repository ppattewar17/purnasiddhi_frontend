import React from 'react';
import './PriorityBadge.css';

interface PriorityBadgeProps {
  priority: string;
  size?: 'small' | 'medium' | 'large';
}

const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, size = 'medium' }) => {
  const getPriorityClass = (priority: string): string => {
    const priorityUpper = priority.toUpperCase();
    
    const priorityMap: { [key: string]: string } = {
      'HOT': 'priority-hot',
      'WARM': 'priority-warm',
      'COLD': 'priority-cold'
    };
    
    return priorityMap[priorityUpper] || 'priority-default';
  };

  const formatPriorityText = (priority: string): string => {
    return priority.toUpperCase();
  };

  const getPriorityIcon = (priority: string): string => {
    const priorityUpper = priority.toUpperCase();
    
    const iconMap: { [key: string]: string } = {
      'HOT': '🔥',
      'WARM': '⚡',
      'COLD': '❄️'
    };
    
    return iconMap[priorityUpper] || '•';
  };

  return (
    <span className={`priority-badge ${getPriorityClass(priority)} priority-badge-${size}`}>
      <span className="priority-icon">{getPriorityIcon(priority)}</span>
      {formatPriorityText(priority)}
    </span>
  );
};

export default PriorityBadge;
