import React from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';

export function Pill({ children, tone = 'blue' }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

export function StatusPill({ value }) {
  const tone =
    [
      'Active',
      'Success',
      'Active Module',
      'Connected',
      'Completed',
      'Verified',
      'Registered',
      'Accepted',
      'Edited & Approved',
      'Transferred',
      'No Duplicate Detected',
      'Confirmed (Sample)',
      'Pinned (Sample)',
      'AES-256 Encrypted (Sample)',
      'Uploaded',
      'Validated',
    ].includes(value)
      ? 'green'
      : ['Standby', 'Open', 'Active Investigation', 'In Progress', 'Info'].includes(value)
      ? 'blue'
      : [
          'Inactive',
          'Warning',
          'Not Connected',
          'Schema Pending',
          'Planned Stage',
          'Pending',
          'Processing',
          'Pending Review',
          'Pending Transfer',
          'Transfer Pending',
          'Duplicate Check Pending',
          'Needs Further Review',
          'Under Review',
          'Pending Forensic Analysis',
          'Medium',
          'Pending (Sample)',
          'Encryption Pending',
        ].includes(value)
      ? 'amber'
      : [
          'Blocked',
          'Failed',
          'Transfer Failed',
          'Exact Duplicate Found',
          'Duplicate Flagged',
          'Rejected',
          'High',
          'Failed (Demo Retry)',
        ].includes(value)
      ? 'red'
      : 'slate';
  return (
    <Pill tone={tone}>
      <i className="status-dot" />
      {value}
    </Pill>
  );
}

export function DemoBanner({ title = 'Demonstration Mode — Sample Data Only', text }) {
  return (
    <div className="maintenance-strip io-demo-banner">
      <span className="pill amber" style={{ flexShrink: 0 }}>
        DEMO ONLY
      </span>
      <span>
        <b>{title}:</b> {text}
      </span>
    </div>
  );
}

export function Button({ children, kind = 'primary', onClick, icon: Icon, disabled = false, type = 'button', className = '' }) {
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`btn ${kind} ${className}`.trim()}>
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

export function StatCard({ label, value, delta, icon: Icon, color = 'blue', sub }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon ${color}`}>
          <Icon size={18} />
        </span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot">
        <span className="up">
          <ArrowUpRight size={13} />
          {delta}
        </span>
        <span>{sub}</span>
      </div>
    </div>
  );
}

export function Modal({ title, children, onClose }) {
  return (
    <div className="overlay" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function EmptyState({ title = 'No matching records', text }) {
  return (
    <div className="empty">
      <Search size={22} />
      <b>{title}</b>
      <span>{text}</span>
    </div>
  );
}

export function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`toggle-switch ${checked ? 'on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}
