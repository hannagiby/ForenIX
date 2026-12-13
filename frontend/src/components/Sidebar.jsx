import React from 'react';
import {
  Activity,
  ChevronDown,
  ChevronLeft,
  LayoutDashboard,
  LogOut,
  ScrollText,
  Settings,
  Shield,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';

const NAV_GROUPS = [
  ['Overview', [['Dashboard', LayoutDashboard]]],
  [
    'Administration',
    [
      ['User Management', Users],
      ['Role Management', UserCog],
    ],
  ],
  [
    'System & Security',
    [
      ['System Monitoring', Activity],
      ['Audit Logs', ScrollText],
      ['Settings', Settings],
    ],
  ],
];

export default function Sidebar({
  page,
  onSelectPage,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  onLogout,
  auditCount,
}) {
  return (
    <aside
      className={`sidebar ${mobileOpen ? 'mobile-show' : ''} ${collapsed ? 'is-collapsed' : ''}`.trim()}
    >
      <div className="side-brand">
        <div className="brand-mark">
          <Shield size={22} />
        </div>
        {!collapsed && (
          <div>
            <b>ForenIX</b>
            <small>IT ADMINISTRATION</small>
          </div>
        )}
        <button
          type="button"
          className="side-close"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>

      <div className="workspace">
        <span className="workspace-dot" />
        {!collapsed && (
          <>
            <span>Police IT Officer Module</span>
            <ChevronDown size={13} />
          </>
        )}
      </div>

      <nav aria-label="Police IT Officer navigation">
        {NAV_GROUPS.map(([group, items]) => (
          <div className="nav-group" key={group}>
            {!collapsed && <div className="nav-label">{group}</div>}
            {items.map(([name, Icon]) => (
              <button
                type="button"
                key={name}
                className={`nav-item ${page === name ? 'active' : ''}`}
                onClick={() => onSelectPage(name)}
                title={collapsed ? name : undefined}
              >
                <Icon size={18} />
                {!collapsed && <span>{name}</span>}
                {name === 'Audit Logs' && !collapsed && (
                  <span className="nav-count">{auditCount}</span>
                )}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="storage-mini">
          <div className="storage-head">
            {!collapsed && <span>RBAC Policy</span>}
            <ShieldCheck size={15} />
          </div>
          {!collapsed && (
            <>
              <div className="storage-track">
                <i style={{ width: '100%' }} />
              </div>
              <small>
                Admin Guard <span>· Policy Active</span>
              </small>
            </>
          )}
        </div>

        <button type="button" className="nav-item" onClick={onLogout} title={collapsed ? 'Sign out' : undefined}>
          <LogOut size={18} />
          {!collapsed && <span>Sign out</span>}
        </button>

        <button
          type="button"
          className="collapse-btn"
          onClick={() => setCollapsed(!collapsed)}
        >
          <ChevronLeft size={16} />
          {!collapsed && 'Collapse sidebar'}
        </button>
      </div>
    </aside>
  );
}
