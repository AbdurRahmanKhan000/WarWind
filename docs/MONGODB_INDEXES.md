# MongoDB Index Suggestions

Run these later in MongoDB Compass or `mongosh` for faster dashboards:

```javascript
use warwind

db.military_intelligence.createIndex({ createdAt: -1 })
db.military_intelligence.createIndex({ riskScore: -1 })
db.military_intelligence.createIndex({ country: 1, region: 1 })

db.cybersecurity_intelligence.createIndex({ createdAt: -1 })
db.cybersecurity_intelligence.createIndex({ riskScore: -1 })
db.cybersecurity_intelligence.createIndex({ targetSector: 1 })

db.economic_intelligence.createIndex({ createdAt: -1 })
db.economic_intelligence.createIndex({ riskScore: -1 })
db.economic_intelligence.createIndex({ market: 1 })

db.simulation_logs.createIndex({ createdAt: -1 })
db.threat_reports.createIndex({ riskScore: -1, createdAt: -1 })
```

