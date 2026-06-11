import React, { useState } from 'react';
import { Plus, Edit2, Check, Search, Calendar, Phone, Repeat, GripVertical } from 'lucide-react';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';

const CATEGORIES = ['Tax', 'Stock', 'Utility', 'General'];
const PRIORITIES = ['high', 'medium', 'low'];

const emptyReminder = {
  title: '', description: '', dueDate: '', reminderTime: '09:00',
  priority: 'medium', category: 'General', whatsappNumber: '', status: 'pending', recurrence: 'none'
};

export default function Reminders({ reminders, onAdd, onUpdate, settings }) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [form, setForm] = useState(emptyReminder);

  const filtered = reminders.filter((r) => !search || r.title.toLowerCase().includes(search.toLowerCase()));

  // Determine Kanban columns
  const now = new Date();
  now.setHours(0,0,0,0);

  const getCol = (r) => {
    if (r.status === 'completed') return 'completed';
    const due = new Date(r.dueDate); due.setHours(0,0,0,0);
    if (due < now || r.status === 'overdue') return 'overdue';
    if (due.getTime() === now.getTime()) return 'today';
    return 'upcoming';
  };

  const columns = {
    overdue: { title: 'Overdue', color: 'border-danger bg-danger-light text-danger', items: filtered.filter(r => getCol(r) === 'overdue') },
    today: { title: 'Today', color: 'border-warning bg-warning-light text-warning', items: filtered.filter(r => getCol(r) === 'today') },
    upcoming: { title: 'Upcoming', color: 'border-info bg-info-light text-info', items: filtered.filter(r => getCol(r) === 'upcoming') },
    completed: { title: 'Completed', color: 'border-success bg-success-light text-success', items: filtered.filter(r => getCol(r) === 'completed') },
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.dueDate) { toast.error('Required fields missing'); return; }
    if (editingReminder) { onUpdate({ ...editingReminder, ...form }); toast.success('Updated'); }
    else { onAdd({ ...form, createdAt: new Date().toISOString() }); toast.success('Added'); }
    setModalOpen(false);
  };

  const markComplete = (r) => {
    onUpdate({ ...r, status: 'completed' });
    toast.success('Completed!');
  };

  const openAdd = () => { setEditingReminder(null); setForm({ ...emptyReminder, whatsappNumber: settings?.defaultNumber || '' }); setModalOpen(true); };
  const openEdit = (r) => { setEditingReminder(r); setForm({ ...r }); setModalOpen(true); };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 flex-shrink-0">
        <div>
          <h1 className="page-title">Reminders Kanban</h1>
          <p className="page-subtitle">Manage tasks visually across stages</p>
        </div>
        <div className="flex gap-3">
          <div className="relative w-64">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input type="text" placeholder="Search tasks..." className="input pl-10 bg-secondary" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <button onClick={openAdd} className="btn-primary shadow-lg shadow-primary/30"><Plus size={18} /> Add Task</button>
        </div>
      </div>

      <div className="kanban-board flex-1">
        {Object.entries(columns).map(([key, col]) => (
          <div key={key} className="kanban-col border border-border shadow-sm">
            <div className="flex items-center justify-between mb-4 px-1">
              <h3 className="font-bold font-display text-[15px] flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full border-2 ${col.color}`}></div>
                {col.title}
              </h3>
              <Badge variant="gray">{col.items.length}</Badge>
            </div>
            
            <div className="flex flex-col gap-3 overflow-y-auto pr-1 pb-4">
              {col.items.map(r => (
                <div key={r.id} className="bg-secondary rounded-xl p-4 shadow-sm border border-border hover:shadow-md hover:border-primary/40 transition-all group">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-sm text-text-primary leading-tight pr-2">{r.title}</h4>
                    <button onClick={() => openEdit(r)} className="opacity-0 group-hover:opacity-100 transition-opacity text-text-muted hover:text-primary"><Edit2 size={14} /></button>
                  </div>
                  {r.description && <p className="text-xs text-text-secondary line-clamp-2 mb-3">{r.description}</p>}
                  
                  <div className="flex flex-wrap gap-2 mb-3">
                    <Badge variant={r.priority}>{r.priority}</Badge>
                    {r.category && <Badge variant="gray">{r.category}</Badge>}
                    {r.recurrence !== 'none' && <Badge variant="info"><Repeat size={10} className="inline mr-1"/>{r.recurrence}</Badge>}
                  </div>
                  
                  <div className="flex items-center justify-between pt-3 border-t border-border mt-auto">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-text-secondary">
                      <Calendar size={13} /> {new Date(r.dueDate).toLocaleDateString()}
                    </div>
                    {key !== 'completed' && (
                      <button onClick={() => markComplete(r)} className="bg-background hover:bg-success-light text-text-muted hover:text-success p-1.5 rounded-md transition-colors">
                        <Check size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {col.items.length === 0 && (
                <div className="border-2 border-dashed border-border rounded-xl p-6 text-center text-text-muted text-sm">
                  No {key} tasks
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingReminder ? 'Edit Task' : 'Add Task'} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label">Title *</label><input className="input" placeholder="Task name..." value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div><label className="label">Description</label><textarea className="textarea" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Due Date *</label><input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></div>
            <div><label className="label">Priority</label><select className="select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>{PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}</select></div>
            <div><label className="label">Category</label><select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            <div><label className="label">Recurrence</label><select className="select" value={form.recurrence} onChange={(e) => setForm({ ...form, recurrence: e.target.value })}><option value="none">None</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-border mt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary px-6">Cancel</button>
            <button type="submit" className="btn-primary px-8">Save Task</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
