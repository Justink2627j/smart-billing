import React, { useMemo, useState } from 'react';
import {
  BarChart3, TrendingUp, DollarSign, Package, AlertTriangle, Calendar, Users, ShoppingBag
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';

const COLORS = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#1D4ED8', '#1E40AF', '#10B981', '#F59E0B'];

export default function Reports({ products, bills, customers }) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const stats = useMemo(() => {
    const todayBills = bills.filter(b => { const d = new Date(b.date); d.setHours(0,0,0,0); return d.getTime() === today.getTime(); });
    const weekAgo = new Date(today); weekAgo.setDate(weekAgo.getDate() - 7);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    return {
      dailyRevenue: todayBills.reduce((s, b) => s + (b.total || 0), 0),
      weeklyRevenue: bills.filter(b => new Date(b.date) >= weekAgo).reduce((s, b) => s + (b.total || 0), 0),
      monthlyRevenue: bills.filter(b => new Date(b.date) >= monthStart).reduce((s, b) => s + (b.total || 0), 0),
      totalRevenue: bills.reduce((s, b) => s + (b.total || 0), 0),
    };
  }, [bills, today]);

  const dailySalesData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today); d.setDate(d.getDate() - i);
      const dayBills = bills.filter(b => { const bd = new Date(b.date); bd.setHours(0,0,0,0); return bd.getTime() === d.getTime(); });
      data.push({ name: d.toLocaleDateString('en-US', { weekday: 'short' }), sales: dayBills.reduce((s, b) => s + (b.total || 0), 0) });
    }
    return data;
  }, [bills, today]);

  const topProducts = useMemo(() => {
    const map = {};
    bills.forEach(b => (b.items || []).forEach(item => {
      if (!map[item.name]) map[item.name] = { name: item.name, quantity: 0, revenue: 0 };
      map[item.name].quantity += item.quantity;
      map[item.name].revenue += item.total;
    }));
    return Object.values(map).sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  }, [bills]);

  const categorySales = useMemo(() => {
    const map = {};
    bills.forEach(b => (b.items || []).forEach(item => {
      const product = products.find(p => p.name === item.name);
      const cat = product?.category || 'Other';
      if (!map[cat]) map[cat] = { name: cat, value: 0 };
      map[cat].value += item.total || 0;
    }));
    return Object.values(map).sort((a, b) => b.value - a.value);
  }, [bills, products]);

  const topCustomers = useMemo(() => {
    const map = {};
    bills.forEach(b => {
      const name = b.customerName || 'Walk-in';
      if (!map[name]) map[name] = { name, orders: 0, total: 0 };
      map[name].orders++;
      map[name].total += b.total || 0;
    });
    return Object.values(map).sort((a, b) => b.total - a.total).slice(0, 5);
  }, [bills]);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="page-header">
        <h1 className="page-title">Executive Reports</h1>
        <p className="page-subtitle">Detailed business analytics and performance metrics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} label="Today's Revenue" value={`₹${stats.dailyRevenue.toLocaleString()}`} color="success" />
        <StatCard icon={TrendingUp} label="Weekly Revenue" value={`₹${stats.weeklyRevenue.toLocaleString()}`} trend={8.5} color="info" />
        <StatCard icon={Calendar} label="Monthly Revenue" value={`₹${stats.monthlyRevenue.toLocaleString()}`} color="primary" />
        <StatCard icon={BarChart3} label="Total Revenue" value={`₹${stats.totalRevenue.toLocaleString()}`} color="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="section-title text-xl mb-6">7-Day Sales Performance</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailySalesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} tickFormatter={v => `₹${v}`} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} formatter={(v) => [`₹${v}`, 'Revenue']} cursor={{ fill: 'rgba(37,99,235,0.05)' }} />
                <Bar dataKey="sales" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h2 className="section-title text-xl mb-6">Revenue Distribution</h2>
          <div className="h-72 flex items-center">
            {categorySales.length === 0 ? (
              <p className="w-full text-center text-text-muted">No sales data</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categorySales} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value" stroke="none">
                    {categorySales.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
            <div className="w-1/2 space-y-2">
              {categorySales.slice(0, 5).map((c, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                    <span className="text-text-secondary">{c.name}</span>
                  </div>
                  <span className="font-semibold text-text-primary">₹{(c.value >= 1000 ? (c.value/1000).toFixed(1)+'k' : c.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title text-xl flex items-center gap-2"><Users size={20} className="text-primary" /> Top Customers</h2>
            <Badge variant="info">By Revenue</Badge>
          </div>
          <div className="space-y-4">
            {topCustomers.map((c, i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-background-alt transition-colors border border-transparent hover:border-border">
                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-primary font-bold">{c.name.charAt(0)}</div>
                <div className="flex-1">
                  <p className="font-semibold text-text-primary">{c.name}</p>
                  <p className="text-xs text-text-secondary">{c.orders} Orders</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-text-primary">₹{c.total.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title text-xl flex items-center gap-2"><Package size={20} className="text-primary" /> Top Products</h2>
            <Badge variant="success">By Volume</Badge>
          </div>
          <div className="space-y-4">
            {topProducts.map((p, i) => {
              const maxQty = topProducts[0]?.quantity || 1;
              return (
                <div key={i} className="flex items-center gap-4 group">
                  <span className="text-sm font-bold text-text-muted w-4">{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-text-primary group-hover:text-primary transition-colors">{p.name}</span>
                      <span className="text-xs font-semibold text-text-secondary">{p.quantity} sold</span>
                    </div>
                    <div className="w-full bg-background-alt rounded-full h-1.5 overflow-hidden">
                      <div className="h-full rounded-full bg-primary transition-all duration-1000 ease-out" style={{ width: `${(p.quantity / maxQty) * 100}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
