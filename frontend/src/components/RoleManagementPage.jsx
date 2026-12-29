import React, { useMemo, useState } from 'react';
import { Check, Info, Search, ShieldCheck, UserCog } from 'lucide-react';
import { ROLE_DEFINITIONS, ROLES } from '../data/mockData';
import { Button, EmptyState, Pill, StatusPill } from './UI';

export default function RoleManagementPage({ users, onAssignRole, notify }) {
  const [roleScopeFilter, setRoleScopeFilter] = useState('Operations');
  const [query, setQuery] = useState('');
  const [pendingRoles, setPendingRoles] = useState({});

  const countsByRole = useMemo(() => {
    const map = {
      'Police IT Officer': 0,
      'Investigation Officer': 0,
      'Forensic Expert': 0,
    };
    users.forEach((u) => {
      if (map[u.role] !== undefined) map[u.role] += 1;
    });
    return map;
  }, [users]);

  const assignmentRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const matchesScope =
        roleScopeFilter === 'All'
          ? true
          : roleScopeFilter === 'Operations'
          ? u.role === 'Investigation Officer' || u.role === 'Forensic Expert'
          : u.role === roleScopeFilter;
      const matchesQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q);
      return matchesScope && matchesQuery;
    });
  }, [users, roleScopeFilter, query]);

  const handleApplyRole = async (user) => {
    const nextRole = pendingRoles[user.id] ?? user.role;
    if (nextRole === user.role) {
      notify(`No role change selected for ${user.name}.`, 'info');
      return;
    }
    try {
      await onAssignRole(user.id, nextRole);
      setPendingRoles((prev) => {
        const copy = { ...prev };
        delete copy[user.id];
        return copy;
      });
      notify(`Assigned "${nextRole}" to ${user.name}.`);
    } catch (err) {
      notify(err?.message || 'Unable to update user role.', 'error');
    }
  };

  return (
    <>
      <div className="roles-grid">
        {ROLE_DEFINITIONS.map((roleDef) => (
          <div className="panel role-card" key={roleDef.name}>
            <div className="role-card-top">
              <div>
                <Pill tone={roleDef.tone}>{roleDef.badge}</Pill>
                <h3>{roleDef.name}</h3>
              </div>
              <StatusPill value={roleDef.moduleStatus} />
            </div>

            <p className="role-desc">{roleDef.description}</p>

            <div className="role-count-strip">
              <span>Assigned personnel</span>
              <b>{countsByRole[roleDef.name]} users</b>
            </div>

            <div className="role-perms">
              <small>DEFINED RESPONSIBILITIES</small>
              <ul>
                {roleDef.responsibilities.map((item) => (
                  <li key={item}>
                    <Check size={13} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="role-note">
              <Info size={14} />
              <span>{roleDef.restrictedNote}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <div className="panel-head">
          <div>
            <h3>Manage Role Assignments</h3>
            <p>Assign and govern Investigation Officer and Forensic Expert roles across personnel</p>
          </div>
          <Pill tone="blue">
            <UserCog size={12} /> RBAC Matrix
          </Pill>
        </div>

        <div className="toolbar" style={{ marginBottom: 12 }}>
          <div className="searchbox">
            <Search size={16} />
            <input
              placeholder="Filter personnel by name, ID, or department..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            value={roleScopeFilter}
            onChange={(e) => setRoleScopeFilter(e.target.value)}
            aria-label="Filter role assignments"
          >
            <option value="Operations">Investigation Officers & Forensic Experts</option>
            <option value="All">All predefined roles</option>
            <option value="Investigation Officer">Investigation Officers only</option>
            <option value="Forensic Expert">Forensic Experts only</option>
            <option value="Police IT Officer">Police IT Officers only</option>
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>USER ID</th>
                <th>PERSONNEL</th>
                <th>DEPARTMENT</th>
                <th>CURRENT ROLE</th>
                <th>ACCOUNT STATUS</th>
                <th>ASSIGN NEW ROLE</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {assignmentRows.map((u) => {
                const selectedRole = pendingRoles[u.id] ?? u.role;
                const changed = selectedRole !== u.role;
                return (
                  <tr key={u.id}>
                    <td className="mono link">{u.id}</td>
                    <td>
                      <b>{u.name}</b>
                      <small className="cell-sub">{u.email}</small>
                    </td>
                    <td>{u.department}</td>
                    <td>
                      <Pill
                        tone={
                          u.role === 'Police IT Officer'
                            ? 'blue'
                            : u.role === 'Investigation Officer'
                            ? 'amber'
                            : 'violet'
                        }
                      >
                        {u.role}
                      </Pill>
                    </td>
                    <td>
                      <StatusPill value={u.status} />
                    </td>
                    <td>
                      <select
                        className="inline-select"
                        value={selectedRole}
                        onChange={(e) =>
                          setPendingRoles((prev) => ({ ...prev, [u.id]: e.target.value }))
                        }
                        aria-label={`Select role for ${u.name}`}
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <Button
                        kind={changed ? 'primary' : 'secondary'}
                        disabled={!changed}
                        onClick={() => handleApplyRole(u)}
                      >
                        Update role
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!assignmentRows.length && (
            <EmptyState text="No personnel match the selected role filter." />
          )}
        </div>
      </div>

      <div className="info-callout" style={{ marginTop: 16 }}>
        <ShieldCheck size={17} />
        <div>
          <b>Role-Based Access Separation</b>
          <p>
            Investigation Officer, Forensic Expert, and Police IT Officer workspaces are isolated
            with backend token verification and database role enforcement.
          </p>
        </div>
      </div>
    </>
  );
}
