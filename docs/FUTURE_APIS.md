# Optional External API Integrations

WarWind is structured so future data sources can be enabled without rewriting the platform.

These integrations are adapter stubs by design and disabled by default.

## NewsAPI / GNews

Use case:

- geopolitical news ingestion
- event tagging
- alert enrichment

Backend extension point:

```text
com.warwind.integration.ExternalIntelligenceProvider
```

## VirusTotal

Use case:

- domain reputation
- file hash reputation
- IP enrichment

Suggested collection:

```text
cyber_enrichment_cache
```

## AbuseIPDB

Use case:

- abusive IP reputation
- brute-force and scanning indicators

## World Bank

Use case:

- macroeconomic indicators
- inflation and debt risk context

## ACLED

Use case:

- conflict event intelligence
- geospatial hotspot correlation

## GDELT

Use case:

- global event monitoring
- media tone and cross-border event analysis

## Security Guidance

- Store API keys only in environment variables.
- Add request throttling and cache layers before production use.
- Never expose external provider keys to the frontend.
