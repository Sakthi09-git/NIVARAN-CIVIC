# Nivaran — Civic Issue Reporting & Resolution Platform
### Design Thinking Bootcamp Project | II AI&ML B | Sri Eshwar College of Engineering

---

## How to Run (Step by Step)

### Step 1 — Add Your Gemini API Key
1. Go to https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key" — it is completely free
4. Copy the key
5. Open the file `src/config.js`
6. Replace `PASTE_YOUR_GEMINI_API_KEY_HERE` with your copied key

### Step 2 — Install Node.js (only once)
Download from https://nodejs.org and install the LTS version.

### Step 3 — Install Dependencies
Open terminal in the `nivaran` folder and run:
```
npm install
```

### Step 4 — Start the App
```
npm start
```
Your browser will open automatically at http://localhost:3000

---

## Project Structure

```
nivaran/
├── public/
│   └── index.html          HTML shell
├── src/
│   ├── config.js           ← PASTE YOUR API KEY HERE
│   ├── App.jsx             Main application
│   └── index.js            React entry point
├── package.json
└── README.md
```

---

## Features

### Citizen View
- Select issue category (Pothole, Streetlight, Garbage, Drainage, Other)
- Enter location
- AI Description Generator — type keywords, get formal complaint text automatically
- Attach photo
- Submit and receive a unique ticket number (NV-2026-XXXX)
- Me Too upvoting — show others the issue affects you too
- Track your submitted notices

### Admin View
- Live stats dashboard (Total, Reported, In Progress, Resolved)
- Category breakdown bar chart
- Filter complaints by status
- Update complaint status with dropdown (Reported → In Progress → Resolved)

---

## AI Integration (Gemini 1.5 Flash)

The AI feature is in `src/config.js`. When a citizen types keywords like:
> "road broken near temple"

The app calls Gemini API and generates:
> "A severely damaged road near the temple poses significant safety risks to pedestrians and two-wheeler riders. Immediate repair is requested to prevent further accidents and traffic disruption."

---

## Problem Statement
Citizens (urban & rural, Coimbatore) need a way to report and track civic issues transparently because no accountable system exists — complaints vanish with no acknowledgement.

## SDG Alignment
SDG 11 — Sustainable Cities and Communities
SDG 16 — Peace, Justice and Strong Institutions

---

Built with React + Gemini AI | Team 2 — II AI&ML B
