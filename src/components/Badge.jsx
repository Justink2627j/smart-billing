import React from 'react';

const variants = {
  success: 'bg-success-light text-green-800',
  warning: 'bg-warning-light text-amber-800',
  danger: 'bg-danger-light text-red-800',
  info: 'bg-info-light text-blue-800',
  primary: 'bg-primary-50 text-primary-800',
  gray: 'bg-gray-100 text-gray-700',
  high: 'bg-danger-light text-red-800',
  medium: 'bg-warning-light text-amber-800',
  low: 'bg-success-light text-green-800',
  pending: 'bg-warning-light text-amber-800',
  upcoming: 'bg-info-light text-blue-800',
  sent: 'bg-success-light text-green-800',
  completed: 'bg-success-light text-green-800',
  overdue: 'bg-danger-light text-red-800',
  delivered: 'bg-primary-50 text-primary-800',
  failed: 'bg-danger-light text-red-800',
};

export default function Badge({ children, variant = 'gray', dot = false, className = '' }) {
  return (
    <span className={`badge ${variants[variant] || variants.gray} ${className}`}>
      {dot && (
        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
          variant === 'success' || variant === 'completed' || variant === 'sent' || variant === 'low'
            ? 'bg-green-600'
            : variant === 'danger' || variant === 'overdue' || variant === 'failed' || variant === 'high'
            ? 'bg-red-600'
            : variant === 'warning' || variant === 'pending' || variant === 'medium'
            ? 'bg-amber-600'
            : 'bg-blue-600'
        }`} />
      )}
      {children}
    </span>
  );
}
