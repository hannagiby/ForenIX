import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCheck,
  RefreshCw,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';

function getNotificationIcon(item) {
  if (item.severity === 'critical' && item.category === 'security') return ShieldAlert;
  if (item.category === 'system') return Activity;
  if (item.severity === 'warning') return AlertTriangle;
  return UserCheck;
}

export default function ItNotificationBell({
  notifications,
  unreadCount,
  loading,
  onRefresh,
  onMarkRead,
  onMarkAllRead,
  onNavigate,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next && onRefresh) {
      onRefresh();
    }
  };

  const handleItemClick = (item) => {
    if (!item.isRead && onMarkRead) {
      onMarkRead(item.id);
    }
    if (onNavigate) {
      if (item.category === 'system') {
        onNavigate('System Monitoring');
      } else if (item.category === 'user_admin') {
        onNavigate('User Management');
      }
    }
    setOpen(false);
  };

  return (
    <div className="it-notif-wrap" ref={containerRef}>
      <button
        type="button"
        className={`icon-btn notification ${open ? 'active' : ''}`}
        onClick={handleToggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="IT Security and System Notifications"
        title="Security & System Alerts"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="it-notif-badge">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="it-notif-popover"
          role="dialog"
          aria-label="Police IT Officer alerts"
        >
          <div className="it-notif-head">
            <div>
              <b>Security &amp; System Alerts</b>
              <small>
                {unreadCount > 0
                  ? `${unreadCount} unread alert${unreadCount === 1 ? '' : 's'}`
                  : 'All caught up'}
              </small>
            </div>
            <div className="it-notif-head-actions">
              <button
                type="button"
                className="icon-btn"
                onClick={onRefresh}
                disabled={loading}
                aria-label="Refresh alerts"
                title="Refresh alerts"
              >
                <RefreshCw size={14} className={loading ? 'spin' : ''} />
              </button>
              {unreadCount > 0 && (
                <button
                  type="button"
                  className="text-btn"
                  onClick={onMarkAllRead}
                  title="Mark all as read"
                >
                  <CheckCheck size={13} />
                  Mark all read
                </button>
              )}
            </div>
          </div>

          <div className="it-notif-list">
            {notifications.length === 0 ? (
              <div className="it-notif-empty">
                <Bell size={20} />
                <b>No alerts recorded</b>
                <span>
                  Failed login bursts, inactive login blocks, user/role updates, rate-limit
                  triggers, and service health alerts will appear here.
                </span>
              </div>
            ) : (
              notifications.map((item) => {
                const Icon = getNotificationIcon(item);
                return (
                  <button
                    type="button"
                    key={item.id}
                    className={`it-notif-item ${!item.isRead ? 'unread' : ''} sev-${item.severity}`}
                    onClick={() => handleItemClick(item)}
                  >
                    <div className={`it-notif-icon sev-${item.severity}`}>
                      <Icon size={15} />
                    </div>
                    <div className="it-notif-copy">
                      <div className="it-notif-title-row">
                        <b>{item.title}</b>
                        {!item.isRead && <span className="it-notif-unread-dot" />}
                      </div>
                      <p>{item.message}</p>
                      <small>{item.timeLabel}</small>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
