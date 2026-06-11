import React, { useState, useEffect } from 'react';
import {
  Users, Plus, Search, Edit2, Trash2, Eye, Phone, Mail, MapPin,
  ShoppingBag, CreditCard, Send
} from 'lucide-react';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import StatCard from '../components/StatCard';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Drawer from '../components/Drawer';
import Skeleton from '../components/Skeleton';
import { sendWhatsAppMessage, formatPhoneNumber } from '../services/whatsappService';
import toast from 'react-hot-toast';

const emptyCustomer = { name: '', mobile: '', email: '', address: '', notes: '' };

export default function Customers({ customers, onAdd, onUpdate, onDelete, bills, settings, onAddNotification, onAddActivity }) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [form, setForm] = useState(emptyCustomer);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [viewCustomer, setViewCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  const activeCustomers = customers.filter(c => bills.some(b => b.customerId === c.id));
  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.mobile || '').includes(search) ||
    (c.email || '').toLowerCase().includes(search.toLowerCase())
  );

  const getCustomerBills = (customerId) => bills.filter(b => b.customerId === customerId);
  const getCustomerDue = (customerId) => getCustomerBills(customerId).reduce((sum, b) => sum + ((b.total || 0) - (b.paidAmount || 0)), 0);
  const getTotalDue = () => customers.reduce((sum, c) => sum + Math.max(0, getCustomerDue(c.id)), 0);

  const getPaymentStatus = (bill) => {
    const paid = bill.paidAmount || 0;
    if (paid >= bill.total) return 'paid';
    if (paid > 0) return 'partial';
    if (bill.paymentStatus === 'credit') return 'pending';
    return 'paid';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Customer name is required'); return; }
    const data = { ...form, createdAt: editingCustomer?.createdAt || new Date().toISOString() };
    if (editingCustomer) { onUpdate({ ...editingCustomer, ...data }); toast.success('Updated'); }
    else { onAdd(data); toast.success('Added'); }
    setModalOpen(false);
  };

  const openAdd = () => { setEditingCustomer(null); setForm(emptyCustomer); setModalOpen(true); };
  const openEdit = (c) => { setEditingCustomer(c); setForm({ ...c }); setModalOpen(true); };
  const handleDelete = () => { if (deleteTarget) { onDelete(deleteTarget.id); toast.success('Deleted'); setDeleteTarget(null); } };

  const sendPaymentReminder = async (customer) => {
    const due = getCustomerDue(customer.id);
    if (due <= 0) { toast.error('No pending dues'); return; }
    const number = customer.mobile || settings?.defaultNumber;
    if (!number) { toast.error('No phone number'); return; }
    const message = `💰 Payment Reminder: Dear ${customer.name}, you have a pending due of ₹${due.toLocaleString()}. Please clear your dues at your earliest convenience.`;
    const result = await sendWhatsAppMessage(formatPhoneNumber(number), message, settings || {});
    if (result.success) toast.success(result.demo ? 'Reminder sent (Demo)' : 'Reminder sent!');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="page-header">
          <h1 className="page-title">Customers</h1>
          <p className="page-subtitle">Manage relationships and track dues</p>
        </div>
        <button onClick={openAdd} className="btn-primary shadow-lg shadow-primary/30"><Plus size={18} /> Add Customer</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Customers" value={customers.length} color="primary" />
        <StatCard icon={ShoppingBag} label="Active Customers" value={activeCustomers.length} color="success" />
        <StatCard icon={CreditCard} label="Total Dues" value={`₹${getTotalDue().toLocaleString()}`} color="danger" />
        <StatCard icon={Users} label="Recent (30d)" value={customers.filter(c => (Date.now() - new Date(c.createdAt).getTime()) < 30*86400000).length} color="info" />
      </div>

      <div className="bg-secondary p-4 rounded-xl shadow-sm border border-border flex flex-col gap-4">
        <div className="relative w-full max-w-md">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
          <input type="text" placeholder="Search by name, mobile, or email..." className="input pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="p-6"><Skeleton type="table" count={5} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={Users} title="No customers found" message="Add your first customer." action={!search && <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Customer</button>} />
        ) : (
          <div className="table-container border-0 rounded-none max-h-[600px]">
            <table className="table">
              <thead className="bg-background-alt/80 backdrop-blur-sm z-10 sticky top-0">
                <tr><th>Customer</th><th>Contact</th><th>Purchases</th><th>Due Amount</th><th className="text-right">Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const custBills = getCustomerBills(c.id);
                  const due = Math.max(0, getCustomerDue(c.id));
                  return (
                    <tr key={c.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm shadow-sm">{c.name.charAt(0)}</div>
                          <div>
                            <p className="font-semibold text-text-primary">{c.name}</p>
                            {c.address && <p className="text-[11px] text-text-muted truncate max-w-[150px]">{c.address}</p>}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="text-sm">
                          {c.mobile && <div className="font-medium text-text-primary">{c.mobile}</div>}
                          {c.email && <div className="text-[11px] text-text-secondary">{c.email}</div>}
                        </div>
                      </td>
                      <td><Badge variant="info">{custBills.length} bills</Badge></td>
                      <td>
                        {due > 0 ? (
                          <span className="font-bold text-danger text-[15px]">₹{due.toLocaleString()}</span>
                        ) : (
                          <Badge variant="success" dot>Clear</Badge>
                        )}
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => setViewCustomer(c)} className="btn-icon" title="View Profile"><Eye size={16} /></button>
                          <button onClick={() => openEdit(c)} className="btn-icon" title="Edit"><Edit2 size={16} /></button>
                          {due > 0 && <button onClick={() => sendPaymentReminder(c)} className="btn-icon text-primary hover:bg-primary-50" title="Send Reminder"><Send size={16} /></button>}
                          <button onClick={() => setDeleteTarget(c)} className="btn-icon text-danger hover:bg-danger-light"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Drawer Profile */}
      <Drawer isOpen={!!viewCustomer} onClose={() => setViewCustomer(null)} title="Customer Profile">
        {viewCustomer && (() => {
          const custBills = getCustomerBills(viewCustomer.id);
          const totalDue = Math.max(0, getCustomerDue(viewCustomer.id));
          const totalSpent = custBills.reduce((s, b) => s + (b.total || 0), 0);
          
          return (
            <div className="space-y-6">
              <div className="bg-secondary p-6 rounded-2xl border border-border shadow-sm flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-primary text-white flex items-center justify-center font-bold text-3xl shadow-md mb-4">{viewCustomer.name.charAt(0)}</div>
                <h3 className="text-xl font-bold font-display">{viewCustomer.name}</h3>
                <div className="flex gap-4 mt-3 text-sm text-text-secondary">
                  {viewCustomer.mobile && <span className="flex items-center gap-1.5"><Phone size={14} className="text-primary"/>{viewCustomer.mobile}</span>}
                  {viewCustomer.email && <span className="flex items-center gap-1.5"><Mail size={14} className="text-primary"/>{viewCustomer.email}</span>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-secondary p-4 rounded-xl border border-border shadow-sm text-center">
                  <p className="text-xs text-text-secondary font-medium mb-1">Total Spent</p>
                  <p className="text-xl font-bold text-text-primary">₹{totalSpent.toLocaleString()}</p>
                </div>
                <div className="bg-secondary p-4 rounded-xl border border-danger/20 bg-danger-light text-center shadow-sm">
                  <p className="text-xs text-danger/80 font-medium mb-1">Outstanding Due</p>
                  <p className="text-xl font-bold text-danger">₹{totalDue.toLocaleString()}</p>
                </div>
              </div>

              <div className="bg-secondary rounded-xl border border-border shadow-sm overflow-hidden">
                <h4 className="font-semibold px-5 py-4 border-b border-border flex items-center justify-between">
                  Purchase History
                  <Badge variant="gray">{custBills.length} orders</Badge>
                </h4>
                {custBills.length === 0 ? (
                  <p className="text-sm text-text-muted text-center py-6">No purchases yet</p>
                ) : (
                  <div className="divide-y divide-border">
                    {custBills.map((b, i) => {
                      const status = getPaymentStatus(b);
                      return (
                        <div key={i} className="p-4 flex items-center justify-between hover:bg-background-alt transition-colors">
                          <div>
                            <p className="font-semibold text-text-primary text-sm">{b.billNumber}</p>
                            <p className="text-xs text-text-secondary mt-0.5">{new Date(b.date).toLocaleDateString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-text-primary">₹{(b.total || 0).toLocaleString()}</p>
                            <div className="mt-1">
                              <Badge variant={status === 'paid' ? 'success' : status === 'partial' ? 'warning' : 'danger'} dot>
                                {status === 'paid' ? 'Paid' : status === 'partial' ? 'Partial' : 'Credit'}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </Drawer>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingCustomer ? 'Edit Customer' : 'Add Customer'} size="md">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div><label className="label">Customer Name *</label><input className="input" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Mobile</label><input className="input" placeholder="+91..." value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></div>
            <div><label className="label">Email</label><input className="input" placeholder="@" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          </div>
          <div><label className="label">Address</label><textarea className="textarea" rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div><label className="label">Notes</label><textarea className="textarea" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary px-6">Cancel</button>
            <button type="submit" className="btn-primary px-8">Save Customer</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Customer" message="Are you sure?" />
    </div>
  );
}
