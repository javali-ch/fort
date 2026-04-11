# FORT — Legal Document Risk Analyzer

> *A lawyer in your pocket for people who cannot afford one.*

AI-powered browser-based legal document risk analyzer. Upload any legal document (PDF, DOCX, or image), and FORT will identify risky clauses, score them, and explain them in plain English — in 5 Indian languages.

Built for **CodeQuest 2026 Final Round — LegalTech Domain**.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS (Army green + white palette) |
| Fonts | Playfair Display · DM Sans · JetBrains Mono |
| PDF Extraction | pdfjs-dist |
| DOCX Extraction | mammoth.js |
| Image OCR | Tesseract.js |
| AI Engine | Groq API — llama-3.3-70b-versatile |
| PDF Export | jsPDF |
| Deployment | Vercel |

**Fully frontend-only. No backend. No data storage.**

---

## Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd fort
npm install
```

### 2. Add your Groq API key

```bash
cp .env.example .env
# Edit .env and set VITE_GROQ_API_KEY=your_key_here
```

Get a free key at [console.groq.com](https://console.groq.com).

### 3. Run locally

```bash
npm run dev
```

### 4. Build for production

```bash
npm run build
```

---

## Deploy to Vercel

1. Push to GitHub
2. Import project in [vercel.com](https://vercel.com)
3. Add `VITE_GROQ_API_KEY` in Vercel → Settings → Environment Variables
4. Deploy

---

## Features

- **File Upload** — PDF, DOCX, JPG/PNG via drag-and-drop or click
- **AI Clause Analysis** — Every clause extracted, scored 0–100, and explained
- **Risk Highlighting** — Red / Amber / Green inline highlights on original document
- **Trap Detection** — Auto-renewal, hidden fees, IP overreach, and more
- **Split-Panel Workspace** — Original document left, analysis right, synced scroll
- **Multilingual** — English, Hindi, Telugu, Tamil, Kannada
- **PDF Report** — Downloadable full analysis report
- **Glossary** — Legal terms explained in plain language

---

## Project Structure

```
src/
├── App.jsx                  # Root — state, routing, panel sync
├── components/
│   ├── UploadScreen.jsx     # Upload + language selector
│   ├── LoadingScreen.jsx    # Extraction/analysis loading state
│   ├── DocumentViewer.jsx   # Left panel — text with highlights
│   ├── ClauseCard.jsx       # Right panel — accordion clause cards
│   └── RiskGauge.jsx        # Animated SVG circular gauge
└── utils/
    ├── extractor.js         # PDF / DOCX / image text extraction
    ├── ai.js                # Groq API integration + prompt + sanitizer
    └── pdf-report.js        # jsPDF report generator
```

---

*FORT · CodeQuest 2026 · Javali Chilumula · VNR VJIET · AIML Branch · Hyderabad*
