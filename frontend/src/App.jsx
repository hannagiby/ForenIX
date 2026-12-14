import React, { useMemo, useRef, useState } from 'react';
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
import ActivityHistoryPage from './components/io/ActivityHistoryPage';
import AIReviewPage from './components/io/AIReviewPage';
import CaseManagementPage from './components/io/CaseManagementPage';
import EvidenceDetailModal from './components/io/EvidenceDetailModal';
import EvidenceManagementPage from './components/io/EvidenceManagementPage';
import EvidenceSearchPage from './components/io/EvidenceSearchPage';
import EvidenceTransferPage from './components/io/EvidenceTransferPage';
import {
  AssignedEvidencePage,
  EvidenceVerificationPage,
  ForensicAnalysisPage,
  ForensicDashboard,
} from './components/forensic/ForensicPages';
import {
  ReportManagementPage,
  ForensicNotificationsPage,
  ForensicProfilePage,
} from './components/forensic/ForensicUtilityPages';
import EvidenceUploadPage from './components/io/EvidenceUploadPage';
import IODashboardPage from './components/io/IODashboardPage';
import {
  INITIAL_CASES,
  INITIAL_EVIDENCE,
  INITIAL_IO_ACTIVITIES,
} from './data/ioMockData';
import { FORENSIC_EVIDENCE, FORENSIC_REPORTS, FORENSIC_NOTIFICATIONS } from './data/forensicMockData';
import {
  DEFAULT_SETTINGS,
  INITIAL_AUDIT_LOGS,
  INITIAL_USERS,
} from './data/mockData';

const IT_PAGE_DESCRIPTIONS = {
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

const IO_PAGE_DESCRIPTIONS = {
  Dashboard:
    'Review assigned case metrics, evidence processing overview, pending AI reviews, and recent demonstration activities.',
  'Case Management':
    'Create, edit, search, and inspect investigation cases and their associated digital evidence records.',
  'Evidence Management':
    'Browse, filter, and inspect uploaded digital evidence, security placeholders, AI summaries, and duplicate flags.',
  'Evidence Upload and Registration':
    'Submit demonstration digital evidence files and inspect the visual 6-step security processing pipeline.',
  'AI Processing and Summary Review':
    'Inspect sample AI-generated classifications and summaries, then accept, edit, reject, or flag for further review.',
  'Evidence Transfer':
    'Select case evidence and assign authorized Forensic Experts through the demonstration transfer workflow.',
  'Evidence Search':
    'Search and filter Investigation Officer evidence records by ID, case, category, file type, date, and status.',
  'Activity History':
    'Track the Investigation Officer’s own demonstration activities across login, cases, evidence, AI review, and transfers.',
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
  const [activeRole, setActiveRole] = useState('Police IT Officer');
  const [signedInUser, setSignedInUser] = useState('Hanna Maria Giby');
  const [page, setPage] = useState('Dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  // Police IT Officer state
  const [users, setUsers] = useState(INITIAL_USERS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  // Investigation Officer state (demonstration / React state only)
  const [ioCases, setIoCases] = useState(INITIAL_CASES);
  const [ioEvidence, setIoEvidence] = useState(INITIAL_EVIDENCE);
  const [ioActivities, setIoActivities] = useState(INITIAL_IO_ACTIVITIES);
  const [inspectedEvidenceId, setInspectedEvidenceId] = useState(null);
  const [ioPreselectedCaseId, setIoPreselectedCaseId] = useState('');
  const [ioPreselectedEvidenceId, setIoPreselectedEvidenceId] = useState('');

  // Forensic Expert state (frontend demonstration only)
  const [forensicEvidence] = useState(FORENSIC_EVIDENCE);
  const [forensicReports, setForensicReports] = useState(FORENSIC_REPORTS);
  const [forensicNotifications, setForensicNotifications] = useState(FORENSIC_NOTIFICATIONS);
  const [selectedForensicEvidenceId, setSelectedForensicEvidenceId] = useState(FORENSIC_EVIDENCE[0].evidenceId);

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

  const appendIoActivity = (
    activityType,
    activityPerformed,
    caseId = '—',
    evidenceId = '—',
    status = 'Success',
    actorName = signedInUser
  ) => {
    setIoActivities((prev) => {
      const nextNum = 819 + (prev.length - INITIAL_IO_ACTIVITIES.length);
      const entry = {
        activityId: `ACT-2026-${String(nextNum).padStart(4, '0')}`,
        userName: actorName,
        userRole: 'Investigation Officer',
        activityType,
        activityPerformed,
        caseId,
        evidenceId,
        dateTime: formatNow(),
        dateIso: '2026-12-13',
        status,
      };
      return [entry, ...prev];
    });
  };

  const handleLoginSuccess = (identifier, selectedRole = role) => {
    if (selectedRole === 'Forensic Expert') {
      const matched = users.find(
        (u) => u.email.toLowerCase() === identifier.toLowerCase() && u.role === 'Forensic Expert'
      );
      const displayName = matched ? matched.name : 'Annu Mathews';
      setSignedInUser(displayName);
      setActiveRole('Forensic Expert');
      setPage('Dashboard');
      setLogged(true);
      setShowLogin(false);
      setNotifOpen(false);
      notify('Signed in to Forensic Expert module (Demonstration Mode).');
      return;
    }

    if (selectedRole === 'Investigation Officer') {
      const matched = users.find(
        (u) =>
          (u.email.toLowerCase() === identifier.toLowerCase() ||
            u.name.toLowerCase() === identifier.toLowerCase()) &&
          u.role === 'Investigation Officer'
      );
      const displayName = matched ? matched.name : 'Alona Mary Shaiby';
      setSignedInUser(displayName);
      setActiveRole('Investigation Officer');
      setPage('Dashboard');
      setLogged(true);
      setShowLogin(false);
      setNotifOpen(false);
      appendIoActivity(
        'Login',
        'Investigation Officer demonstration session started',
        '—',
        '—',
        'Success',
        displayName
      );
      notify('Signed in to Investigation Officer module (Demonstration Mode).');
      return;
    }

    const matched = users.find(
      (u) => u.email.toLowerCase() === identifier.toLowerCase() && u.role === 'Police IT Officer'
    );
    const displayName = matched ? matched.name : 'Hanna Maria Giby';
    const userId = matched ? matched.id : 'USR-0001';
    setSignedInUser(displayName);
    setActiveRole('Police IT Officer');
    setPage('Dashboard');
    setLogged(true);
    setShowLogin(false);
    setNotifOpen(false);
    appendAuditLog('Police IT Officer session started', userId, displayName, 'Police IT Officer');
    notify('Signed in to Police IT Officer module.');
  };

  const handleLogout = () => {
    setLogged(false);
    setShowLogin(false);
    setMobileOpen(false);
    setNotifOpen(false);
    setInspectedEvidenceId(null);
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

  const go = (nextPage, contextId = '') => {
    if (activeRole === 'Investigation Officer') {
      if (nextPage === 'Evidence Upload and Registration' && contextId) {
        setIoPreselectedCaseId(contextId);
      } else if (
        (nextPage === 'AI Processing and Summary Review' || nextPage === 'Evidence Transfer') &&
        contextId
      ) {
        setIoPreselectedEvidenceId(contextId);
      }
    }
    setPage(nextPage);
    setMobileOpen(false);
    setNotifOpen(false);
  };

  // Police IT Officer handlers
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

  // Investigation Officer handlers
  const handleIOCreateCase = (newCase) => {
    const record = {
      ...newCase,
      createdBy: signedInUser,
      createdAt: formatNow(),
      updatedAt: formatNow(),
    };
    setIoCases((prev) => [record, ...prev]);
    appendIoActivity(
      'Case Created',
      `Created sample case "${record.title}"`,
      record.caseId,
      '—',
      'Success'
    );
  };

  const handleIOUpdateCase = (caseId, updates) => {
    setIoCases((prev) =>
      prev.map((c) => (c.caseId === caseId ? { ...c, ...updates, updatedAt: formatNow() } : c))
    );
    appendIoActivity(
      'Case Updated',
      `Updated case details/status (${updates.status || 'Modified'})`,
      caseId,
      '—',
      'Success'
    );
  };

  const handleIOUploadEvidence = (record) => {
    const withActor = { ...record, uploadedBy: signedInUser };
    setIoEvidence((prev) => [withActor, ...prev]);
    appendIoActivity(
      'Evidence Uploaded',
      `Uploaded demonstration evidence "${withActor.evidenceName}" (${withActor.fileName})`,
      withActor.caseId,
      withActor.evidenceId,
      withActor.duplicateStatus === 'Exact Duplicate Found' ? 'Warning' : 'Success'
    );
    if (withActor.securityStatus === 'Completed') {
      appendIoActivity(
        'Evidence Registered',
        `Sample security pipeline completed for ${withActor.evidenceId}`,
        withActor.caseId,
        withActor.evidenceId,
        'Completed'
      );
    }
  };

  const handleIOReviewDecision = (evidenceId, { reviewStatus, aiStatus, approvedSummary }) => {
    const target = ioEvidence.find((e) => e.evidenceId === evidenceId);
    const reviewTime = formatNow();
    setIoEvidence((prev) =>
      prev.map((ev) => {
        if (ev.evidenceId !== evidenceId) return ev;
        const nextPipeline = (ev.aiPipeline || []).map((step, idx) =>
          idx === 4
            ? {
              ...step,
              status:
                reviewStatus === 'Needs Further Review'
                  ? 'Processing'
                  : reviewStatus === 'Rejected'
                    ? 'Failed'
                    : 'Completed',
            }
            : step
        );
        return {
          ...ev,
          aiReviewStatus: reviewStatus,
          aiStatus,
          investigatorApprovedSummary: approvedSummary,
          reviewedBy: signedInUser,
          reviewDateTime: reviewTime,
          aiPipeline: nextPipeline,
        };
      })
    );
    appendIoActivity(
      'AI Summary Reviewed',
      `Marked AI summary as "${reviewStatus}" for ${evidenceId}`,
      target ? target.caseId : '—',
      evidenceId,
      reviewStatus === 'Rejected' ? 'Warning' : 'Completed'
    );
  };

  const handleIOTransferEvidence = (evidenceId, { expertName, remarks, transferStatus }) => {
    const target = ioEvidence.find((e) => e.evidenceId === evidenceId);
    const nowLabel = formatNow();
    setIoEvidence((prev) =>
      prev.map((ev) => {
        if (ev.evidenceId !== evidenceId) return ev;
        return {
          ...ev,
          assignedExpert: expertName,
          transferDate: nowLabel,
          transferStatus,
          transferRemarks: remarks,
          evidenceStatus:
            transferStatus === 'Transferred'
              ? 'Transferred'
              : transferStatus === 'Transfer Pending'
                ? 'Pending Transfer'
                : ev.evidenceStatus,
        };
      })
    );
    appendIoActivity(
      'Evidence Transferred',
      `Set transfer status to "${transferStatus}" for ${evidenceId} → ${expertName}`,
      target ? target.caseId : '—',
      evidenceId,
      transferStatus === 'Transfer Failed' ? 'Failed' : 'Completed'
    );
  };

  const inspectedEvidence = useMemo(
    () => ioEvidence.find((e) => e.evidenceId === inspectedEvidenceId) || null,
    [ioEvidence, inspectedEvidenceId]
  );

  const inspectedCase = useMemo(() => {
    if (!inspectedEvidence) return null;
    return ioCases.find((c) => c.caseId === inspectedEvidence.caseId) || null;
  }, [inspectedEvidence, ioCases]);

  const pendingReviewCount = useMemo(
    () =>
      ioEvidence.filter(
        (e) =>
          e.aiReviewStatus === 'Pending Review' ||
          e.aiReviewStatus === 'Needs Further Review'
      ).length,
    [ioEvidence]
  );

  const ioNotifications = useMemo(() => {
    const list = [];
    ioEvidence.forEach((ev) => {
      if (ev.duplicateStatus === 'Exact Duplicate Found') {
        list.push({
          id: `n-dup-${ev.evidenceId}`,
          title: `Duplicate Flagged: ${ev.evidenceId}`,
          sub: `Matches ${ev.matchingEvidenceId} in ${ev.caseId}`,
          page: 'Evidence Management',
        });
      } else if (ev.aiReviewStatus === 'Pending Review') {
        list.push({
          id: `n-ai-${ev.evidenceId}`,
          title: `AI Summary Pending Review: ${ev.evidenceId}`,
          sub: `${ev.evidenceName} · ${ev.caseId}`,
          page: 'AI Processing and Summary Review',
        });
      }
    });
    return list.slice(0, 4);
  }, [ioEvidence]);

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

  const isIO = activeRole === 'Investigation Officer';
  const isForensic = activeRole === 'Forensic Expert';
  const pageTitle =
    page === 'Dashboard'
      ? isIO
        ? 'Investigation Officer Dashboard'
        : isForensic
          ? 'Forensic Expert Dashboard'
          : 'IT Administration Overview'
      : page;
  const FORENSIC_PAGE_DESCRIPTIONS = {
    Dashboard: 'Review assigned evidence, verification queues, analysis activity, and report preparation status.',
    'Assigned Evidence': 'Search and inspect evidence records assigned by Investigation Officers.',
    'Evidence Details and Verification': 'Review evidence metadata and run a simulated integrity verification demonstration.',
    'Forensic Analysis': 'Enter examination notes and findings for assigned evidence using local React state.',
    'Report Management': 'Create, edit, preview, save, and submit forensic reports in demonstration state.',
    Notifications: 'Review assignment, verification, transfer, and report notifications.',
    'Profile and Settings': 'Review expert profile details, policy information, and local notification preferences.',
  };
  const pageDescription = isForensic
    ? FORENSIC_PAGE_DESCRIPTIONS[page]
    : isIO
      ? IO_PAGE_DESCRIPTIONS[page]
      : IT_PAGE_DESCRIPTIONS[page];
  const initials = signedInUser
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="app-shell">
      <Sidebar
        role={activeRole}
        page={page}
        onSelectPage={(next) => go(next)}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onLogout={handleLogout}
        auditCount={auditLogs.length}
        activityCount={ioActivities.length}
        pendingReviewCount={pendingReviewCount}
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
              {activeRole} <span>/</span> <b>{page}</b>
            </div>
          </div>

          <div className="top-right" style={{ position: 'relative' }}>
            <button
              type="button"
              className="icon-btn notification"
              onClick={() => {
                if (isIO) {
                  setNotifOpen((prev) => !prev);
                } else if (isForensic) {
                  go('Notifications');
                } else {
                  notify('You are all caught up.', 'info');
                }
              }}
              aria-label="Notifications"
            >
              <Bell size={18} />
              <i />
            </button>

            {isIO && notifOpen && (
              <div className="io-notif-popover">
                <div className="io-notif-head">
                  <b>Officer Alerts (Demo)</b>
                  <small>{ioNotifications.length} pending</small>
                </div>
                {ioNotifications.length ? (
                  ioNotifications.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className="io-notif-item"
                      onClick={() => go(item.page)}
                    >
                      <b>{item.title}</b>
                      <small>{item.sub}</small>
                    </button>
                  ))
                ) : (
                  <div style={{ padding: '12px', fontSize: 10, color: '#8396ad' }}>
                    All demonstration tasks are caught up.
                  </div>
                )}
              </div>
            )}

            <div className="profile">
              <div className="avatar">{initials}</div>
              <div className="profile-text">
                <b>{signedInUser}</b>
                <small>{activeRole}</small>
              </div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        <div className="content">
          {!isIO && !isForensic && settings.notifications.maintenanceNotices && (
            <div className="maintenance-strip">
              <Info size={15} />
              <span>
                Scheduled maintenance notice is active across the workspace.
              </span>
            </div>
          )}

          <div className="page-heading">
            <div>
              <div className="eyebrow">
                {isForensic ? 'FRX / FORENSIC LABORATORY' : isIO ? 'FRX / INVESTIGATION OPERATIONS' : 'FRX / IT ADMINISTRATION'}
              </div>
              <h1>{pageTitle}</h1>
              <p>{pageDescription}</p>
            </div>
            <div className="heading-date">
              <CalendarDays size={15} /> Sunday, 13 December 2026
            </div>
          </div>

          {!isIO && !isForensic && (
            <>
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
            </>
          )}

          {isIO && (
            <>
              {page === 'Dashboard' && (
                <IODashboardPage
                  cases={ioCases}
                  evidenceList={ioEvidence}
                  activities={ioActivities}
                  go={go}
                  onInspectEvidence={setInspectedEvidenceId}
                />
              )}

              {page === 'Case Management' && (
                <CaseManagementPage
                  cases={ioCases}
                  evidenceList={ioEvidence}
                  onCreateCase={handleIOCreateCase}
                  onUpdateCase={handleIOUpdateCase}
                  onInspectEvidence={setInspectedEvidenceId}
                  go={go}
                  notify={notify}
                />
              )}

              {page === 'Evidence Management' && (
                <EvidenceManagementPage
                  cases={ioCases}
                  evidenceList={ioEvidence}
                  onInspectEvidence={setInspectedEvidenceId}
                  go={go}
                />
              )}

              {page === 'Evidence Upload and Registration' && (
                <EvidenceUploadPage
                  cases={ioCases}
                  evidenceList={ioEvidence}
                  preselectedCaseId={ioPreselectedCaseId}
                  onUploadEvidence={handleIOUploadEvidence}
                  onInspectEvidence={setInspectedEvidenceId}
                  go={go}
                  notify={notify}
                />
              )}

              {page === 'AI Processing and Summary Review' && (
                <AIReviewPage
                  evidenceList={ioEvidence}
                  preselectedEvidenceId={ioPreselectedEvidenceId}
                  onReviewDecision={handleIOReviewDecision}
                  onInspectEvidence={setInspectedEvidenceId}
                  notify={notify}
                />
              )}

              {page === 'Evidence Transfer' && (
                <EvidenceTransferPage
                  cases={ioCases}
                  evidenceList={ioEvidence}
                  preselectedEvidenceId={ioPreselectedEvidenceId}
                  onTransferEvidence={handleIOTransferEvidence}
                  onInspectEvidence={setInspectedEvidenceId}
                  notify={notify}
                />
              )}

              {page === 'Evidence Search' && (
                <EvidenceSearchPage
                  cases={ioCases}
                  evidenceList={ioEvidence}
                  onInspectEvidence={setInspectedEvidenceId}
                />
              )}

              {page === 'Activity History' && (
                <ActivityHistoryPage activities={ioActivities} />
              )}
            </>
          )}

          {isForensic && (
            <>
              {page === 'Dashboard' && (
                <ForensicDashboard evidence={forensicEvidence} reports={forensicReports} go={go} setSelectedEvidenceId={setSelectedForensicEvidenceId} />
              )}
              {page === 'Assigned Evidence' && (
                <AssignedEvidencePage evidence={forensicEvidence} go={go} setSelectedEvidenceId={setSelectedForensicEvidenceId} />
              )}
              {page === 'Evidence Details and Verification' && (
                <EvidenceVerificationPage evidence={forensicEvidence} selectedEvidenceId={selectedForensicEvidenceId} setSelectedEvidenceId={setSelectedForensicEvidenceId} notify={notify} />
              )}
              {page === 'Forensic Analysis' && (
                <ForensicAnalysisPage evidence={forensicEvidence} selectedEvidenceId={selectedForensicEvidenceId} setSelectedEvidenceId={setSelectedForensicEvidenceId} notify={notify} />
              )}
              {page === 'Report Management' && (
                <ReportManagementPage reports={forensicReports} setReports={setForensicReports} evidence={forensicEvidence} notify={notify} />
              )}
              {page === 'Notifications' && (
                <ForensicNotificationsPage notifications={forensicNotifications} setNotifications={setForensicNotifications} notify={notify} />
              )}
              {page === 'Profile and Settings' && (
                <ForensicProfilePage notify={notify} />
              )}
            </>
          )}
        </div>

        <footer>
          <span>
            © 2026 ForenIX ·{' '}
            {isForensic ? 'Forensic Expert Module (Demo)' : isIO ? 'Investigation Officer Module (Demo)' : 'Police IT Officer Console'}
          </span>
          <span>
            <i className="online-dot" />{' '}
            {isForensic ? (
              <>
                Frontend Demonstration State <span className="footer-sep">·</span> Local Expert Data
              </>
            ) : isIO ? (
              <>
                Frontend Demonstration State <span className="footer-sep">·</span> Local Mock Data
              </>
            ) : (
              <>
                All systems monitored <span className="footer-sep">·</span> Central Administration
              </>
            )}
          </span>
        </footer>
      </main>

      {isIO && inspectedEvidence && (
        <EvidenceDetailModal
          evidence={inspectedEvidence}
          caseRecord={inspectedCase}
          onClose={() => setInspectedEvidenceId(null)}
          onSelectMatchingEvidence={(matchId) => setInspectedEvidenceId(matchId)}
          onNavigate={go}
        />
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
    </div>
  );
}
