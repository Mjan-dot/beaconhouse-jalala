# Beaconhouse Jalala Campus — ERP & School Website System

A full-stack, enterprise-grade school website and integrated ERP portal built with **Next.js 14**, **Tailwind CSS**, and **SQLite**.

---

## 🚀 Quick Start (1-Click Run)

Simply double-click:
```bat
start.bat
```
This script automatically:
1. Verifies your Node.js environment.
2. Checks and seeds the database (`dev.db`).
3. Launches the web server on `http://localhost:3000`.
4. Opens Google Chrome or your default browser directly to the portal.

---

## 🔑 Demo Login Credentials

> **Password for all demo accounts:** `Demo@1234`

| Role | Email Address | Core Capabilities |
|---|---|---|
| **Administrator** | `admin@demo.bh` | Full system control, class schedules, audit logs, fee records |
| **Teacher 1** | `teacher1@demo.bh` | Roll-call register, rotating 6-digit classroom PIN generator, homework |
| **Teacher 2** | `teacher2@demo.bh` | Gradebook entry, exam marks submission, parent communications |
| **Student 1** | `student1@demo.bh` | Live classroom online PIN check-in, assignment submission, timetable |
| **Parent** | `parent1@demo.bh` | Linked child attendance tracking, fee receipts, progress reports |
| **Finance** | `finance@demo.bh` | Fee challans, sandbox settlement, official receipt issuance (`RCP-YYYY-XXXXX`) |
| **Admissions** | `admissions@demo.bh` | Review online inquiries, applicant documents, admission status |

---

## 🛠️ Manual CLI Commands

```bash
# Seed the SQLite database with official demo data
npm run seed

# Run the 10-suite critical workflows automated test suite
npm run test

# Start the development server
npm run dev

# Compile an optimized production build
npm run build
```
