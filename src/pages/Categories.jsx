import React, { useState } from 'react';
import { FolderOpen, Plus, Edit2, Trash2, Search, Package, BarChart3 } from 'lucide-react';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import StatCard from '../components/StatCard';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';

const emptyCategory = { name: '', description: '' };

export default function Categories({ categories, onAdd, onUpdate, onDelete, products, bills, onAddActivity }) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyCategory);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  const getProductCount = (catName) => products.filter(p => p.category === catName).length;

  const getCategorySales = (catName) => {
    let total = 0;
    bills.forEach(b => {
      (b.items || []).forEach(item => {
        const product = products.find(p => p.name === item.name);
        if (product && product.category === catName) {
          total += item.total || 0;
        }
      });
    });
    return total;
  };

  const openAdd = () => { setEditing(null); setForm(emptyCategory); setModalOpen(true); };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({ name: cat.name, description: cat.description || '' });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Category name is required'); return; }

    const existing = categories.find(c => c.name.toLowerCase() === form.name.trim().toLowerCase() && c.id !== editing?.id);
    if (existing) { toast.error('Category already exists'); return; }

    if (editing) {
      onUpdate({ ...editing, ...form });
      toast.success('Category updated');
    } else {
      onAdd({ ...form, createdAt: new Date().toISOString() });
      onAddActivity?.({ action: 'Category Added', module: 'Categories', details: form.name, timestamp: new Date().toISOString() });
      toast.success('Category added');
    }
    setModalOpen(false);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      const count = getProductCount(deleteTarget.name);
      if (count > 0) {
        toast.error(`Cannot delete: ${count} products use this category`);
        setDeleteTarget(null);
        return;
      }
      onDelete(deleteTarget.id);
      toast.success('Category deleted');
      setDeleteTarget(null);
    }
  };

  const totalSales = categories.reduce((sum, c) => sum + getCategorySales(c.name), 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="page-header">
          <h1 className="page-title">Categories</h1>
          <p className="page-subtitle">Manage product categories</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={18} /> Add Category</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={FolderOpen} label="Total Categories" value={categories.length} color="primary" />
        <StatCard icon={Package} label="Total Products" value={products.length} color="success" />
        <StatCard icon={BarChart3} label="Total Category Sales" value={`₹${totalSales.toLocaleString()}`} color="info" />
      </div>

      <div className="relative">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
        <input type="text" placeholder="Search categories..." className="input pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={FolderOpen} title="No categories found" message="Add your first category." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((cat) => {
            const count = getProductCount(cat.name);
            const sales = getCategorySales(cat.name);
            return (
              <div key={cat.id} className="card hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                      <FolderOpen size={20} className="text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-text-primary">{cat.name}</h3>
                      {cat.description && <p className="text-xs text-text-secondary mt-0.5">{cat.description}</p>}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(cat)} className="btn-icon" title="Edit"><Edit2 size={15} /></button>
                    <button onClick={() => setDeleteTarget(cat)} className="btn-icon text-danger hover:bg-danger-light" title="Delete"><Trash2 size={15} /></button>
                  </div>
                </div>
                <div className="flex items-center gap-4 pt-3 border-t border-border-light">
                  <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <Package size={13} /> <span className="font-semibold text-text-primary">{count}</span> products
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <BarChart3 size={13} /> <span className="font-semibold text-primary">₹{sales.toLocaleString()}</span> sales
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Category' : 'Add Category'} size="sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label">Category Name *</label><input className="input" placeholder="e.g., Beverages" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="label">Description</label><textarea className="textarea" rows={2} placeholder="Optional description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1">{editing ? 'Update' : 'Add'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Category" message={`Delete "${deleteTarget?.name}"? Products using this category won't be affected.`} />
    </div>
  );
}
