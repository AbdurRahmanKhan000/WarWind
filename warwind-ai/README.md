# WarWind Synthetic Intelligence Engine

This Python module generates realistic synthetic intelligence datasets and trains lightweight local AI models.

## Setup

```powershell
cd F:\WarWind\warwind-ai
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

## Generate Required Datasets

```powershell
python -m engine.main generate --military 10000 --cyber 5000 --economic 4000 --logs 1200 --mongo
```

Outputs:

- `data/generated/military_intelligence.json`
- `data/generated/military_intelligence.csv`
- `data/generated/cybersecurity_intelligence.json`
- `data/generated/cybersecurity_intelligence.csv`
- `data/generated/economic_intelligence.json`
- `data/generated/economic_intelligence.csv`
- `data/generated/simulation_logs.json`
- `data/generated/simulation_logs.csv`
- `data/generated/threat_reports.json`
- `data/generated/threat_reports.csv`

## Train Lightweight Models

```powershell
python -m engine.main train
```

Models are stored under:

```text
models/
```

## Predict From CLI

```powershell
python -m engine.main predict --domain CYBER --severity 82 --confidence 0.88 --target-value 70 --velocity 44 --anomaly-score 67
```

