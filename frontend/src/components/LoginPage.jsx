import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Link2,
  LockKeyhole,
  Shield,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { ROLES } from '../data/mockData';
import { Button, Modal, Pill } from './UI';

export default function LoginPage({
  role,
  setRole,
  onLoginSubmit,
  notify,
  onBackToHome,
}) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [statusError, setStatusError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const email = identifier.trim();
    if (!email || !password) {
      setStatusError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    setStatusError('');
    try {
      await onLoginSubmit({
        email,
        password,
        requestedRole: role,
        remember,
      });
    } catch (err) {
      const msg = err?.message || 'Unable to sign in. Please try again.';
      setStatusError(msg);
      if (notify) notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    setStatusError('');
  };

  return (
    <div className="login-shell">
      <div className="login-art">
        <div className="grid-glow" />
        <div className="login-brand">
          <div className="brand-mark">
            <Shield size={26} />
            <span className="mark-spark">✦</span>
          </div>
          <div>
            <b>ForenIX</b>
            <small>DIGITAL FORENSICS PLATFORM</small>
          </div>
        </div>

        <div className="login-copy">
          <Pill>SECURE EVIDENCE INTELLIGENCE</Pill>
          <h1>
            Truth is in the
            <br />
            <span>digital details.</span>
          </h1>
          <p>
            A unified workspace for digital evidence governance, role-based security administration,
            and verifiable forensic infrastructure.
          </p>
          <div className="login-trust">
            <span>
              <LockKeyhole size={15} /> Role-based access control
            </span>
            <span>
              <Link2 size={15} /> Tamper-evident audit trail
            </span>
          </div>
        </div>

        <div className="login-bottom">
          FORENIX ADMINISTRATION SUITE <span>v1.0.0 · CENTRAL INVESTIGATION UNIT</span>
        </div>
      </div>

      <div className="login-panel">
        {onBackToHome && (
          <button type="button" className="back-home-btn" onClick={onBackToHome}>
            <ArrowLeft size={14} />
            Back to Home
          </button>
        )}
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="mobile-logo">
            <div className="brand-mark">
              <Shield size={23} />
            </div>
            <b>ForenIX</b>
          </div>

          <Pill>AUTHORIZED PERSONNEL ONLY</Pill>
          <h2>Welcome back</h2>
          <p className="muted">Sign in to access your ForenIX workspace.</p>

          <label htmlFor="login-identifier">Email</label>
          <div className="field">
            <UserRound size={17} />
            <input
              id="login-identifier"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (statusError) setStatusError('');
              }}
            />
          </div>

          <label htmlFor="login-password">Password</label>
          <div className="field">
            <KeyRound size={17} />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (statusError) setStatusError('');
              }}
            />
            <button
              type="button"
              className="field-eye"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <div className="login-row">
            <label className="check">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />{' '}
              Remember me
            </label>
            <button type="button" className="text-link" onClick={() => setForgotOpen(true)}>
              Forgot password?
            </button>
          </div>

          <label htmlFor="login-role">Access role</label>
          <select
            id="login-role"
            value={role}
            onChange={(e) => handleRoleChange(e.target.value)}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          {statusError && (
            <div className="login-alert" role="alert">
              <AlertCircle size={16} />
              <span>{statusError}</span>
            </div>
          )}

          <Button type="submit" disabled={submitting}>
            {submitting ? 'Verifying credentials...' : 'Login securely'} <ArrowRight size={16} />
          </Button>

          <div className="login-note">
            <ShieldCheck size={16} /> Protected workspace · Authorized access only
          </div>
        </form>

        <div className="login-copyright">© 2026 ForenIX · Digital Evidence Management</div>
      </div>

      {forgotOpen && (
        <Modal title="Password Reset Information" onClose={() => setForgotOpen(false)}>
          <div className="modal-body">
            <p className="muted" style={{ fontSize: 12, lineHeight: 1.65, margin: 0 }}>
              Contact your Police IT Officer or system administrator to initiate an account
              password reset.
            </p>
            <div className="modal-actions">
              <Button onClick={() => setForgotOpen(false)}>Got it</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
