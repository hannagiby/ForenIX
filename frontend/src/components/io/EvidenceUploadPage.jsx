import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileAudio,
  FileImage,
  FileText,
  FileVideo,
  Info,
  ShieldAlert,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  EVIDENCE_CATEGORIES,
  SUPPORTED_UPLOAD_FORMATS,
} from '../../data/ioMockData';
import { Button, DemoBanner, Modal, Pill, StatusPill } from '../UI';
import SecurityPipelinePanel from './SecurityPipelinePanel';

const ALLOWED_EXTENSIONS = ['JPG', 'JPEG', 'PNG', 'PDF', 'DOCX', 'MP4', 'MP3', 'WAV'];
const MAX_SIZE_BYTES = 250 * 1024 * 1024;

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getExtension(name) {
  const parts = (name || '').split('.');
  return parts.length > 1 ? parts.pop().toUpperCase() : '';
}

function generateSampleEvidenceId(evidenceList) {
  const nums = evidenceList
    .map((e) => {
      const m = /^EVD-2026-(\d+)$/.exec(e.evidenceId);
      return m ? parseInt(m[1], 10) : 0;
    })
    .filter(Boolean);
  const next = (nums.length ? Math.max(...nums) : 100) + 1;
  return `EVD-2026-${String(next).padStart(3, '0')}`;
}

function makeSampleHex(seed, length) {
  const chars = '0123456789abcdef';
  let out = '';
  let acc = seed.split('').reduce((a, ch) => a + ch.charCodeAt(0) * 17, 42);
  for (let i = 0; i < length; i += 1) {
    acc = (acc * 1103515245 + 12345) & 0x7fffffff;
    out += chars[acc % chars.length];
  }
  return out;
}

const SAMPLE_FILE_PRESETS = [
  {
    label: 'Sample Image (PNG)',
    fileName: 'suspect_chat_screen_sample.png',
    fileType: 'PNG',
    sizeBytes: 1843200,
    icon: FileImage,
    category: 'Device Screenshot',
  },
  {
    label: 'Sample Document (PDF)',
    fileName: 'transaction_audit_sample.pdf',
    fileType: 'PDF',
    sizeBytes: 3250585,
    icon: FileText,
    category: 'Financial Records',
  },
  {
    label: 'Sample Video (MP4)',
    fileName: 'entrance_cam_sample.mp4',
    fileType: 'MP4',
    sizeBytes: 24641536,
    icon: FileVideo,
    category: 'Surveillance Media',
  },
  {
    label: 'Sample Audio (WAV)',
    fileName: 'voip_threat_clip_sample.wav',
    fileType: 'WAV',
    sizeBytes: 8912896,
    icon: FileAudio,
    category: 'Audio Recording',
  },
];

export default function EvidenceUploadPage({
  cases,
  evidenceList,
  preselectedCaseId,
  onUploadEvidence,
  onInspectEvidence,
  go,
  notify,
}) {
  const [caseId, setCaseId] = useState(
    preselectedCaseId || (cases[0] ? cases[0].caseId : '')
  );
  const [evidenceName, setEvidenceName] = useState('');
  const [category, setCategory] = useState(EVIDENCE_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [simulateDuplicate, setSimulateDuplicate] = useState(false);
  const [demoOutcome, setDemoOutcome] = useState('Completed'); // Completed | Processing | Failed | Unconfirmed
  const [dragActive, setDragActive] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [latestUploadedId, setLatestUploadedId] = useState(
    evidenceList[0] ? evidenceList[0].evidenceId : null
  );

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (preselectedCaseId && cases.some((c) => c.caseId === preselectedCaseId)) {
      setCaseId(preselectedCaseId);
    }
  }, [preselectedCaseId, cases]);

  const handleDeviceFile = (file) => {
    if (!file) return;
    const ext = getExtension(file.name);
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setFormError(
        `Unsupported file type ".${ext || 'unknown'}". Allowed formats: ${ALLOWED_EXTENSIONS.join(', ')}.`
      );
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setFormError('Selected file exceeds the 250 MB demonstration limit.');
      return;
    }

    setFormError('');
    setSelectedFile({
      name: file.name,
      type: ext === 'JPEG' ? 'JPG' : ext,
      sizeBytes: file.size,
      sizeLabel: formatBytes(file.size),
      isPreset: false,
    });

    if (
      ext === 'PNG' ||
      ext === 'JPG' ||
      ext === 'JPEG' ||
      ext === 'MP4' ||
      ext === 'MP3' ||
      ext === 'WAV'
    ) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl('');
    }

    if (!evidenceName.trim()) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      setEvidenceName(cleanName);
    }
  };

  const handlePresetSelect = (preset) => {
    setFormError('');
    setPreviewUrl('');
    setSelectedFile({
      name: preset.fileName,
      type: preset.fileType,
      sizeBytes: preset.sizeBytes,
      sizeLabel: formatBytes(preset.sizeBytes),
      isPreset: true,
    });
    setCategory(preset.category);
    if (!evidenceName.trim()) {
      setEvidenceName(preset.label.replace('Sample ', 'Demo '));
    }
  };

  const handleOpenConfirm = (e) => {
    e.preventDefault();
    if (!caseId) {
      setFormError('Please select an investigation case.');
      return;
    }
    if (!evidenceName.trim()) {
      setFormError('Please enter an Evidence Name.');
      return;
    }
    if (!description.trim()) {
      setFormError('Please enter an Evidence Description.');
      return;
    }
    if (!selectedFile) {
      setFormError('Please choose a file from your device or select a sample file.');
      return;
    }
    setFormError('');
    setConfirmOpen(true);
  };

  const handleConfirmUpload = () => {
    const newId = generateSampleEvidenceId(evidenceList);
    const seed = `${newId}-${selectedFile.name}-${Date.now()}`;
    const sampleHash = simulateDuplicate
      ? evidenceList[0]?.sha256Hash || makeSampleHex(seed, 64)
      : makeSampleHex(seed, 64);
    const sampleCid =
      demoOutcome === 'Completed'
        ? `bafybei${makeSampleHex(seed, 48)}`
        : demoOutcome === 'Processing'
        ? 'Pending CID generation (Demo)'
        : 'Not pinned (Demo)';
    const sampleTx =
      demoOutcome === 'Completed'
        ? `0x${makeSampleHex(seed + 'tx', 40)}`
        : demoOutcome === 'Unconfirmed'
        ? 'Unconfirmed ledger entry (Demo)'
        : demoOutcome === 'Failed'
        ? 'Registration failed (Demo)'
        : 'Awaiting registration (Demo)';

    const stepStatuses =
      demoOutcome === 'Completed'
        ? ['Completed', 'Completed', simulateDuplicate ? 'Failed' : 'Completed', 'Completed', 'Completed', 'Completed']
        : demoOutcome === 'Processing'
        ? ['Completed', 'Completed', 'Pending', 'Processing', 'Pending', 'Unconfirmed']
        : demoOutcome === 'Failed'
        ? ['Completed', 'Completed', 'Completed', 'Failed', 'Unconfirmed', 'Failed']
        : ['Completed', 'Completed', 'Completed', 'Completed', 'Completed', 'Unconfirmed'];

    const pipeline = [
      {
        step: 'File Validation',
        status: stepStatuses[0],
        detail: `${selectedFile.type} format & ${selectedFile.sizeLabel} checked (demo)`,
      },
      {
        step: 'SHA-256 Hash Generation',
        status: stepStatuses[1],
        detail: `Sample placeholder digest ${sampleHash.slice(0, 10)}... assigned`,
      },
      {
        step: 'Duplicate Detection',
        status: stepStatuses[2],
        detail: simulateDuplicate
          ? `Exact duplicate matched against ${evidenceList[0]?.evidenceId || 'EVD-2026-101'} (demo)`
          : demoOutcome === 'Processing'
          ? 'Duplicate comparison queued (demo)'
          : 'No matching fingerprint detected in sample records',
      },
      {
        step: 'AES-256 Encryption',
        status: stepStatuses[3],
        detail:
          stepStatuses[3] === 'Failed'
            ? 'Simulated encryption key-wrap error (demo)'
            : stepStatuses[3] === 'Processing'
            ? 'Simulated AES-256 packaging in progress'
            : 'Sample AES-256 encryption state assigned',
      },
      {
        step: 'Encrypted Evidence Storage in IPFS',
        status: stepStatuses[4],
        detail:
          stepStatuses[4] === 'Completed'
            ? `Sample CID ${sampleCid.slice(0, 16)}... assigned`
            : 'Awaiting completed encrypted package (demo)',
      },
      {
        step: 'Blockchain Evidence Registration',
        status: stepStatuses[5],
        detail:
          stepStatuses[5] === 'Completed'
            ? `Sample ledger tx ${sampleTx.slice(0, 14)}...`
            : `Demo status: ${stepStatuses[5]}`,
      },
    ];

    const record = {
      evidenceId: newId,
      evidenceName: evidenceName.trim(),
      fileName: selectedFile.name,
      fileType: selectedFile.type,
      fileSize: selectedFile.sizeLabel,
      caseId,
      uploadedBy: 'Alona Mary Shaiby',
      uploadDateTime: '13 Dec 2026 · 12:25',
      uploadDateIso: '2026-12-13',
      category,
      description: description.trim(),
      uploadStatus: 'Uploaded',
      securityStatus: demoOutcome,
      aiStatus: 'Pending Review',
      evidenceStatus: simulateDuplicate
        ? 'Duplicate Flagged'
        : demoOutcome === 'Completed'
        ? 'Registered'
        : 'Under Review',
      sha256Hash: sampleHash,
      encryptionStatus:
        demoOutcome === 'Completed' || demoOutcome === 'Unconfirmed'
          ? 'AES-256 Encrypted (Sample)'
          : demoOutcome === 'Failed'
          ? 'Failed (Demo Retry)'
          : 'Pending (Sample)',
      ipfsStatus:
        demoOutcome === 'Completed' || demoOutcome === 'Unconfirmed'
          ? 'Pinned (Sample)'
          : demoOutcome === 'Failed'
          ? 'Unconfirmed'
          : 'Pending (Sample)',
      ipfsCid: sampleCid,
      blockchainStatus:
        demoOutcome === 'Completed'
          ? 'Confirmed (Sample)'
          : demoOutcome === 'Failed'
          ? 'Failed'
          : 'Unconfirmed',
      blockchainTxId: sampleTx,
      securityPipeline: pipeline,
      duplicateStatus: simulateDuplicate
        ? 'Exact Duplicate Found'
        : demoOutcome === 'Processing'
        ? 'Duplicate Check Pending'
        : 'No Duplicate Detected',
      matchingEvidenceId: simulateDuplicate ? evidenceList[0]?.evidenceId || 'EVD-2026-101' : null,
      aiPipeline: [
        { step: 'Read-Only Copy of Original Evidence', status: 'Completed' },
        { step: 'Metadata Extraction', status: 'Completed' },
        { step: 'Evidence Classification', status: 'Completed' },
        { step: 'AI Summary Generation', status: 'Completed' },
        { step: 'Investigator Review', status: 'Pending' },
      ],
      aiSuggestedCategory: category,
      aiExtractedDateTime: '13 Dec 2026 · 12:25:00 IST',
      aiExtractedMetadata: {
        'File Format': selectedFile.type,
        'Reported Size': selectedFile.sizeLabel,
        'Intake Mode': 'Frontend Demonstration',
        'Original Integrity': 'Read-only copy preserved',
      },
      aiRelevantText: `Sample extracted context for "${evidenceName.trim()}" (${selectedFile.name}) linked to case ${caseId}.`,
      aiGeneratedSummary: `Sample AI-generated summary for ${evidenceName.trim()}: Mock classification suggests ${category}; awaiting Investigation Officer review and approval.`,
      aiReviewStatus: 'Pending Review',
      investigatorApprovedSummary: '',
      reviewedBy: '',
      reviewDateTime: '',
      assignedExpert: 'Unassigned',
      transferDate: '—',
      transferStatus: 'Not Transferred',
      transferRemarks: '',
      previewUrl,
      previewHeadline: `${selectedFile.type} SAMPLE UPLOAD · ${selectedFile.sizeLabel}`,
      previewCaption: description.trim(),
    };

    onUploadEvidence(record);
    setLatestUploadedId(newId);
    setConfirmOpen(false);
    setEvidenceName('');
    setDescription('');
    setSelectedFile(null);
    setPreviewUrl('');
    notify(`Demonstration evidence record ${newId} created in local React state.`);
  };

  const activePipelineEvidence =
    evidenceList.find((e) => e.evidenceId === latestUploadedId) || evidenceList[0];

  return (
    <>
      <DemoBanner
        title="Demonstration Upload Only"
        text="Files are selected locally in the browser only. No uploads to IPFS or Supabase, and no real SHA-256 hashing or AES encryption are executed."
      />

      <div className="two-col">
        <form className="panel form-panel" onSubmit={handleOpenConfirm}>
          <div className="panel-head">
            <div>
              <h3>Upload & Register Digital Evidence</h3>
              <p>Attach a local or sample artifact to an active investigation case</p>
            </div>
            <Pill tone="blue">Local State Intake</Pill>
          </div>

          <div className="form-grid">
            <div>
              <label htmlFor="ev-case">Select Case</label>
              <select
                id="ev-case"
                className="input"
                value={caseId}
                onChange={(e) => setCaseId(e.target.value)}
              >
                {cases.map((c) => (
                  <option key={c.caseId} value={c.caseId}>
                    {c.caseId} — {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ev-cat">Evidence Category</label>
              <select
                id="ev-cat"
                className="input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {EVIDENCE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label htmlFor="ev-name">Evidence Name</label>
          <input
            id="ev-name"
            className="input"
            placeholder="e.g. Complainant WhatsApp Export or Bank Statement"
            value={evidenceName}
            onChange={(e) => setEvidenceName(e.target.value)}
          />

          <label htmlFor="ev-desc">Evidence Description</label>
          <textarea
            id="ev-desc"
            className="input"
            placeholder="Describe seizure context, device origin, and relevance to the case..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div
            className={`dropzone ${dragActive ? 'is-drag' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleDeviceFile(e.dataTransfer.files[0]);
              }
            }}
          >
            <div className="drop-icon">
              <UploadCloud size={22} />
            </div>
            <b>Drop evidence file here or browse from device</b>
            <span>Supported types: JPG, PNG, PDF, DOCX, MP4, MP3, WAV · Max 250 MB (demo)</span>
            <label className="btn secondary browse-btn" style={{ margin: '6px 0 0' }}>
              Choose file from device
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.pdf,.docx,.mp4,.mp3,.wav"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleDeviceFile(e.target.files[0]);
                  }
                }}
              />
            </label>
            <small>Or load a quick sample file below for demonstration:</small>
            <div className="io-preset-row">
              {SAMPLE_FILE_PRESETS.map((preset) => (
                <button
                  type="button"
                  key={preset.fileName}
                  className="action-chip"
                  onClick={() => handlePresetSelect(preset)}
                >
                  <preset.icon size={12} /> {preset.label}
                </button>
              ))}
            </div>
          </div>

          {selectedFile && (
            <div className="selected-file">
              <div className="file-icon">
                <CheckCircle2 size={16} />
              </div>
              <div>
                <b>{selectedFile.name}</b>
                <small>
                  Type: {selectedFile.type} · Size: {selectedFile.sizeLabel}
                  {selectedFile.isPreset ? ' · Sample Preset' : ' · Local Device Selection'}
                </small>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  setSelectedFile(null);
                  setPreviewUrl('');
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                aria-label="Clear selected file"
              >
                <X size={15} />
              </button>
            </div>
          )}

          <div className="io-demo-controls">
            <div className="form-grid">
              <div>
                <label htmlFor="demo-pipeline-outcome">Demo Security Pipeline State</label>
                <select
                  id="demo-pipeline-outcome"
                  className="input"
                  value={demoOutcome}
                  onChange={(e) => setDemoOutcome(e.target.value)}
                >
                  <option value="Completed">Completed (All sample steps green)</option>
                  <option value="Processing">Processing (Pending / In Progress)</option>
                  <option value="Unconfirmed">Unconfirmed (Blockchain pending)</option>
                  <option value="Failed">Failed (Simulated encryption failure)</option>
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 6 }}>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={simulateDuplicate}
                    onChange={(e) => setSimulateDuplicate(e.target.checked)}
                  />
                  Simulate Exact Duplicate Match (mock warning)
                </label>
              </div>
            </div>
          </div>

          {formError && (
            <div className="login-alert" style={{ marginTop: 12 }}>
              <ShieldAlert size={15} />
              <span>{formError}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, gap: 10, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 10, color: '#7b8fa6' }}>
              Generates sample ID, placeholder security states, and local activity log.
            </div>
            <Button type="submit" icon={UploadCloud}>
              Upload & Register (Demo)
            </Button>
          </div>

          <div className="io-format-grid">
            {SUPPORTED_UPLOAD_FORMATS.map((fmt) => (
              <div className="hash-box" key={fmt.group}>
                <small>
                  {fmt.group.toUpperCase()} · MAX {fmt.maxSizeMb} MB
                </small>
                <b style={{ fontSize: 10, color: '#dce6f3' }}>{fmt.extensions.join(', ')}</b>
                <div style={{ fontSize: 9, color: '#798da4', marginTop: 3 }}>{fmt.desc}</div>
              </div>
            ))}
          </div>
        </form>

        <div className="side-stack">
          <div className="panel">
            <div className="panel-head" style={{ marginBottom: 10 }}>
              <div>
                <h3>Inspect Pipeline Record</h3>
                <p>Select any evidence record to view its demonstration security pipeline</p>
              </div>
            </div>
            <select
              className="input"
              value={activePipelineEvidence?.evidenceId || ''}
              onChange={(e) => setLatestUploadedId(e.target.value)}
              aria-label="Select evidence record for pipeline preview"
            >
              {evidenceList.map((ev) => (
                <option key={ev.evidenceId} value={ev.evidenceId}>
                  {ev.evidenceId} — {ev.evidenceName} ({ev.securityStatus})
                </option>
              ))}
            </select>
            {activePipelineEvidence && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                <StatusPill value={activePipelineEvidence.securityStatus} />
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => onInspectEvidence(activePipelineEvidence.evidenceId)}
                >
                  Open full evidence details →
                </button>
              </div>
            )}
          </div>

          <SecurityPipelinePanel
            evidence={activePipelineEvidence}
            onInspectEvidence={onInspectEvidence}
          />

          <div className="info-callout">
            <Info size={16} />
            <div>
              <b>Next Stage After Upload</b>
              <p>
                Once a demonstration evidence record is created, proceed to{' '}
                <button
                  type="button"
                  className="text-link"
                  onClick={() =>
                    go('AI Processing and Summary Review', activePipelineEvidence?.evidenceId)
                  }
                >
                  AI Processing & Summary Review
                </button>{' '}
                to review the mock AI summary.
              </p>
            </div>
          </div>
        </div>
      </div>

      {confirmOpen && (
        <Modal
          title="Confirm Demonstration Evidence Upload"
          onClose={() => setConfirmOpen(false)}
        >
          <div className="modal-body">
            <div className="info-callout" style={{ marginBottom: 14 }}>
              <AlertTriangle size={16} />
              <div>
                <b>Frontend Demonstration Confirmation</b>
                <p>
                  This action creates a sample evidence record in React state only. No files are
                  uploaded to IPFS, Supabase, or Ethereum, and no actual encryption or hashing occurs.
                </p>
              </div>
            </div>

            <div className="detail-grid" style={{ padding: '6px 0 12px' }}>
              <div>
                <small>TARGET CASE</small>
                <b className="mono">{caseId}</b>
              </div>
              <div>
                <small>EVIDENCE CATEGORY</small>
                <b>{category}</b>
              </div>
              <div>
                <small>EVIDENCE NAME</small>
                <b>{evidenceName}</b>
              </div>
              <div>
                <small>SELECTED FILE</small>
                <b className="mono">
                  {selectedFile?.name} ({selectedFile?.type} · {selectedFile?.sizeLabel})
                </b>
              </div>
              <div>
                <small>DEMO PIPELINE SCENARIO</small>
                <StatusPill value={demoOutcome} />
              </div>
              <div>
                <small>DUPLICATE SIMULATION</small>
                <b>{simulateDuplicate ? 'Exact Duplicate Flagged' : 'Unique Sample'}</b>
              </div>
            </div>

            <div className="modal-actions">
              <Button kind="ghost" onClick={() => setConfirmOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleConfirmUpload} icon={CheckCircle2}>
                Confirm Demonstration Upload
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
