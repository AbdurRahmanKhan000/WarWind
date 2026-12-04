# WarWind - AI-Powered Strategic Intelligence & Cyber Defense Platform

WarWind is a lightweight full-stack platform for strategic intelligence, cyber defense, synthetic data generation, and AI-assisted risk scoring.

## Tech Stack (Zero External Paid APIs)

- **Backend**: Java 21+ / Spring Boot 3.3.5 (`backend/`)
- **Database**: MongoDB (`warwind` database, compatible with MongoDB Compass)
- **Security**: Stateless JWT authentication with BCrypt password hashing (`401` JSON on invalid/expired tokens)
- **Frontend**: Modular Vanilla HTML/CSS/JavaScript (`frontend/`) with Chart.js, Leaflet, and Lucide icons
- **AI / Synthetic Engine**: Python (`warwind-ai/`) using Faker, Pandas, NumPy, PyMongo, and Scikit-learn

## Project Layout

```text
WarWind/
  backend/                 Spring Boot REST API, JWT security, MongoDB aggregations, risk strategies
  frontend/                Modular dashboard UI (js/utils.js, demo-data.js, i18n.js, api.js, charts.js, pdf.js, app.js)
  warwind-ai/              Python synthetic dataset generator & lightweight Scikit-learn models
  docs/                    Architecture, API, MongoDB schema & index notes
  infra/                   Local MongoDB Docker Compose
  scripts/                 Windows PowerShell helper scripts
```

## Quick Start

### 1. Start MongoDB

Use your local MongoDB service, or run Docker Compose:

```powershell
cd F:\WarWind\infra
docker compose up -d
```

MongoDB Compass connection string: `mongodb://localhost:27017` (Database: `warwind`).

### 2. Run Backend (Port 8081)

If `mvn` is on `PATH`:

```powershell
cd F:\WarWind\backend
mvn spring-boot:run
```

If using IntelliJ IDEA's bundled Maven on Windows:

```powershell
cd F:\WarWind\backend
& "F:\IntelliJ IDEA 2025.2.1\plugins\maven\lib\maven3\bin\mvn.cmd" spring-boot:run
```

Backend URL: `http://localhost:8081` (Health check: `GET http://localhost:8081/api/health`).

Default local account created on first startup:

- **Email**: `strategist@warwind.local`
- **Password**: `WarWind@2026`

### 3. Open Frontend (or Use One-Click Launcher)

Double-click `F:\WarWind\WarWind.lnk` (or `F:\WarWind\Start-WarWind.bat`) to automatically start the Spring Boot backend on port `8081` and open the dashboard in your default browser.
You can also open `F:\WarWind\frontend\index.html` directly.
The topbar displays a **LIVE: MongoDB** / **DEMO: Offline** status indicator.

### 4. Generate Synthetic Intelligence Data & Train Models

```powershell
cd F:\WarWind\warwind-ai
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m engine.main generate --military 10000 --cyber 5000 --economic 4000 --logs 1200 --mongo
python -m engine.main train
```

Generated JSON/CSV datasets are written to `F:\WarWind\warwind-ai\data\generated`.

## Core API Endpoints

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/dashboard/overview`, `GET /api/dashboard/hotspots`, `GET /api/dashboard/timeline` (MongoDB aggregations)
- `GET /api/intelligence/recent`, `GET /api/intelligence/search` (paginated), `POST /api/intelligence/threats`, `DELETE /api/intelligence/threats/{domain}/{eventCode}`
- `POST /api/intelligence/seed-demo`, `POST /api/intelligence/refresh-data`
- `POST /api/simulations/start`, `POST /api/simulations/synthetic/generate`, `GET /api/simulations/logs`
- `POST /api/ai/strategic-risk`, `POST /api/ai/threat-classification`
- `GET /api/voice/briefing`
- `GET /api/mongo/collections`, `GET /api/mongo/sample/{collectionName}`
- `GET /api/health`

## Verification

Run backend tests:

```powershell
cd F:\WarWind\backend
& "F:\IntelliJ IDEA 2025.2.1\plugins\maven\lib\maven3\bin\mvn.cmd" test
```
