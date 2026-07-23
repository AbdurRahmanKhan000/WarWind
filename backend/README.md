# WarWind Backend

Spring Boot backend for authentication, MongoDB intelligence records, dashboard APIs, simulation control, AI prediction heuristics, and voice briefing text.

## Run

```powershell
cd F:\WarWind\backend
& "F:\IntelliJ IDEA 2025.2.1\plugins\maven\lib\maven3\bin\mvn.cmd" spring-boot:run
```

## Important Packages

- `com.warwind.domain` - OOP domain model with inheritance and polymorphic risk scoring
- `com.warwind.repository` - MongoDB repositories
- `com.warwind.security` - JWT, BCrypt, stateless security
- `com.warwind.service` - service interfaces
- `com.warwind.service.impl` - business logic
- `com.warwind.controller` - REST API endpoints
- `com.warwind.integration` - disabled future external API adapters

## Default User

```text
strategist@warwind.local / WarWind@2026
```

