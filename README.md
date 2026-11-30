# BolIndia — Voice for Everyone. Access for All.

BolIndia is a bilingual (**English** and **Hindi**) voice-first web application designed to help citizens across India navigate everyday public services through simple spoken questions instead of complicated forms or heavy typing.

> **Disclaimer:** BolIndia is an independent student hackathon prototype and is **not affiliated with, endorsed by, or connected to any Government of India ministry, UIDAI, NFSA, or state agency**. Always verify eligibility, fees, and deadlines directly on official `.gov.in` / `.nic.in` websites.

## Key Features

- **Zero-Key Core Voice Assistant:** Uses the browser **Web Speech API** (`SpeechRecognition` / `webkitSpeechRecognition`) for voice input and `window.speechSynthesis` for spoken step-by-step guidance—no paid APIs or secret keys needed to run locally.
- **English & Hindi Bilingual Support:** Instant toggle between `English (en-IN)` and `हिन्दी (hi-IN)` across UI labels, voice recognition, step-by-step guides, and spoken audio playback.
- **Clear Voice & Processing States:** Explicit Ready, Listening (with live interim transcript), Processing, Responding, and graceful Unsupported/Permission-Denied fallbacks with a persistent text input bar.
- **Step-by-Step Guidance & Document Checklists:** Covers Scholarships (NSP, PM-USP), Aadhaar Services (online address update, mobile linking, e-Aadhaar), Ration Cards (NFSA, adding members, e-KYC), Government Schemes (Ayushman Bharat PM-JAY, PM-KISAN, e-District certificates, DigiLocker), and Education & Skills (PMKVY, SWAYAM, DIKSHA).
- **Audio Step Highlighting:** Plays answers aloud with Play / Pause / Stop controls while highlighting each step as it is read.
- **Point & Edit Picture Studio (Optional Gemini Live API + Nano Banana):** Click or tap anywhere on a photo to place a target reticle and describe or speak what to change using `gemini-3.8-live` and `gemini-3.1-flash-lite-image` / `gemini-nano-banana-2.1` when `GEMINI_API_KEY` is configured.

## Quick Start (No Secret Keys Required)

### Prerequisites
- Node.js 20+ and npm

### Run Locally
```bash
npm install
npm run dev
```
Open **http://localhost:3000** in Chrome or Edge for full Web Speech API voice support (text search and Listen Aloud work across modern browsers).

### Production Build
```bash
npm run build
npm start
```

## Run with Docker

```bash
docker compose up --build
```
Then visit **http://localhost:3000**. No `.env` file or secret keys are required for the core BolIndia voice assistant.

### Optional: Enable Picture Studio (Live API + Nano Banana)
If you want to test the **Point & Edit Picture Studio**, provide a paid `GEMINI_API_KEY` in `.env`:
```env
GEMINI_API_KEY="your-paid-gemini-api-key"
```

## Project Structure

- `src/App.tsx` — Bilingual voice console, step-by-step guidance view, audio playback controls, and service directory.
- `src/hooks/useSpeechAssistant.ts` — Web Speech API recognition and synthesis hook with step highlighting.
- `src/data/servicesKnowledgeBase.ts` — Bilingual English/Hindi citizen services knowledge base and query matcher.
- `src/components/PictureEditorStudio.tsx` — Point-on-image reticle + Gemini Live API & Nano Banana editor.
- `server.ts` — Express + Vite server with `/api/health`, `/api/edit-image`, and `/api/live` WebSocket bridge.
- `Dockerfile` & `docker-compose.yml` — Containerized deployment setup.
