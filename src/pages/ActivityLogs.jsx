import React, { useState } from 'react';
import { Activity, Search, Filter, Package, Receipt, Bell, Users, Settings, Edit2, Trash2, FolderOpen } from 'lucide-react';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';

const MODULE_ICONS = {
  Products: Package,
  Billing: Receipt,
  Reminders: Bell,
  Customers: Users,
  Categories: FolderOpen,
  Settings: Settings,
  System: Activity,
};

const MODULE_COLORS = {
  Products: 'bg-success-light text-success',
  Billing: 'bg-primary-50 text-primary',
  Reminders: 'bg-warning-light text-warning',
  Customers: 'bg-info-light text-info',
  Categories: 'bg-purple-100 text-purple-700',
  Settings: 'bg-gray-100 text-gray-600',
  System: 'bg-background-alt text-text-secondary',
};

export default function ActivityLogs({ activities }) {
  const [search, setSearch] = useState('');
  const [filterModule, setFilterModule] = useState('All');

  const modules = [...new Set(activities.map(a => a.module))];

  const filtered = activities.filter(a => {
    const matchSearch = !search ||
      a.action.toLowerCase().includes(search.toLowerCase()) ||
      (a.details || '').toLowerCase().includes(search.toLowerCase());
    const matchModule = filterModule === 'All' || a.module === filterModule;
    return matchSearch && matchModule;
  });

  const getRelativeTime = (timestamp) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="page-header">
        <h1 className="page-title">Activity Logs</h1>
        <p className="page-subtitle">Track all system actions and changes</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
          <input type="text" placeholder="Search activities..." className="input pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="select w-auto min-w-[140px]" value={filterModule} onChange={(e) => setFilterModule(e.target.value)}>
          <option value="All">All Modules</option>
          {modules.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Activity} title="No activity yet" message="System actions will be logged here." />
      ) : (
        <div className="space-y-2">
          {filtered.map((a, i) => {
            const Icon = MODULE_ICONS[a.module] || Activity;
            const colorClass = MODULE_COLORS[a.module] || MODULE_COLORS.System;
            return (
              <div key={a.id || i} className="card flex items-center gap-4 py-3.5 hover:shadow-sm transition-shadow">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                  <Icon size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary">{a.action}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="gray">{a.module}</Badge>
                    {a.details && <span className="text-xs text-text-muted truncate">{a.details}</span>}
                  </div>
                </div>
                <span className="text-xs text-text-muted whitespace-nowrap">{getRelativeTime(a.timestamp)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
