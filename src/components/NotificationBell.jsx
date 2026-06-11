import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export default function NotificationBell({ reminders = [], stockAlerts = [] }) {
  const [open, setOpen] = useState(false);

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  // 1. Process active reminders
  const activeReminders = reminders
    .filter((r) => {
      if (r.status === 'completed') return false;
      const due = new Date(r.dueDate);
      due.setHours(0, 0, 0, 0);
      return due <= now || r.status === 'overdue';
    })
    .map((r) => ({
      id: r.id,
      type: 'reminder',
      title: r.title,
      desc: `Due: ${new Date(r.dueDate).toLocaleDateString()}`,
      time: r.dueDate,
      priority: r.status === 'overdue' ? 'danger' : 'warning',
    }));

  // 2. Process stock alerts
  const activeAlerts = stockAlerts.map((alert) => {
    let priority = 'warning';
    if (alert.alertType === 'Out Of Stock' || alert.alertType === 'Critical Stock') {
      priority = 'danger';
    }
    return {
      id: alert.id || `alert_${alert.sentAt}`,
      type: 'stockAlert',
      title: `${alert.alertType}: ${alert.productName}`,
      desc: `Stock is ${alert.currentStock} (Min: ${alert.threshold})`,
      time: alert.sentAt,
      priority: priority,
    };
  });

  // 3. Combine and sort notifications (latest first)
  const combinedNotifications = [...activeReminders, ...activeAlerts].sort(
    (a, b) => new Date(b.time) - new Date(a.time)
  );

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg text-text-secondary hover:bg-background-alt hover:text-text-primary transition-colors cursor-pointer"
      >
        <Bell size={20} />
        {combinedNotifications.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-danger text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full min-w-4 text-center border border-secondary shadow-sm">
            {combinedNotifications.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-2 w-85 bg-secondary rounded-xl shadow-lg border border-border z-50 overflow-hidden animate-fadeIn">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-background-alt/50">
            <h3 className="font-semibold text-sm text-text-primary">Notifications</h3>
            {combinedNotifications.length > 0 && (
              <span className="bg-danger text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {combinedNotifications.length} New
              </span>
            )}
          </div>

          <div className="max-h-[350px] overflow-y-auto">
            {combinedNotifications.length === 0 ? (
              <div className="py-8 text-center text-text-muted">
                <Bell size={24} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">You're all caught up!</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {combinedNotifications.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 hover:bg-background-alt transition-colors flex gap-3"
                  >
                    <div
                      className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                        n.priority === 'danger' ? 'bg-danger' : 'bg-warning'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary leading-tight mb-1">
                        {n.title}
                      </p>
                      <p className="text-xs text-text-secondary mb-1">
                        {n.desc}
                      </p>
                      <p className="text-[10px] text-text-muted font-medium">
                        {new Date(n.time).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-2 border-t border-border text-center bg-background-alt/50">
            <NavLink
              to="/reminders"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-primary hover:text-primary-hover"
            >
              View All Reminders
            </NavLink>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
      )}
    </div>
  );
}
