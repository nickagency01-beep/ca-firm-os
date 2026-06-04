# CA Firm OS v1.0 — Zero Native Compilation

## What changed
- Replaced better-sqlite3 (needed C++ build) with pure JSON database
- npm install now takes 30 seconds — no Visual Studio Build Tools required
- No Python required
- Works on ANY Windows computer instantly

## All 8 modules included
1. Document Intake — OCR extracts PAN, amount, date, TDS
2. Task Engine — Assign tasks, track, comments
3. Deadline Calendar — GST/TDS/ITR/ROC deadlines, auto-generate
4. GST/TDS Recon — 2A vs Books matching
5. AI Drafting — Claude AI drafts notices, letters, resolutions
6. Billing — Invoices, track payments
7. Notice Handler — Log and respond to IT/GST/ROC notices
8. Audit Tools — Vouching, risk flagging

Plus: Auto Backup, Licence Key System

## Install
  cd ca-firm-os
  npm install
  npm run build:win

## Login
  admin / admin123
  article1 / pass123

## Licence key (test)
  CAFOS-DEMO-LOCAL
  CAFOS-PILOT-0001
  CAFOS-TRIAL-0001

## Data location
  Windows: C:\Users\Name\AppData\Roaming\ca-firm-os\cafirmos.json
  Backups: C:\Users\Name\AppData\Roaming\ca-firm-os\backups\
