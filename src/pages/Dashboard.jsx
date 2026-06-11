import React, { useMemo } from 'react';
import { Package, Receipt, IndianRupee, Bell, ArrowRight, Activity, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';

export default function Dashboard({ products, bills, reminders, activities = [] }) {
  const today = new Date().toISOString().split('T')[0];

  const todayBills = bills.filter(b => b.date.startsWith(today));
  const todayRevenue = todayBills.reduce((sum, b) => sum + (b.total || 0), 0);
  const pendingReminders = reminders.filter(r => r.status === 'pending' || r.status === 'upcoming');
  const lowStockItems = products.filter(p => p.stock < 10);

  // Revenue Chart Data (Last 7 Days)
  const revenueData = useMemo(() => {
    const data = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayBills = bills.filter(b => b.date.startsWith(dateStr));
      data.push({
        name: d.toLocaleDateString('en-US', { weekday: 'short' }),
        revenue: dayBills.reduce((s, b) => s + (b.total || 0), 0)
      });
    }
    return data;
  }, [bills]);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-primary-hover rounded-2xl p-6 lg:p-8 text-white shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/4"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold font-display tracking-tight mb-2">Welcome back, Admin</h1>
            <p className="text-primary-light text-sm font-medium">Here's what's happening with your store today.</p>
          </div>
          <div className="flex gap-4">
            <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-xl border border-white/20">
              <p className="text-xs text-primary-light font-medium mb-1 uppercase tracking-wider">Today's Revenue</p>
              <p className="text-2xl font-bold">₹{todayRevenue.toLocaleString()}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-xl border border-white/20">
              <p className="text-xs text-primary-light font-medium mb-1 uppercase tracking-wider">Bills Generated</p>
              <p className="text-2xl font-bold">{todayBills.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={IndianRupee} label="Total Revenue (All Time)" value={`₹${bills.reduce((s, b) => s + (b.total || 0), 0).toLocaleString()}`} trend={12} color="success" />
        <StatCard icon={Package} label="Total Products" value={products.length} color="primary" />
        <StatCard icon={Package} label="Low Stock Items" value={lowStockItems.length} color="danger" />
        <StatCard icon={Bell} label="Pending Reminders" value={pendingReminders.length} color="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="card-title flex items-center gap-2"><TrendingUp size={18} className="text-primary" /> Revenue Overview</h2>
              <p className="text-xs text-text-secondary mt-1">Last 7 days performance</p>
            </div>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} tickFormatter={(val) => `₹${val}`} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(val) => [`₹${val}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Activity Feed Timeline */}
        <div className="card flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="card-title flex items-center gap-2"><Activity size={18} className="text-primary" /> Activity Feed</h2>
          </div>
          {activities.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-text-muted">No recent activity.</div>
          ) : (
            <div className="relative flex-1 overflow-hidden">
              <div className="absolute top-2 bottom-2 left-[19px] w-[2px] bg-border"></div>
              <div className="space-y-6 relative z-10">
                {activities.slice(0, 5).map((a, i) => (
                  <div key={a.id || i} className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-background border-4 border-secondary flex items-center justify-center flex-shrink-0 relative z-10">
                      <div className="w-2.5 h-2.5 rounded-full bg-primary"></div>
                    </div>
                    <div className="pt-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary">{a.action}</p>
                      <p className="text-[13px] text-text-secondary truncate mt-0.5">{a.details}</p>
                      <span className="text-[11px] font-medium text-text-muted mt-1 block">
                        {new Date(a.timestamp).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Bills */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="card-title">Recent Bills</h2>
          <button className="text-sm font-medium text-primary hover:text-primary-hover flex items-center gap-1 transition-colors">View All <ArrowRight size={14} /></button>
        </div>
        {bills.length === 0 ? (
          <p className="text-sm text-text-muted text-center py-6">No bills generated yet.</p>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bills.slice(0, 5).map(b => (
                  <tr key={b.id} className="group">
                    <td className="font-semibold text-text-primary">{b.billNumber}</td>
                    <td className="text-text-secondary">{new Date(b.date).toLocaleDateString()}</td>
                    <td>{b.customerName || 'Walk-in Customer'}</td>
                    <td className="font-semibold text-text-primary">₹{b.total.toLocaleString()}</td>
                    <td>
                      <Badge variant={b.paymentStatus === 'credit' ? 'warning' : 'success'} dot>
                        {b.paymentStatus === 'credit' ? 'Pending' : 'Paid'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
