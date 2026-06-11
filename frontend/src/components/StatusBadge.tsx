import React from 'react';
import type { TaskStatus } from '../types';
import { STATUS_CONFIG } from '../types';

interface StatusBadgeProps {
  status: TaskStatus;
  size?: 'sm' | 'md';
}

/**
 * Color-coded status badge component.
 * Displays the status with appropriate icon, color, and background.
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`status-badge status-badge--${size}`}
      style={{
        color: config.color,
        backgroundColor: config.bgColor,
        borderColor: config.color,
      }}
    >
      <span className="status-badge__icon">{config.icon}</span>
      {config.label}
    </span>
  );
};
