import React, { useMemo, useState } from 'react';
import { Download, Eye, RotateCcw, Search } from 'lucide-react';
import { ROLES } from '../data/mockData';
import { Button, EmptyState, Modal, Pill, StatusPill } from './UI';

export default function AuditLogsPage({ auditLogs, notify }) {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedLog, setSelectedLog] = useState(null);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditLogs.filter((log) => {
      const matchesQuery =
        !q ||
        log.logId.toLowerCase().includes(q) ||
        log.userId.toLowerCase().includes(q) ||
        log.userName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.ipAddress.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'All' || log.userRole === roleFilter;
      const matchesStatus = statusFilter === 'All' || log.status === statusFilter;
      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [auditLogs, query, roleFilter, statusFilter]);

  const resetFilters = () => {
    setQuery('');
    setRoleFilter('All');
    setStatusFilter('All');
  };

  return (
    <>
      <div className="toolbar">
        <div className="searchbox">
          <Search size={16} />
          <input
            placeholder="Search log ID, user ID, name, action, or IP address..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label="Filter by user role">
          <option value="All">All roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
          <option value="System">System</option>
        </select>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by activity status">
          <option value="All">All statuses</option>
          <option value="Success">Success</option>
          <option value="Warning">Warning</option>
          <option value="Failed">Failed</option>
          <option value="Blocked">Blocked</option>
        </select>

        {(query || roleFilter !== 'All' || statusFilter !== 'All') && (
          <Button kind="ghost" icon={RotateCcw} onClick={resetFilters}>
            Reset
          </Button>
        )}

        <Button
          kind="secondary"
          icon={Download}
          onClick={() => notify('Audit log export prepared.')}
        >
          Export logs
        </Button>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h3>System & Access Audit Logs</h3>
            <p>
              Showing {filteredLogs.length} of {auditLogs.length} entries · Retention policy: 365
              days
            </p>
          </div>
          <Pill tone="green">Tamper-evident Log</Pill>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>LOG ID</th>
                <th>USER ID</th>
                <th>USER NAME</th>
                <th>USER ROLE</th>
                <th>ACTION PERFORMED</th>
                <th>DATE & TIME</th>
                <th>IP ADDRESS</th>
                <th>ACTIVITY STATUS</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.logId}>
                  <td className="mono link">{log.logId}</td>
                  <td className="mono">{log.userId}</td>
                  <td>
                    <b>{log.userName}</b>
                  </td>
                  <td>{log.userRole}</td>
                  <td className="wrap-cell">{log.action}</td>
                  <td>{log.dateTime}</td>
                  <td className="mono hash">{log.ipAddress}</td>
                  <td>
                    <StatusPill value={log.status} />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setSelectedLog(log)}
                      aria-label={`Inspect ${log.logId}`}
                      title="Inspect log record"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filteredLogs.length && (
            <EmptyState text="No audit records match your search or selected filters." />
          )}
        </div>
      </div>

      {selectedLog && (
        <Modal title={`Audit Record · ${selectedLog.logId}`} onClose={() => setSelectedLog(null)}>
          <div className="modal-body">
            <div className="detail-banner">
              <div>
                <b>{selectedLog.action}</b>
                <small>{selectedLog.dateTime}</small>
              </div>
              <StatusPill value={selectedLog.status} />
            </div>

            <div className="detail-grid">
              <div>
                <small>LOG ID</small>
                <b className="mono">{selectedLog.logId}</b>
              </div>
              <div>
                <small>USER ID</small>
                <b className="mono">{selectedLog.userId}</b>
              </div>
              <div>
                <small>USER NAME</small>
                <b>{selectedLog.userName}</b>
              </div>
              <div>
                <small>USER ROLE</small>
                <b>{selectedLog.userRole}</b>
              </div>
              <div>
                <small>IP ADDRESS</small>
                <b className="mono">{selectedLog.ipAddress}</b>
              </div>
              <div>
                <small>ACTIVITY STATUS</small>
                <b>{selectedLog.status}</b>
              </div>
            </div>

            <div className="modal-actions">
              <Button onClick={() => setSelectedLog(null)}>Close</Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
