import React, { useEffect, useMemo, useState } from 'react';
import {
  BrainCircuit,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Eye,
  FileSearch,
  Info,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Button, DemoBanner, EmptyState, Pill, StatusPill } from '../UI';

const AI_STEPS = [
  { step: 'Read-Only Copy of Original Evidence', desc: 'Original artifact stays untouched and read-only' },
  { step: 'Metadata Extraction', desc: 'EXIF, container, page, and timestamp attributes' },
  { step: 'Evidence Classification', desc: 'Mock category prediction from sample features' },
  { step: 'AI Summary Generation', desc: 'Sample textual briefing synthesized for officer' },
  { step: 'Investigator Review', desc: 'Human-in-the-loop acceptance, edit, or flag' },
];

export default function AIReviewPage({
  evidenceList,
  preselectedEvidenceId,
  onReviewDecision,
  onInspectEvidence,
  notify,
}) {
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedId, setSelectedId] = useState(
    preselectedEvidenceId ||
      evidenceList.find((e) => e.aiReviewStatus === 'Pending Review')?.evidenceId ||
      evidenceList[0]?.evidenceId ||
      ''
  );
  const [isEditing, setIsEditing] = useState(false);
  const [draftSummary, setDraftSummary] = useState('');

  useEffect(() => {
    if (preselectedEvidenceId && evidenceList.some((e) => e.evidenceId === preselectedEvidenceId)) {
      setSelectedId(preselectedEvidenceId);
    }
  }, [preselectedEvidenceId, evidenceList]);

  const filteredQueue = useMemo(() => {
    if (filterStatus === 'All') return evidenceList;
    return evidenceList.filter((e) => (e.aiReviewStatus || 'Pending Review') === filterStatus);
  }, [evidenceList, filterStatus]);

  const selectedEvidence = useMemo(
    () => evidenceList.find((e) => e.evidenceId === selectedId) || filteredQueue[0] || null,
    [evidenceList, selectedId, filteredQueue]
  );

  useEffect(() => {
    if (selectedEvidence) {
      setIsEditing(false);
      setDraftSummary(
        selectedEvidence.investigatorApprovedSummary || selectedEvidence.aiGeneratedSummary || ''
      );
    }
  }, [selectedEvidence?.evidenceId]);

  const handleAccept = () => {
    if (!selectedEvidence) return;
    onReviewDecision(selectedEvidence.evidenceId, {
      reviewStatus: 'Accepted',
      aiStatus: 'Completed',
      approvedSummary: selectedEvidence.aiGeneratedSummary,
    });
    setIsEditing(false);
    notify(`Accepted sample AI summary for ${selectedEvidence.evidenceId}.`);
  };

  const handleSaveEdit = () => {
    if (!selectedEvidence) return;
    if (!draftSummary.trim()) {
      notify('Please enter an investigator summary before saving.', 'error');
      return;
    }
    onReviewDecision(selectedEvidence.evidenceId, {
      reviewStatus: 'Edited & Approved',
      aiStatus: 'Completed',
      approvedSummary: draftSummary.trim(),
    });
    setIsEditing(false);
    notify(`Saved investigator-approved summary for ${selectedEvidence.evidenceId}.`);
  };

  const handleReject = () => {
    if (!selectedEvidence) return;
    onReviewDecision(selectedEvidence.evidenceId, {
      reviewStatus: 'Rejected',
      aiStatus: 'Rejected',
      approvedSummary: '',
    });
    setIsEditing(false);
    notify(`Rejected AI summary for ${selectedEvidence.evidenceId}.`, 'info');
  };

  const handleFurtherReview = () => {
    if (!selectedEvidence) return;
    onReviewDecision(selectedEvidence.evidenceId, {
      reviewStatus: 'Needs Further Review',
      aiStatus: 'Needs Further Review',
      approvedSummary: selectedEvidence.investigatorApprovedSummary || '',
    });
    setIsEditing(false);
    notify(`Marked ${selectedEvidence.evidenceId} for further investigator review.`, 'info');
  };

  const metadataEntries = selectedEvidence
    ? Object.entries(selectedEvidence.aiExtractedMetadata || {})
    : [];

  return (
    <>
      <DemoBanner
        title="Sample AI-Generated Results"
        text="Mock AI classifications and summaries are displayed for demonstration only. No Python, OpenCV, Scikit-learn, or external AI APIs are connected, and original evidence files are never modified."
      />

      <div className="two-col">
        <div className="side-stack">
          <div className="panel">
            <div className="panel-head">
              <div>
                <h3>Evidence AI Queue</h3>
                <p>Select an item to review sample AI output</p>
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                aria-label="Filter AI queue by review status"
              >
                <option value="All">All ({evidenceList.length})</option>
                <option value="Pending Review">Pending Review</option>
                <option value="Needs Further Review">Needs Further Review</option>
                <option value="Accepted">Accepted</option>
                <option value="Edited & Approved">Edited & Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div className="io-queue-list">
              {filteredQueue.map((ev) => {
                const isSelected = selectedEvidence?.evidenceId === ev.evidenceId;
                return (
                  <button
                    type="button"
                    key={ev.evidenceId}
                    className={`io-queue-item ${isSelected ? 'active' : ''}`}
                    onClick={() => setSelectedId(ev.evidenceId)}
                  >
                    <div className="io-queue-top">
                      <span className="mono link">{ev.evidenceId}</span>
                      <StatusPill value={ev.aiReviewStatus || 'Pending Review'} />
                    </div>
                    <b>{ev.evidenceName}</b>
                    <small>
                      Case {ev.caseId} · {ev.fileType} · Suggested: {ev.aiSuggestedCategory}
                    </small>
                  </button>
                );
              })}
              {!filteredQueue.length && (
                <EmptyState text="No evidence items match the selected AI review status." />
              )}
            </div>
          </div>

          {selectedEvidence && (
            <div className="panel">
              <div className="panel-head">
                <div>
                  <h3>AI Processing Pipeline (Visual)</h3>
                  <p>Read-only analysis sequence for {selectedEvidence.evidenceId}</p>
                </div>
                <Pill tone="violet">Read-Only Copy</Pill>
              </div>
              <div className="pipeline">
                {AI_STEPS.map((meta, idx) => {
                  const pipeState = selectedEvidence.aiPipeline?.[idx]?.status ||
                    (idx < 4
                      ? 'Completed'
                      : selectedEvidence.aiReviewStatus === 'Pending Review'
                      ? 'Pending'
                      : selectedEvidence.aiReviewStatus === 'Needs Further Review'
                      ? 'Processing'
                      : 'Completed');
                  return (
                    <div
                      key={meta.step}
                      className={`pipeline-step ${pipeState === 'Completed' ? 'done' : ''}`}
                    >
                      <span>
                        {pipeState === 'Completed' ? (
                          <CheckCircle2 size={15} />
                        ) : idx === 0 ? (
                          <Copy size={15} />
                        ) : idx === 1 ? (
                          <FileSearch size={15} />
                        ) : (
                          <BrainCircuit size={15} />
                        )}
                      </span>
                      <div>
                        <b>
                          {idx + 1}. {meta.step}
                        </b>
                        <small>{meta.desc}</small>
                      </div>
                      <StatusPill value={pipeState} />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="side-stack">
          {selectedEvidence ? (
            <div className="panel">
              <div className="panel-head">
                <div>
                  <h3>Sample AI-Generated Results · {selectedEvidence.evidenceId}</h3>
                  <p>
                    {selectedEvidence.evidenceName} ({selectedEvidence.fileName}) · Case{' '}
                    {selectedEvidence.caseId}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <StatusPill value={selectedEvidence.aiStatus} />
                  <button
                    type="button"
                    className="action-chip"
                    onClick={() => onInspectEvidence(selectedEvidence.evidenceId)}
                  >
                    <Eye size={13} /> Details
                  </button>
                </div>
              </div>

              <div className="detail-grid" style={{ paddingTop: 4 }}>
                <div>
                  <small>SUGGESTED EVIDENCE CATEGORY</small>
                  <b>{selectedEvidence.aiSuggestedCategory}</b>
                </div>
                <div>
                  <small>EXTRACTED DATE & TIME</small>
                  <b>{selectedEvidence.aiExtractedDateTime}</b>
                </div>
                <div>
                  <small>FILE TYPE</small>
                  <b>
                    {selectedEvidence.fileType} ({selectedEvidence.fileSize})
                  </b>
                </div>
                <div>
                  <small>AI PROCESSING STATUS</small>
                  <StatusPill value={selectedEvidence.aiStatus} />
                </div>
              </div>

              <div className="result-block">
                <small>EXTRACTED FILE METADATA (SAMPLE)</small>
                <div className="metadata-grid">
                  {metadataEntries.map(([key, val]) => (
                    <div className="hash-box" key={key}>
                      <small>{key.toUpperCase()}</small>
                      <b style={{ fontSize: 10 }}>{val}</b>
                    </div>
                  ))}
                </div>
              </div>

              <div className="result-block">
                <small>RELEVANT TEXT OR EXTRACTED INFORMATION (SAMPLE)</small>
                <div className="hash-box">
                  <p style={{ margin: 0, fontSize: 11, color: '#cbd8e7', lineHeight: 1.6 }}>
                    {selectedEvidence.aiRelevantText}
                  </p>
                </div>
              </div>

              <div className="result-block">
                <div className="io-section-header">
                  <small style={{ margin: 0 }}>SAMPLE AI-GENERATED SUMMARY (IMMUTABLE READ-ONLY)</small>
                  <Pill tone="amber">Sample AI Output</Pill>
                </div>
                <div className="hash-box" style={{ marginTop: 8, borderColor: '#374c67' }}>
                  <p style={{ margin: 0, fontSize: 11, color: '#dce8f6', lineHeight: 1.65 }}>
                    {selectedEvidence.aiGeneratedSummary}
                  </p>
                </div>
              </div>

              <div className="result-block">
                <div className="io-section-header">
                  <small style={{ margin: 0 }}>INVESTIGATOR REVIEW & APPROVED SUMMARY</small>
                  <StatusPill value={selectedEvidence.aiReviewStatus || 'Pending Review'} />
                </div>

                {isEditing ? (
                  <div style={{ marginTop: 10 }}>
                    <textarea
                      className="input"
                      rows={4}
                      value={draftSummary}
                      onChange={(e) => setDraftSummary(e.target.value)}
                      placeholder="Write or refine the investigator-approved summary..."
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 10 }}>
                      <Button kind="ghost" onClick={() => setIsEditing(false)}>
                        Cancel
                      </Button>
                      <Button icon={Check} onClick={handleSaveEdit}>
                        Save Approved Summary
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div
                    className="hash-box"
                    style={{
                      marginTop: 8,
                      borderColor: selectedEvidence.investigatorApprovedSummary ? '#265c4a' : '#26364a',
                      background: selectedEvidence.investigatorApprovedSummary ? '#0f221d' : '#0c1522',
                    }}
                  >
                    {selectedEvidence.investigatorApprovedSummary ? (
                      <p style={{ margin: 0, fontSize: 11, color: '#baf0d7', lineHeight: 1.65 }}>
                        {selectedEvidence.investigatorApprovedSummary}
                      </p>
                    ) : (
                      <p style={{ margin: 0, fontSize: 11, color: '#8396ad' }}>
                        No investigator-approved summary recorded yet. Use the review actions below to
                        accept, edit, reject, or flag for further review.
                      </p>
                    )}

                    {(selectedEvidence.reviewedBy || selectedEvidence.reviewDateTime) && (
                      <div className="io-review-meta">
                        <span>
                          <ShieldCheck size={13} /> Reviewer: <b>{selectedEvidence.reviewedBy}</b>
                        </span>
                        <span>
                          <Clock size={13} /> Sample Review Time:{' '}
                          <b>{selectedEvidence.reviewDateTime}</b>
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div className="io-review-actions">
                  <Button icon={CheckCircle2} onClick={handleAccept}>
                    Accept Summary
                  </Button>
                  <Button
                    kind="secondary"
                    icon={Edit3}
                    onClick={() => {
                      setDraftSummary(
                        selectedEvidence.investigatorApprovedSummary ||
                          selectedEvidence.aiGeneratedSummary ||
                          ''
                      );
                      setIsEditing(true);
                    }}
                  >
                    Edit Summary
                  </Button>
                  <Button kind="ghost" icon={RotateCcw} onClick={handleFurtherReview}>
                    Mark for Further Review
                  </Button>
                  <Button
                    kind="ghost"
                    className="io-danger-btn"
                    icon={XCircle}
                    onClick={handleReject}
                  >
                    Reject Summary
                  </Button>
                </div>
              </div>

              <div className="info-callout" style={{ marginTop: 10 }}>
                <Info size={15} />
                <div>
                  <b>Original Evidence Preservation</b>
                  <p>
                    Accepting, editing, or rejecting a summary updates only the separate{' '}
                    <b>Investigator-Approved Summary</b> field in React state; the AI-generated summary
                    and original evidence metadata remain intact.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="panel">
              <EmptyState text="Select an evidence record from the left queue to review sample AI results." />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
