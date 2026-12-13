import React from 'react';
import {
  BrainCircuit,
  FileAudio,
  FileImage,
  FileText,
  FileVideo,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { Button, Modal, Pill, StatusPill } from '../UI';
import SecurityPipelinePanel from './SecurityPipelinePanel';

function EvidencePreview({ evidence }) {
  const type = (evidence.fileType || '').toUpperCase();
  const isImage = type === 'PNG' || type === 'JPG' || type === 'JPEG';
  const isVideo = type === 'MP4';
  const isAudio = type === 'MP3' || type === 'WAV';

  const Icon = isImage
    ? FileImage
    : isVideo
    ? FileVideo
    : isAudio
    ? FileAudio
    : FileText;

  return (
    <div className="io-preview-card">
      <div className="io-preview-head">
        <span className="pill blue">SAMPLE FILE PREVIEW · {type}</span>
        <small className="muted">{evidence.fileSize}</small>
      </div>

      {isImage && evidence.previewUrl ? (
        <div className="io-preview-media">
          <img src={evidence.previewUrl} alt={evidence.fileName} />
        </div>
      ) : isVideo && evidence.previewUrl ? (
        <div className="io-preview-media">
          <video src={evidence.previewUrl} controls />
        </div>
      ) : isAudio && evidence.previewUrl ? (
        <div className="io-preview-audio">
          <audio src={evidence.previewUrl} controls style={{ width: '100%' }} />
        </div>
      ) : (
        <div className="media-preview" style={{ margin: '10px 0 0' }}>
          <div className="preview-art">
            <Icon size={24} />
            <span>{type}</span>
          </div>
          <div>
            <b>{evidence.previewHeadline || `${type} SAMPLE ARTIFACT`}</b>
            <small>{evidence.previewCaption || evidence.fileName}</small>
            {isAudio && (
              <div className="io-waveform" aria-hidden="true">
                <span style={{ height: 10 }} />
                <span style={{ height: 20 }} />
                <span style={{ height: 14 }} />
                <span style={{ height: 24 }} />
                <span style={{ height: 16 }} />
                <span style={{ height: 22 }} />
                <span style={{ height: 12 }} />
                <span style={{ height: 18 }} />
                <span style={{ height: 9 }} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function EvidenceDetailModal({
  evidence,
  caseRecord,
  onClose,
  onSelectMatchingEvidence,
  onNavigate,
}) {
  if (!evidence) return null;

  const metadataEntries = Object.entries(evidence.aiExtractedMetadata || {});

  return (
    <Modal
      title={`Evidence Details · ${evidence.evidenceId}`}
      onClose={onClose}
    >
      <div className="modal-body io-detail-modal">
        <div className="info-callout" style={{ marginBottom: 14 }}>
          <Info size={16} />
          <div>
            <b>Sample Demonstration Record</b>
            <p>
              All SHA-256 hashes, encryption indicators, IPFS CIDs, blockchain transaction IDs, and
              AI outputs shown here are sample demonstration values — not live cryptographic or
              external operations.
            </p>
          </div>
        </div>

        <div className="detail-banner">
          <div className="file-icon">
            <ShieldCheck size={18} />
          </div>
          <div>
            <b>{evidence.evidenceName}</b>
            <small>
              {evidence.fileName} · {evidence.fileType} · {evidence.fileSize}
            </small>
          </div>
          <StatusPill value={evidence.evidenceStatus} />
        </div>

        <EvidencePreview evidence={evidence} />

        <div className="io-detail-section">
          <h4>Basic Evidence Information</h4>
          <div className="detail-grid" style={{ padding: '10px 0 4px' }}>
            <div>
              <small>EVIDENCE ID</small>
              <b className="mono">{evidence.evidenceId}</b>
            </div>
            <div>
              <small>FILE NAME</small>
              <b className="mono">{evidence.fileName}</b>
            </div>
            <div>
              <small>FILE TYPE & SIZE</small>
              <b>
                {evidence.fileType} · {evidence.fileSize}
              </b>
            </div>
            <div>
              <small>ASSOCIATED CASE</small>
              <b>
                <span className="mono link">{evidence.caseId}</span>
                {caseRecord ? ` — ${caseRecord.title}` : ''}
              </b>
            </div>
            <div>
              <small>UPLOADED BY</small>
              <b>{evidence.uploadedBy}</b>
            </div>
            <div>
              <small>UPLOAD DATE & TIME</small>
              <b>{evidence.uploadDateTime}</b>
            </div>
          </div>
          <div className="hash-box" style={{ marginTop: 8 }}>
            <small>EVIDENCE DESCRIPTION</small>
            <p style={{ margin: 0, fontSize: 11, color: '#cad7e6', lineHeight: 1.55 }}>
              {evidence.description}
            </p>
          </div>
        </div>

        <div className="io-detail-section">
          <div className="io-section-header">
            <h4>Security Information (Sample / Demonstration Data)</h4>
            <Pill tone="amber">Sample Data</Pill>
          </div>
          <div className="detail-grid" style={{ padding: '10px 0 4px' }}>
            <div>
              <small>ENCRYPTION STATUS</small>
              <StatusPill value={evidence.encryptionStatus} />
            </div>
            <div>
              <small>IPFS STORAGE STATUS</small>
              <StatusPill value={evidence.ipfsStatus} />
            </div>
            <div>
              <small>BLOCKCHAIN REGISTRATION</small>
              <StatusPill value={evidence.blockchainStatus} />
            </div>
            <div>
              <small>DUPLICATE DETECTION</small>
              <StatusPill value={evidence.duplicateStatus} />
            </div>
          </div>
          <div className="hash-comparison" style={{ marginTop: 8 }}>
            <div>
              <label>SHA-256 HASH (SAMPLE PLACEHOLDER)</label>
              <code>{evidence.sha256Hash}</code>
            </div>
            <div>
              <label>CONTENT IDENTIFIER (IPFS CID – SAMPLE VALUE)</label>
              <code>{evidence.ipfsCid}</code>
            </div>
            <div>
              <label>BLOCKCHAIN TRANSACTION ID (SAMPLE VALUE)</label>
              <code>{evidence.blockchainTxId}</code>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <SecurityPipelinePanel
            evidence={evidence}
            onInspectEvidence={onSelectMatchingEvidence}
            compact
          />
        </div>

        <div className="io-detail-section">
          <div className="io-section-header">
            <h4>
              <BrainCircuit size={14} style={{ display: 'inline', marginRight: 6 }} />
              AI Processing Information (Sample AI-Generated Results)
            </h4>
            <StatusPill value={evidence.aiStatus} />
          </div>

          <div className="detail-grid" style={{ padding: '10px 0 4px' }}>
            <div>
              <small>SUGGESTED EVIDENCE CATEGORY</small>
              <b>{evidence.aiSuggestedCategory}</b>
            </div>
            <div>
              <small>AI REVIEW STATUS</small>
              <StatusPill value={evidence.aiReviewStatus || 'Pending Review'} />
            </div>
          </div>

          {metadataEntries.length > 0 && (
            <div className="metadata-grid" style={{ marginTop: 6, marginBottom: 10 }}>
              {metadataEntries.map(([k, v]) => (
                <div className="hash-box" key={k}>
                  <small>{k.toUpperCase()}</small>
                  <b style={{ fontSize: 10, color: '#dce7f5' }}>{v}</b>
                </div>
              ))}
            </div>
          )}

          <div className="hash-box" style={{ marginBottom: 8 }}>
            <small>SAMPLE AI-GENERATED SUMMARY (READ-ONLY)</small>
            <p style={{ margin: 0, fontSize: 11, color: '#c7d5e5', lineHeight: 1.55 }}>
              {evidence.aiGeneratedSummary}
            </p>
          </div>

          <div className="hash-box">
            <small>INVESTIGATOR-APPROVED SUMMARY</small>
            <p style={{ margin: 0, fontSize: 11, color: '#a8e4ca', lineHeight: 1.55 }}>
              {evidence.investigatorApprovedSummary
                ? evidence.investigatorApprovedSummary
                : 'Not yet approved by Investigation Officer.'}
            </p>
          </div>
        </div>

        <div className="modal-actions">
          {onNavigate && (
            <>
              <Button
                kind="secondary"
                onClick={() => {
                  onClose();
                  onNavigate('AI Processing and Summary Review', evidence.evidenceId);
                }}
              >
                Open AI Review
              </Button>
              <Button
                kind="secondary"
                onClick={() => {
                  onClose();
                  onNavigate('Evidence Transfer', evidence.evidenceId);
                }}
              >
                Transfer Evidence
              </Button>
            </>
          )}
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </Modal>
  );
}
