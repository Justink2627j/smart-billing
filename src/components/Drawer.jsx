import React from 'react';
import { X } from 'lucide-react';

export default function Drawer({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="drawer-content">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-secondary">
          <h2 className="section-title text-xl">{title}</h2>
          <button onClick={onClose} className="btn-icon"><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 bg-background">
          {children}
        </div>
      </div>
    </>
  );
}
