import React, { useState, useEffect } from 'react';
import {
  Package, Plus, Search, Edit2, Trash2, Eye, X, AlertTriangle, ScanBarcode
} from 'lucide-react';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import Drawer from '../components/Drawer';
import toast from 'react-hot-toast';

const emptyProduct = {
  name: '', keyword: '', category: '', price: '', tax: '', stock: '', description: '', barcode: '',
  minimumStockThreshold: 10, lowStockAlertEnabled: true, lastAlertSent: null, alertStatus: 'normal'
};

export default function Products({ products, categories, onAdd, onUpdate, onDelete, onAddActivity, onAddStockHistory }) {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewDrawer, setViewDrawer] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  // Simulate loading state for skeleton demo
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  const categoryNames = (categories || []).map(c => c.name);

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.keyword.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode || '').includes(search);
    const matchCategory = filterCategory === 'All' || p.category === filterCategory;
    return matchSearch && matchCategory;
  });

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.keyword.trim()) e.keyword = 'Required';
    if (!form.price || form.price <= 0) e.price = 'Required';
    if (form.stock === '' || form.stock < 0) e.stock = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const generateBarcode = () => {
    setForm({ ...form, barcode: 'SBS' + Date.now().toString().slice(-9) });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const productData = {
      ...form,
      price: parseFloat(form.price),
      tax: parseFloat(form.tax) || 0,
      stock: parseInt(form.stock),
      minimumStockThreshold: form.minimumStockThreshold !== undefined ? parseInt(form.minimumStockThreshold) : 10,
      lowStockAlertEnabled: form.lowStockAlertEnabled !== undefined ? form.lowStockAlertEnabled : true,
      createdAt: editingProduct?.createdAt || new Date().toISOString()
    };
    if (editingProduct) {
      onUpdate({ ...editingProduct, ...productData });
      toast.success('Product updated');
    } else {
      onAdd(productData);
      toast.success('Product added');
    }
    closeModal();
  };

  const openAdd = () => {
    setEditingProduct(null);
    setForm({ ...emptyProduct, category: categoryNames[0] || 'Beverages' });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    setForm({
      ...emptyProduct,
      ...product,
      minimumStockThreshold: product.minimumStockThreshold !== undefined ? product.minimumStockThreshold : 10,
      lowStockAlertEnabled: product.lowStockAlertEnabled !== undefined ? product.lowStockAlertEnabled : true,
    });
    setErrors({});
    setModalOpen(true);
  };

  const closeModal = () => { setModalOpen(false); setEditingProduct(null); setForm(emptyProduct); setErrors({}); };
  const handleDelete = () => { if (deleteTarget) { onDelete(deleteTarget.id); toast.success('Product deleted'); setDeleteTarget(null); } };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="page-header">
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">Manage your product inventory</p>
        </div>
        <button onClick={openAdd} className="btn-primary shadow-lg shadow-primary/30"><Plus size={18} /> Add Product</button>
      </div>

      {/* Filters & Search */}
      <div className="bg-secondary p-4 rounded-xl shadow-sm border border-border flex flex-col lg:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
          <input type="text" placeholder="Search products..." className="input pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
          <button onClick={() => setFilterCategory('All')} className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filterCategory === 'All' ? 'bg-text-primary text-white' : 'bg-background hover:bg-border text-text-secondary'}`}>All</button>
          {categoryNames.map(c => (
            <button key={c} onClick={() => setFilterCategory(c)} className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filterCategory === c ? 'bg-text-primary text-white' : 'bg-background hover:bg-border text-text-secondary'}`}>{c}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="p-6"><Skeleton type="table" count={5} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={Package} title="No products found" message={search ? 'Try adjusting your filters.' : 'Your inventory is empty.'} action={!search && <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Product</button>} />
        ) : (
          <div className="table-container border-0 rounded-none max-h-[600px]">
            <table className="table">
              <thead className="bg-background-alt/80 backdrop-blur-sm z-10 sticky top-0">
                <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th className="text-right">Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary font-bold"><Package size={18} /></div>
                        <div>
                          <p className="font-semibold text-text-primary">{p.name}</p>
                          <div className="flex gap-2 mt-1">
                            <code className="text-[10px] bg-background px-1.5 py-0.5 rounded text-text-secondary font-mono">{p.keyword}</code>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td><span className="text-sm font-medium text-text-secondary bg-background px-2.5 py-1 rounded-md">{p.category}</span></td>
                    <td className="font-bold text-text-primary">₹{(p.price || 0).toLocaleString()}</td>
                    <td>
                      <div className="flex items-center gap-2 font-medium">
                        {p.stock} {p.stock < 10 && <AlertTriangle size={14} className="text-warning" />}
                      </div>
                    </td>
                    <td><Badge variant={p.stock > 0 ? 'success' : 'danger'} dot>{p.stock > 0 ? 'In Stock' : 'Out of Stock'}</Badge></td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setViewDrawer(p)} className="btn-icon" title="View"><Eye size={16} /></button>
                        <button onClick={() => openEdit(p)} className="btn-icon" title="Edit"><Edit2 size={16} /></button>
                        <button onClick={() => setDeleteTarget(p)} className="btn-icon text-danger hover:bg-danger-light hover:text-danger"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={closeModal} title={editingProduct ? 'Edit Product' : 'Add Product'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div><label className="label">Product Name *</label><input className={`input ${errors.name ? 'border-danger' : ''}`} placeholder="Coca Cola 500ml" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className="label">Keyword *</label><input className={`input ${errors.keyword ? 'border-danger' : ''}`} placeholder="coke" value={form.keyword} onChange={(e) => setForm({ ...form, keyword: e.target.value })} /></div>
            <div><label className="label">Category</label><select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categoryNames.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            <div><label className="label">Price (₹) *</label><input type="number" step="0.01" className={`input ${errors.price ? 'border-danger' : ''}`} placeholder="0.00" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
            <div><label className="label">Tax (%)</label><input type="number" step="0.01" className="input" placeholder="0" value={form.tax} onChange={(e) => setForm({ ...form, tax: e.target.value })} /></div>
            <div><label className="label">Stock *</label><input type="number" className={`input ${errors.stock ? 'border-danger' : ''}`} placeholder="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div>
            <div><label className="label">Min Stock Threshold</label><input type="number" className="input" placeholder="10" value={form.minimumStockThreshold !== undefined ? form.minimumStockThreshold : 10} onChange={(e) => setForm({ ...form, minimumStockThreshold: parseInt(e.target.value) !== undefined ? parseInt(e.target.value) : 10 })} /></div>
            <div className="flex items-center gap-2.5 pt-5"><input type="checkbox" id="lowStockAlertEnabled" checked={form.lowStockAlertEnabled !== undefined ? form.lowStockAlertEnabled : true} onChange={(e) => setForm({ ...form, lowStockAlertEnabled: e.target.checked })} className="w-4 h-4 rounded border-border text-primary focus:ring-primary" /><label htmlFor="lowStockAlertEnabled" className="text-sm font-medium text-text-secondary cursor-pointer select-none">Enable Low Stock Alerts</label></div>
            <div className="sm:col-span-2">
              <label className="label">Barcode</label>
              <div className="flex gap-2">
                <input className="input flex-1 font-mono" placeholder="Scan or enter barcode" value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} />
                <button type="button" onClick={generateBarcode} className="btn-secondary whitespace-nowrap"><ScanBarcode size={16} /> Generate</button>
              </div>
            </div>
          </div>
          <div><label className="label">Description</label><textarea className="textarea" rows={2} placeholder="Optional details..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <button type="button" onClick={closeModal} className="btn-secondary px-6">Cancel</button>
            <button type="submit" className="btn-primary px-8">{editingProduct ? 'Update Product' : 'Save Product'}</button>
          </div>
        </form>
      </Modal>

      {/* View Drawer */}
      <Drawer isOpen={!!viewDrawer} onClose={() => setViewDrawer(null)} title="Product Details">
        {viewDrawer && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 bg-secondary p-4 rounded-xl border border-border shadow-sm">
              <div className="w-16 h-16 rounded-xl bg-primary-50 flex items-center justify-center text-primary"><Package size={28} /></div>
              <div>
                <h3 className="text-xl font-bold font-display text-text-primary">{viewDrawer.name}</h3>
                <Badge variant={viewDrawer.stock > 0 ? 'success' : 'danger'} dot>{viewDrawer.stock > 0 ? 'In Stock' : 'Out of Stock'}</Badge>
              </div>
            </div>
            
            <div className="bg-secondary p-5 rounded-xl border border-border shadow-sm space-y-4">
              <h4 className="font-semibold text-text-primary border-b border-border pb-2 mb-4">Information</h4>
              <div className="grid grid-cols-2 gap-y-4">
                <div><p className="text-xs text-text-muted mb-1">Keyword</p><code className="text-sm font-semibold bg-background-alt px-2 py-1 rounded">{viewDrawer.keyword}</code></div>
                <div><p className="text-xs text-text-muted mb-1">Category</p><p className="font-medium text-sm">{viewDrawer.category}</p></div>
                <div><p className="text-xs text-text-muted mb-1">Price</p><p className="font-bold text-lg text-primary">₹{(viewDrawer.price || 0).toLocaleString()}</p></div>
                <div><p className="text-xs text-text-muted mb-1">Stock Level</p><p className="font-bold text-lg">{viewDrawer.stock}</p></div>
                <div><p className="text-xs text-text-muted mb-1">Min Threshold</p><p className="font-medium text-sm">{viewDrawer.minimumStockThreshold !== undefined ? viewDrawer.minimumStockThreshold : 10}</p></div>
                <div><p className="text-xs text-text-muted mb-1">Alerts Enabled</p><p className="font-medium text-sm">{(viewDrawer.lowStockAlertEnabled !== undefined ? viewDrawer.lowStockAlertEnabled : true) ? 'Yes' : 'No'}</p></div>
                {viewDrawer.barcode && <div className="col-span-2"><p className="text-xs text-text-muted mb-1">Barcode</p><p className="font-mono text-sm tracking-widest">{viewDrawer.barcode}</p></div>}
              </div>
            </div>
            {viewDrawer.description && (
              <div className="bg-secondary p-5 rounded-xl border border-border shadow-sm">
                <h4 className="font-semibold text-text-primary mb-2">Description</h4>
                <p className="text-sm text-text-secondary leading-relaxed">{viewDrawer.description}</p>
              </div>
            )}
          </div>
        )}
      </Drawer>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Product" message={`Are you sure you want to delete "${deleteTarget?.name}"?`} />
    </div>
  );
}
