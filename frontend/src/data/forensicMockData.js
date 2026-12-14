export const FORENSIC_EVIDENCE = [
    {
        evidenceId: 'EV-2026-041', caseId: 'CASE-2026-014', evidenceName: 'Mobile call export', evidenceType: 'Mobile Export',
        filename: 'device_call_export.sqlite', fileType: 'SQLite', fileSize: '18.4 MB', uploadDate: '13 Dec 2026 · 08:16',
        uploadedBy: 'Alona Mary Shaiby', assignedExpert: 'Annu Mathews', category: 'Mobile Device Data',
        assignmentDate: '13 Dec 2026', verificationStatus: 'Integrity Verified', analysisStatus: 'In Progress',
        ipfsCid: 'bafybeigdyrzt2...sample4', originalHash: 'a4d1c8b7e2f9...5f31', retrievedHash: 'a4d1c8b7e2f9...5f31',
        blockchainRef: '0x7d91...SAMPLE_EVIDENCE_ANCHOR', assignedOfficer: 'Alona Mary Shaiby',
        aiSummary: 'Call database contains recurring contact patterns, timestamped voice activity records, and application metadata requiring expert review.',
        aiCategory: 'Mobile Communications', extractedMetadata: 'Package: com.android.providers.telephony; 1,284 records; Timezone: UTC+05:30',
        investigationInfo: 'Linked to a suspected coordinated communications pattern under the active investigation case.'
    },
    {
        evidenceId: 'EV-2026-038', caseId: 'CASE-2026-012', evidenceName: 'Laptop disk image', evidenceType: 'Disk Image',
        filename: 'laptop_e01_capture.dd', fileType: 'E01', fileSize: '214.7 GB', uploadDate: '12 Dec 2026 · 19:42',
        uploadedBy: 'Vikram Menon', assignedExpert: 'Annu Mathews', category: 'Storage Media',
        assignmentDate: '12 Dec 2026', verificationStatus: 'Verification Pending', analysisStatus: 'Not Started',
        ipfsCid: 'bafybeihkln...sample38', originalHash: 'e82b5fa1d944...c78a', retrievedHash: 'e82b5fa1d944...c78a',
        blockchainRef: '0xa33c...SAMPLE_DISK_ANCHOR', assignedOfficer: 'Vikram Menon',
        aiSummary: 'Disk image includes NTFS artifacts, browser histories, recent documents, and deleted-file indicators.',
        aiCategory: 'Digital Storage', extractedMetadata: 'Partition: NTFS 512 GB; 3 volumes; 86,402 files indexed',
        investigationInfo: 'Primary workstation identified from the incident scene inventory record.'
    },
    {
        evidenceId: 'EV-2026-035', caseId: 'CASE-2026-011', evidenceName: 'Security camera recording', evidenceType: 'Video',
        filename: 'entrance_camera_04.mp4', fileType: 'MP4', fileSize: '4.2 GB', uploadDate: '12 Dec 2026 · 16:05',
        uploadedBy: 'Alona Mary Shaiby', assignedExpert: 'Annu Mathews', category: 'Surveillance Video',
        assignmentDate: '12 Dec 2026', verificationStatus: 'Integrity Mismatch', analysisStatus: 'In Progress',
        ipfsCid: 'bafybeidw5...sample35', originalHash: '71c4e3198af2...91bd', retrievedHash: '71c4e3198af2...91de',
        blockchainRef: '0xf082...SAMPLE_VIDEO_ANCHOR', assignedOfficer: 'Alona Mary Shaiby',
        aiSummary: 'Potential scene continuity anomaly and a 38-second timestamp gap detected near the investigation-relevant interval.',
        aiCategory: 'Video Evidence', extractedMetadata: 'Duration: 00:42:18; 24 fps; Codec H.264; sample frame interval 5 sec',
        investigationInfo: 'Camera covers the north entrance identified in the case timeline.'
    },
    {
        evidenceId: 'EV-2026-029', caseId: 'CASE-2026-008', evidenceName: 'Encrypted archive', evidenceType: 'Archive',
        filename: 'project_documents.7z', fileType: '7Z', fileSize: '1.8 GB', uploadDate: '11 Dec 2026 · 15:28',
        uploadedBy: 'Vikram Menon', assignedExpert: 'Annu Mathews', category: 'Compressed Files',
        assignmentDate: '11 Dec 2026', verificationStatus: 'Integrity Verified', analysisStatus: 'Completed',
        ipfsCid: 'bafybeifx7...sample29', originalHash: '9bc6fd123ae8...4e20', retrievedHash: '9bc6fd123ae8...4e20',
        blockchainRef: '0xb214...SAMPLE_ARCHIVE_ANCHOR', assignedOfficer: 'Vikram Menon',
        aiSummary: 'Archive contains file names consistent with financial records and a mixture of document formats.',
        aiCategory: 'Compressed Documents', extractedMetadata: '5 folders; 47 files; 3 encrypted entries; creation date unavailable',
        investigationInfo: 'Archive was located in a shared workstation download directory.'
    },
    {
        evidenceId: 'EV-2026-023', caseId: 'CASE-2026-006', evidenceName: 'Email mailbox export', evidenceType: 'Email Data',
        filename: 'mailbox_export.pst', fileType: 'PST', fileSize: '3.7 GB', uploadDate: '10 Dec 2026 · 11:14',
        uploadedBy: 'Alona Mary Shaiby', assignedExpert: 'Annu Mathews', category: 'Email Communications',
        assignmentDate: '10 Dec 2026', verificationStatus: 'Integrity Verified', analysisStatus: 'Not Started',
        ipfsCid: 'bafybeig2y...sample23', originalHash: '2dc9ab771f64...8aa3', retrievedHash: '2dc9ab771f64...8aa3',
        blockchainRef: '0x19fd...SAMPLE_MAIL_ANCHOR', assignedOfficer: 'Alona Mary Shaiby',
        aiSummary: 'Mailbox export indicates 6,812 messages with unusual attachment and forwarding activity in the review period.',
        aiCategory: 'Email Evidence', extractedMetadata: 'Date span: 2024-11-03 to 2026-11-29; 6,812 messages; 431 attachments',
        investigationInfo: 'Mailbox belongs to an account listed in the primary suspect profile.'
    }
];

export const FORENSIC_REPORTS = [
    { reportId: 'RPT-2026-014', caseId: 'CASE-2026-008', evidenceId: 'EV-2026-029', title: 'Archive Examination Report', createdDate: '12 Dec 2026', lastModified: '13 Dec 2026', status: 'Submitted' },
    { reportId: 'RPT-2026-015', caseId: 'CASE-2026-014', evidenceId: 'EV-2026-041', title: 'Mobile Communications Analysis', createdDate: '13 Dec 2026', lastModified: '13 Dec 2026', status: 'Under Preparation' },
    { reportId: 'RPT-2026-016', caseId: 'CASE-2026-011', evidenceId: 'EV-2026-035', title: 'Camera Recording Integrity Review', createdDate: '13 Dec 2026', lastModified: '13 Dec 2026', status: 'Draft' },
];

export const FORENSIC_NOTIFICATIONS = [
    { id: 'FN-01', title: 'New evidence assigned', text: 'EV-2026-041 has been assigned to you by Alona Mary Shaiby.', time: '13 Dec 2026 · 08:42', type: 'Assignment', unread: true },
    { id: 'FN-02', title: 'Evidence transfer received', text: 'EV-2026-038 transfer was received for forensic examination.', time: '12 Dec 2026 · 20:03', type: 'Transfer', unread: true },
    { id: 'FN-03', title: 'Integrity mismatch detected', text: 'Demonstration mismatch detected for EV-2026-035.', time: '12 Dec 2026 · 17:26', type: 'Mismatch', unread: true },
    { id: 'FN-04', title: 'Integrity verification completed', text: 'EV-2026-029 integrity verification is shown as matched.', time: '12 Dec 2026 · 13:11', type: 'Verification', unread: false },
    { id: 'FN-05', title: 'Report submission reminder', text: 'Mobile Communications Analysis is due for preparation.', time: '12 Dec 2026 · 10:20', type: 'Reminder', unread: false },
    { id: 'FN-06', title: 'Report successfully submitted', text: 'RPT-2026-014 submission is recorded in demonstration state only.', time: '11 Dec 2026 · 18:44', type: 'Report', unread: false },
];
