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

export default function SystemMonitoringPage({ notify }) {
  const [selectedService, setSelectedService] = useState(null);
  const [snapshotTime, setSnapshotTime] = useState('13 Dec 2026 · 08:00:00');

  const handleRefreshView = () => {
    const now = new Date();
    const formatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setSnapshotTime(`13 Dec 2026 · ${formatted}`);
    notify('System monitoring view refreshed.');
  };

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
        {SYSTEM_SERVICES.map((svc) => {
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
