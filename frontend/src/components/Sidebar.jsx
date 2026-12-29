import React from 'react';
import {
  Activity,
  BrainCircuit,
  ChevronDown,
  ChevronLeft,
  Files,
  FolderKanban,
  History,
  LayoutDashboard,
  LogOut,
  ScrollText,
  Search,
  Send,
  Settings,
  Shield,
  ShieldCheck,
  UploadCloud,
  UserCog,
  ClipboardCheck,
  FileSearch,
  Fingerprint,
  FolderSearch,
  Bell,
  Users,
  X,
} from 'lucide-react';

const IT_NAV_GROUPS = [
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

const FORENSIC_NAV_GROUPS = [
  ['Overview', [['Dashboard', LayoutDashboard]]],
  ['Evidence Work', [['Assigned Evidence', FolderSearch], ['Evidence Details and Verification', Fingerprint], ['Forensic Analysis', FileSearch]]],
  ['Reporting', [['Report Management', ClipboardCheck]]],
  ['Account', [['Notifications', Bell], ['Profile and Settings', Settings]]],
];

const IO_NAV_GROUPS = [
  ['Overview', [['Dashboard', LayoutDashboard]]],
  [
    'Case & Evidence',
    [
      ['Case Management', FolderKanban],
      ['Evidence Management', Files],
      ['Evidence Upload and Registration', UploadCloud],
    ],
  ],
  [
    'Analysis & Custody',
    [
      ['AI Processing and Summary Review', BrainCircuit],
      ['Evidence Transfer', Send],
    ],
  ],
  [
    'Search & History',
    [
      ['Evidence Search', Search],
      ['Activity History', History],
    ],
  ],
];

export default function Sidebar({
  role = 'Police IT Officer',
  page,
  onSelectPage,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  onLogout,
  auditCount,
  activityCount = 0,
  pendingReviewCount = 0,
}) {
  const isIO = role === 'Investigation Officer';
  const isForensic = role === 'Forensic Expert';
  const navGroups = isForensic ? FORENSIC_NAV_GROUPS : isIO ? IO_NAV_GROUPS : IT_NAV_GROUPS;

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
            <small>{isForensic ? 'FORENSIC EXPERT' : isIO ? 'INVESTIGATION UNIT' : 'IT ADMINISTRATION'}</small>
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
            <span>{isForensic ? 'Forensic Expert Module' : isIO ? 'Investigation Officer' : 'Police IT Officer Module'}</span>
            <ChevronDown size={13} />
          </>
        )}
      </div>

      <nav aria-label={isForensic ? 'Forensic Expert navigation' : isIO ? 'Investigation Officer navigation' : 'Police IT Officer navigation'}>
        {navGroups.map(([group, items]) => (
          <div className="nav-group" key={group}>
            {!collapsed && <div className="nav-label">{group}</div>}
            {items.map(([name, Icon]) => {
              const badge =
                !isIO && name === 'Audit Logs'
                  ? auditCount
                  : isIO && name === 'Activity History'
                    ? activityCount
                    : isIO && name === 'AI Processing and Summary Review' && pendingReviewCount > 0
                      ? pendingReviewCount
                      : null;
              return (
                <button
                  type="button"
                  key={name}
                  className={`nav-item ${page === name ? 'active' : ''}`}
                  onClick={() => onSelectPage(name)}
                  title={collapsed ? name : undefined}
                >
                  <Icon size={18} style={{ flexShrink: 0 }} />
                  {!collapsed && <span className="nav-item-label">{name}</span>}
                  {badge !== null && !collapsed && (
                    <span className="nav-count">{badge}</span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="storage-mini">
          <div className="storage-head">
            {!collapsed && <span>{isForensic ? 'Expert Workspace' : isIO ? 'Officer Workspace' : 'RBAC Policy'}</span>}
            <ShieldCheck size={15} />
          </div>
          {!collapsed && (
            <>
              <div className="storage-track">
                <i style={{ width: '100%' }} />
              </div>
              <small>
                {isForensic ? (
                  <>
                    Session Active <span>· Forensic Lab</span>
                  </>
                ) : isIO ? (
                  <>
                    Session Active <span>· Case Ops</span>
                  </>
                ) : (
                  <>
                    Admin Guard <span>· Policy Active</span>
                  </>
                )}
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
