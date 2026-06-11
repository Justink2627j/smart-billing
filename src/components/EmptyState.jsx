import React from 'react';

export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center border-2 border-dashed border-border rounded-xl bg-background-alt/50 animate-fadeIn">
      <div className="w-20 h-20 bg-primary-50 rounded-full flex items-center justify-center mb-5 relative">
        <div className="absolute inset-0 bg-primary-100 rounded-full animate-ping opacity-20"></div>
        <Icon size={32} className="text-primary relative z-10" />
      </div>
      <h3 className="text-lg font-bold text-text-primary mb-2 font-display">{title}</h3>
      <p className="text-sm text-text-secondary max-w-sm mb-6 leading-relaxed">{message}</p>
      {action && <div>{action}</div>}
    </div>
  );
}
