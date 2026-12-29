export const ROLES = [
  'Police IT Officer',
  'Investigation Officer',
  'Forensic Expert',
];

export const INITIAL_USERS = [];

export const ROLE_DEFINITIONS = [
  {
    name: 'Police IT Officer',
    badge: 'System Administrator',
    tone: 'blue',
    moduleStatus: 'Active Module',
    description:
      'Manages personnel accounts, role assignments, platform security policies, system service overview, and administrative audit trails across ForenIX.',
    responsibilities: [
      'Create, edit, activate, and deactivate user accounts',
      'Assign and govern role permissions across units',
      'Monitor platform architecture status & audit trails',
      'Configure password, session, and notification policies',
    ],
    restrictedNote: 'No direct access to case evidence manipulation or forensic verdict workflows.',
  },
  {
    name: 'Investigation Officer',
    badge: 'Field & Case Operations',
    tone: 'amber',
    moduleStatus: 'Active Module',
    description:
      'Handles investigation case registration, initial digital evidence intake, seizure metadata documentation, and custody handoff requests.',
    responsibilities: [
      'Register and track assigned investigation cases',
      'Submit seized digital artifacts with chain-of-custody records',
      'Coordinate case progress with forensic specialists',
      'View authorized case status updates',
    ],
    restrictedNote: 'No access to Police IT Officer user/role administration or Forensic Expert tools.',
  },
  {
    name: 'Forensic Expert',
    badge: 'Laboratory Analysis',
    tone: 'green',
    moduleStatus: 'Active Module',
    description:
      'Conducts technical forensic examination, cryptographic integrity checks, AI-assisted artifact analysis, and formal forensic reporting.',
    responsibilities: [
      'Perform digital artifact inspection and metadata analysis',
      'Verify integrity fingerprints and custody history',
      'Review AI-assisted classification and anomaly findings',
      'Compile technical forensic examination reports',
    ],
    restrictedNote: 'No access to Police IT Officer administration or Investigation Officer case intake.',
  },
];

export const SYSTEM_SERVICES = [
  {
    id: 'node-express',
    name: 'Node.js + Express.js Backend',
    category: 'Application API Layer',
    status: 'Not Connected',
    tone: 'amber',
    version: 'v20+ / Express 4.x',
    endpoint: 'Awaiting API configuration',
    uptime: '—',
    latency: '—',
    description:
      'REST API gateway for case workflows, role-guarded endpoints, and orchestration between storage, blockchain, and AI pipelines.',
    plannedCapabilities: ['JWT/session middleware', 'Role-based route guards', 'Audit event emitter'],
  },
  {
    id: 'supabase-db',
    name: 'Supabase PostgreSQL Database',
    category: 'Relational Metadata Store',
    status: 'Not Connected',
    tone: 'amber',
    version: 'PostgreSQL 15+',
    endpoint: 'Awaiting database connection',
    uptime: '—',
    latency: '—',
    description:
      'Structured persistence for user profiles, case metadata, evidence indexes, and immutable administrative audit records.',
    plannedCapabilities: ['Row-Level Security (RLS)', 'User & role tables', 'Audit log indexing'],
  },
  {
    id: 'supabase-auth',
    name: 'Supabase Authentication',
    category: 'Identity & Access Service',
    status: 'Not Connected',
    tone: 'amber',
    version: 'Auth v2',
    endpoint: 'Awaiting auth provider',
    uptime: '—',
    latency: '—',
    description:
      'Identity provider handling credential verification, role claims, and secure session token issuance.',
    plannedCapabilities: ['Role claim tokens', 'Password reset flows', 'Session revocation'],
  },
  {
    id: 'ethereum-ganache',
    name: 'Ethereum Ganache Network',
    category: 'Blockchain Integrity Ledger',
    status: 'Standby',
    tone: 'blue',
    version: 'Local Testnet Adapter',
    endpoint: 'Awaiting blockchain node',
    uptime: '—',
    latency: '—',
    description:
      'Smart-contract ledger for tamper-evident evidence registration hashes and verifiable chain-of-custody timestamps.',
    plannedCapabilities: ['Solidity custody contracts', 'Immutable hash anchoring', 'Event receipt logs'],
  },
  {
    id: 'ipfs-storage',
    name: 'IPFS Storage',
    category: 'Distributed Evidence Vault',
    status: 'Standby',
    tone: 'blue',
    version: 'Kubo / Pinning Node',
    endpoint: 'Awaiting IPFS node',
    uptime: '—',
    latency: '—',
    description:
      'Content-addressed distributed storage layer holding AES-encrypted digital evidence packages referenced by CID.',
    plannedCapabilities: ['Content-addressed CIDs', 'Encrypted blob pinning', 'Integrity retrieval'],
  },
  {
    id: 'python-ai',
    name: 'Python AI Service',
    category: 'Forensic Intelligence Engine',
    status: 'Standby',
    tone: 'slate',
    version: 'Python · OpenCV · Scikit-learn',
    endpoint: 'Awaiting worker connection',
    uptime: '—',
    latency: '—',
    description:
      'Analytical microservice for automated artifact classification, EXIF/image inspection, duplicate detection, and summary drafting.',
    plannedCapabilities: ['OpenCV media inspection', 'Scikit-learn classifiers', 'Metadata extraction'],
  },
];

export const INITIAL_AUDIT_LOGS = [];

export const ADMIN_ACTIVITY_TREND = [
  { day: 'Mon', events: 0 },
  { day: 'Tue', events: 0 },
  { day: 'Wed', events: 0 },
  { day: 'Thu', events: 0 },
  { day: 'Fri', events: 0 },
  { day: 'Sat', events: 0 },
  { day: 'Sun', events: 0 },
];

export const PLATFORM_METRICS = {
  activeCases: 0,
  totalEvidenceRecords: 0,
  blockchainTransactions: 0,
  securityStatus: 'Policy Active',
};

export const DEFAULT_SETTINGS = {
  appName: 'ForenIX',
  moduleName: 'Police IT Officer Administration',
  version: 'v1.0.0',
  organization: 'Central Cyber & Digital Forensics Unit',
  environment: 'Central Investigation Unit',
  security: {
    rbacEnforced: true,
    mfaRequiredForAdmins: false,
    auditRetentionDays: '365 days',
    ipAllowlistEnabled: false,
    transportEncryption: 'TLS 1.3',
  },
  passwordPolicy: {
    minLength: 8,
    requireUppercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    rotationDays: 90,
    lockoutAttempts: 5,
  },
  session: {
    idleTimeout: '30 minutes',
    maxDuration: '8 hours',
    singleSessionOnly: false,
    reauthOnRoleChange: true,
  },
  notifications: {
    failedLoginAlerts: true,
    roleChangeAlerts: true,
    accountStatusAlerts: true,
    maintenanceNotices: false,
  },
};
