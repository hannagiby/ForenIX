# ForenIX Frontend (Demo)

A responsive React + Tailwind CSS frontend prototype for the ForenIX digital forensic evidence management system.

## Run locally
1. Install Node.js (18+ recommended).
2. Extract this folder and open it in VS Code.
3. In the project terminal run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the local URL printed by Vite (usually http://localhost:5173).

## Included
- Role-aware sign-in demo (Police IT Officer, Investigation Officer, Forensic Expert)
- Responsive sidebar and navigation
- Dashboard, cases, evidence, upload, verification, chain of custody, AI analysis, reports, audit logs, user management, settings
- Sample data, search/filter controls, modal details, notifications, and demo workflows

## Important integration note
This is frontend-only. Login is simulated. File upload, SHA-256 values, AES encryption, IPFS CIDs, blockchain transactions, AI results, report PDF export, and audit events are illustrative UI states only. No real files are uploaded, no evidence is verified, and no blockchain/IPFS transactions are performed.

Suggested modular integration points:
- `src/services/authService.js` — Supabase authentication
- `src/services/caseService.js` — Node/Express case APIs
- `src/services/evidenceService.js` — evidence metadata and upload orchestration
- `src/services/integrityService.js` — SHA-256 hashing
- `src/services/storageService.js` — AES encryption and IPFS adapter
- `src/services/blockchainService.js` — Ethereum/Solidity adapter
- `src/services/analysisService.js` — Python/OpenCV/Scikit-learn API
