import React from 'react';
import {
  Activity,
  ArrowUpRight,
  Files,
  FolderKanban,
  Link2,
  Microscope,
  ScrollText,
  Settings,
  ShieldCheck,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  ADMIN_ACTIVITY_TREND,
  PLATFORM_METRICS,
  SYSTEM_SERVICES,
} from '../data/mockData';
import { EmptyState, Pill, StatCard, StatusPill } from './UI';

export default function DashboardPage({ users, auditLogs, metrics, go, supabaseHealth }) {
  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.status === 'Active').length;
  const investigationOfficers = users.filter((u) => u.role === 'Investigation Officer').length;
  const forensicExperts = users.filter((u) => u.role === 'Forensic Expert').length;
  const itOfficers = users.filter((u) => u.role === 'Police IT Officer').length;
  const liveMetrics = metrics || PLATFORM_METRICS;

  const todayShort = new Date().toLocaleDateString('en-US', { weekday: 'short' });
  const activityTrend = ADMIN_ACTIVITY_TREND.map((slot) => ({
    ...slot,
    events: slot.day === todayShort ? auditLogs.length : 0,
  }));

  const liveServices = SYSTEM_SERVICES.map((svc) => {
    if (!supabaseHealth) return svc;
    if (svc.id === 'node-express') {
      return {
        ...svc,
        status: supabaseHealth.backendConnected ? 'Connected' : 'Not Connected',
      };
    }
    if (svc.id === 'supabase-db') {
      return {
        ...svc,
        status: !supabaseHealth.dbConnected
          ? 'Not Connected'
          : supabaseHealth.schemaReady
          ? 'Connected'
          : 'Schema Pending',
      };
    }
    if (svc.id === 'supabase-auth') {
      return {
        ...svc,
        status: supabaseHealth.authConnected ? 'Connected' : 'Not Connected',
      };
    }
    return svc;
  });

  return (
    <>
      <div className="stats-grid admin-stats-grid">
        <StatCard
          label="Total Registered Users"
          value={totalUsers}
          delta={`${activeUsers} active`}
          sub={`${itOfficers} IT Admin`}
          icon={Users}
          color="blue"
        />
        <StatCard
          label="Investigation Officers"
          value={investigationOfficers}
          delta="Active"
          sub="assigned personnel"
          icon={UserCheck}
          color="amber"
        />
        <StatCard
          label="Forensic Experts"
          value={forensicExperts}
          delta="Active"
          sub="lab specialists"
          icon={Microscope}
          color="violet"
        />
        <StatCard
          label="Active Cases"
          value={liveMetrics.activeCases}
          delta="Live"
          sub="awaiting case module"
          icon={FolderKanban}
          color="blue"
        />
        <StatCard
          label="Total Evidence Records"
          value={liveMetrics.totalEvidenceRecords.toLocaleString()}
          delta="Live"
          sub="registered artifacts"
          icon={Files}
          color="violet"
        />
        <StatCard
          label="Blockchain Transactions"
          value={liveMetrics.blockchainTransactions.toLocaleString()}
          delta="Ledger"
          sub="custody & hash entries"
          icon={Link2}
          color="blue"
        />
        <StatCard
          label="System Security Status"
          value={PLATFORM_METRICS.securityStatus}
          delta="Enforced"
          sub="RBAC & RLS active"
          icon={ShieldCheck}
          color="green"
        />
      </div>

      <div className="dashboard-grid">
        <div className="panel chart-panel">
          <div className="panel-head">
            <div>
              <h3>Administrative & Auth Activity</h3>
              <p>7-day login, role update, and policy audit events</p>
            </div>
            <Pill tone="blue">7 Days</Pill>
          </div>
          <div className="chart-legend">
            <span>
              <i /> Recorded session events
            </span>
            <b>
              {auditLogs.length} <small>events recorded</small>
            </b>
          </div>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityTrend}>
                <defs>
                  <linearGradient id="fillElectric" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4cc3ff" stopOpacity={0.32} />
                    <stop offset="100%" stopColor="#4cc3ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#202c3d" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#77869a', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#77869a', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: '#111b2a',
                    border: '1px solid #2b3a4e',
                    borderRadius: 10,
                    color: '#e9f1fc',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="events"
                  stroke="#4cc3ff"
                  strokeWidth={2.5}
                  fill="url(#fillElectric)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>System Overview</h3>
              <p>Platform architecture modules and service status</p>
            </div>
            <button type="button" className="text-btn" onClick={() => go('System Monitoring')}>
              Inspect all <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="service-overview-list">
            {liveServices.map((svc) => (
              <div className="service-overview-row" key={svc.id}>
                <div className="service-overview-info">
                  <b>{svc.name}</b>
                  <small>{svc.category}</small>
                </div>
                <StatusPill value={svc.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dashboard-lower">
        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Recent System Activities</h3>
              <p>Latest administrative and access events</p>
            </div>
            <button type="button" className="text-btn" onClick={() => go('Audit Logs')}>
              View audit logs <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="activity-list">
            {auditLogs.length === 0 ? (
              <EmptyState
                title="No activity recorded yet"
                text="Real administrative and authentication events will appear here."
              />
            ) : (
              auditLogs.slice(0, 5).map((item) => {
                const iconTone =
                  item.status === 'Blocked' || item.status === 'Failed'
                    ? 'ai'
                    : item.userRole === 'Police IT Officer'
                    ? 'verify'
                    : 'transfer';
                return (
                  <div className="activity-row" key={item.logId}>
                    <div className={`activity-icon ${iconTone}`}>
                      {item.status === 'Blocked' || item.status === 'Failed' ? (
                        <ShieldCheck size={16} />
                      ) : (
                        <ScrollText size={16} />
                      )}
                    </div>
                    <div className="activity-copy">
                      <b>{item.action}</b>
                      <small>
                        {item.userName} ({item.userRole}) · {item.ipAddress}
                      </small>
                    </div>
                    <time>{item.dateTime}</time>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="panel quick-panel">
          <div className="panel-head">
            <div>
              <h3>Administrative Quick Actions</h3>
              <p>Police IT Officer module navigation</p>
            </div>
          </div>
          <div className="quick-actions">
            <button type="button" onClick={() => go('User Management')}>
              <span className="quick-icon">
                <Users size={17} />
              </span>
              <span>
                <b>Manage users</b>
                <small>Add, edit, or activate personnel accounts</small>
              </span>
              <ArrowUpRight size={15} />
            </button>
            <button type="button" onClick={() => go('Role Management')}>
              <span className="quick-icon purple">
                <UserCog size={17} />
              </span>
              <span>
                <b>Role assignments</b>
                <small>Configure officer & expert role mappings</small>
              </span>
              <ArrowUpRight size={15} />
            </button>
            <button type="button" onClick={() => go('System Monitoring')}>
              <span className="quick-icon green">
                <Activity size={17} />
              </span>
              <span>
                <b>System monitoring</b>
                <small>Inspect platform service status</small>
              </span>
              <ArrowUpRight size={15} />
            </button>
            <button type="button" onClick={() => go('Settings')}>
              <span className="quick-icon amber">
                <Settings size={17} />
              </span>
              <span>
                <b>Security & settings</b>
                <small>Review password, session & alert policies</small>
              </span>
              <ArrowUpRight size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="system-strip">
        <div>
          <span
            className={`system-pulse ${
              supabaseHealth?.dbConnected && supabaseHealth?.schemaReady ? '' : 'standby'
            }`}
          />
          <b>Backend & Database</b>
          <small>
            {supabaseHealth?.dbConnected
              ? `Supabase PostgreSQL (${supabaseHealth.latencyMs ?? '—'} ms)`
              : 'Node.js / Express & Supabase PostgreSQL'}
          </small>
        </div>
        <Pill
          tone={
            supabaseHealth?.dbConnected
              ? supabaseHealth.schemaReady
                ? 'green'
                : 'amber'
              : 'amber'
          }
        >
          {supabaseHealth?.dbConnected
            ? supabaseHealth.schemaReady
              ? 'Connected'
              : 'Schema Pending'
            : 'Not Connected'}
        </Pill>
        <div className="system-divider" />
        <div>
          <span className="system-pulse standby" />
          <b>Blockchain & IPFS</b>
          <small>Ethereum Ganache & Distributed Vault</small>
        </div>
        <Pill tone="blue">Standby</Pill>
        <div className="system-divider" />
        <div>
          <span className="system-pulse standby" />
          <b>AI Forensic Service</b>
          <small>Python · OpenCV / Scikit-learn</small>
        </div>
        <Pill tone="slate">Standby</Pill>
      </div>
    </>
  );
}
