import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CopyCheck,
  Database,
  FileCheck2,
  Hash,
  Link2,
  Lock,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { Button, Pill, StatusPill } from '../UI';

const STEP_ICONS = {
  'File Validation': FileCheck2,
  'SHA-256 Hash Generation': Hash,
  'Duplicate Detection': CopyCheck,
  'AES-256 Encryption': Lock,
  'Encrypted Evidence Storage in IPFS': Database,
  'Blockchain Evidence Registration': Link2,
};

function getStepStateClass(status) {
  if (status === 'Completed') return 'done';
  if (status === 'Failed') return 'failed';
  if (status === 'Processing') return 'processing';
  return '';
}

function getStepStatusIcon(status) {
  if (status === 'Completed') return CheckCircle2;
  if (status === 'Failed') return XCircle;
  if (status === 'Processing') return Clock;
  return ShieldAlert;
}

export default function SecurityPipelinePanel({
  evidence,
  onInspectEvidence,
  compact = false,
}) {
  if (!evidence) return null;

  const steps = evidence.securityPipeline || [];
  const completedCount = steps.filter((s) => s.status === 'Completed').length;
  const progressPct = steps.length ? Math.round((completedCount / steps.length) * 100) : 0;

  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h3>Security Processing – Demonstration Only</h3>
          <p>
            Visual pipeline simulation for {evidence.evidenceId} · No real hashing, encryption, IPFS upload, or blockchain tx performed
          </p>
        </div>
        <Pill tone="amber">Demonstration Only</Pill>
      </div>

      <div className="progress-wrap" style={{ marginTop: 4, marginBottom: 14 }}>
        <div className="progress-label">
          <span>Pipeline Completion ({completedCount}/{steps.length} steps)</span>
          <b>{progressPct}%</b>
        </div>
        <div className="progress-track">
          <i style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className="pipeline">
        {steps.map((item, idx) => {
          const Icon = STEP_ICONS[item.step] || getStepStatusIcon(item.status);
          return (
            <div className={`pipeline-step ${getStepStateClass(item.status)}`} key={item.step}>
              <span>
                <Icon size={15} />
              </span>
              <div>
                <b>
                  {idx + 1}. {item.step}
                </b>
                <small>{item.detail}</small>
              </div>
              <StatusPill value={item.status} />
            </div>
          );
        })}
      </div>

      {!compact && (
        <div className="hash-comparison" style={{ marginTop: 14 }}>
          <div>
            <label>SAMPLE SHA-256 HASH (PLACEHOLDER ONLY)</label>
            <code>{evidence.sha256Hash}</code>
          </div>
          <div className="form-grid" style={{ gap: 10 }}>
            <div className="hash-box">
              <small>SAMPLE ENCRYPTION STATUS</small>
              <div style={{ marginTop: 4 }}>
                <StatusPill value={evidence.encryptionStatus} />
              </div>
            </div>
            <div className="hash-box">
              <small>SAMPLE BLOCKCHAIN REGISTRATION</small>
              <div style={{ marginTop: 4 }}>
                <StatusPill value={evidence.blockchainStatus} />
              </div>
            </div>
          </div>
          <div>
            <label>SAMPLE IPFS CONTENT IDENTIFIER (CID)</label>
            <code>{evidence.ipfsCid}</code>
          </div>
          <div>
            <label>SAMPLE BLOCKCHAIN TRANSACTION ID</label>
            <code>{evidence.blockchainTxId}</code>
          </div>
        </div>
      )}

      <div
        className={`io-duplicate-box ${
          evidence.duplicateStatus === 'Exact Duplicate Found'
            ? 'is-warning'
            : evidence.duplicateStatus === 'Duplicate Check Pending'
            ? 'is-pending'
            : 'is-clear'
        }`}
        style={{ marginTop: 14 }}
      >
        <div className="io-duplicate-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {evidence.duplicateStatus === 'Exact Duplicate Found' ? (
              <AlertTriangle size={16} />
            ) : (
              <CopyCheck size={16} />
            )}
            <b>Duplicate Evidence Detection (Mock Data)</b>
          </div>
          <StatusPill value={evidence.duplicateStatus} />
        </div>

        <div className="io-duplicate-meta">
          <span>
            Evidence: <b className="mono">{evidence.evidenceId}</b> ({evidence.fileName})
          </span>
          <span>
            Case: <b className="mono">{evidence.caseId}</b>
          </span>
          <span>
            Match Ref:{' '}
            <b className="mono">{evidence.matchingEvidenceId || 'None'}</b>
          </span>
        </div>

        {evidence.duplicateStatus === 'Exact Duplicate Found' && (
          <div className="io-duplicate-warning">
            <span>
              Warning: Sample duplicate detected matching existing record{' '}
              <strong className="mono">{evidence.matchingEvidenceId}</strong>. Submission is preserved
              for audit integrity and is never automatically deleted.
            </span>
            {evidence.matchingEvidenceId && onInspectEvidence && (
              <Button
                kind="secondary"
                onClick={() => onInspectEvidence(evidence.matchingEvidenceId)}
              >
                View Matching Evidence
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
