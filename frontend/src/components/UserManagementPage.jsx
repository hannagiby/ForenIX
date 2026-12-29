import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Search,
  ShieldAlert,
  UserCheck,
  UserPlus,
  UserX,
} from 'lucide-react';
import { ROLES } from '../data/mockData';
import { Button, EmptyState, Modal, Pill, StatusPill } from './UI';

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  department: 'ForenIX Personnel',
  role: 'Investigation Officer',
  status: 'Active',
};

export default function UserManagementPage({
  users,
  onAddUser,
  onUpdateUser,
  onToggleUserStatus,
  notify,
}) {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalMode, setModalMode] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const matchesQuery =
        !q ||
        u.id.toLowerCase().includes(q) ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'All' || u.role === roleFilter;
      const matchesStatus = statusFilter === 'All' || u.status === statusFilter;
      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [users, query, roleFilter, statusFilter]);

  const activeCount = users.filter((u) => u.status === 'Active').length;
  const inactiveCount = users.length - activeCount;

  const openAddModal = () => {
    setForm(EMPTY_FORM);
    setEditingUser(null);
    setShowPassword(false);
    setFormError('');
    setModalMode('add');
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      department: user.department || 'ForenIX Personnel',
      role: user.role,
      status: user.status,
    });
    setFormError('');
    setModalMode('edit');
  };

  const openAssignModal = (user) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      department: user.department || 'ForenIX Personnel',
      role: user.role,
      status: user.status,
    });
    setFormError('');
    setModalMode('assign');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (modalMode !== 'assign') {
      if (!form.name.trim() || !form.email.trim()) {
        setFormError('Please fill in full name and email.');
        return;
      }
      if (!form.email.includes('@')) {
        setFormError('Please enter a valid email address.');
        return;
      }
      if (modalMode === 'add' && (!form.password || form.password.length < 8)) {
        setFormError('Password must be at least 8 characters long.');
        return;
      }
    }

    setSaving(true);
    setFormError('');
    try {
      if (modalMode === 'add') {
        await onAddUser({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          department: form.department.trim() || 'ForenIX Personnel',
          role: form.role,
          status: form.status,
        });
        notify(`User ${form.name.trim()} created in Supabase.`);
      } else if (modalMode === 'edit' && editingUser) {
        await onUpdateUser(editingUser.id, {
          name: form.name.trim(),
          email: form.email.trim(),
          department: form.department.trim() || 'ForenIX Personnel',
          role: form.role,
          status: form.status,
        });
        notify(`Updated account details for ${form.name.trim()}.`);
      } else if (modalMode === 'assign' && editingUser) {
        await onUpdateUser(editingUser.id, { role: form.role });
        notify(`Assigned role "${form.role}" to ${editingUser.name}.`);
      }

      setModalMode(null);
      setEditingUser(null);
    } catch (err) {
      const msg = err?.message || 'Unable to save user changes.';
      setFormError(msg);
      notify(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const roleTone = (role) =>
    role === 'Police IT Officer' ? 'blue' : role === 'Investigation Officer' ? 'amber' : 'violet';

  return (
    <>
      <div className="toolbar">
        <div className="searchbox">
          <Search size={16} />
          <input
            placeholder="Search by user ID, name, email, or department..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label="Filter by role">
          <option value="All">All roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <Button icon={Plus} onClick={openAddModal}>
          Add user
        </Button>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h3>Authorized Personnel Directory</h3>
            <p>
              Showing {filteredUsers.length} of {users.length} accounts · {activeCount} active,{' '}
              {inactiveCount} inactive
            </p>
          </div>
          <Pill tone="blue">Personnel Directory</Pill>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>USER ID</th>
                <th>PERSONNEL</th>
                <th>DEPARTMENT</th>
                <th>ROLE</th>
                <th>STATUS</th>
                <th>LAST LOGIN</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td className="mono link">{u.id}</td>
                  <td>
                    <div className="user-cell">
                      <div className="avatar">
                        {u.name
                          .split(' ')
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join('')
                          .toUpperCase()}
                      </div>
                      <div>
                        <b>{u.name}</b>
                        <small className="cell-sub">{u.email}</small>
                      </div>
                    </div>
                  </td>
                  <td>{u.department}</td>
                  <td>
                    <Pill tone={roleTone(u.role)}>{u.role}</Pill>
                  </td>
                  <td>
                    <StatusPill value={u.status} />
                  </td>
                  <td>{u.lastLogin}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="action-chip"
                        onClick={() => openEditModal(u)}
                        title="Edit user"
                      >
                        <Edit3 size={13} /> Edit
                      </button>
                      <button
                        type="button"
                        className="action-chip"
                        onClick={() => openAssignModal(u)}
                        title="Assign role"
                      >
                        <UserCheck size={13} /> Role
                      </button>
                      <button
                        type="button"
                        className={`action-chip ${u.status === 'Active' ? 'danger' : 'success'}`}
                        onClick={() => onToggleUserStatus(u.id)}
                      >
                        {u.status === 'Active' ? (
                          <>
                            <UserX size={13} /> Deactivate
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={13} /> Activate
                          </>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filteredUsers.length && (
            <EmptyState text="Adjust your search query or role/status filters to view personnel accounts." />
          )}
        </div>
      </div>

      {modalMode && (
        <Modal
          title={
            modalMode === 'add'
              ? 'Add Personnel Account'
              : modalMode === 'edit'
              ? `Edit User · ${editingUser?.id}`
              : `Assign Role · ${editingUser?.name}`
          }
          onClose={() => setModalMode(null)}
        >
          <form className="modal-body" onSubmit={handleSave}>
            {modalMode !== 'assign' ? (
              <>
                <label htmlFor="u-name">Full name</label>
                <input
                  id="u-name"
                  className="input"
                  placeholder="e.g. Arjun Verma"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />

                <label htmlFor="u-email">Official email</label>
                <input
                  id="u-email"
                  type="email"
                  className="input"
                  placeholder="Enter email address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />

                {modalMode === 'add' && (
                  <>
                    <label htmlFor="u-password">Initial password (min. 8 characters)</label>
                    <div className="field" style={{ height: 37, background: '#0c1522' }}>
                      <input
                        id="u-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter temporary password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                      />
                      <button
                        type="button"
                        className="field-eye"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </>
                )}

                <label htmlFor="u-dept">Department / unit</label>
                <input
                  id="u-dept"
                  className="input"
                  placeholder="e.g. Digital Forensics Lab"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                />

                <div className="form-grid">
                  <div>
                    <label htmlFor="u-role">Assigned role</label>
                    <select
                      id="u-role"
                      className="input"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="u-status">Account status</label>
                    <select
                      id="u-status"
                      className="input"
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="detail-banner" style={{ marginBottom: 14 }}>
                  <div className="file-icon">
                    <UserPlus size={18} />
                  </div>
                  <div>
                    <b>{editingUser?.name}</b>
                    <small>
                      {editingUser?.id} · {editingUser?.email}
                    </small>
                  </div>
                  <StatusPill value={editingUser?.status} />
                </div>
                <label htmlFor="assign-role">Select role</label>
                <select
                  id="assign-role"
                  className="input"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </>
            )}

            {formError && (
              <div className="login-alert" style={{ marginTop: 12 }}>
                <ShieldAlert size={15} />
                <span>{formError}</span>
              </div>
            )}

            <div className="modal-actions">
              <Button kind="ghost" onClick={() => setModalMode(null)} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : modalMode === 'add'
                  ? 'Create user'
                  : modalMode === 'edit'
                  ? 'Save changes'
                  : 'Apply role'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
