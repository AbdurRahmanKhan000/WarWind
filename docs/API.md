# WarWind API Reference

Base URL:

```text
http://localhost:8080
```

Most endpoints require:

```text
Authorization: Bearer <jwt>
```

## Authentication

### POST `/api/auth/register`

Creates a user.

```json
{
  "displayName": "Field Analyst",
  "email": "analyst@warwind.local",
  "password": "WarWind@2026"
}
```

### POST `/api/auth/login`

Returns a JWT.

```json
{
  "email": "strategist@warwind.local",
  "password": "WarWind@2026"
}
```

## Dashboard

### GET `/api/dashboard/overview`

Returns collection counts, global threat index, active alerts, and latest alerts.

### GET `/api/dashboard/hotspots`

Returns geospatial points for map rendering.

### GET `/api/dashboard/timeline`

Returns a compact event timeline for charts.

## Intelligence

### GET `/api/intelligence/recent?limit=20`

Returns recent military, cyber, and economic records.

### POST `/api/intelligence/seed-demo`

Seeds a small demo dataset for local UI testing.

## Simulations

### POST `/api/simulations/start`

Starts a local simulation log and optionally creates synthetic demo records.

```json
{
  "mode": "rapid-escalation",
  "batchSize": 120,
  "storeInMongo": true
}
```

### POST `/api/simulations/synthetic/generate`

Launches the Python synthetic intelligence generator as a separate process.

```json
{
  "military": 10000,
  "cyber": 5000,
  "economic": 4000,
  "logs": 1200,
  "storeInMongo": true
}
```

## AI

### POST `/api/ai/threat-classification`

```json
{
  "domain": "CYBER",
  "features": {
    "severity": 82,
    "confidence": 0.88,
    "targetValue": 70,
    "velocity": 44
  }
}
```

### POST `/api/ai/strategic-risk`

Returns an interpretable risk score from lightweight heuristics.

## Voice

### GET `/api/voice/briefing`

Returns a short tactical briefing string for browser speech synthesis.

## Mongo

### GET `/api/mongo/collections`

Returns collection names and document counts.

### GET `/api/mongo/sample/{collection}`

Returns sample documents from a Compass-visible collection.

