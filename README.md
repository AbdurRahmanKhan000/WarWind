# WarWind - AI-Powered Strategic Intelligence & Cyber Defense Platform

WarWind is a lightweight enterprise-style full-stack project for strategic intelligence, cyber defense, synthetic data generation, and AI-assisted risk scoring.

It is designed to run locally on a student laptop while still showing professional architecture:

- Java Spring Boot backend with Maven
- MongoDB persistence compatible with MongoDB Compass
- JWT authentication with BCrypt password hashing
- Static HTML/CSS/JavaScript frontend with futuristic dashboards
- Python synthetic intelligence engine for large JSON/CSV datasets
- Lightweight Scikit-learn models for threat classification and prediction
- Leaflet maps, Chart.js analytics, browser speech synthesis, and audio alerts
- Clean OOP design with abstraction, inheritance, polymorphism, encapsulation, interfaces, and modular services

## Project Layout

```text
WarWind/
  backend/                 Spring Boot API, security, MongoDB, services
  frontend/                Futuristic dashboard UI
  warwind-ai/              Python synthetic data and lightweight ML engine
  docs/                    Setup, API, schemas, architecture notes
  infra/                   Local MongoDB Docker Compose
  scripts/                 Windows helper scripts
```

## Quick Start

### 1. Start MongoDB

Use your local MongoDB installation, or run:

```powershell
cd F:\WarWind\infra
docker compose up -d
```

MongoDB Compass connection string:

```text
mongodb://localhost:27017
```

Database:

```text
warwind
```

### 2. Run Backend

If `mvn` is on PATH:

```powershell
cd F:\WarWind\backend
mvn spring-boot:run
```

If Maven is not on PATH but IntelliJ IDEA is installed on this machine:

```powershell
cd F:\WarWind\backend
& "F:\IntelliJ IDEA 2025.2.1\plugins\maven\lib\maven3\bin\mvn.cmd" spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

Default demo login created on first backend startup:

```text
Email: strategist@warwind.local
Password: WarWind@2026
```

### 3. Open Frontend

Open:

```text
F:\WarWind\frontend\index.html
```

The frontend uses live API calls when the backend is running and safe demo fallback data when it is not.

### 4. Generate Synthetic Intelligence Data

```powershell
cd F:\WarWind\warwind-ai
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m engine.main generate --military 10000 --cyber 5000 --economic 4000 --logs 1200 --mongo
```

Generated datasets are written to:

```text
F:\WarWind\warwind-ai\data\generated
```

## Core API Areas

- `/api/auth/*` - registration, login, JWT validation
- `/api/dashboard/*` - overview, hotspots, timelines
- `/api/intelligence/*` - recent intelligence, seed data, search
- `/api/simulations/*` - synthetic simulation controls and logs
- `/api/ai/*` - lightweight prediction and risk scoring endpoints
- `/api/voice/*` - alert briefings for browser speech synthesis
- `/api/mongo/*` - local MongoDB collection summaries

## Notes

- External APIs are intentionally disabled by default. See `docs/FUTURE_APIS.md`.
- The Python engine is optimized for generated tabular data and small local models, not huge AI models.
- The frontend avoids React to keep local setup simple and lightweight.

