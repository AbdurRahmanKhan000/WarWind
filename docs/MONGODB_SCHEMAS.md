# MongoDB Schemas

WarWind uses flexible MongoDB documents while keeping backend domain models strongly typed.

## `users`

```json
{
  "_id": "ObjectId/String",
  "displayName": "Strategic Commander",
  "email": "strategist@warwind.local",
  "passwordHash": "$2a$10$...",
  "roles": ["COMMANDER", "ANALYST"],
  "active": true,
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

## `military_intelligence`

```json
{
  "eventCode": "MIL-2026-000001",
  "domain": "MILITARY",
  "region": "Eastern Europe",
  "country": "Poland",
  "latitude": 52.23,
  "longitude": 21.01,
  "severity": "HIGH",
  "confidence": 0.91,
  "riskScore": 84.5,
  "unitType": "armored brigade",
  "movementType": "forward deployment",
  "forceSize": 4200,
  "posture": "escalating",
  "equipmentSignature": "tracked armor, mobile radar",
  "summary": "Armored brigade detected near strategic transit route.",
  "tags": ["military", "movement", "hotspot"],
  "createdAt": "ISODate"
}
```

## `cybersecurity_intelligence`

```json
{
  "eventCode": "CYB-2026-000001",
  "domain": "CYBER",
  "attackVector": "phishing",
  "actor": "state-aligned intrusion set",
  "targetSector": "energy",
  "indicators": ["198.51.100.42", "warwind-demo.tld"],
  "blocked": false,
  "dataSensitivity": 88,
  "severity": "CRITICAL",
  "riskScore": 94.1,
  "summary": "Coordinated credential harvesting campaign against energy operators."
}
```

## `economic_intelligence`

```json
{
  "eventCode": "ECO-2026-000001",
  "domain": "ECONOMIC",
  "indicator": "currency pressure",
  "market": "energy",
  "inflationDelta": 2.8,
  "currencyPressure": 74.2,
  "supplyChainStress": 63.9,
  "severity": "MEDIUM",
  "riskScore": 66.8,
  "summary": "Fuel import volatility raises strategic logistics cost."
}
```

## `simulation_logs`

```json
{
  "simulationId": "SIM-20260528-001",
  "mode": "rapid-escalation",
  "status": "RUNNING",
  "recordsGenerated": 120,
  "operator": "strategist@warwind.local",
  "message": "Simulation started and seeded into MongoDB."
}
```

## `threat_reports`

```json
{
  "reportCode": "RPT-2026-000001",
  "title": "Strategic Risk Report",
  "domain": "MULTI_DOMAIN",
  "riskScore": 87.4,
  "executiveSummary": "Regional posture and cyber pressure indicate elevated risk.",
  "recommendations": ["Increase monitoring", "Harden identity systems"]
}
```

