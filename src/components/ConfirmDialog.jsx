import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative bg-surface rounded-2xl shadow-[var(--shadow-modal)] w-full max-w-sm p-6 animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-full bg-danger-light flex items-center justify-center mb-4">
            <AlertTriangle size={26} className="text-danger" />
          </div>
          <h3 className="text-lg font-bold text-text-primary mb-2">{title || 'Confirm Action'}</h3>
          <p className="text-sm text-text-secondary mb-6">
            {message || 'Are you sure? This action cannot be undone.'}
          </p>
          <div className="flex gap-3 w-full">
            <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button onClick={() => { onConfirm(); onClose(); }} className="btn-danger flex-1">Delete</button>
          </div>
        </div>
      </div>
    </div>
  );
}
