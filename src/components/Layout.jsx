import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, Receipt, History, Bell as BellIcon,
  BarChart3, Settings, Menu, ChevronLeft, MessageSquare,
  Users, FolderOpen, Download, Activity, Boxes, Search,
  Sun, Moon, User
} from 'lucide-react';
import NotificationBell from './NotificationBell';

const NAV_GROUPS = [
  {
    title: 'Main',
    items: [
      { path: '/', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/billing', label: 'Billing', icon: Receipt },
      { path: '/products', label: 'Products', icon: Package },
    ]
  },
  {
    title: 'Management',
    items: [
      { path: '/customers', label: 'Customers', icon: Users },
      { path: '/categories', label: 'Categories', icon: FolderOpen },
      { path: '/stock-history', label: 'Inventory', icon: Boxes },
    ]
  },
  {
    title: 'Operations',
    items: [
      { path: '/reminders', label: 'Reminders', icon: BellIcon },
      { path: '/reports', label: 'Reports', icon: BarChart3 },
      { path: '/history', label: 'Bill History', icon: History },
    ]
  },
  {
    title: 'Settings',
    items: [
      { path: '/settings', label: 'System Settings', icon: Settings },
    ]
  }
];

export default function Layout({ reminders = [], stockAlerts = [] }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [theme, setTheme] = useState(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  const location = useLocation();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => { setSidebarOpen(false); }, [location]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.classList.toggle('dark');
    // Note: To persist this, we should really update App's state, but this works for demo
    const settings = JSON.parse(localStorage.getItem('sbs_settings') || '{}');
    localStorage.setItem('sbs_settings', JSON.stringify({ ...settings, theme: newTheme }));
  };

  const formatDate = (d) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="min-h-screen bg-background flex">
      {sidebarOpen && <div className="fixed inset-0 bg-black/40 z-40 lg:hidden transition-opacity" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed top-0 left-0 h-full bg-secondary border-r border-border z-50 flex flex-col transition-all duration-300 ease-in-out ${collapsed ? 'w-[72px]' : 'w-[260px]'} ${sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'} lg:translate-x-0`}>
        <div className={`flex items-center h-16 px-4 border-b border-border ${collapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center flex-shrink-0 shadow-sm">
            <Receipt size={18} />
          </div>
          {!collapsed && (
            <div className="animate-fadeIn">
              <h1 className="text-text-primary font-bold text-sm leading-tight tracking-tight">Smart Billing</h1>
            </div>
          )}
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_GROUPS.map((group, groupIdx) => (
            <div key={group.title} className={groupIdx > 0 ? 'mt-4' : ''}>
              {!collapsed && <div className="sidebar-group-title">{group.title}</div>}
              {group.items.map((item) => (
                <NavLink key={item.path} to={item.path} end={item.path === '/'}
                  className={({ isActive }) => isActive ? 'sidebar-link-active' : 'sidebar-link'}
                  title={collapsed ? item.label : undefined}>
                  {({ isActive }) => (
                    <>
                      <item.icon size={18} className={isActive ? 'text-primary' : 'text-text-muted'} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="hidden lg:flex px-3 py-3 border-t border-border bg-background-alt/50">
          <button onClick={() => setCollapsed(!collapsed)} className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-border transition-colors cursor-pointer">
            <ChevronLeft size={16} className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
            {!collapsed && <span className="text-xs font-medium">Collapse</span>}
          </button>
        </div>
      </aside>

      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${collapsed ? 'lg:ml-[72px]' : 'lg:ml-[260px]'}`}>
        <header className="sticky top-0 z-30 h-16 bg-secondary/80 backdrop-blur-md border-b border-border flex items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-4 flex-1">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg text-text-secondary hover:bg-background-alt transition-colors cursor-pointer"><Menu size={20} /></button>
            <div className="hidden sm:flex items-center relative max-w-md w-full">
              <Search size={16} className="absolute left-3 text-text-muted" />
              <input type="text" placeholder="Search globally (Ctrl+K)..." className="w-full bg-background border border-border rounded-lg pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-text-muted" />
            </div>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-5">
            <span className="hidden md:block text-text-secondary text-[13px] font-medium tracking-tight bg-background-alt px-3 py-1 rounded-full border border-border">{formatDate(currentTime)}</span>
            <div className="flex items-center gap-1 sm:gap-2">
              <button onClick={toggleTheme} className="btn-icon" title="Toggle Theme">
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <NotificationBell reminders={reminders} stockAlerts={stockAlerts} />
              <div className="w-px h-5 bg-border mx-1" />
              <button className="flex items-center gap-2 hover:bg-background-alt p-1.5 rounded-lg transition-colors cursor-pointer">
                <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center text-primary font-bold text-xs"><User size={14} /></div>
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8 overflow-auto"><Outlet /></main>
      </div>
    </div>
  );
}
