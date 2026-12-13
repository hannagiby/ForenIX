import React, { useMemo } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  CheckCircle2,
  Clock,
  Files,
  FolderCheck,
  FolderKanban,
  FolderOpen,
  History,
  Send,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DemoBanner, Pill, StatCard, StatusPill } from '../UI';

const STATUS_COLORS = {
  Open: '#4b9cff',
  'Active Investigation': '#65b9ff',
  'Under Review': '#efbd76',
  'Pending Forensic Analysis': '#b49aff',
  Completed: '#58d1a5',
};

export default function IODashboardPage({
  cases,
  evidenceList,
  activities,
  go,
  onInspectEvidence,
}) {
  const stats = useMemo(() => {
    const totalCases = cases.length;
    const completedCases = cases.filter((c) => c.status === 'Completed').length;
    const activeCases = totalCases - completedCases;
    const totalEvidence = evidenceList.length;
    const pendingAiReview = evidenceList.filter(
      (e) =>
        e.aiReviewStatus === 'Pending Review' ||
        e.aiReviewStatus === 'Needs Further Review'
    ).length;
    const pendingTransfer = evidenceList.filter(
      (e) =>
        e.transferStatus === 'Not Transferred' ||
        e.transferStatus === 'Transfer Pending' ||
        e.transferStatus === 'Transfer Failed'
    ).length;
    const registeredEvidence = evidenceList.filter(
      (e) => e.securityStatus === 'Completed' && e.blockchainStatus === 'Confirmed (Sample)'
    ).length;

    return {
      totalCases,
      activeCases,
      completedCases,
      totalEvidence,
      pendingAiReview,
      pendingTransfer,
      registeredEvidence,
    };
  }, [cases, evidenceList]);

  const caseStatusData = useMemo(() => {
    const order = [
      'Open',
      'Active Investigation',
      'Under Review',
      'Pending Forensic Analysis',
      'Completed',
    ];
    return order.map((status) => ({
      status,
      short:
        status === 'Active Investigation'
          ? 'Active'
          : status === 'Pending Forensic Analysis'
          ? 'Forensic'
          : status === 'Under Review'
          ? 'Review'
          : status,
      count: cases.filter((c) => c.status === status).length,
      color: STATUS_COLORS[status] || '#4b9cff',
    }));
  }, [cases]);

  const processingOverviewData = useMemo(() => {
    const uploaded = evidenceList.length;
    const securityDone = evidenceList.filter((e) => e.securityStatus === 'Completed').length;
    const aiGenerated = evidenceList.filter((e) => Boolean(e.aiGeneratedSummary)).length;
    const aiApproved = evidenceList.filter(
      (e) => e.aiReviewStatus === 'Accepted' || e.aiReviewStatus === 'Edited & Approved'
    ).length;
    const transferred = evidenceList.filter((e) => e.transferStatus === 'Transferred').length;

    return [
      { stage: 'Uploaded', count: uploaded },
      { stage: 'Sec. Verified', count: securityDone },
      { stage: 'AI Processed', count: aiGenerated },
      { stage: 'IO Approved', count: aiApproved },
      { stage: 'Transferred', count: transferred },
    ];
  }, [evidenceList]);

  const pendingTasks = useMemo(() => {
    const tasks = [];
    evidenceList.forEach((ev) => {
      if (ev.aiReviewStatus === 'Pending Review' || ev.aiReviewStatus === 'Needs Further Review') {
        tasks.push({
          id: `task-ai-${ev.evidenceId}`,
          title: `Review AI summary for ${ev.evidenceId}`,
          sub: `${ev.evidenceName} · Case ${ev.caseId}`,
          badge: ev.aiReviewStatus,
          page: 'AI Processing and Summary Review',
          evidenceId: ev.evidenceId,
          icon: BrainCircuit,
          tone: 'amber',
        });
      }
      if (ev.duplicateStatus === 'Exact Duplicate Found') {
        tasks.push({
          id: `task-dup-${ev.evidenceId}`,
          title: `Confirm duplicate flag on ${ev.evidenceId}`,
          sub: `Matches ${ev.matchingEvidenceId} · Preserved for audit`,
          badge: 'Duplicate Flagged',
          page: 'Evidence Management',
          evidenceId: ev.evidenceId,
          icon: Files,
          tone: 'red',
        });
      }
      if (ev.transferStatus === 'Not Transferred' || ev.transferStatus === 'Transfer Failed') {
        tasks.push({
          id: `task-tr-${ev.evidenceId}`,
          title: `Assign forensic expert for ${ev.evidenceId}`,
          sub: `${ev.evidenceName} · ${ev.transferStatus}`,
          badge: ev.transferStatus,
          page: 'Evidence Transfer',
          evidenceId: ev.evidenceId,
          icon: Send,
          tone: 'blue',
        });
      }
    });
    return tasks.slice(0, 5);
  }, [evidenceList]);

  const recentAiResults = useMemo(
    () => evidenceList.slice(0, 4),
    [evidenceList]
  );

  return (
    <>
      <DemoBanner
        title="Demonstration Data Only"
        text="All displayed case counts, evidence metrics, security statuses, and AI summaries are local demonstration data — not live system information."
      />

      <div className="stats-grid io-stats-grid">
        <StatCard
          label="Total Assigned Cases"
          value={stats.totalCases}
          delta="Demo"
          sub="officer portfolio"
          icon={FolderKanban}
          color="blue"
        />
        <StatCard
          label="Active Cases"
          value={stats.activeCases}
          delta="In Progress"
          sub="open & under review"
          icon={FolderOpen}
          color="amber"
        />
        <StatCard
          label="Completed Cases"
          value={stats.completedCases}
          delta="Closed"
          sub="finalized records"
          icon={FolderCheck}
          color="green"
        />
        <StatCard
          label="Total Evidence Records"
          value={stats.totalEvidence}
          delta="Sample"
          sub="across assigned cases"
          icon={Files}
          color="violet"
        />
        <StatCard
          label="Evidence Pending AI Review"
          value={stats.pendingAiReview}
          delta="Action Needed"
          sub="awaiting IO decision"
          icon={BrainCircuit}
          color="amber"
        />
        <StatCard
          label="Evidence Pending Transfer"
          value={stats.pendingTransfer}
          delta="Queue"
          sub="not yet transferred"
          icon={Send}
          color="blue"
        />
        <StatCard
          label="Successfully Registered"
          value={stats.registeredEvidence}
          delta="Sample"
          sub="demo pipeline complete"
          icon={ShieldCheck}
          color="green"
        />
      </div>

      <div className="dashboard-grid">
        <div className="panel chart-panel">
          <div className="panel-head">
            <div>
              <h3>Evidence Processing Overview (Sample Metrics)</h3>
              <p>Stage progression across uploaded, security-processed, AI-reviewed, and transferred records</p>
            </div>
            <Pill tone="blue">Demonstration Chart</Pill>
          </div>
          <div className="chart" style={{ height: 215 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={processingOverviewData} barSize={34}>
                <CartesianGrid stroke="#202c3d" vertical={false} />
                <XAxis
                  dataKey="stage"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8ba0b8', fontSize: 11 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8ba0b8', fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: '#17263a' }}
                  contentStyle={{
                    background: '#111b2a',
                    border: '1px solid #2b3a4e',
                    borderRadius: 10,
                    color: '#e9f1fc',
                    fontSize: 11,
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#4b9cff" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend">
            <span>
              <i /> Pipeline stage counts update as you upload, review, or transfer sample evidence
            </span>
            <button
              type="button"
              className="text-btn"
              onClick={() => go('Evidence Upload and Registration')}
            >
              Upload Evidence <ArrowUpRight size={13} />
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Case Status Overview</h3>
              <p>Distribution across investigation stages</p>
            </div>
            <button type="button" className="text-btn" onClick={() => go('Case Management')}>
              Manage cases <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="chart" style={{ height: 145 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={caseStatusData} layout="vertical" margin={{ left: 0, right: 12 }}>
                <XAxis type="number" hide allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="short"
                  width={68}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#9eb1c7', fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: '#17263a' }}
                  contentStyle={{
                    background: '#111b2a',
                    border: '1px solid #2b3a4e',
                    borderRadius: 10,
                    color: '#e9f1fc',
                    fontSize: 11,
                  }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={14}>
                  {caseStatusData.map((entry) => (
                    <Cell key={entry.status} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="service-overview-list" style={{ marginTop: 8 }}>
            {caseStatusData.map((row) => (
              <div className="service-overview-row" key={row.status}>
                <div className="service-overview-info">
                  <b>{row.status}</b>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <b style={{ fontSize: 12, color: '#eef4fc' }}>{row.count}</b>
                  <StatusPill value={row.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dashboard-lower" style={{ marginBottom: 16 }}>
        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Recent Cases</h3>
              <p>Latest investigation cases managed by the officer</p>
            </div>
            <button type="button" className="text-btn" onClick={() => go('Case Management')}>
              All cases <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="table-wrap">
            <table style={{ minWidth: 520 }}>
              <thead>
                <tr>
                  <th>CASE ID</th>
                  <th>TITLE</th>
                  <th>PRIORITY</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {cases.slice(0, 4).map((c) => (
                  <tr key={c.caseId}>
                    <td className="mono link">{c.caseId}</td>
                    <td>
                      <b>{c.title}</b>
                      <small className="cell-sub">{c.crimeCategory}</small>
                    </td>
                    <td>
                      <StatusPill value={c.priority} />
                    </td>
                    <td>
                      <StatusPill value={c.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Pending Tasks</h3>
              <p>Reviews, duplicate checks, and transfer actions</p>
            </div>
            <Pill tone="amber">{pendingTasks.length} Pending</Pill>
          </div>
          <div className="quick-actions">
            {pendingTasks.map((task) => {
              const Icon = task.icon;
              return (
                <button
                  type="button"
                  key={task.id}
                  onClick={() => go(task.page, task.evidenceId)}
                >
                  <span className={`quick-icon ${task.tone === 'red' ? 'amber' : task.tone}`}>
                    <Icon size={16} />
                  </span>
                  <span>
                    <b>{task.title}</b>
                    <small>{task.sub}</small>
                  </span>
                  <StatusPill value={task.badge} />
                </button>
              );
            })}
            {!pendingTasks.length && (
              <div style={{ padding: '16px 0', color: '#8497ad', fontSize: 11 }}>
                All sample evidence tasks have been processed.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="dashboard-lower">
        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Recent AI Processing Results (Sample)</h3>
              <p>Latest mock AI classification and summary outcomes</p>
            </div>
            <button
              type="button"
              className="text-btn"
              onClick={() => go('AI Processing and Summary Review')}
            >
              Review AI summaries <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="activity-list">
            {recentAiResults.map((ev) => (
              <div className="activity-row" key={ev.evidenceId}>
                <div className="activity-icon ai">
                  <BrainCircuit size={15} />
                </div>
                <div className="activity-copy">
                  <b>
                    {ev.evidenceId} · {ev.evidenceName}
                  </b>
                  <small>
                    Suggested: {ev.aiSuggestedCategory} · Case {ev.caseId}
                  </small>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <StatusPill value={ev.aiReviewStatus || ev.aiStatus} />
                  <button
                    type="button"
                    className="action-chip"
                    onClick={() => onInspectEvidence(ev.evidenceId)}
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Recent Evidence Activities</h3>
              <p>Investigation Officer local activity feed</p>
            </div>
            <button type="button" className="text-btn" onClick={() => go('Activity History')}>
              Full history <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="activity-list">
            {activities.slice(0, 4).map((act) => (
              <div className="activity-row" key={act.activityId}>
                <div
                  className={`activity-icon ${
                    act.status === 'Warning'
                      ? 'ai'
                      : act.activityType === 'Evidence Transferred'
                      ? 'transfer'
                      : 'verify'
                  }`}
                >
                  {act.activityType === 'Evidence Uploaded' ? (
                    <UploadCloud size={15} />
                  ) : act.activityType === 'Evidence Transferred' ? (
                    <Send size={15} />
                  ) : act.activityType === 'Evidence Registered' ? (
                    <CheckCircle2 size={15} />
                  ) : (
                    <History size={15} />
                  )}
                </div>
                <div className="activity-copy">
                  <b>{act.activityPerformed}</b>
                  <small>
                    {act.activityType} · Case {act.caseId}
                  </small>
                </div>
                <time>{act.dateTime.split('·')[0]}</time>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="system-strip">
        <div>
          <Clock size={14} className="muted-icon" />
          <b>Quick Workflow:</b>
          <small>Case Creation → Evidence Upload → Security Processing → AI Review → Forensic Transfer</small>
        </div>
        <button
          type="button"
          className="btn secondary"
          style={{ marginLeft: 'auto' }}
          onClick={() => go('Evidence Upload and Registration')}
        >
          Start Evidence Intake <ArrowRight size={14} />
        </button>
      </div>
    </>
  );
}
