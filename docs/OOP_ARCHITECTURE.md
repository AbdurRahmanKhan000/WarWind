# OOP and Clean Architecture Demonstration

WarWind intentionally exposes Object-Oriented Programming concepts throughout the backend.

## Abstraction

- `IntelligenceRecord` is an abstract base class for all intelligence documents.
- `BaseEntity` centralizes identity and audit timestamps.
- Service interfaces hide implementation details from controllers.

## Inheritance

- `MilitaryIntelligenceRecord`, `CybersecurityRecord`, and `EconomicRecord` extend `IntelligenceRecord`.
- All domain documents inherit audit behavior from `BaseEntity`.

## Polymorphism

- Each intelligence subtype overrides `calculateRiskScore()`.
- `RiskScoreStrategy<T>` supports interchangeable scoring strategies.
- Controllers depend on service interfaces, not concrete classes.

## Encapsulation

- Domain fields are private.
- Risk values are clamped through setter methods.
- Authentication details are contained inside `AuthService` and `JwtService`.

## Interfaces

- `AuthService`
- `DashboardService`
- `IntelligenceService`
- `PredictionService`
- `SimulationService`
- `RiskScoreStrategy<T>`
- `ExternalIntelligenceProvider`

## Modularity

```text
controller -> service interface -> service implementation -> repository -> MongoDB
```

The frontend calls REST APIs and does not know persistence details. The Python engine writes through MongoDB and exported files, keeping AI workloads separate from the Java backend.

