# FasalDoctor — AI Melon Crop Disease Detection & Agricultural Advisory Platform

FasalDoctor is a multi-client agricultural technology platform with **one shared FastAPI + PostgreSQL backend** serving:

1. **Farmer Mobile Application (`mobile/`)** — React Native & Expo mobile app for melon farmers (bilingual English & Urdu RTL).
2. **Expert & Admin Web Application (`src/`)** — React + TypeScript + Vite + Tailwind CSS web portals for **Agricultural Experts** (`/expert/*`) and **System Administrators** (`/admin/*`).
3. **Shared FastAPI Backend (`backend/`)** — Python FastAPI REST APIs with JWT authentication, PostgreSQL persistence, image upload storage (`/uploads`), and integration adapters for **MobileNetV2**, **Faster-Whisper**, **Weather API (OpenWeatherMap / Open-Meteo)**, and **AI Assistant (Gemini / OpenAI)**.

---

## Architecture

```
Farmer Mobile App (Expo / React Native)  ──┐
Agricultural Expert Web Portal (React)   ──┼──► FastAPI REST API (backend/) ──► PostgreSQL
Administrator Web Portal (React)         ──┘          │
                                                      ├─ MobileNetV2 Disease Classifier (optional weights)
                                                      ├─ Faster-Whisper Speech-to-Text (optional)
                                                      ├─ OpenWeatherMap / Open-Meteo Weather API
                                                      ├─ Gemini / OpenAI Agricultural Assistant
                                                      └─ Local / Object Image Storage (/uploads)
```

---

## Project Structure

```
FasalDoctor/
├── backend/                  # Shared FastAPI + SQLAlchemy + PostgreSQL backend
│   ├── app/
│   │   ├── core/             # Config, database session, JWT security
│   │   ├── models/           # SQLAlchemy ORM tables
│   │   ├── routers/          # Auth, disease, weather, assistant, speech, consultations, knowledge, notifications, admin
│   │   ├── schemas/          # Pydantic v2 request/response schemas (camelCase JSON)
│   │   ├── services/         # Storage, MobileNetV2, Weather, Faster-Whisper, LLM Assistant, Seed
│   │   └── main.py           # FastAPI application entrypoint
│   ├── tests/test_api.py     # End-to-end API & role synchronization tests
│   ├── docker-compose.yml    # PostgreSQL 16 service
│   ├── schema.sql            # PostgreSQL DDL schema
│   ├── requirements.txt
│   └── .env.example
├── mobile/                   # Farmer Mobile Application (React Native + Expo)
│   ├── src/
│   │   ├── components/       # Shared mobile UI components
│   │   ├── context/          # AuthContext (JWT + AsyncStorage), LanguageContext (EN / اردو RTL)
│   │   ├── data/             # Disease guidance profiles & bilingual strings
│   │   ├── screens/          # Login, Register, Dashboard, Scan, Results, History, Weather, Assistant/Voice, Experts, Consultations, Knowledge, Profile, Settings
│   │   ├── services/         # REST API clients connected to FastAPI
│   │   └── theme/            # FasalDoctor exact color palette
│   ├── App.tsx
│   ├── app.json
│   └── .env.example
├── src/                      # Web Application (Public Website + Expert Portal + Admin Portal)
│   ├── pages/admin/          # Admin Dashboard, Users, Experts, Disease Records, Consultations, Knowledge CMS
│   ├── pages/expert/         # Expert Dashboard, Queue, Case Review, Farmer History, Profile
│   ├── pages/public/         # Landing, About, How It Works, Mobile App Guide, Login, Register
│   ├── pages/common/         # Shared Settings page
│   └── services/             # Web REST clients with JWT Bearer auth
├── .env.example
└── package.json
```

---

## Setup & Installation

### 1. Database (PostgreSQL)

Start PostgreSQL using Docker Compose (or point `DATABASE_URL` in `backend/.env` to your own PostgreSQL instance):

```bash
cd backend
docker compose up -d
```

The schema is defined in [`backend/schema.sql`](backend/schema.sql) and SQLAlchemy also initializes tables & seeds initial accounts automatically on startup when `SEED_DEMO_DATA=true`.

### 2. Shared FastAPI Backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env   # Edit DATABASE_URL, JWT_SECRET_KEY, and optional AI keys
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API documentation will be available at `http://localhost:8000/docs`.

### 3. Admin & Expert Web Application

From the repository root (`e:\FasalDoctor`):

```bash
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

### 4. Farmer Mobile Application (React Native & Expo)

```bash
cd mobile
cp .env.example .env   # Set EXPO_PUBLIC_API_BASE_URL (use PC LAN IP for physical phone, http://10.0.2.2:8000 for Android emulator)
npm install
npx expo start
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default / Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL SQLAlchemy connection string | `postgresql+psycopg://fasaldoctor:fasaldoctor_pass@localhost:5432/fasaldoctor` |
| `JWT_SECRET_KEY` | Secret key for signing JWT Bearer tokens | Set a strong 64+ char secret |
| `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifetime in minutes | `1440` |
| `CORS_ORIGINS` | Comma-separated allowed origins | `http://localhost:5173,http://localhost:8081,*` |
| `UPLOAD_DIR` | Directory where uploaded leaf & consultation photos are saved | `uploads` |
| `MAX_UPLOAD_MB` | Maximum upload file size (MB) | `10` |
| `MOBILENETV2_MODEL_PATH` | Path to trained PyTorch `.pth` / `.pt` MobileNetV2 weights (4 classes) | Empty (uses clearly labeled demo fallback) |
| `MOBILENETV2_LABELS_PATH` | Optional JSON array of class names matching model output indices | Empty |
| `FASTER_WHISPER_ENABLED` | Enable Faster-Whisper STT (`true` / `false`) | `false` |
| `FASTER_WHISPER_MODEL_SIZE` | Whisper model size (`tiny`, `base`, `small`, `medium`) | `base` |
| `WEATHER_PROVIDER` | `open-meteo`, `openweathermap`, or `auto` | `open-meteo` |
| `OPENWEATHER_API_KEY` | Optional OpenWeatherMap API key (falls back to Open-Meteo or offline demo station) | Empty |
| `GEMINI_API_KEY` | Optional Google Gemini API key for Ask FasalDoctor | Empty |
| `OPENAI_API_KEY` | Optional OpenAI API key for Ask FasalDoctor | Empty |
| `SEED_DEMO_DATA` | Seed initial farmer, expert, admin, and sample records on empty DB | `true` |

### Web (`/.env`) & Mobile (`mobile/.env`)

- **Web**: `VITE_API_BASE_URL=http://localhost:8000`
- **Mobile**: `EXPO_PUBLIC_API_BASE_URL=http://localhost:8000` (use `http://10.0.2.2:8000` on Android Emulator or `http://<YOUR_LAN_IP>:8000` on Expo Go on a physical phone)

---

## AI & External Service Integration Notes

All unconfigured AI services report honest status flags (`isMockPrediction`, `isDemoMode`, `isDemoResponse`, `isMockData`) instead of pretending to be live models:

1. **MobileNetV2 (`backend/app/services/disease_model_service.py`)**: Install `torch` and `torchvision` and set `MOBILENETV2_MODEL_PATH` to your trained 4-class melon leaf checkpoint (`Anthracnose`, `Downy Mildew`, `Healthy Leaf`, `Powdery Mildew`). When unconfigured, predictions return `isMockPrediction: true` and `modelEngine: "Unconfigured (Set MOBILENETV2_MODEL_PATH - Demo Fallback)"`.
2. **Faster-Whisper (`backend/app/services/speech_service.py`)**: Install `faster-whisper` and system `ffmpeg`, then set `FASTER_WHISPER_ENABLED=true`. When unconfigured, `POST /api/speech/transcribe` returns `configured: false` and `isDemoMode: true` with an editable sample query.
3. **Weather API (`backend/app/services/weather_service.py`)**: Uses OpenWeatherMap when `OPENWEATHER_API_KEY` is provided, otherwise queries Open-Meteo live forecasts, and falls back to an offline station (`isMockData: true`) when offline.
4. **Ask FasalDoctor LLM (`backend/app/services/assistant_service.py`)**: Uses Gemini (`GEMINI_API_KEY`) or OpenAI (`OPENAI_API_KEY`) when configured, otherwise falls back to bilingual rule-based agricultural guidance (`isDemoResponse: true`).

---

## Seeded Accounts (for Testing)

| Role | Email | Password | Portal |
|---|---|---|---|
| **Farmer** | `ahmed.farmer@fasaldoctor.demo` | `demo1234` | Mobile App |
| **Farmer** | `bilal.hussain@fasaldoctor.demo` | `demo1234` | Mobile App |
| **Expert** | `dr.ahmed.expert@fasaldoctor.demo` | `demo1234` | Web (`/expert/*`) |
| **Expert** | `dr.sana.expert@fasaldoctor.demo` | `demo1234` | Web (`/expert/*`) |
| **Admin** | `admin@fasaldoctor.demo` | `admin1234` | Web (`/admin/*`) |

---

## Testing Instructions

### 1. Backend Integration Tests (Full Farmer ↔ Expert ↔ Admin Sync)

```bash
cd backend
.\.venv\Scripts\python.exe -m pytest tests/test_api.py -v
```

Tests cover farmer registration, login, JWT verification, disease image upload & retrieval, scan history, weather advisory, AI assistant chat, speech-to-text status, consultation creation, expert queue & recommendation submission, farmer receiving the response & notification, and admin analytics/CMS management.

### 2. Web Application Build & Lint

```bash
npm run build
npm run lint
```

### 3. Farmer Mobile App Typecheck

```bash
cd mobile
npm run typecheck
```
