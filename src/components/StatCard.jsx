import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ icon: Icon, label, value, trend, color = 'primary' }) {
  const colorMap = {
    primary: 'bg-primary-50 text-primary border-primary/20',
    success: 'bg-success-light text-success border-success/20',
    danger: 'bg-danger-light text-danger border-danger/20',
    warning: 'bg-warning-light text-warning border-warning/20',
    info: 'bg-info-light text-info border-info/20',
  };

  const iconBg = colorMap[color] || colorMap.primary;

  return (
    <div className="card group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-medium text-text-secondary mb-1">{label}</p>
          <h3 className="text-2xl font-bold text-text-primary tracking-tight">{value}</h3>
          
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trend > 0 ? 'text-success' : 'text-danger'}`}>
              {trend > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              <span>{Math.abs(trend)}% from last month</span>
            </div>
          )}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-transform group-hover:scale-110 ${iconBg}`}>
          <Icon size={18} />
        </div>
      </div>
    </div>
  );
}
