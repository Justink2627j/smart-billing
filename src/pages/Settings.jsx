import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon, Phone, Bell, Save, ToggleLeft, ToggleRight, Shield, Clock,
  Building2, Globe, Mail, MapPin, FileText, Palette, DollarSign, Database, Upload,
  Download, RefreshCw, Sun, Moon, Check
} from 'lucide-react';
import toast from 'react-hot-toast';
import { sendTelegramMessage, validateTelegramConnection } from '../services/telegramService';

const TIMING_OPTIONS = [
  { value: 'immediately', label: 'Immediately' },
  { value: '1day', label: '1 Day Before' },
  { value: '3days', label: '3 Days Before' },
  { value: '7days', label: '7 Days Before' },
];

const REMINDER_CATEGORIES = ['Tax', 'Stock', 'Utility', 'General'];
const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
];

const TABS = [
  { key: 'company', label: 'Company Profile', icon: Building2 },
  { key: 'tax', label: 'GST & Tax', icon: FileText },
  { key: 'whatsapp', label: 'Telegram Bot', icon: Bell },
  { key: 'system', label: 'System', icon: SettingsIcon },
  { key: 'backup', label: 'Backup', icon: Database },
];

export default function SettingsPage({ settings, onSaveSettings, products, bills, customers, reminders, theme, onToggleTheme }) {
  const [activeTab, setActiveTab] = useState('company');
  const [form, setForm] = useState({
    // Company
    businessName: '', gstNumber: '', phone: '', email: '', address: '', website: '', logo: '',
    // Tax
    gstPercentage: 18, vatPercentage: 0, serviceTax: 0, enableCGST: true, enableSGST: true, enableIGST: false,
    // Telegram Bot
    telegramEnabled: true, defaultTiming: '1day',
    categories: ['Tax', 'Stock', 'Utility', 'General'],
    telegramBotToken: '', telegramChatId: '', adminTelegramUsername: '',
    // System
    currency: 'INR', invoicePrefix: 'INV', autoNumbering: true,
    enableEmailNotifications: false, enableDashboardAlerts: true,
    // Backup
    lastBackup: null, autoBackup: false,
    ...settings,
  });

  useEffect(() => {
    if (settings) {
      setForm(prev => ({
        ...prev,
        ...settings,
        adminWhatsappNumber: settings.adminWhatsappNumber || settings.defaultNumber || '',
        defaultNumber: settings.defaultNumber || settings.adminWhatsappNumber || '',
      }));
    }
  }, [settings]);

  const handleSave = async () => {
    if (activeTab === 'whatsapp') {
      if (!form.telegramBotToken?.trim() || !form.telegramChatId?.trim()) {
        toast.error('Telegram Bot Token and Chat ID are required');
        return;
      }
      const toastId = toast.loading('Connecting to Telegram Bot...');
      try {
        const result = await validateTelegramConnection({
          telegramBotToken: form.telegramBotToken,
          telegramChatId: form.telegramChatId,
        });
        if (result.success) {
          onSaveSettings(form);
          toast.success('Telegram Bot Connected Successfully', { id: toastId });
        } else {
          toast.error(`Telegram Connection Failed: ${result.error}`, { id: toastId });
        }
      } catch (err) {
        toast.error('Telegram Connection Failed', { id: toastId });
      }
      return;
    }
    onSaveSettings(form);
    toast.success('Settings saved successfully');
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setForm({ ...form, logo: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleBackup = () => {
    const data = { products, bills, customers, reminders, settings: form, exportDate: new Date().toISOString() };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sbs_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    const updated = { ...form, lastBackup: new Date().toISOString() };
    setForm(updated);
    onSaveSettings(updated);
    toast.success('Backup downloaded');
  };

  const handleRestore = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.products && data.bills) {
          // Store in localStorage for App to pick up on reload
          localStorage.setItem('sbs_restore', JSON.stringify(data));
          toast.success('Backup restored! Refreshing...');
          setTimeout(() => window.location.reload(), 1500);
        } else {
          toast.error('Invalid backup file');
        }
      } catch (err) {
        toast.error('Failed to parse backup file');
      }
    };
    reader.readAsText(file);
  };

  const toggleCategory = (cat) => {
    const cats = form.categories.includes(cat)
      ? form.categories.filter(c => c !== cat)
      : [...form.categories, cat];
    setForm({ ...form, categories: cats });
  };

  const currencySymbol = CURRENCIES.find(c => c.code === form.currency)?.symbol || '₹';

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Configure your billing system</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Tab nav */}
        <div className="lg:w-52 flex-shrink-0">
          <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
            {TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === tab.key
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-text-secondary hover:bg-background-alt hover:text-text-primary'
                }`}
              >
                <tab.icon size={17} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 min-w-0">
          {/* Company Profile */}
          {activeTab === 'company' && (
            <div className="card space-y-5">
              <h3 className="font-bold text-text-primary flex items-center gap-2"><Building2 size={18} className="text-primary" /> Company Profile</h3>
              <p className="text-xs text-text-muted -mt-3">This information appears on invoices and PDF exports.</p>

              {/* Logo */}
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-xl bg-background-alt border-2 border-dashed border-border flex items-center justify-center overflow-hidden">
                  {form.logo ? (
                    <img src={form.logo} alt="Logo" className="w-full h-full object-contain" />
                  ) : (
                    <Building2 size={28} className="text-text-muted" />
                  )}
                </div>
                <div>
                  <label className="btn-secondary text-sm cursor-pointer">
                    <Upload size={15} /> Upload Logo
                    <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                  </label>
                  <p className="text-xs text-text-muted mt-1">PNG, JPG. Max 2MB.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="label">Business Name</label><input className="input" placeholder="Your Business Name" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} /></div>
                <div><label className="label">GST Number</label><input className="input" placeholder="22AAAAA0000A1Z5" value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} /></div>
                <div><label className="label">Phone</label><div className="relative"><Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" /><input className="input pl-10" placeholder="+91 9876543210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div></div>
                <div><label className="label">Email</label><div className="relative"><Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" /><input className="input pl-10" placeholder="business@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div></div>
                <div className="sm:col-span-2"><label className="label">Address</label><div className="relative"><MapPin size={16} className="absolute left-3.5 top-3 text-text-muted" /><textarea className="textarea pl-10" rows={2} placeholder="Full business address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div></div>
                <div><label className="label">Website</label><div className="relative"><Globe size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" /><input className="input pl-10" placeholder="www.yourbusiness.com" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></div></div>
              </div>
            </div>
          )}

          {/* GST & Tax */}
          {activeTab === 'tax' && (
            <div className="card space-y-5">
              <h3 className="font-bold text-text-primary flex items-center gap-2"><FileText size={18} className="text-primary" /> GST & Tax Configuration</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div><label className="label">GST Percentage (%)</label><input type="number" className="input" value={form.gstPercentage} onChange={(e) => setForm({ ...form, gstPercentage: parseFloat(e.target.value) || 0 })} /></div>
                <div><label className="label">VAT Percentage (%)</label><input type="number" className="input" value={form.vatPercentage} onChange={(e) => setForm({ ...form, vatPercentage: parseFloat(e.target.value) || 0 })} /></div>
                <div><label className="label">Service Tax (%)</label><input type="number" className="input" value={form.serviceTax} onChange={(e) => setForm({ ...form, serviceTax: parseFloat(e.target.value) || 0 })} /></div>
              </div>
              <div>
                <label className="label mb-3">Tax Components in Invoice</label>
                <div className="flex flex-wrap gap-3">
                  {['CGST', 'SGST', 'IGST'].map(tax => {
                    const key = `enable${tax}`;
                    return (
                      <button
                        key={tax}
                        onClick={() => setForm({ ...form, [key]: !form[key] })}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-medium cursor-pointer transition-all ${
                          form[key] ? 'border-primary bg-primary-50 text-primary' : 'border-border text-text-secondary hover:border-primary/30'
                        }`}
                      >
                        {form[key] && <Check size={14} />} {tax}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="bg-background rounded-lg p-4 text-sm">
                <p className="font-semibold text-text-primary mb-2">Tax Preview (on ₹1000 product)</p>
                <div className="space-y-1 text-text-secondary">
                  {form.enableCGST && <div className="flex justify-between"><span>CGST ({form.gstPercentage / 2}%)</span><span>₹{(1000 * form.gstPercentage / 200).toFixed(2)}</span></div>}
                  {form.enableSGST && <div className="flex justify-between"><span>SGST ({form.gstPercentage / 2}%)</span><span>₹{(1000 * form.gstPercentage / 200).toFixed(2)}</span></div>}
                  {form.enableIGST && <div className="flex justify-between"><span>IGST ({form.gstPercentage}%)</span><span>₹{(1000 * form.gstPercentage / 100).toFixed(2)}</span></div>}
                  {form.vatPercentage > 0 && <div className="flex justify-between"><span>VAT ({form.vatPercentage}%)</span><span>₹{(1000 * form.vatPercentage / 100).toFixed(2)}</span></div>}
                </div>
              </div>
            </div>
          )}

          {/* Telegram Bot */}
          {activeTab === 'whatsapp' && (
            <div className="space-y-5">
              <div className="card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center"><Bell size={20} className="text-primary" /></div>
                    <div><h3 className="font-semibold text-text-primary">Telegram Notifications</h3><p className="text-xs text-text-secondary">Enable automated Telegram Bot notifications for stock alerts</p></div>
                  </div>
                  <button onClick={() => setForm({ ...form, telegramEnabled: !form.telegramEnabled })} className="cursor-pointer p-1">
                    {form.telegramEnabled ? <ToggleRight size={36} className="text-success" /> : <ToggleLeft size={36} className="text-text-muted" />}
                  </button>
                </div>
              </div>
              <div className="card space-y-4">
                <div><label className="label mb-3">Notification Timing</label><div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{TIMING_OPTIONS.map(opt => (<button key={opt.value} onClick={() => setForm({ ...form, defaultTiming: opt.value })} className={`p-3 rounded-xl border-2 text-sm font-medium text-center transition-all cursor-pointer ${form.defaultTiming === opt.value ? 'border-primary bg-primary-50 text-primary' : 'border-border text-text-secondary hover:border-primary/30'}`}>{opt.label}</button>))}</div></div>
                <div><label className="label mb-3">Notify Categories</label><div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{REMINDER_CATEGORIES.map(cat => (<button key={cat} onClick={() => toggleCategory(cat)} className={`p-3 rounded-xl border-2 text-sm font-medium text-center transition-all cursor-pointer ${form.categories.includes(cat) ? 'border-primary bg-primary-50 text-primary' : 'border-border text-text-secondary hover:border-primary/30'}`}>{form.categories.includes(cat) ? '✓ ' : ''}{cat}</button>))}</div></div>
              </div>
              <div className="card space-y-4">
                <h3 className="font-semibold text-text-primary flex items-center gap-2"><Shield size={18} className="text-primary" /> Telegram Bot Configuration</h3>
                <p className="text-xs text-text-muted -mt-2">Leave empty for demo mode (notifications logged to console).</p>
                <div className="space-y-3 max-w-md">
                  <div><label className="label">Telegram Bot Token</label><input className="input" type="password" placeholder="123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11" value={form.telegramBotToken} onChange={(e) => setForm({ ...form, telegramBotToken: e.target.value })} /></div>
                  <div><label className="label">Telegram Chat ID</label><input className="input" placeholder="e.g. -1001234567890 or your user ID" value={form.telegramChatId} onChange={(e) => setForm({ ...form, telegramChatId: e.target.value })} /></div>
                  <div><label className="label">Admin Telegram Username</label><input className="input" placeholder="@yourusername" value={form.adminTelegramUsername} onChange={(e) => setForm({ ...form, adminTelegramUsername: e.target.value })} /></div>
                  <div className="pt-2 flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!form.telegramBotToken?.trim() || !form.telegramChatId?.trim()) {
                          toast.error('Telegram Bot Token and Chat ID are required');
                          return;
                        }
                        const toastId = toast.loading('Sending test notification...');
                        try {
                          const result = await sendTelegramMessage(
                            '✅ Telegram Bot Connected Successfully\n\nSmart Billing System',
                            { telegramBotToken: form.telegramBotToken, telegramChatId: form.telegramChatId }
                          );
                          if (result.success) {
                            toast.success('Test Notification Sent Successfully!', { id: toastId });
                          } else {
                            toast.error(`Telegram Delivery Failed: ${result.error}`, { id: toastId });
                          }
                        } catch (err) {
                          toast.error('Telegram Delivery Failed', { id: toastId });
                        }
                      }}
                      className="btn-secondary w-full sm:w-auto"
                    >
                      Send Test Notification
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* System */}
          {activeTab === 'system' && (
            <div className="space-y-5">
              <div className="card">
                <h3 className="font-bold text-text-primary flex items-center gap-2 mb-4"><Palette size={18} className="text-primary" /> Appearance</h3>
                <div className="flex gap-3">
                  <button onClick={() => onToggleTheme?.('light')} className={`flex items-center gap-2 px-5 py-3 rounded-xl border-2 cursor-pointer transition-all ${theme !== 'dark' ? 'border-primary bg-primary-50 text-primary' : 'border-border text-text-secondary hover:border-primary/30'}`}><Sun size={18} /> Light Mode</button>
                  <button onClick={() => onToggleTheme?.('dark')} className={`flex items-center gap-2 px-5 py-3 rounded-xl border-2 cursor-pointer transition-all ${theme === 'dark' ? 'border-primary bg-primary-50 text-primary' : 'border-border text-text-secondary hover:border-primary/30'}`}><Moon size={18} /> Dark Mode</button>
                </div>
              </div>
              <div className="card space-y-4">
                <h3 className="font-bold text-text-primary flex items-center gap-2"><DollarSign size={18} className="text-primary" /> Currency & Invoice</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div><label className="label">Currency</label><select className="select" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>{CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.symbol} {c.code} — {c.name}</option>)}</select></div>
                  <div><label className="label">Invoice Prefix</label><input className="input" placeholder="INV" value={form.invoicePrefix} onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })} /></div>
                  <div className="flex items-end">
                    <button onClick={() => setForm({ ...form, autoNumbering: !form.autoNumbering })} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-medium cursor-pointer transition-all w-full justify-center ${form.autoNumbering ? 'border-primary bg-primary-50 text-primary' : 'border-border text-text-secondary'}`}>
                      {form.autoNumbering ? <ToggleRight size={20} /> : <ToggleLeft size={20} />} Auto Numbering
                    </button>
                  </div>
                </div>
              </div>
              <div className="card">
                <h3 className="font-bold text-text-primary flex items-center gap-2 mb-4"><Bell size={18} className="text-primary" /> Notification Channels</h3>
                <div className="space-y-3">
                  {[
                    { key: 'whatsappEnabled', label: 'WhatsApp Notifications', desc: 'Send reminders via WhatsApp' },
                    { key: 'enableEmailNotifications', label: 'Email Notifications', desc: 'Send reminders via email' },
                    { key: 'enableDashboardAlerts', label: 'Dashboard Alerts', desc: 'Show alerts on dashboard' },
                  ].map(opt => (
                    <div key={opt.key} className="flex items-center justify-between p-3 rounded-lg bg-background">
                      <div><p className="text-sm font-medium text-text-primary">{opt.label}</p><p className="text-xs text-text-muted">{opt.desc}</p></div>
                      <button onClick={() => setForm({ ...form, [opt.key]: !form[opt.key] })} className="cursor-pointer p-1">
                        {form[opt.key] ? <ToggleRight size={30} className="text-success" /> : <ToggleLeft size={30} className="text-text-muted" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Backup */}
          {activeTab === 'backup' && (
            <div className="space-y-5">
              <div className="card">
                <h3 className="font-bold text-text-primary flex items-center gap-2 mb-4"><Database size={18} className="text-primary" /> Backup & Restore</h3>
                {form.lastBackup && (
                  <div className="bg-success-light text-green-800 px-4 py-2 rounded-lg text-sm mb-4 flex items-center gap-2">
                    <Check size={16} /> Last backup: {new Date(form.lastBackup).toLocaleString()}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button onClick={handleBackup} className="btn-primary py-4 flex-col gap-1">
                    <Download size={22} />
                    <span className="font-semibold">Download Backup</span>
                    <span className="text-xs text-white/70">JSON file with all data</span>
                  </button>
                  <label className="btn-secondary py-4 flex-col gap-1 cursor-pointer">
                    <Upload size={22} />
                    <span className="font-semibold">Restore Backup</span>
                    <span className="text-xs text-text-muted">Upload a backup file</span>
                    <input type="file" accept=".json" className="hidden" onChange={handleRestore} />
                  </label>
                </div>
              </div>
              <div className="card">
                <div className="flex items-center justify-between">
                  <div><h3 className="font-semibold text-text-primary">Auto Backup</h3><p className="text-xs text-text-secondary">Automatically backup data daily</p></div>
                  <button onClick={() => setForm({ ...form, autoBackup: !form.autoBackup })} className="cursor-pointer p-1">
                    {form.autoBackup ? <ToggleRight size={36} className="text-success" /> : <ToggleLeft size={36} className="text-text-muted" />}
                  </button>
                </div>
              </div>
              <div className="card">
                <h3 className="font-semibold text-text-primary mb-3">Backup Includes</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {[
                    { label: 'Products', count: products?.length || 0 },
                    { label: 'Bills', count: bills?.length || 0 },
                    { label: 'Customers', count: customers?.length || 0 },
                    { label: 'Reminders', count: reminders?.length || 0 },
                  ].map(item => (
                    <div key={item.label} className="flex items-center justify-between p-2.5 rounded-lg bg-background">
                      <span className="text-text-secondary">{item.label}</span>
                      <span className="font-semibold text-text-primary">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Save button */}
          <div className="flex justify-end mt-6">
            <button onClick={handleSave} className="btn-primary px-8"><Save size={18} /> Save Settings</button>
          </div>
        </div>
      </div>
    </div>
  );
}
