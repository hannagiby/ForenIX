import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Microscope,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { FORENSIC_EXPERTS } from '../../data/ioMockData';
import { Button, DemoBanner, EmptyState, Modal, Pill, StatusPill } from '../UI';

export default function EvidenceTransferPage({
  cases,
  evidenceList,
  preselectedEvidenceId,
  onTransferEvidence,
  onInspectEvidence,
  notify,
}) {
  const [selectedCaseId, setSelectedCaseId] = useState('All');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState(
    preselectedEvidenceId ||
      evidenceList.find((e) => e.transferStatus !== 'Transferred')?.evidenceId ||
      evidenceList[0]?.evidenceId ||
      ''
  );
  const [selectedExpertId, setSelectedExpertId] = useState(FORENSIC_EXPERTS[0].id);
  const [remarks, setRemarks] = useState('');
  const [demoTransferOutcome, setDemoTransferOutcome] = useState('Transferred');
  const [formError, setFormError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    if (preselectedEvidenceId && evidenceList.some((e) => e.evidenceId === preselectedEvidenceId)) {
      const target = evidenceList.find((e) => e.evidenceId === preselectedEvidenceId);
      setSelectedCaseId(target.caseId);
      setSelectedEvidenceId(target.evidenceId);
    }
  }, [preselectedEvidenceId, evidenceList]);

  const selectableEvidence = useMemo(() => {
    if (selectedCaseId === 'All') return evidenceList;
    return evidenceList.filter((e) => e.caseId === selectedCaseId);
  }, [evidenceList, selectedCaseId]);

  useEffect(() => {
    if (
      selectableEvidence.length > 0 &&
      !selectableEvidence.some((e) => e.evidenceId === selectedEvidenceId)
    ) {
      setSelectedEvidenceId(selectableEvidence[0].evidenceId);
    }
  }, [selectableEvidence, selectedEvidenceId]);

  const activeEvidence = useMemo(
    () => evidenceList.find((e) => e.evidenceId === selectedEvidenceId) || null,
    [evidenceList, selectedEvidenceId]
  );

  const activeExpert = useMemo(
    () => FORENSIC_EXPERTS.find((ex) => ex.id === selectedExpertId) || FORENSIC_EXPERTS[0],
    [selectedExpertId]
  );

  const filteredTableRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return evidenceList.filter((ev) => {
      const matchesQuery =
        !q ||
        ev.evidenceId.toLowerCase().includes(q) ||
        ev.evidenceName.toLowerCase().includes(q) ||
        ev.caseId.toLowerCase().includes(q) ||
        (ev.assignedExpert || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || ev.transferStatus === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [evidenceList, query, statusFilter]);

  const handleOpenConfirm = (e) => {
    e.preventDefault();
    if (!selectedEvidenceId || !activeEvidence) {
      setFormError('Please select an evidence record to transfer.');
      return;
    }
    if (!selectedExpertId) {
      setFormError('Please select an authorized Forensic Expert.');
      return;
    }
    if (!remarks.trim()) {
      setFormError('Please enter transfer description / remarks for the forensic specialist.');
      return;
    }
    setFormError('');
    setConfirmOpen(true);
  };

  const handleConfirmTransfer = () => {
    onTransferEvidence(activeEvidence.evidenceId, {
      expertName: activeExpert.name,
      remarks: remarks.trim(),
      transferStatus: demoTransferOutcome,
    });
    setConfirmOpen(false);
    setRemarks('');
    notify(
      `Demonstration transfer status for ${activeEvidence.evidenceId} updated to "${demoTransferOutcome}".`
    );
  };

  return (
    <>
      <DemoBanner
        title="Demonstration Transfer Interface"
        text="Transfers update local React state only. No actual account-to-account transfers, Forensic Expert dashboard records, or blockchain custody entries are created."
      />

      <div className="two-col" style={{ marginBottom: 16 }}>
        <form className="panel form-panel" onSubmit={handleOpenConfirm}>
          <div className="panel-head">
            <div>
              <h3>Transfer Evidence to Forensic Expert</h3>
              <p>Select case, evidence artifact, and target laboratory specialist</p>
            </div>
            <Pill tone="violet">Sample Custody Handoff</Pill>
          </div>

          <div className="form-grid">
            <div>
              <label htmlFor="tr-case">Select Case</label>
              <select
                id="tr-case"
                className="input"
                value={selectedCaseId}
                onChange={(e) => setSelectedCaseId(e.target.value)}
              >
                <option value="All">All Officer Cases</option>
                {cases.map((c) => (
                  <option key={c.caseId} value={c.caseId}>
                    {c.caseId} — {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tr-evidence">Select Evidence</label>
              <select
                id="tr-evidence"
                className="input"
                value={selectedEvidenceId}
                onChange={(e) => setSelectedEvidenceId(e.target.value)}
              >
                {selectableEvidence.map((ev) => (
                  <option key={ev.evidenceId} value={ev.evidenceId}>
                    {ev.evidenceId} — {ev.evidenceName} ({ev.transferStatus})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {activeEvidence && (
            <div className="detail-banner" style={{ marginTop: 14 }}>
              <div>
                <b>
                  {activeEvidence.evidenceId} · {activeEvidence.evidenceName}
                </b>
                <small>
                  Case {activeEvidence.caseId} · {activeEvidence.fileType} ({activeEvidence.fileSize}) · Current
                  Transfer: {activeEvidence.transferStatus}
                </small>
              </div>
              <StatusPill value={activeEvidence.evidenceStatus} />
            </div>
          )}

          <div className="form-grid">
            <div>
              <label htmlFor="tr-expert">Select Forensic Expert</label>
              <select
                id="tr-expert"
                className="input"
                value={selectedExpertId}
                onChange={(e) => setSelectedExpertId(e.target.value)}
              >
                {FORENSIC_EXPERTS.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name} — {ex.department}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tr-demo-outcome">Simulated Transfer Status</label>
              <select
                id="tr-demo-outcome"
                className="input"
                value={demoTransferOutcome}
                onChange={(e) => setDemoTransferOutcome(e.target.value)}
              >
                <option value="Transferred">Transferred</option>
                <option value="Transfer Pending">Transfer Pending</option>
                <option value="Transfer Failed">Transfer Failed</option>
              </select>
            </div>
          </div>

          <label htmlFor="tr-remarks">Transfer Description / Remarks</label>
          <textarea
            id="tr-remarks"
            className="input"
            placeholder="Specify forensic examination scope, priority artifacts, or special handling instructions..."
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />

          {formError && (
            <div className="login-alert" style={{ marginTop: 12 }}>
              <ShieldAlert size={15} />
              <span>{formError}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <Button type="submit" icon={Send}>
              Initiate Demonstration Transfer
            </Button>
          </div>
        </form>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Sample Forensic Experts Directory</h3>
              <p>Authorized laboratory specialists (demonstration profiles)</p>
            </div>
            <Pill tone="blue">
              <Microscope size={12} /> {FORENSIC_EXPERTS.length} Experts
            </Pill>
          </div>

          <div className="io-queue-list">
            {FORENSIC_EXPERTS.map((expert) => {
              const isSelected = expert.id === selectedExpertId;
              return (
                <button
                  type="button"
                  key={expert.id}
                  className={`io-queue-item ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedExpertId(expert.id)}
                >
                  <div className="io-queue-top">
                    <b>{expert.name}</b>
                    <StatusPill value="Active" />
                  </div>
                  <small>
                    {expert.department} · {expert.specialization}
                  </small>
                  <small className="mono" style={{ marginTop: 4, color: '#74b7ff' }}>
                    {expert.id} · {expert.email} · Sample Queue: {expert.activeQueue}
                  </small>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="searchbox">
          <Search size={16} />
          <input
            placeholder="Search Evidence ID, name, Case ID, or assigned Forensic Expert..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by transfer status"
        >
          <option value="All">All transfer statuses</option>
          <option value="Not Transferred">Not Transferred</option>
          <option value="Transfer Pending">Transfer Pending</option>
          <option value="Transferred">Transferred</option>
          <option value="Transfer Failed">Transfer Failed</option>
        </select>
        {(query || statusFilter !== 'All') && (
          <Button
            kind="ghost"
            icon={RotateCcw}
            onClick={() => {
              setQuery('');
              setStatusFilter('All');
            }}
          >
            Reset
          </Button>
        )}
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h3>Evidence Transfer Status Tracking</h3>
            <p>Showing {filteredTableRows.length} of {evidenceList.length} officer evidence records</p>
          </div>
          <Pill tone="slate">Local State Tracking</Pill>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>EVIDENCE ID</th>
                <th>EVIDENCE NAME</th>
                <th>CASE ID</th>
                <th>CURRENT EVIDENCE STATUS</th>
                <th>ASSIGNED FORENSIC EXPERT</th>
                <th>TRANSFER DATE</th>
                <th>TRANSFER STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredTableRows.map((ev) => (
                <tr key={ev.evidenceId}>
                  <td className="mono link">{ev.evidenceId}</td>
                  <td>
                    <b>{ev.evidenceName}</b>
                    <small className="cell-sub mono">{ev.fileName}</small>
                  </td>
                  <td className="mono link">{ev.caseId}</td>
                  <td>
                    <StatusPill value={ev.evidenceStatus} />
                  </td>
                  <td>{ev.assignedExpert || 'Unassigned'}</td>
                  <td>{ev.transferDate || '—'}</td>
                  <td>
                    <StatusPill value={ev.transferStatus} />
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="action-chip"
                        onClick={() => {
                          setSelectedCaseId(ev.caseId);
                          setSelectedEvidenceId(ev.evidenceId);
                        }}
                      >
                        Select
                      </button>
                      <button
                        type="button"
                        className="action-chip"
                        onClick={() => onInspectEvidence(ev.evidenceId)}
                      >
                        <Eye size={13} /> Details
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filteredTableRows.length && (
            <EmptyState text="No evidence records match your transfer filter criteria." />
          )}
        </div>
      </div>

      {confirmOpen && activeEvidence && (
        <Modal title="Confirm Demonstration Evidence Transfer" onClose={() => setConfirmOpen(false)}>
          <div className="modal-body">
            <div className="info-callout" style={{ marginBottom: 14 }}>
              <AlertTriangle size={16} />
              <div>
                <b>Demonstration Handoff Only</b>
                <p>
                  This updates the displayed transfer status in local React state and adds a sample
                  activity entry. No real account transfer or blockchain custody transaction is executed.
                </p>
              </div>
            </div>

            <div className="detail-grid" style={{ padding: '6px 0 12px' }}>
              <div>
                <small>EVIDENCE RECORD</small>
                <b className="mono">
                  {activeEvidence.evidenceId} — {activeEvidence.evidenceName}
                </b>
              </div>
              <div>
                <small>ASSOCIATED CASE</small>
                <b className="mono">{activeEvidence.caseId}</b>
              </div>
              <div>
                <small>TARGET FORENSIC EXPERT</small>
                <b>
                  {activeExpert.name} ({activeExpert.department})
                </b>
              </div>
              <div>
                <small>NEW DEMO TRANSFER STATUS</small>
                <StatusPill value={demoTransferOutcome} />
              </div>
            </div>

            <div className="hash-box">
              <small>TRANSFER REMARKS</small>
              <p style={{ margin: 0, fontSize: 11, color: '#cbd8e7' }}>{remarks}</p>
            </div>

            <div className="modal-actions">
              <Button kind="ghost" onClick={() => setConfirmOpen(false)}>
                Cancel
              </Button>
              <Button icon={CheckCircle2} onClick={handleConfirmTransfer}>
                Confirm Transfer (Demo)
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
