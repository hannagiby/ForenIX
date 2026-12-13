import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CopyCheck,
  Eye,
  FileAudio,
  FileImage,
  FileText,
  FileVideo,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import { EVIDENCE_CATEGORIES, EVIDENCE_FILE_TYPES } from '../../data/ioMockData';
import { Button, DemoBanner, EmptyState, Pill, StatusPill } from '../UI';

function getFileIcon(fileType) {
  const t = (fileType || '').toUpperCase();
  if (t === 'PNG' || t === 'JPG' || t === 'JPEG') return FileImage;
  if (t === 'MP4') return FileVideo;
  if (t === 'MP3' || t === 'WAV') return FileAudio;
  return FileText;
}

export default function EvidenceManagementPage({
  cases,
  evidenceList,
  onInspectEvidence,
  go,
}) {
  const [query, setQuery] = useState('');
  const [caseFilter, setCaseFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const statusOptions = useMemo(() => {
    const set = new Set(evidenceList.map((e) => e.evidenceStatus));
    return Array.from(set);
  }, [evidenceList]);

  const filteredEvidence = useMemo(() => {
    const q = query.trim().toLowerCase();
    return evidenceList.filter((ev) => {
      const matchesQuery =
        !q ||
        ev.evidenceId.toLowerCase().includes(q) ||
        ev.evidenceName.toLowerCase().includes(q) ||
        ev.fileName.toLowerCase().includes(q) ||
        ev.caseId.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q);
      const matchesCase = caseFilter === 'All' || ev.caseId === caseFilter;
      const matchesType = typeFilter === 'All' || ev.fileType.toUpperCase() === typeFilter;
      const matchesCat = categoryFilter === 'All' || ev.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || ev.evidenceStatus === statusFilter;
      return matchesQuery && matchesCase && matchesType && matchesCat && matchesStatus;
    });
  }, [evidenceList, query, caseFilter, typeFilter, categoryFilter, statusFilter]);

  const duplicateRecords = useMemo(
    () =>
      evidenceList.filter(
        (ev) =>
          ev.duplicateStatus === 'Exact Duplicate Found' ||
          ev.duplicateStatus === 'Duplicate Check Pending'
      ),
    [evidenceList]
  );

  const resetFilters = () => {
    setQuery('');
    setCaseFilter('All');
    setTypeFilter('All');
    setCategoryFilter('All');
    setStatusFilter('All');
  };

  return (
    <>
      <DemoBanner
        title="Demonstration Evidence Registry"
        text="All evidence records, security statuses, IPFS CIDs, and duplicate flags are sample data stored in React state."
      />

      <div className="toolbar" style={{ flexWrap: 'wrap' }}>
        <div className="searchbox">
          <Search size={16} />
          <input
            placeholder="Search Evidence ID, name, filename, or Case ID..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select value={caseFilter} onChange={(e) => setCaseFilter(e.target.value)} aria-label="Filter by case">
          <option value="All">All cases</option>
          {cases.map((c) => (
            <option key={c.caseId} value={c.caseId}>
              {c.caseId}
            </option>
          ))}
        </select>

        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Filter by file type">
          <option value="All">All file types</option>
          {EVIDENCE_FILE_TYPES.map((ft) => (
            <option key={ft} value={ft}>
              {ft}
            </option>
          ))}
        </select>

        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Filter by category">
          <option value="All">All categories</option>
          {EVIDENCE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by evidence status">
          <option value="All">All statuses</option>
          {statusOptions.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        {(query || caseFilter !== 'All' || typeFilter !== 'All' || categoryFilter !== 'All' || statusFilter !== 'All') && (
          <Button kind="ghost" icon={RotateCcw} onClick={resetFilters}>
            Reset
          </Button>
        )}

        <Button icon={Plus} onClick={() => go('Evidence Upload and Registration')}>
          Upload evidence
        </Button>
      </div>

      <div className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-head">
          <div>
            <h3>Digital Evidence Inventory</h3>
            <p>
              Showing {filteredEvidence.length} of {evidenceList.length} officer evidence records
            </p>
          </div>
          <Pill tone="blue">Sample Evidence Records</Pill>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>EVIDENCE ID</th>
                <th>EVIDENCE NAME</th>
                <th>FILE TYPE</th>
                <th>CASE ID</th>
                <th>UPLOAD DATE & TIME</th>
                <th>CATEGORY</th>
                <th>UPLOAD</th>
                <th>SECURITY</th>
                <th>AI STATUS</th>
                <th>EVIDENCE STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredEvidence.map((ev) => {
                const Icon = getFileIcon(ev.fileType);
                return (
                  <tr key={ev.evidenceId}>
                    <td className="mono link">{ev.evidenceId}</td>
                    <td>
                      <div className="file-cell">
                        <div className="file-icon">
                          <Icon size={15} />
                        </div>
                        <div>
                          <b>{ev.evidenceName}</b>
                          <small className="mono">{ev.fileName}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Pill tone="slate">{ev.fileType}</Pill>
                    </td>
                    <td className="mono link">{ev.caseId}</td>
                    <td>{ev.uploadDateTime}</td>
                    <td>{ev.category}</td>
                    <td>
                      <StatusPill value={ev.uploadStatus} />
                    </td>
                    <td>
                      <StatusPill value={ev.securityStatus} />
                    </td>
                    <td>
                      <StatusPill value={ev.aiStatus} />
                    </td>
                    <td>
                      <StatusPill value={ev.evidenceStatus} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="action-chip"
                        onClick={() => onInspectEvidence(ev.evidenceId)}
                      >
                        <Eye size={13} /> View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!filteredEvidence.length && (
            <EmptyState text="No evidence records match your search or selected filters." />
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h3>Duplicate Evidence Detection Overview (Mock Data)</h3>
            <p>
              Visual comparison of sample duplicate scenarios — flagged submissions are preserved and never auto-deleted
            </p>
          </div>
          <Pill tone="amber">
            <CopyCheck size={12} /> {duplicateRecords.length} Flagged / Pending
          </Pill>
        </div>

        <div className="table-wrap">
          <table style={{ minWidth: 680 }}>
            <thead>
              <tr>
                <th>EVIDENCE ID</th>
                <th>FILE NAME</th>
                <th>ASSOCIATED CASE</th>
                <th>DUPLICATE DETECTION STATUS</th>
                <th>MATCHING EVIDENCE REFERENCE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {evidenceList.slice(0, 6).map((ev) => (
                <tr key={`dup-${ev.evidenceId}`}>
                  <td className="mono link">{ev.evidenceId}</td>
                  <td className="mono">{ev.fileName}</td>
                  <td className="mono">{ev.caseId}</td>
                  <td>
                    <StatusPill value={ev.duplicateStatus} />
                  </td>
                  <td>
                    {ev.matchingEvidenceId ? (
                      <span className="io-match-ref">
                        <AlertTriangle size={13} />
                        <span className="mono">{ev.matchingEvidenceId}</span>
                      </span>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="action-chip"
                        onClick={() => onInspectEvidence(ev.evidenceId)}
                      >
                        Inspect
                      </button>
                      {ev.matchingEvidenceId && (
                        <button
                          type="button"
                          className="action-chip danger"
                          onClick={() => onInspectEvidence(ev.matchingEvidenceId)}
                        >
                          View Match ({ev.matchingEvidenceId})
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
