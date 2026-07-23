# WarWind Architecture

## Runtime View

```mermaid
flowchart LR
  Browser["Static Frontend<br>HTML CSS JavaScript"] --> API["Spring Boot REST API"]
  API --> Mongo["MongoDB<br>Compass Compatible"]
  API --> Py["Python Synthetic Engine<br>subprocess trigger"]
  Py --> Files["JSON and CSV datasets"]
  Py --> Mongo
```

## Backend Layers

```mermaid
flowchart TD
  Controller["Controllers"] --> Service["Service Interfaces"]
  Service --> Impl["Service Implementations"]
  Impl --> Repo["Mongo Repositories"]
  Repo --> Db["MongoDB"]
  Impl --> Risk["RiskScoreStrategy polymorphism"]
```

## Local-First Design

- Spring Boot runs on `localhost:8080`.
- MongoDB runs on `localhost:27017`.
- The frontend can be opened directly from disk.
- Python data generation is invoked manually or through the simulation endpoint.
- External APIs are represented by integration interfaces but remain disabled by default.

## Scalability Path

- Replace static frontend with React without changing backend routes.
- Enable external API providers by implementing `ExternalIntelligenceProvider`.
- Move Python engine to a queue-backed worker when workloads become heavy.
- Add MongoDB indexes for `domain`, `riskScore`, `createdAt`, `country`, and `region`.

