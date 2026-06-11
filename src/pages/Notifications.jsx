import React, { useState } from 'react';
import {
  MessageSquare, Search, Send, CheckCheck, XCircle, Clock,
  RefreshCw, Filter, Phone
} from 'lucide-react';
import Badge from '../components/Badge';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';

export default function Notifications({ notifications }) {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  const sent = notifications.filter(n => n.sentStatus === 'sent');
  const delivered = notifications.filter(n => n.deliveryStatus === 'delivered');
  const failed = notifications.filter(n => n.sentStatus === 'failed');
  const pending = notifications.filter(n => n.sentStatus === 'pending');

  const filtered = notifications.filter((n) => {
    const matchSearch = !search ||
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.recipientNumber?.includes(search);
    const matchStatus = filterStatus === 'All' ||
      n.sentStatus === filterStatus.toLowerCase() ||
      n.deliveryStatus === filterStatus.toLowerCase();
    return matchSearch && matchStatus;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'sent': return <Send size={14} className="text-green-600" />;
      case 'delivered': return <CheckCheck size={14} className="text-blue-600" />;
      case 'failed': return <XCircle size={14} className="text-red-600" />;
      default: return <Clock size={14} className="text-amber-600" />;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="page-header">
        <h1 className="page-title">Notification Center</h1>
        <p className="page-subtitle">WhatsApp notification logs and delivery tracking</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Send} label="Total Sent" value={sent.length} color="success" />
        <StatCard icon={CheckCheck} label="Delivered" value={delivered.length} color="primary" />
        <StatCard icon={XCircle} label="Failed" value={failed.length} color="danger" />
        <StatCard icon={Clock} label="Pending" value={pending.length} color="warning" />
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search by title or phone number..."
            className="input pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="select w-auto min-w-[140px]"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Sent">Sent</option>
          <option value="Delivered">Delivered</option>
          <option value="Failed">Failed</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      {/* Notification log */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No notifications yet"
          message="WhatsApp notifications will appear here once sent from reminders."
        />
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Reminder Title</th>
                <th>Recipient</th>
                <th>Sent Time</th>
                <th>Status</th>
                <th>Delivery</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((n, i) => (
                <tr key={n.id || i}>
                  <td>
                    <div>
                      <p className="font-medium">{n.title}</p>
                      <p className="text-xs text-text-muted mt-0.5 truncate max-w-xs">{n.message}</p>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <Phone size={13} className="text-text-muted" />
                      <span className="text-sm">{n.recipientNumber}</span>
                    </div>
                  </td>
                  <td className="text-text-secondary text-sm">
                    {n.sentAt ? new Date(n.sentAt).toLocaleString() : '—'}
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      {getStatusIcon(n.sentStatus)}
                      <Badge variant={n.sentStatus || 'pending'} dot>
                        {(n.sentStatus || 'pending').charAt(0).toUpperCase() + (n.sentStatus || 'pending').slice(1)}
                      </Badge>
                    </div>
                  </td>
                  <td>
                    <Badge variant={n.deliveryStatus || 'pending'}>
                      {n.deliveryStatus === 'delivered' ? '✅ Delivered' :
                       n.deliveryStatus === 'sent' ? '✅ Sent' :
                       n.deliveryStatus === 'failed' ? '❌ Failed' : '⏳ Pending'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
