import React, { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { IO_ACTIVITY_TYPES } from '../../data/ioMockData';
import { Button, DemoBanner, EmptyState, Pill, StatusPill } from '../UI';

export default function ActivityHistoryPage({ activities }) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filteredActivities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activities.filter((act) => {
      const matchesQuery =
        !q ||
        act.activityId.toLowerCase().includes(q) ||
        act.activityPerformed.toLowerCase().includes(q) ||
        act.activityType.toLowerCase().includes(q) ||
        act.caseId.toLowerCase().includes(q) ||
        act.evidenceId.toLowerCase().includes(q);
      const matchesType = typeFilter === 'All' || act.activityType === typeFilter;
      const matchesStatus = statusFilter === 'All' || act.status === statusFilter;
      const matchesFrom = !dateFrom || (act.dateIso && act.dateIso >= dateFrom);
      const matchesTo = !dateTo || (act.dateIso && act.dateIso <= dateTo);
      return matchesQuery && matchesType && matchesStatus && matchesFrom && matchesTo;
    });
  }, [activities, query, typeFilter, statusFilter, dateFrom, dateTo]);

  const hasFilters =
    query || typeFilter !== 'All' || statusFilter !== 'All' || dateFrom || dateTo;

  const resetFilters = () => {
    setQuery('');
    setTypeFilter('All');
    setStatusFilter('All');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <>
      <DemoBanner
        title="Officer Activity History Only"
        text="Displays only the signed-in Investigation Officer's local demonstration activities (updated dynamically in React state). System-wide administrative audit logs are restricted to the Police IT Officer module."
      />

      <div className="toolbar" style={{ flexWrap: 'wrap' }}>
        <div className="searchbox">
          <Search size={16} />
          <input
            placeholder="Search Activity ID, action, Case ID, or Evidence ID..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by activity type"
        >
          <option value="All">All activity types</option>
          {IO_ACTIVITY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by activity status"
        >
          <option value="All">All statuses</option>
          <option value="Success">Success</option>
          <option value="Completed">Completed</option>
          <option value="Warning">Warning</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
        </select>

        <input
          type="date"
          className="input"
          style={{ width: 'auto', minHeight: 36, height: 36 }}
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          aria-label="Filter date from"
          title="Date from"
        />

        <input
          type="date"
          className="input"
          style={{ width: 'auto', minHeight: 36, height: 36 }}
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          aria-label="Filter date to"
          title="Date to"
        />

        {hasFilters && (
          <Button kind="ghost" icon={RotateCcw} onClick={resetFilters}>
            Reset
          </Button>
        )}
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h3>Investigation Officer Activity History</h3>
            <p>
              Showing {filteredActivities.length} of {activities.length} personal demonstration activity entries
            </p>
          </div>
          <Pill tone="blue">Officer Activity Feed</Pill>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ACTIVITY ID</th>
                <th>USER NAME</th>
                <th>USER ROLE</th>
                <th>ACTIVITY TYPE</th>
                <th>ACTIVITY PERFORMED</th>
                <th>CASE ID</th>
                <th>EVIDENCE ID</th>
                <th>DATE & TIME</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {filteredActivities.map((act) => (
                <tr key={act.activityId}>
                  <td className="mono link">{act.activityId}</td>
                  <td>
                    <b>{act.userName}</b>
                  </td>
                  <td>{act.userRole}</td>
                  <td>
                    <Pill tone="slate">{act.activityType}</Pill>
                  </td>
                  <td className="wrap-cell">{act.activityPerformed}</td>
                  <td className="mono">{act.caseId}</td>
                  <td className="mono">{act.evidenceId}</td>
                  <td>{act.dateTime}</td>
                  <td>
                    <StatusPill value={act.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filteredActivities.length && (
            <EmptyState text="No activity entries match your search or selected filters." />
          )}
        </div>
      </div>
    </>
  );
}
