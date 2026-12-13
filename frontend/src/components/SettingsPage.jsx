import React from 'react';
import { Bell, Clock3, Info, KeyRound, RotateCcw, ShieldCheck } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../data/mockData';
import { Button, Pill, ToggleSwitch } from './UI';

export default function SettingsPage({ settings, setSettings, notify }) {
  const updateSession = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      session: { ...prev.session, [key]: value },
    }));
  };

  const updateNotifications = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, [key]: value },
    }));
  };

  const handleSave = () => {
    notify('Preferences saved for this session.');
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    notify('Settings reset to defaults.');
  };

  return (
    <>
      <div className="settings-grid">
        <div className="panel settings-panel">
          <div className="panel-head">
            <div>
              <h3>Application Information</h3>
              <p>Platform build and deployment metadata</p>
            </div>
            <Info size={17} className="muted-icon" />
          </div>
          <div className="detail-list" style={{ paddingTop: 4 }}>
            <div>
              <span>Application Name</span>
              <b>{settings.appName}</b>
            </div>
            <div>
              <span>Active Module</span>
              <b>{settings.moduleName}</b>
            </div>
            <div>
              <span>Version</span>
              <b className="mono">{settings.version}</b>
            </div>
            <div>
              <span>Organization Unit</span>
              <b>{settings.organization}</b>
            </div>
            <div>
              <span>Environment</span>
              <Pill tone="blue">{settings.environment}</Pill>
            </div>
          </div>
        </div>

        <div className="panel settings-panel">
          <div className="panel-head">
            <div>
              <h3>Security Settings Overview</h3>
              <p>Baseline access control posture</p>
            </div>
            <ShieldCheck size={17} className="muted-icon" />
          </div>
          <div className="detail-list" style={{ paddingTop: 4 }}>
            <div>
              <span>Role-Based Access Control (RBAC)</span>
              <Pill tone="green">{settings.security.rbacEnforced ? 'Enforced' : 'Off'}</Pill>
            </div>
            <div>
              <span>Admin Multi-Factor Auth (MFA)</span>
              <Pill tone="green">{settings.security.mfaRequiredForAdmins ? 'Required' : 'Optional'}</Pill>
            </div>
            <div>
              <span>Audit Log Retention</span>
              <b>{settings.security.auditRetentionDays}</b>
            </div>
            <div>
              <span>Internal IP Allowlist</span>
              <Pill tone="blue">{settings.security.ipAllowlistEnabled ? 'Enabled' : 'Disabled'}</Pill>
            </div>
            <div>
              <span>Transport Security</span>
              <b>{settings.security.transportEncryption}</b>
            </div>
          </div>
        </div>

        <div className="panel settings-panel">
          <div className="panel-head">
            <div>
              <h3>Password Policy Information</h3>
              <p>Credential complexity and rotation rules</p>
            </div>
            <KeyRound size={17} className="muted-icon" />
          </div>
          <div className="detail-list" style={{ paddingTop: 4 }}>
            <div>
              <span>Minimum Password Length</span>
              <b>{settings.passwordPolicy.minLength} characters</b>
            </div>
            <div>
              <span>Uppercase & Lowercase Letters</span>
              <Pill tone="green">Required</Pill>
            </div>
            <div>
              <span>Numeric & Special Characters</span>
              <Pill tone="green">Required</Pill>
            </div>
            <div>
              <span>Password Rotation Period</span>
              <b>Every {settings.passwordPolicy.rotationDays} days</b>
            </div>
            <div>
              <span>Account Lockout Threshold</span>
              <b>{settings.passwordPolicy.lockoutAttempts} failed attempts</b>
            </div>
          </div>
        </div>

        <div className="panel settings-panel">
          <div className="panel-head">
            <div>
              <h3>Session Settings</h3>
              <p>Session timeout and re-authentication preferences</p>
            </div>
            <Clock3 size={17} className="muted-icon" />
          </div>

          <label htmlFor="idle-timeout">Idle session timeout</label>
          <select
            id="idle-timeout"
            className="input"
            value={settings.session.idleTimeout}
            onChange={(e) => updateSession('idleTimeout', e.target.value)}
          >
            <option>15 minutes</option>
            <option>30 minutes</option>
            <option>60 minutes</option>
          </select>

          <label htmlFor="max-duration">Maximum session duration</label>
          <select
            id="max-duration"
            className="input"
            value={settings.session.maxDuration}
            onChange={(e) => updateSession('maxDuration', e.target.value)}
          >
            <option>4 hours</option>
            <option>8 hours</option>
            <option>12 hours</option>
          </select>

          <div className="setting-toggle-row">
            <div>
              <b>Single active session per user</b>
              <small>Terminate prior session on new sign-in</small>
            </div>
            <ToggleSwitch
              checked={settings.session.singleSessionOnly}
              onChange={(val) => updateSession('singleSessionOnly', val)}
              label="Single active session per user"
            />
          </div>

          <div className="setting-toggle-row">
            <div>
              <b>Force re-authentication on role change</b>
              <small>Require fresh login after privilege updates</small>
            </div>
            <ToggleSwitch
              checked={settings.session.reauthOnRoleChange}
              onChange={(val) => updateSession('reauthOnRoleChange', val)}
              label="Force re-authentication on role change"
            />
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <div className="panel-head">
          <div>
            <h3>Notification Preferences</h3>
            <p>Configure administrative security and account alerts</p>
          </div>
          <Bell size={17} className="muted-icon" />
        </div>

        <div className="notifications-grid">
          <div className="setting-toggle-row">
            <div>
              <b>Failed login alerts</b>
              <small>Highlight repeated invalid credential attempts in admin view</small>
            </div>
            <ToggleSwitch
              checked={settings.notifications.failedLoginAlerts}
              onChange={(val) => updateNotifications('failedLoginAlerts', val)}
              label="Failed login alerts"
            />
          </div>

          <div className="setting-toggle-row">
            <div>
              <b>Role change notifications</b>
              <small>Display confirmation notices when personnel roles are reassigned</small>
            </div>
            <ToggleSwitch
              checked={settings.notifications.roleChangeAlerts}
              onChange={(val) => updateNotifications('roleChangeAlerts', val)}
              label="Role change notifications"
            />
          </div>

          <div className="setting-toggle-row">
            <div>
              <b>Account activation / deactivation alerts</b>
              <small>Notify administrator when account status toggles occur</small>
            </div>
            <ToggleSwitch
              checked={settings.notifications.accountStatusAlerts}
              onChange={(val) => updateNotifications('accountStatusAlerts', val)}
              label="Account activation or deactivation alerts"
            />
          </div>

          <div className="setting-toggle-row">
            <div>
              <b>Scheduled maintenance banner</b>
              <small>Show planned platform maintenance notice across workspace</small>
            </div>
            <ToggleSwitch
              checked={settings.notifications.maintenanceNotices}
              onChange={(val) => updateNotifications('maintenanceNotices', val)}
              label="Scheduled maintenance banner"
            />
          </div>
        </div>

        <div className="settings-actions">
          <Button kind="ghost" icon={RotateCcw} onClick={handleReset}>
            Reset defaults
          </Button>
          <Button onClick={handleSave}>Save preferences</Button>
        </div>
      </div>
    </>
  );
}
