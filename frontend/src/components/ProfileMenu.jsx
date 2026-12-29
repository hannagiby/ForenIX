import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Mail, Shield, UserRound } from 'lucide-react';
import { Pill } from './UI';

function getRoleTone(role) {
  if (role === 'Police IT Officer') return 'blue';
  if (role === 'Investigation Officer') return 'amber';
  return 'violet';
}

export default function ProfileMenu({
  user,
  displayName,
  activeRole,
  initials,
  onLogout,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const fullName = user?.full_name || displayName || 'ForenIX User';
  const email = user?.email || '—';

  return (
    <div className="profile-menu-wrap" ref={containerRef}>
      <button
        type="button"
        className={`profile profile-trigger ${open ? 'open' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="View profile details"
        title={email}
      >
        <div className="avatar">{initials}</div>
        <div className="profile-text">
          <b>{fullName}</b>
          <small>{email !== '—' ? email : activeRole}</small>
        </div>
        <ChevronDown size={15} className="profile-chevron" />
      </button>

      {open && (
        <div className="profile-popover" role="dialog" aria-label="User profile details">
          <div className="profile-popover-head">
            <div className="avatar large">{initials}</div>
            <div className="profile-popover-identity">
              <b>{fullName}</b>
              <small title={email}>{email}</small>
              <div className="profile-popover-badges">
                <Pill tone={getRoleTone(activeRole)}>{activeRole}</Pill>
              </div>
            </div>
          </div>

          <div className="profile-popover-details">
            <div className="profile-detail-row">
              <span>
                <UserRound size={13} /> Name
              </span>
              <b>{fullName}</b>
            </div>
            <div className="profile-detail-row">
              <span>
                <Mail size={13} /> Email
              </span>
              <b title={email}>{email}</b>
            </div>
            <div className="profile-detail-row">
              <span>
                <Shield size={13} /> Role
              </span>
              <b>{activeRole}</b>
            </div>
          </div>

          <div className="profile-popover-actions">
            <button
              type="button"
              className="action-chip danger"
              style={{ marginLeft: 'auto' }}
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
            >
              <LogOut size={13} />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
