import React, { useState } from 'react';
import { Package, Search, Filter, ArrowDown, ArrowUp, RefreshCw, Minus } from 'lucide-react';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';

export default function StockHistory({ stockHistory, products }) {
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState('All');

  const filtered = stockHistory.filter(h => {
    const matchSearch = !search ||
      (h.productName || '').toLowerCase().includes(search.toLowerCase());
    const matchAction = filterAction === 'All' || h.action === filterAction;
    return matchSearch && matchAction;
  });

  const getActionIcon = (action) => {
    switch (action) {
      case 'added': return <ArrowUp size={14} className="text-success" />;
      case 'sold': return <ArrowDown size={14} className="text-danger" />;
      case 'updated': return <RefreshCw size={14} className="text-primary" />;
      case 'removed': return <Minus size={14} className="text-danger" />;
      default: return <RefreshCw size={14} className="text-text-muted" />;
    }
  };

  const getActionVariant = (action) => {
    switch (action) {
      case 'added': return 'success';
      case 'sold': return 'warning';
      case 'updated': return 'info';
      case 'removed': return 'danger';
      default: return 'gray';
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="page-header">
        <h1 className="page-title">Stock Movement History</h1>
        <p className="page-subtitle">Track all inventory changes</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
          <input type="text" placeholder="Search by product name..." className="input pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="relative">
          <Filter size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
          <select className="select pl-10 min-w-[150px]" value={filterAction} onChange={(e) => setFilterAction(e.target.value)}>
            <option value="All">All Actions</option>
            <option value="added">Added</option>
            <option value="sold">Sold</option>
            <option value="updated">Updated</option>
            <option value="removed">Removed</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Package} title="No stock movements" message="Stock changes will be tracked here automatically." />
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Action</th>
                <th>Previous Qty</th>
                <th>New Qty</th>
                <th>Change</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((h, i) => {
                const change = h.newStock - h.previousStock;
                return (
                  <tr key={h.id || i}>
                    <td className="font-medium">{h.productName}</td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        {getActionIcon(h.action)}
                        <Badge variant={getActionVariant(h.action)}>{h.action.charAt(0).toUpperCase() + h.action.slice(1)}</Badge>
                      </div>
                    </td>
                    <td className="text-text-secondary">{h.previousStock}</td>
                    <td className="font-semibold">{h.newStock}</td>
                    <td>
                      <span className={`font-semibold ${change > 0 ? 'text-success' : change < 0 ? 'text-danger' : 'text-text-muted'}`}>
                        {change > 0 ? '+' : ''}{change}
                      </span>
                    </td>
                    <td className="text-text-secondary text-sm">{new Date(h.timestamp).toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
