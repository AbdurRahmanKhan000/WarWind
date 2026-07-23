# WarWind Setup Guide

## Requirements

- Java 21 or newer
- Maven 3.9 or newer
- MongoDB Community Server
- MongoDB Compass
- Python 3.10 or newer
- Optional: Docker Desktop for MongoDB

## MongoDB

Default connection string:

```text
mongodb://localhost:27017/warwind
```

Create no collections manually. Spring Boot and the Python engine create collections automatically.

Recommended Compass collections:

- `users`
- `military_intelligence`
- `cybersecurity_intelligence`
- `economic_intelligence`
- `simulation_logs`
- `threat_reports`

## Backend Environment

The backend reads defaults from `backend/src/main/resources/application.yml`.

Optional environment variables:

```powershell
$env:MONGODB_URI="mongodb://localhost:27017/warwind"
$env:JWT_SECRET="replace-with-a-long-64-character-secret-for-production"
```

## Python Engine Environment

Create `warwind-ai/.env` if you want to override defaults:

```text
MONGODB_URI=mongodb://localhost:27017/warwind
WARWIND_OUTPUT_DIR=data/generated
```

## Local Verification

Backend health:

```powershell
Invoke-RestMethod http://localhost:8080/api/health
```

Login:

```powershell
Invoke-RestMethod -Method Post http://localhost:8080/api/auth/login -ContentType "application/json" -Body '{"email":"strategist@warwind.local","password":"WarWind@2026"}'
```

