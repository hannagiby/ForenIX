export const CRIME_CATEGORIES = [
  'Cyber Fraud',
  'Financial Phishing',
  'Ransomware & Extortion',
  'Identity Theft',
  'Unauthorized System Access',
  'Digital Harassment',
  'Corporate Data Exfiltration',
];

export const CASE_PRIORITIES = ['High', 'Medium', 'Low'];

export const CASE_STATUSES = [
  'Open',
  'Active Investigation',
  'Under Review',
  'Pending Forensic Analysis',
  'Completed',
];

export const EVIDENCE_CATEGORIES = [
  'Financial Records',
  'Communication Logs',
  'Device Screenshot',
  'Surveillance Media',
  'Audio Recording',
  'System Artifact',
  'Identity Document',
];

export const EVIDENCE_FILE_TYPES = ['PNG', 'JPG', 'PDF', 'DOCX', 'MP4', 'WAV', 'MP3'];

export const SUPPORTED_UPLOAD_FORMATS = [
  { group: 'Images', extensions: ['JPG', 'JPEG', 'PNG'], maxSizeMb: 25, desc: 'Screenshots, photo captures, scan imagery' },
  { group: 'Documents', extensions: ['PDF', 'DOCX'], maxSizeMb: 50, desc: 'Bank statements, logs, official notices' },
  { group: 'Videos', extensions: ['MP4'], maxSizeMb: 250, desc: 'CCTV footage, screen recordings' },
  { group: 'Audio', extensions: ['MP3', 'WAV'], maxSizeMb: 100, desc: 'Call recordings, voice memos' },
];

export const FORENSIC_EXPERTS = [];

export const INITIAL_CASES = [];

export const INITIAL_EVIDENCE = [];

export const INITIAL_IO_ACTIVITIES = [];

export const IO_ACTIVITY_TYPES = [
  'Login',
  'Case Created',
  'Case Updated',
  'Evidence Uploaded',
  'Evidence Registered',
  'AI Summary Reviewed',
  'Evidence Transferred',
];

export const EVIDENCE_PIPELINE_CHART = [
  { stage: 'Uploaded', count: 0 },
  { stage: 'Validated', count: 0 },
  { stage: 'Hashed', count: 0 },
  { stage: 'Encrypted', count: 0 },
  { stage: 'IPFS', count: 0 },
  { stage: 'AI Reviewed', count: 0 },
  { stage: 'Transferred', count: 0 },
];
