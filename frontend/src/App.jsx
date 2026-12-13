import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Info,
  Menu,
} from 'lucide-react';
import AuditLogsPage from './components/AuditLogsPage';
import DashboardPage from './components/DashboardPage';
import LandingPage from './components/landing/LandingPage';
import LoginPage from './components/LoginPage';
import RoleManagementPage from './components/RoleManagementPage';
import SettingsPage from './components/SettingsPage';
import Sidebar from './components/Sidebar';
import SystemMonitoringPage from './components/SystemMonitoringPage';
import UserManagementPage from './components/UserManagementPage';
import {
  DEFAULT_SETTINGS,
  INITIAL_AUDIT_LOGS,
  INITIAL_USERS,
} from './data/mockData';

const PAGE_DESCRIPTIONS = {
  Dashboard:
    'Monitor user accounts, role distribution, platform security posture, and system metrics.',
  'User Management':
    'Create, edit, search, filter, assign roles, and activate or deactivate ForenIX personnel accounts.',
  'Role Management':
    'Review predefined ForenIX roles and manage role assignments for Investigation Officers and Forensic Experts.',
  'System Monitoring':
    'Inspect status cards for backend, database, authentication, blockchain, IPFS, and AI services.',
  'Audit Logs':
    'Search and filter administrative security events, authentication attempts, and role changes.',
  Settings:
    'Review application metadata, password policies, and configure session and notification preferences.',
};

function formatNow() {
  const now = new Date();
  const time = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  return `13 Dec 2026 · ${time}`;
}

export default function App() {
  const [logged, setLogged] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [role, setRole] = useState('Police IT Officer');
  const [signedInUser, setSignedInUser] = useState('Hanna Maria Giby');
  const [page, setPage] = useState('Dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [users, setUsers] = useState(INITIAL_USERS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const notify = (message, tone = 'success') => {
    setToast({ message, tone });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  };

  const appendAuditLog = (action, userId, userName, userRole, status = 'Success') => {
    setAuditLogs((prev) => {
      const nextNum = 419 + (prev.length - INITIAL_AUDIT_LOGS.length);
      const entry = {
        logId: `LOG-2026-${String(nextNum).padStart(4, '0')}`,
        userId,
        userName,
        userRole,
        action,
        dateTime: formatNow(),
        ipAddress: '10.24.18.14',
        status,
      };
      return [entry, ...prev];
    });
  };

  const handleLoginSuccess = (identifier) => {
    const matched = users.find(
      (u) => u.email.toLowerCase() === identifier.toLowerCase() && u.role === 'Police IT Officer'
    );
    const displayName = matched ? matched.name : 'Hanna Maria Giby';
    const userId = matched ? matched.id : 'USR-0001';
    setSignedInUser(displayName);
    setPage('Dashboard');
    setLogged(true);
    setShowLogin(false);
    appendAuditLog('Police IT Officer session started', userId, displayName, 'Police IT Officer');
    notify('Signed in to Police IT Officer module.');
  };

  const handleLogout = () => {
    setLogged(false);
    setShowLogin(false);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    notify('Signed out successfully.', 'info');
  };

  const openLogin = () => {
    setShowLogin(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const backToLanding = () => {
    setShowLogin(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const go = (nextPage) => {
    setPage(nextPage);
    setMobileOpen(false);
  };

  const handleAddUser = (newUser) => {
    const nextNumber = users.length + 1;
    const id = `USR-${String(nextNumber).padStart(4, '0')}`;
    const record = {
      id,
      ...newUser,
      lastLogin: 'Never',
      createdAt: '13 Dec 2026',
    };
    setUsers((prev) => [record, ...prev]);
    appendAuditLog(`Created user account ${id} (${newUser.role})`, 'USR-0001', signedInUser, 'Police IT Officer');
  };

  const handleUpdateUser = (userId, updates) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...updates } : u)));
    const target = users.find((u) => u.id === userId);
    const label = updates.role && Object.keys(updates).length === 1
      ? `Assigned role ${updates.role} to ${userId}`
      : `Updated account details for ${target ? target.id : userId}`;
    appendAuditLog(label, 'USR-0001', signedInUser, 'Police IT Officer');
  };

  const handleToggleUserStatus = (userId) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    const nextStatus = target.status === 'Active' ? 'Inactive' : 'Active';
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u)));
    appendAuditLog(
      `${nextStatus === 'Active' ? 'Activated' : 'Deactivated'} account ${userId}`,
      'USR-0001',
      signedInUser,
      'Police IT Officer'
    );
    notify(`${target.name} marked ${nextStatus.toLowerCase()}.`);
  };

  const handleAssignRole = (userId, nextRole) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u)));
    appendAuditLog(`Reassigned ${userId} to ${nextRole}`, 'USR-0001', signedInUser, 'Police IT Officer');
  };

  if (!logged) {
    return (
      <>
        {showLogin ? (
          <LoginPage
            role={role}
            setRole={setRole}
            onLoginSuccess={handleLoginSuccess}
            notify={notify}
            onBackToHome={backToLanding}
          />
        ) : (
          <LandingPage onNavigateLogin={openLogin} notify={notify} />
        )}
        {toast && (
          <div className={`toast ${toast.tone}`}>
            {toast.tone === 'error' ? (
              <AlertCircle size={16} />
            ) : toast.tone === 'info' ? (
              <Info size={16} />
            ) : (
              <CheckCircle2 size={16} />
            )}
            {toast.message}
          </div>
        )}
      </>
    );
  }

  const pageTitle = page === 'Dashboard' ? 'IT Administration Overview' : page;
  const initials = signedInUser
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        onSelectPage={go}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onLogout={handleLogout}
        auditCount={auditLogs.length}
      />

      <main className="main">
        <header className="topbar">
          <div className="top-left">
            <button
              type="button"
              className="mobile-menu icon-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div className="crumb">
              Police IT Officer <span>/</span> <b>{page}</b>
            </div>
          </div>

          <div className="top-right">
            <button
              type="button"
              className="icon-btn notification"
              onClick={() => notify('You are all caught up.', 'info')}
              aria-label="Notifications"
            >
              <Bell size={18} />
              <i />
            </button>

            <div className="profile">
              <div className="avatar">{initials}</div>
              <div className="profile-text">
                <b>{signedInUser}</b>
                <small>Police IT Officer</small>
              </div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        <div className="content">
          {settings.notifications.maintenanceNotices && (
            <div className="maintenance-strip">
              <Info size={15} />
              <span>
                Scheduled maintenance notice is active across the workspace.
              </span>
            </div>
          )}

          <div className="page-heading">
            <div>
              <div className="eyebrow">FRX / IT ADMINISTRATION</div>
              <h1>{pageTitle}</h1>
              <p>{PAGE_DESCRIPTIONS[page]}</p>
            </div>
            <div className="heading-date">
              <CalendarDays size={15} /> Sunday, 13 December 2026
            </div>
          </div>

          {page === 'Dashboard' && (
            <DashboardPage users={users} auditLogs={auditLogs} go={go} />
          )}

          {page === 'User Management' && (
            <UserManagementPage
              users={users}
              onAddUser={handleAddUser}
              onUpdateUser={handleUpdateUser}
              onToggleUserStatus={handleToggleUserStatus}
              notify={notify}
            />
          )}

          {page === 'Role Management' && (
            <RoleManagementPage
              users={users}
              onAssignRole={handleAssignRole}
              notify={notify}
            />
          )}

          {page === 'System Monitoring' && <SystemMonitoringPage notify={notify} />}

          {page === 'Audit Logs' && (
            <AuditLogsPage auditLogs={auditLogs} notify={notify} />
          )}

          {page === 'Settings' && (
            <SettingsPage
              settings={settings}
              setSettings={setSettings}
              notify={notify}
            />
          )}
        </div>

        <footer>
          <span>© 2026 ForenIX · Police IT Officer Console</span>
          <span>
            <i className="online-dot" /> All systems monitored{' '}
            <span className="footer-sep">·</span> Central Administration
          </span>
        </footer>
      </main>

      {toast && (
        <div className={`toast ${toast.tone}`}>
          {toast.tone === 'error' ? (
            <AlertCircle size={16} />
          ) : toast.tone === 'info' ? (
            <Info size={16} />
          ) : (
            <CheckCircle2 size={16} />
          )}
          {toast.message}
        </div>
      )}
    </div>
  );
}
