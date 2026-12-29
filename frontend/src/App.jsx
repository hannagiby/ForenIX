import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  CalendarDays,
  CheckCircle2,
  Info,
  Menu,
  ShieldCheck,
} from 'lucide-react';
import AuditLogsPage from './components/AuditLogsPage';
import DashboardPage from './components/DashboardPage';
import ItNotificationBell from './components/ItNotificationBell';
import LandingPage from './components/landing/LandingPage';
import LoginPage from './components/LoginPage';
import ProfileMenu from './components/ProfileMenu';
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
  PLATFORM_METRICS,
} from './data/mockData';
import {
  clearStoredSession,
  createItOfficerUser,
  fetchAuthenticatedUser,
  fetchBackendHealth,
  fetchForensicExpertDashboard,
  fetchInvestigationOfficerDashboard,
  fetchItOfficerDashboard,
  fetchItOfficerNotifications,
  getStoredSession,
  loginWithBackend,
  logoutFromBackend,
  markAllItNotificationsRead,
  markItNotificationRead,
  saveStoredSession,
  updateItOfficerUser,
} from './services/authApi';

const ROLE_CONFIG = {
  police_it_officer: {
    label: 'Police IT Officer',
    route: '/police-it-officer/dashboard',
  },
  investigation_officer: {
    label: 'Investigation Officer',
    route: '/investigation-officer/dashboard',
  },
  forensic_expert: {
    label: 'Forensic Expert',
    route: '/forensic-expert/dashboard',
  },
};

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
  const date = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const time = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  return `${date} · ${time}`;
}

function formatHeadingDate() {
  return new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function AuthCheckScreen() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#080d18',
        color: '#dbe6f5',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '16px 22px',
          borderRadius: 12,
          border: '1px solid #213248',
          background: '#0e1726',
          fontSize: 13,
        }}
      >
        <ShieldCheck size={18} color="#4cc3ff" />
        <span>Verifying ForenIX session...</span>
      </div>
    </div>
  );
}

function ProtectedRoleRoute({ authChecking, isAuthenticated, currentRole, requiredRole, children }) {
  if (authChecking) {
    return <AuthCheckScreen />;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (currentRole !== requiredRole) {
    const fallbackRoute = ROLE_CONFIG[currentRole]?.route || '/login';
    return <Navigate to={fallbackRoute} replace />;
  }
  return children;
}

export default function App() {
  const navigate = useNavigate();

  const [authChecking, setAuthChecking] = useState(true);
  const [logged, setLogged] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [supabaseHealth, setSupabaseHealth] = useState(null);
  const [role, setRole] = useState('Police IT Officer');
  const [activeRole, setActiveRole] = useState('Police IT Officer');
  const [signedInUser, setSignedInUser] = useState('Police IT Officer');
  const [page, setPage] = useState('Dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  // Police IT Officer live state
  const [users, setUsers] = useState(INITIAL_USERS);
  const [platformMetrics, setPlatformMetrics] = useState(PLATFORM_METRICS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [itNotifications, setItNotifications] = useState([]);
  const [itUnreadCount, setItUnreadCount] = useState(0);
  const [itNotifLoading, setItNotifLoading] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  // Investigation Officer & Forensic Expert interfaces kept intact
  const [ioCases, setIoCases] = useState(INITIAL_CASES);
  const [ioEvidence, setIoEvidence] = useState(INITIAL_EVIDENCE);
  const [ioActivities, setIoActivities] = useState(INITIAL_IO_ACTIVITIES);
  const [inspectedEvidenceId, setInspectedEvidenceId] = useState(null);
  const [ioPreselectedCaseId, setIoPreselectedCaseId] = useState('');
  const [ioPreselectedEvidenceId, setIoPreselectedEvidenceId] = useState('');

  const [forensicEvidence] = useState(FORENSIC_EVIDENCE);
  const [forensicReports, setForensicReports] = useState(FORENSIC_REPORTS);
  const [forensicNotifications, setForensicNotifications] = useState(FORENSIC_NOTIFICATIONS);
  const [selectedForensicEvidenceId, setSelectedForensicEvidenceId] = useState(
    FORENSIC_EVIDENCE[0]?.evidenceId || ''
  );

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const notify = (message, tone = 'success') => {
    setToast({ message, tone });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  };

  const loadItNotifications = useCallback(async (explicitToken = '') => {
    const token = explicitToken || getStoredSession()?.access_token || '';
    if (!token) return;
    setItNotifLoading(true);
    try {
      const res = await fetchItOfficerNotifications(token);
      setItNotifications(res?.notifications || []);
      setItUnreadCount(typeof res?.unreadCount === 'number' ? res.unreadCount : 0);
    } catch {
      // Keep existing list on transient error
    } finally {
      setItNotifLoading(false);
    }
  }, []);

  const handleMarkItNotificationRead = async (id) => {
    setItNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    setItUnreadCount((prev) => Math.max(0, prev - 1));
    try {
      await markItNotificationRead(undefined, id);
    } catch {
      loadItNotifications();
    }
  };

  const handleMarkAllItNotificationsRead = async () => {
    setItNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setItUnreadCount(0);
    try {
      await markAllItNotificationsRead();
      notify('All notifications marked as read.', 'info');
    } catch {
      loadItNotifications();
    }
  };

  const refreshBackendHealth = useCallback(async () => {
    try {
      const data = await fetchBackendHealth();
      const sb = data?.supabase || {};
      const mapped = {
        backendConnected: true,
        configured: Boolean(sb.publicConfigured),
        authConnected: Boolean(sb.authReachable),
        dbConnected: Boolean(sb.usersTableReady || sb.authReachable),
        schemaReady: Boolean(sb.usersTableReady),
        latencyMs: null,
        endpoint: import.meta.env.VITE_API_URL || 'http://localhost:5000',
        message: sb.message || 'Backend reachable',
      };
      setSupabaseHealth(mapped);
      return mapped;
    } catch {
      const offline = {
        backendConnected: false,
        configured: false,
        authConnected: false,
        dbConnected: false,
        schemaReady: false,
        latencyMs: null,
        endpoint: import.meta.env.VITE_API_URL || 'http://localhost:5000',
        message: 'Backend server unreachable',
      };
      setSupabaseHealth(offline);
      return offline;
    }
  }, []);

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

  useEffect(() => {
    let active = true;

    async function verifyStoredSession() {
      refreshBackendHealth();
      const stored = getStoredSession();
      if (!stored?.access_token) {
        if (active) setAuthChecking(false);
        return;
      }

      try {
        const meRes = await fetchAuthenticatedUser();
        const latestToken = getStoredSession()?.access_token || stored.access_token;

        const userRoleKey = meRes?.user?.role;
        const roleInfo = ROLE_CONFIG[userRoleKey];
        if (!active || !roleInfo) {
          clearStoredSession();
          return;
        }

        if (userRoleKey === 'police_it_officer') {
          const [dashData] = await Promise.all([
            fetchItOfficerDashboard(latestToken),
            loadItNotifications(latestToken),
          ]);
          if (!active) return;
          setUsers(dashData?.users || []);
          if (dashData?.metrics) setPlatformMetrics(dashData.metrics);
        } else if (userRoleKey === 'investigation_officer') {
          await fetchInvestigationOfficerDashboard(latestToken);
        } else if (userRoleKey === 'forensic_expert') {
          await fetchForensicExpertDashboard(latestToken);
        }

        if (!active) return;
        setCurrentUser(meRes.user);
        setSignedInUser(meRes.user.full_name || meRes.user.email);
        setRole(roleInfo.label);
        setActiveRole(roleInfo.label);
        setLogged(true);
        setAuditLogs([
          {
            logId: `LOG-${new Date().getFullYear()}-0001`,
            userId: meRes.user.id,
            userName: meRes.user.full_name || meRes.user.email,
            userRole: roleInfo.label,
            action: `Active ${roleInfo.label} session verified`,
            dateTime: formatNow(),
            ipAddress: 'Supabase Auth',
            status: 'Success',
          },
        ]);
      } catch {
        clearStoredSession();
        if (active) {
          setCurrentUser(null);
          setLogged(false);
        }
      } finally {
        if (active) setAuthChecking(false);
      }
    }

    verifyStoredSession();
    return () => {
      active = false;
    };
  }, [loadItNotifications, refreshBackendHealth]);

  useEffect(() => {
    if (!logged || currentUser?.role !== 'police_it_officer') return undefined;
    const timer = setInterval(() => {
      loadItNotifications();
    }, 30000);
    return () => clearInterval(timer);
  }, [logged, currentUser?.role, loadItNotifications]);

  const handleLoginSubmit = async ({ email, password, requestedRole, remember }) => {
    const result = await loginWithBackend({ email, password, requestedRole });
    const userRoleKey = result?.user?.role;
    const roleInfo = ROLE_CONFIG[userRoleKey];
    if (!roleInfo) {
      throw new Error('Unauthorized role assigned to this account.');
    }

    saveStoredSession(result.session, remember);

    if (userRoleKey === 'police_it_officer') {
      const [dashData] = await Promise.all([
        fetchItOfficerDashboard(result.session.access_token),
        loadItNotifications(result.session.access_token),
      ]);
      setUsers(dashData?.users || []);
      if (dashData?.metrics) setPlatformMetrics(dashData.metrics);
    } else if (userRoleKey === 'investigation_officer') {
      await fetchInvestigationOfficerDashboard(result.session.access_token);
    } else if (userRoleKey === 'forensic_expert') {
      await fetchForensicExpertDashboard(result.session.access_token);
    }

    setCurrentUser(result.user);
    setSignedInUser(result.user.full_name || result.user.email);
    setRole(roleInfo.label);
    setActiveRole(roleInfo.label);
    setPage('Dashboard');
    setLogged(true);
    setNotifOpen(false);
    appendAuditLog(
      `${roleInfo.label} authenticated via Supabase Auth`,
      result.user.id,
      result.user.full_name || result.user.email,
      roleInfo.label
    );
    notify(`Signed in to ${roleInfo.label} module.`);
    navigate(roleInfo.route, { replace: true });
  };

  const handleLogout = async () => {
    const stored = getStoredSession();
    if (stored?.access_token) {
      try {
        await logoutFromBackend(stored.access_token);
      } catch {
        // Proceed with client cleanup even if token already expired
      }
    }
    clearStoredSession();
    setCurrentUser(null);
    setUsers([]);
    setPlatformMetrics(PLATFORM_METRICS);
    setAuditLogs([]);
    setItNotifications([]);
    setItUnreadCount(0);
    setLogged(false);
    setMobileOpen(false);
    setNotifOpen(false);
    setInspectedEvidenceId(null);
    navigate('/', { replace: true });
    window.scrollTo({ top: 0, behavior: 'auto' });
    notify('Signed out successfully.', 'info');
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

  // Police IT Officer real Supabase user handlers
  const handleAddUser = async (newUser) => {
    const stored = getStoredSession();
    if (!stored?.access_token) {
      throw new Error('Your session expired. Please sign in again.');
    }
    const res = await createItOfficerUser(stored.access_token, {
      full_name: newUser.name,
      email: newUser.email,
      password: newUser.password,
      department: newUser.department,
      role: newUser.role,
      account_status: newUser.status?.toLowerCase() === 'inactive' ? 'inactive' : 'active',
    });
    const created = res.user;
    setUsers((prev) => [created, ...prev]);
    setPlatformMetrics((prev) => ({ ...prev, totalUsers: prev.totalUsers + 1 }));
    appendAuditLog(
      `Created user account ${created.email} (${created.role})`,
      currentUser?.id || created.id,
      signedInUser,
      'Police IT Officer'
    );
    loadItNotifications();
    return created;
  };

  const handleUpdateUser = async (userId, updates) => {
    const stored = getStoredSession();
    if (!stored?.access_token) {
      throw new Error('Your session expired. Please sign in again.');
    }
    const payload = {};
    if (updates.name !== undefined) payload.full_name = updates.name;
    if (updates.email !== undefined) payload.email = updates.email;
    if (updates.department !== undefined) payload.department = updates.department;
    if (updates.role !== undefined) payload.role = updates.role;
    if (updates.status !== undefined) {
      payload.account_status = updates.status.toLowerCase() === 'inactive' ? 'inactive' : 'active';
    }

    const res = await updateItOfficerUser(stored.access_token, userId, payload);
    const updated = res.user;
    setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
    const label =
      updates.role && Object.keys(updates).length === 1
        ? `Assigned role ${updated.role} to ${updated.email}`
        : `Updated account details for ${updated.email}`;
    appendAuditLog(label, currentUser?.id || userId, signedInUser, 'Police IT Officer');
    loadItNotifications();
    return updated;
  };

  const handleToggleUserStatus = async (userId) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    const nextStatus = target.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await handleUpdateUser(userId, { status: nextStatus });
      notify(`${target.name} marked ${nextStatus.toLowerCase()}.`);
    } catch (err) {
      notify(err?.message || 'Unable to update account status.', 'error');
    }
  };

  const handleAssignRole = async (userId, nextRole) => {
    await handleUpdateUser(userId, { role: nextRole });
  };

  // Investigation Officer handlers (untouched demonstration functionality)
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
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'IT';

  const authenticatedRoleKey = logged ? currentUser?.role : '';
  const authenticatedDashboardRoute = ROLE_CONFIG[authenticatedRoleKey]?.route || '/login';

  const dashboardShell = (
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
            {!isIO && !isForensic ? (
              <ItNotificationBell
                notifications={itNotifications}
                unreadCount={itUnreadCount}
                loading={itNotifLoading}
                onRefresh={() => loadItNotifications()}
                onMarkRead={handleMarkItNotificationRead}
                onMarkAllRead={handleMarkAllItNotificationsRead}
                onNavigate={go}
              />
            ) : (
              <button
                type="button"
                className="icon-btn notification"
                onClick={() => {
                  if (isIO) {
                    setNotifOpen((prev) => !prev);
                  } else if (isForensic) {
                    go('Notifications');
                  }
                }}
                aria-label="Notifications"
              >
                <Bell size={18} />
                <i />
              </button>
            )}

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

            <ProfileMenu
              user={currentUser}
              displayName={signedInUser}
              activeRole={activeRole}
              initials={initials}
              onNavigateSettings={
                isForensic
                  ? () => go('Profile and Settings')
                  : !isIO
                    ? () => go('Settings')
                    : null
              }
              onLogout={handleLogout}
            />
          </div>
        </header>

        <div className="content">
          {!isIO && !isForensic && settings.notifications.maintenanceNotices && (
            <div className="maintenance-strip">
              <Info size={15} />
              <span>Scheduled maintenance notice is active across the workspace.</span>
            </div>
          )}

          <div className="page-heading">
            <div>
              <div className="eyebrow">
                {isForensic
                  ? 'FRX / FORENSIC LABORATORY'
                  : isIO
                    ? 'FRX / INVESTIGATION OPERATIONS'
                    : 'FRX / IT ADMINISTRATION'}
              </div>
              <h1>{pageTitle}</h1>
              <p>{pageDescription}</p>
            </div>
            <div className="heading-date">
              <CalendarDays size={15} /> {formatHeadingDate()}
            </div>
          </div>

          {!isIO && !isForensic && (
            <>
              {page === 'Dashboard' && (
                <DashboardPage
                  users={users}
                  auditLogs={auditLogs}
                  metrics={platformMetrics}
                  go={go}
                  supabaseHealth={supabaseHealth}
                />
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

              {page === 'System Monitoring' && (
                <SystemMonitoringPage
                  notify={notify}
                  supabaseHealth={supabaseHealth}
                  onRefreshHealth={async () => {
                    const res = await refreshBackendHealth();
                    loadItNotifications();
                    return res;
                  }}
                />
              )}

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
                <ForensicDashboard
                  evidence={forensicEvidence}
                  reports={forensicReports}
                  go={go}
                  setSelectedEvidenceId={setSelectedForensicEvidenceId}
                />
              )}
              {page === 'Assigned Evidence' && (
                <AssignedEvidencePage
                  evidence={forensicEvidence}
                  go={go}
                  setSelectedEvidenceId={setSelectedForensicEvidenceId}
                />
              )}
              {page === 'Evidence Details and Verification' && (
                <EvidenceVerificationPage
                  evidence={forensicEvidence}
                  selectedEvidenceId={selectedForensicEvidenceId}
                  setSelectedEvidenceId={setSelectedForensicEvidenceId}
                  notify={notify}
                />
              )}
              {page === 'Forensic Analysis' && (
                <ForensicAnalysisPage
                  evidence={forensicEvidence}
                  selectedEvidenceId={selectedForensicEvidenceId}
                  setSelectedEvidenceId={setSelectedForensicEvidenceId}
                  notify={notify}
                />
              )}
              {page === 'Report Management' && (
                <ReportManagementPage
                  reports={forensicReports}
                  setReports={setForensicReports}
                  evidence={forensicEvidence}
                  notify={notify}
                />
              )}
              {page === 'Notifications' && (
                <ForensicNotificationsPage
                  notifications={forensicNotifications}
                  setNotifications={setForensicNotifications}
                  notify={notify}
                />
              )}
              {page === 'Profile and Settings' && (
                <ForensicProfilePage notify={notify} user={currentUser} />
              )}
            </>
          )}
        </div>

        <footer>
          <span>
            © 2026 ForenIX ·{' '}
            {isForensic
              ? 'Forensic Expert Module (Demo)'
              : isIO
                ? 'Investigation Officer Module (Demo)'
                : 'Police IT Officer Console'}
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
    </div>
  );

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <LandingPage
              onNavigateLogin={() => navigate('/login')}
              notify={notify}
            />
          }
        />
        <Route
          path="/login"
          element={
            authChecking ? (
              <AuthCheckScreen />
            ) : authenticatedRoleKey ? (
              <Navigate to={authenticatedDashboardRoute} replace />
            ) : (
              <LoginPage
                role={role}
                setRole={setRole}
                onLoginSubmit={handleLoginSubmit}
                notify={notify}
                onBackToHome={() => navigate('/')}
              />
            )
          }
        />
        <Route
          path="/police-it-officer/dashboard"
          element={
            <ProtectedRoleRoute
              authChecking={authChecking}
              isAuthenticated={Boolean(authenticatedRoleKey)}
              currentRole={authenticatedRoleKey}
              requiredRole="police_it_officer"
            >
              {dashboardShell}
            </ProtectedRoleRoute>
          }
        />
        <Route
          path="/investigation-officer/dashboard"
          element={
            <ProtectedRoleRoute
              authChecking={authChecking}
              isAuthenticated={Boolean(authenticatedRoleKey)}
              currentRole={authenticatedRoleKey}
              requiredRole="investigation_officer"
            >
              {dashboardShell}
            </ProtectedRoleRoute>
          }
        />
        <Route
          path="/forensic-expert/dashboard"
          element={
            <ProtectedRoleRoute
              authChecking={authChecking}
              isAuthenticated={Boolean(authenticatedRoleKey)}
              currentRole={authenticatedRoleKey}
              requiredRole="forensic_expert"
            >
              {dashboardShell}
            </ProtectedRoleRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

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
