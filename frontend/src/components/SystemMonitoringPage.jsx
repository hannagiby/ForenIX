import React, { useState } from 'react';
import {
  Activity,
  BrainCircuit,
  Database,
  HardDrive,
  KeyRound,
  Link2,
  RefreshCw,
  Server,
} from 'lucide-react';
import { SYSTEM_SERVICES } from '../data/mockData';
import { Button, Modal, Pill, StatusPill } from './UI';

const SERVICE_ICONS = {
  'node-express': Server,
  'supabase-db': Database,
  'supabase-auth': KeyRound,
  'ethereum-ganache': Link2,
  'ipfs-storage': HardDrive,
  'python-ai': BrainCircuit,
};

function formatCheckTimestamp() {
  const now = new Date();
  const date = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const time = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  return `${date} · ${time}`;
}

export default function SystemMonitoringPage({ notify, supabaseHealth, onRefreshHealth }) {
  const [selectedService, setSelectedService] = useState(null);
  const [snapshotTime, setSnapshotTime] = useState(() => formatCheckTimestamp());

  const handleRefreshView = async () => {
    if (onRefreshHealth) {
      await onRefreshHealth();
    }
    setSnapshotTime(formatCheckTimestamp());
    notify('System monitoring view refreshed.');
  };

  const services = SYSTEM_SERVICES.map((svc) => {
    if (!supabaseHealth) return svc;
    if (svc.id === 'node-express') {
      const status = supabaseHealth.backendConnected ? 'Connected' : 'Not Connected';
      return {
        ...svc,
        status,
        tone: status === 'Connected' ? 'green' : 'amber',
        endpoint: supabaseHealth.endpoint || svc.endpoint,
        uptime: supabaseHealth.backendConnected ? 'Online' : '—',
      };
    }
    if (!supabaseHealth.configured) return svc;
    if (svc.id === 'supabase-db') {
      const status = !supabaseHealth.dbConnected
        ? 'Not Connected'
        : supabaseHealth.schemaReady
        ? 'Connected'
        : 'Schema Pending';
      return {
        ...svc,
        status,
        tone: status === 'Connected' ? 'green' : 'amber',
        endpoint: supabaseHealth.endpoint || svc.endpoint,
        uptime: supabaseHealth.dbConnected ? 'Online' : '—',
        latency: supabaseHealth.latencyMs ? `${supabaseHealth.latencyMs} ms` : '—',
      };
    }
    if (svc.id === 'supabase-auth') {
      const status = supabaseHealth.authConnected ? 'Connected' : 'Not Connected';
      return {
        ...svc,
        status,
        tone: status === 'Connected' ? 'green' : 'amber',
        endpoint: supabaseHealth.endpoint ? `${supabaseHealth.endpoint}/auth/v1` : svc.endpoint,
        uptime: supabaseHealth.authConnected ? 'Online' : '—',
        latency: supabaseHealth.latencyMs ? `${supabaseHealth.latencyMs} ms` : '—',
      };
    }
    return svc;
  });

  return (
    <>
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <div className="monitoring-meta">
          <Activity size={15} />
          <span>Last checked: {snapshotTime}</span>
        </div>
        <Button kind="secondary" icon={RefreshCw} onClick={handleRefreshView}>
          Refresh status
        </Button>
      </div>

      <div className="services-grid">
        {services.map((svc) => {
          const Icon = SERVICE_ICONS[svc.id] || Server;
          return (
            <div className="panel service-card" key={svc.id}>
              <div className="service-card-head">
                <div className="service-icon">
                  <Icon size={20} />
                </div>
                <StatusPill value={svc.status} />
              </div>

              <div className="service-card-title">
                <h3>{svc.name}</h3>
                <small>{svc.category}</small>
              </div>

              <p className="service-desc">{svc.description}</p>

              <div className="service-specs">
                <div>
                  <span>TARGET STACK</span>
                  <b>{svc.version}</b>
                </div>
                <div>
                  <span>CONNECTION STATE</span>
                  <b>{svc.endpoint}</b>
                </div>
                <div>
                  <span>UPTIME / LATENCY</span>
                  <b>
                    {svc.uptime} · {svc.latency}
                  </b>
                </div>
              </div>

              <div className="service-card-foot">
                <Pill tone="slate">Architecture Module</Pill>
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => setSelectedService(svc)}
                >
                  View integration scope
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {selectedService && (
        <Modal
          title={`${selectedService.name} · Integration Scope`}
          onClose={() => setSelectedService(null)}
        >
          <div className="modal-body">
            <div className="detail-banner">
              <div className="file-icon">
                {React.createElement(SERVICE_ICONS[selectedService.id] || Server, { size: 19 })}
              </div>
              <div>
                <b>{selectedService.name}</b>
                <small>{selectedService.category}</small>
              </div>
              <StatusPill value={selectedService.status} />
            </div>

            <div className="detail-grid">
              <div>
                <small>TARGET STACK</small>
                <b>{selectedService.version}</b>
              </div>
              <div>
                <small>CONNECTION</small>
                <b>{selectedService.endpoint}</b>
              </div>
            </div>

            <div className="hash-box" style={{ marginBottom: 14 }}>
              <small>MODULE CAPABILITIES</small>
              <ul className="modal-list">
                {selectedService.plannedCapabilities.map((cap) => (
                  <li key={cap}>{cap}</li>
                ))}
              </ul>
            </div>

            <div className="modal-actions">
              <Button onClick={() => setSelectedService(null)}>Close</Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
