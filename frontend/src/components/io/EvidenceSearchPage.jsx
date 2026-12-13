import React, { useMemo, useState } from 'react';
import { Eye, RotateCcw, Search } from 'lucide-react';
import { EVIDENCE_CATEGORIES, EVIDENCE_FILE_TYPES } from '../../data/ioMockData';
import { Button, DemoBanner, EmptyState, Pill, StatusPill } from '../UI';

export default function EvidenceSearchPage({
  cases,
  evidenceList,
  onInspectEvidence,
}) {
  const [query, setQuery] = useState('');
  const [caseFilter, setCaseFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [fileTypeFilter, setFileTypeFilter] = useState('All');
  const [processingFilter, setProcessingFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return evidenceList.filter((ev) => {
      const matchesQuery =
        !q ||
        ev.evidenceId.toLowerCase().includes(q) ||
        ev.evidenceName.toLowerCase().includes(q) ||
        ev.fileName.toLowerCase().includes(q) ||
        ev.caseId.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        ev.sha256Hash.toLowerCase().includes(q) ||
        ev.ipfsCid.toLowerCase().includes(q);

      const matchesCase = caseFilter === 'All' || ev.caseId === caseFilter;
      const matchesCategory = categoryFilter === 'All' || ev.category === categoryFilter;
      const matchesType = fileTypeFilter === 'All' || ev.fileType.toUpperCase() === fileTypeFilter;

      const matchesProcessing =
        processingFilter === 'All' ||
        ev.securityStatus === processingFilter ||
        ev.aiStatus === processingFilter ||
        ev.evidenceStatus === processingFilter;

      const uploadDate = ev.uploadDateIso || '';
      const matchesFrom = !dateFrom || (uploadDate && uploadDate >= dateFrom);
      const matchesTo = !dateTo || (uploadDate && uploadDate <= dateTo);

      return (
        matchesQuery &&
        matchesCase &&
        matchesCategory &&
        matchesType &&
        matchesProcessing &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [
    evidenceList,
    query,
    caseFilter,
    categoryFilter,
    fileTypeFilter,
    processingFilter,
    dateFrom,
    dateTo,
  ]);

  const hasFilters =
    query ||
    caseFilter !== 'All' ||
    categoryFilter !== 'All' ||
    fileTypeFilter !== 'All' ||
    processingFilter !== 'All' ||
    dateFrom ||
    dateTo;

  const resetAll = () => {
    setQuery('');
    setCaseFilter('All');
    setCategoryFilter('All');
    setFileTypeFilter('All');
    setProcessingFilter('All');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <>
      <DemoBanner
        title="Officer-Scoped Evidence Search"
        text="Searches and filters work locally over the Investigation Officer's sample evidence records only."
      />

      <div className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-head">
          <div>
            <h3>Search & Filter Criteria</h3>
            <p>Locate digital evidence by ID, name, case, category, file type, upload date, or processing status</p>
          </div>
          {hasFilters && (
            <Button kind="ghost" icon={RotateCcw} onClick={resetAll}>
              Clear all filters
            </Button>
          )}
        </div>

        <div className="searchbox" style={{ maxWidth: '100%', marginBottom: 12 }}>
          <Search size={16} />
          <input
            placeholder="Search by Evidence ID, Evidence Name, Case ID, filename, description, or sample hash/CID..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="io-filter-grid">
          <div>
            <label htmlFor="s-case" className="io-filter-label">
              CASE ID
            </label>
            <select
              id="s-case"
              className="input"
              value={caseFilter}
              onChange={(e) => setCaseFilter(e.target.value)}
            >
              <option value="All">All Officer Cases</option>
              {cases.map((c) => (
                <option key={c.caseId} value={c.caseId}>
                  {c.caseId}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="s-cat" className="io-filter-label">
              EVIDENCE CATEGORY
            </label>
            <select
              id="s-cat"
              className="input"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {EVIDENCE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="s-type" className="io-filter-label">
              FILE TYPE
            </label>
            <select
              id="s-type"
              className="input"
              value={fileTypeFilter}
              onChange={(e) => setFileTypeFilter(e.target.value)}
            >
              <option value="All">All File Types</option>
              {EVIDENCE_FILE_TYPES.map((ft) => (
                <option key={ft} value={ft}>
                  {ft}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="s-proc" className="io-filter-label">
              PROCESSING STATUS
            </label>
            <select
              id="s-proc"
              className="input"
              value={processingFilter}
              onChange={(e) => setProcessingFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Processing">Processing</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Needs Further Review">Needs Further Review</option>
              <option value="Unconfirmed">Unconfirmed</option>
              <option value="Failed">Failed</option>
              <option value="Registered">Registered</option>
              <option value="Transferred">Transferred</option>
              <option value="Duplicate Flagged">Duplicate Flagged</option>
            </select>
          </div>

          <div>
            <label htmlFor="s-from" className="io-filter-label">
              UPLOAD DATE FROM
            </label>
            <input
              id="s-from"
              type="date"
              className="input"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="s-to" className="io-filter-label">
              UPLOAD DATE TO
            </label>
            <input
              id="s-to"
              type="date"
              className="input"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h3>Search Results</h3>
            <p>
              Found {results.length} matching records out of {evidenceList.length} officer evidence items
            </p>
          </div>
          <Pill tone="blue">{results.length} Results</Pill>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>EVIDENCE ID</th>
                <th>EVIDENCE NAME</th>
                <th>CASE ID</th>
                <th>CATEGORY</th>
                <th>FILE TYPE</th>
                <th>UPLOAD DATE</th>
                <th>SECURITY</th>
                <th>AI STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {results.map((ev) => (
                <tr key={ev.evidenceId}>
                  <td className="mono link">{ev.evidenceId}</td>
                  <td>
                    <b>{ev.evidenceName}</b>
                    <small className="cell-sub mono">{ev.fileName}</small>
                  </td>
                  <td className="mono link">{ev.caseId}</td>
                  <td>{ev.category}</td>
                  <td>
                    <Pill tone="slate">{ev.fileType}</Pill>
                  </td>
                  <td>{ev.uploadDateTime}</td>
                  <td>
                    <StatusPill value={ev.securityStatus} />
                  </td>
                  <td>
                    <StatusPill value={ev.aiStatus} />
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
              ))}
            </tbody>
          </table>
          {!results.length && (
            <EmptyState text="No officer evidence records match the current search and filter criteria." />
          )}
        </div>
      </div>
    </>
  );
}
