from __future__ import annotations

import json
import random
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from faker import Faker


fake = Faker()

REGIONS = [
    ("Eastern Europe", "Poland", 52.23, 21.01),
    ("South China Sea", "Taiwan", 25.03, 121.56),
    ("Middle East", "United Arab Emirates", 24.45, 54.37),
    ("Baltic Corridor", "Lithuania", 54.69, 25.28),
    ("Central Asia", "Kazakhstan", 51.16, 71.47),
    ("Horn of Africa", "Djibouti", 11.57, 43.15),
    ("Arctic Route", "Norway", 69.65, 18.96),
]

SEVERITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]


def severity_from_score(score: float) -> str:
    if score >= 84:
        return "CRITICAL"
    if score >= 66:
        return "HIGH"
    if score >= 38:
        return "MEDIUM"
    return "LOW"


def jitter(value: float, spread: float = 1.8) -> float:
    return round(value + random.uniform(-spread, spread), 5)


def timestamp(days_back: int = 45) -> str:
    moment = datetime.now(timezone.utc) - timedelta(days=random.randint(0, days_back), minutes=random.randint(0, 1440))
    return moment.isoformat()


def choose_region() -> tuple[str, str, float, float]:
    return random.choice(REGIONS)


def military_record(index: int) -> dict[str, Any]:
    region, country, lat, lon = choose_region()
    force_size = random.randint(120, 12000)
    confidence = round(random.uniform(0.52, 0.99), 3)
    posture = random.choice(["monitoring", "defensive", "probing", "escalating", "mobilizing"])
    severity_seed = random.uniform(20, 96)
    risk = min(100, severity_seed * 0.55 + confidence * 22 + min(18, force_size / 600) + (12 if posture in {"escalating", "mobilizing"} else 4))
    return {
        "eventCode": f"MIL-2026-{index:06d}",
        "domain": "MILITARY",
        "region": region,
        "country": country,
        "latitude": jitter(lat),
        "longitude": jitter(lon),
        "severity": severity_from_score(risk),
        "confidence": confidence,
        "riskScore": round(risk, 2),
        "unitType": random.choice(["armored brigade", "air defense battery", "naval patrol group", "drone squadron", "logistics convoy"]),
        "movementType": random.choice(["forward deployment", "border reinforcement", "rapid mobilization", "exercise surge", "strategic repositioning"]),
        "forceSize": force_size,
        "posture": posture,
        "equipmentSignature": random.choice(["tracked armor and mobile radar", "SAM launchers", "amphibious assets", "long-range artillery", "signals convoy"]),
        "summary": fake.sentence(nb_words=14),
        "tags": ["military", "movement", "hotspot"],
        "createdAt": timestamp(),
    }


def cybersecurity_record(index: int) -> dict[str, Any]:
    region, country, lat, lon = choose_region()
    sensitivity = random.uniform(10, 100)
    confidence = round(random.uniform(0.50, 0.98), 3)
    blocked = random.random() < 0.38
    risk = min(100, random.uniform(18, 82) * 0.48 + sensitivity * 0.24 + confidence * 22 + (0 if blocked else 12))
    return {
        "eventCode": f"CYB-2026-{index:06d}",
        "domain": "CYBER",
        "region": region,
        "country": country,
        "latitude": jitter(lat),
        "longitude": jitter(lon),
        "severity": severity_from_score(risk),
        "confidence": confidence,
        "riskScore": round(risk, 2),
        "attackVector": random.choice(["phishing", "credential stuffing", "ransomware staging", "supply-chain intrusion", "DDoS swarm", "zero-day probing"]),
        "actor": random.choice(["state-aligned intrusion set", "criminal affiliate", "hacktivist cell", "unknown advanced actor"]),
        "targetSector": random.choice(["energy", "finance", "telecom", "defense logistics", "healthcare", "transport"]),
        "indicators": [fake.ipv4_public(), fake.domain_name()],
        "blocked": blocked,
        "dataSensitivity": round(sensitivity, 2),
        "summary": fake.sentence(nb_words=13),
        "tags": ["cyber", "ioc", "defense"],
        "createdAt": timestamp(),
    }


def economic_record(index: int) -> dict[str, Any]:
    region, country, lat, lon = choose_region()
    inflation = random.uniform(-1.8, 11.5)
    currency_pressure = random.uniform(8, 98)
    supply_stress = random.uniform(12, 96)
    confidence = round(random.uniform(0.48, 0.94), 3)
    risk = min(100, abs(inflation) * 3.4 + currency_pressure * 0.28 + supply_stress * 0.34 + confidence * 16)
    return {
        "eventCode": f"ECO-2026-{index:06d}",
        "domain": "ECONOMIC",
        "region": region,
        "country": country,
        "latitude": jitter(lat),
        "longitude": jitter(lon),
        "severity": severity_from_score(risk),
        "confidence": confidence,
        "riskScore": round(risk, 2),
        "indicator": random.choice(["currency pressure", "energy shock", "food price volatility", "shipping disruption", "debt rollover risk"]),
        "market": random.choice(["energy", "grain", "semiconductors", "shipping", "rare earths", "defense materials"]),
        "inflationDelta": round(inflation, 2),
        "currencyPressure": round(currency_pressure, 2),
        "supplyChainStress": round(supply_stress, 2),
        "summary": fake.sentence(nb_words=12),
        "tags": ["economic", "risk", "market"],
        "createdAt": timestamp(),
    }


def simulation_log(index: int) -> dict[str, Any]:
    status = random.choice(["QUEUED", "RUNNING", "COMPLETED", "FAILED"])
    return {
        "simulationId": f"SIM-2026-{index:06d}",
        "mode": random.choice(["rapid-escalation", "cyber-surge", "economic-shock", "multi-domain"]),
        "status": status,
        "recordsGenerated": random.randint(25, 1000),
        "operator": random.choice(["strategist@warwind.local", "analyst@warwind.local", "simulation-engine"]),
        "message": f"Synthetic simulation {status.lower()} with generated signals.",
        "createdAt": timestamp(20),
    }


def threat_report(index: int, source_rows: list[dict[str, Any]]) -> dict[str, Any]:
    sample = random.sample(source_rows, k=min(6, len(source_rows))) if source_rows else []
    score = float(np.mean([row["riskScore"] for row in sample])) if sample else random.uniform(30, 90)
    return {
        "reportCode": f"RPT-2026-{index:06d}",
        "title": random.choice(["Strategic Escalation Report", "Cyber Defense Watch", "Economic Pressure Brief", "Multi-Domain Risk Note"]),
        "domain": random.choice(["MILITARY", "CYBER", "ECONOMIC", "MULTI_DOMAIN"]),
        "riskScore": round(score, 2),
        "executiveSummary": fake.paragraph(nb_sentences=3),
        "recommendations": [
            "Increase monitoring of high-risk corridors",
            "Harden identity and incident response controls",
            "Correlate economic indicators with force posture changes",
        ],
        "createdAt": timestamp(10),
    }


def generate_datasets(military: int, cyber: int, economic: int, logs: int) -> dict[str, list[dict[str, Any]]]:
    military_rows = [military_record(i + 1) for i in range(military)]
    cyber_rows = [cybersecurity_record(i + 1) for i in range(cyber)]
    economic_rows = [economic_record(i + 1) for i in range(economic)]
    log_rows = [simulation_log(i + 1) for i in range(logs)]
    combined = military_rows + cyber_rows + economic_rows
    report_count = max(50, min(500, len(combined) // 75))
    report_rows = [threat_report(i + 1, combined) for i in range(report_count)]
    return {
        "military_intelligence": military_rows,
        "cybersecurity_intelligence": cyber_rows,
        "economic_intelligence": economic_rows,
        "simulation_logs": log_rows,
        "threat_reports": report_rows,
    }


def write_datasets(datasets: dict[str, list[dict[str, Any]]], output_dir: Path) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)
    for name, rows in datasets.items():
        json_path = output_dir / f"{name}.json"
        csv_path = output_dir / f"{name}.csv"
        json_path.write_text(json.dumps(rows, indent=2), encoding="utf-8")
        pd.DataFrame(rows).to_csv(csv_path, index=False)

