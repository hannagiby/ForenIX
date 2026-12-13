import React, { useMemo, useState } from 'react';
import {
  Edit3,
  Eye,
  Files,
  FolderPlus,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  CASE_PRIORITIES,
  CASE_STATUSES,
  CRIME_CATEGORIES,
} from '../../data/ioMockData';
import { Button, DemoBanner, EmptyState, Modal, Pill, StatusPill } from '../UI';

function generateSampleCaseId(cases) {
  const nums = cases
    .map((c) => {
      const m = /^CYB2026(\d+)$/.exec(c.caseId);
      return m ? parseInt(m[1], 10) : 0;
    })
    .filter(Boolean);
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `CYB2026${String(next).padStart(3, '0')}`;
}

export default function CaseManagementPage({
  cases,
  evidenceList,
  onCreateCase,
  onUpdateCase,
  onInspectEvidence,
  go,
  notify,
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [formMode, setFormMode] = useState(null); // 'create' | 'edit' | null
  const [editingCase, setEditingCase] = useState(null);
  const [detailCase, setDetailCase] = useState(null);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    caseId: '',
    title: '',
    crimeCategory: CRIME_CATEGORIES[0],
    victimName: '',
    suspectDetails: '',
    description: '',
    incidentDate: '2026-12-13',
    priority: 'Medium',
    status: 'Open',
  });

  const filteredCases = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cases.filter((c) => {
      const matchesQuery =
        !q ||
        c.caseId.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.victimName.toLowerCase().includes(q) ||
        c.crimeCategory.toLowerCase().includes(q) ||
        (c.suspectDetails || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || c.priority === priorityFilter;
      const matchesCategory = categoryFilter === 'All' || c.crimeCategory === categoryFilter;
      return matchesQuery && matchesStatus && matchesPriority && matchesCategory;
    });
  }, [cases, query, statusFilter, priorityFilter, categoryFilter]);

  const evidenceCountByCase = useMemo(() => {
    const map = {};
    evidenceList.forEach((e) => {
      map[e.caseId] = (map[e.caseId] || 0) + 1;
    });
    return map;
  }, [evidenceList]);

  const openCreateModal = () => {
    setForm({
      caseId: generateSampleCaseId(cases),
      title: '',
      crimeCategory: CRIME_CATEGORIES[0],
      victimName: '',
      suspectDetails: '',
      description: '',
      incidentDate: '2026-12-13',
      priority: 'Medium',
      status: 'Open',
    });
    setEditingCase(null);
    setFormError('');
    setFormMode('create');
  };

  const openEditModal = (c) => {
    setForm({
      caseId: c.caseId,
      title: c.title,
      crimeCategory: c.crimeCategory,
      victimName: c.victimName,
      suspectDetails: c.suspectDetails || '',
      description: c.description,
      incidentDate: c.incidentDate,
      priority: c.priority,
      status: c.status,
    });
    setEditingCase(c);
    setFormError('');
    setFormMode('edit');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.victimName.trim() || !form.description.trim() || !form.incidentDate) {
      setFormError('Please fill in Case Title, Victim/Complainant Name, Incident Date, and Case Description.');
      return;
    }

    if (formMode === 'create') {
      onCreateCase({
        caseId: form.caseId.trim() || generateSampleCaseId(cases),
        title: form.title.trim(),
        crimeCategory: form.crimeCategory,
        victimName: form.victimName.trim(),
        suspectDetails: form.suspectDetails.trim(),
        description: form.description.trim(),
        incidentDate: form.incidentDate,
        priority: form.priority,
        status: form.status,
      });
      notify(`Demonstration case ${form.caseId} created in local state.`);
    } else if (formMode === 'edit' && editingCase) {
      const updated = {
        title: form.title.trim(),
        crimeCategory: form.crimeCategory,
        victimName: form.victimName.trim(),
        suspectDetails: form.suspectDetails.trim(),
        description: form.description.trim(),
        incidentDate: form.incidentDate,
        priority: form.priority,
        status: form.status,
      };
      onUpdateCase(editingCase.caseId, updated);
      if (detailCase && detailCase.caseId === editingCase.caseId) {
        setDetailCase((prev) => (prev ? { ...prev, ...updated } : null));
      }
      notify(`Updated case ${editingCase.caseId} in local state.`);
    }

    setFormMode(null);
    setEditingCase(null);
  };

  const resetFilters = () => {
    setQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setCategoryFilter('All');
  };

  const detailCaseEvidence = useMemo(() => {
    if (!detailCase) return [];
    return evidenceList.filter((ev) => ev.caseId === detailCase.caseId);
  }, [detailCase, evidenceList]);

  return (
    <>
      <DemoBanner
        title="Local Case State"
        text="Creating or editing cases updates demonstration records in React state only — no database operations are performed."
      />

      <div className="toolbar" style={{ flexWrap: 'wrap' }}>
        <div className="searchbox">
          <Search size={16} />
          <input
            placeholder="Search Case ID, title, victim, category, or suspect..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Filter by crime category">
          <option value="All">All categories</option>
          {CRIME_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} aria-label="Filter by priority">
          <option value="All">All priorities</option>
          {CASE_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option value="All">All statuses</option>
          {CASE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        {(query || statusFilter !== 'All' || priorityFilter !== 'All' || categoryFilter !== 'All') && (
          <Button kind="ghost" icon={RotateCcw} onClick={resetFilters}>
            Reset
          </Button>
        )}

        <Button icon={Plus} onClick={openCreateModal}>
          Create case
        </Button>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h3>Assigned Investigation Cases</h3>
            <p>
              Showing {filteredCases.length} of {cases.length} sample cases
            </p>
          </div>
          <Pill tone="blue">Investigation Docket</Pill>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>CASE ID</th>
                <th>CASE TITLE & CATEGORY</th>
                <th>VICTIM / COMPLAINANT</th>
                <th>INCIDENT DATE</th>
                <th>PRIORITY</th>
                <th>EVIDENCE</th>
                <th>CASE STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredCases.map((c) => (
                <tr key={c.caseId}>
                  <td className="mono link">{c.caseId}</td>
                  <td className="wrap-cell">
                    <b>{c.title}</b>
                    <small className="cell-sub">{c.crimeCategory}</small>
                  </td>
                  <td>{c.victimName}</td>
                  <td className="mono">{c.incidentDate}</td>
                  <td>
                    <StatusPill value={c.priority} />
                  </td>
                  <td>
                    <Pill tone="slate">
                      <Files size={11} /> {evidenceCountByCase[c.caseId] || 0} items
                    </Pill>
                  </td>
                  <td>
                    <StatusPill value={c.status} />
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="action-chip"
                        onClick={() => setDetailCase(c)}
                      >
                        <Eye size={13} /> View
                      </button>
                      <button
                        type="button"
                        className="action-chip"
                        onClick={() => openEditModal(c)}
                      >
                        <Edit3 size={13} /> Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filteredCases.length && (
            <EmptyState text="No sample investigation cases match your search or filters." />
          )}
        </div>
      </div>

      {formMode && (
        <Modal
          title={formMode === 'create' ? 'Create New Investigation Case' : `Edit Case · ${editingCase?.caseId}`}
          onClose={() => setFormMode(null)}
        >
          <form className="modal-body" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div>
                <label htmlFor="case-id">Case ID (Generated Sample ID)</label>
                <input
                  id="case-id"
                  className="input mono"
                  value={form.caseId}
                  readOnly
                />
              </div>
              <div>
                <label htmlFor="case-incident-date">Incident Date</label>
                <input
                  id="case-incident-date"
                  type="date"
                  className="input"
                  value={form.incidentDate}
                  onChange={(e) => setForm({ ...form, incidentDate: e.target.value })}
                />
              </div>
            </div>

            <label htmlFor="case-title">Case Title</label>
            <input
              id="case-title"
              className="input"
              placeholder="e.g. Corporate Email Compromise & Wire Fraud"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />

            <div className="form-grid">
              <div>
                <label htmlFor="case-category">Crime Category</label>
                <select
                  id="case-category"
                  className="input"
                  value={form.crimeCategory}
                  onChange={(e) => setForm({ ...form, crimeCategory: e.target.value })}
                >
                  {CRIME_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="case-victim">Victim / Complainant Name</label>
                <input
                  id="case-victim"
                  className="input"
                  placeholder="Full name or organization"
                  value={form.victimName}
                  onChange={(e) => setForm({ ...form, victimName: e.target.value })}
                />
              </div>
            </div>

            <label htmlFor="case-suspect">Suspect Details (Optional)</label>
            <input
              id="case-suspect"
              className="input"
              placeholder="Known alias, domain, IP range, or description"
              value={form.suspectDetails}
              onChange={(e) => setForm({ ...form, suspectDetails: e.target.value })}
            />

            <div className="form-grid">
              <div>
                <label htmlFor="case-priority">Priority</label>
                <select
                  id="case-priority"
                  className="input"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  {CASE_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="case-status">Case Status</label>
                <select
                  id="case-status"
                  className="input"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  {CASE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label htmlFor="case-desc">Case Description</label>
            <textarea
              id="case-desc"
              className="input"
              placeholder="Summarize incident background, initial findings, and scope..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />

            {formError && (
              <div className="login-alert" style={{ marginTop: 12 }}>
                <ShieldAlert size={15} />
                <span>{formError}</span>
              </div>
            )}

            <div className="modal-actions">
              <Button kind="ghost" onClick={() => setFormMode(null)}>
                Cancel
              </Button>
              <Button type="submit" icon={FolderPlus}>
                {formMode === 'create' ? 'Create sample case' : 'Save case changes'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {detailCase && (
        <Modal
          title={`Case Details · ${detailCase.caseId}`}
          onClose={() => setDetailCase(null)}
        >
          <div className="modal-body">
            <div className="detail-banner">
              <div className="file-icon">
                <FolderPlus size={18} />
              </div>
              <div>
                <b>{detailCase.title}</b>
                <small>
                  {detailCase.crimeCategory} · Incident Date: {detailCase.incidentDate}
                </small>
              </div>
              <StatusPill value={detailCase.status} />
            </div>

            <div className="detail-grid">
              <div>
                <small>CASE ID</small>
                <b className="mono">{detailCase.caseId}</b>
              </div>
              <div>
                <small>PRIORITY</small>
                <StatusPill value={detailCase.priority} />
              </div>
              <div>
                <small>VICTIM / COMPLAINANT</small>
                <b>{detailCase.victimName}</b>
              </div>
              <div>
                <small>CREATED BY</small>
                <b>{detailCase.createdBy}</b>
              </div>
              <div>
                <small>CREATED AT</small>
                <b>{detailCase.createdAt}</b>
              </div>
              <div>
                <small>LAST UPDATED</small>
                <b>{detailCase.updatedAt}</b>
              </div>
            </div>

            <div className="hash-box" style={{ marginBottom: 10 }}>
              <small>SUSPECT DETAILS</small>
              <p style={{ margin: 0, fontSize: 11, color: '#cbd8e7', lineHeight: 1.5 }}>
                {detailCase.suspectDetails || 'Not provided / Unknown at intake'}
              </p>
            </div>

            <div className="hash-box" style={{ marginBottom: 14 }}>
              <small>CASE DESCRIPTION</small>
              <p style={{ margin: 0, fontSize: 11, color: '#cbd8e7', lineHeight: 1.55 }}>
                {detailCase.description}
              </p>
            </div>

            <div className="io-detail-section">
              <div className="io-section-header">
                <h4>Associated Evidence ({detailCaseEvidence.length})</h4>
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => {
                    const cid = detailCase.caseId;
                    setDetailCase(null);
                    go('Evidence Upload and Registration', cid);
                  }}
                >
                  + Upload to this case
                </button>
              </div>
              {detailCaseEvidence.length > 0 ? (
                <div className="activity-list" style={{ marginTop: 6 }}>
                  {detailCaseEvidence.map((ev) => (
                    <div className="activity-row" key={ev.evidenceId}>
                      <div className="activity-copy">
                        <b>
                          <span className="mono link">{ev.evidenceId}</span> · {ev.evidenceName}
                        </b>
                        <small>
                          {ev.fileName} ({ev.fileType}) · {ev.category}
                        </small>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <StatusPill value={ev.evidenceStatus} />
                        <button
                          type="button"
                          className="action-chip"
                          onClick={() => {
                            setDetailCase(null);
                            onInspectEvidence(ev.evidenceId);
                          }}
                        >
                          Inspect
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '12px 0', fontSize: 11, color: '#8092a8' }}>
                  No digital evidence uploaded for this case yet.
                </div>
              )}
            </div>

            <div className="modal-actions">
              <Button
                kind="secondary"
                icon={Edit3}
                onClick={() => {
                  const target = detailCase;
                  setDetailCase(null);
                  openEditModal(target);
                }}
              >
                Edit case
              </Button>
              <Button onClick={() => setDetailCase(null)}>Close</Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
