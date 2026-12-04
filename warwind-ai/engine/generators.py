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

Location = tuple[str, str, float, float]

REGIONS: list[Location] = [
    ("North America", "United States", 38.90, -77.04),
    ("North America", "Canada", 45.42, -75.69),
    ("North America", "Mexico", 19.43, -99.13),
    ("Caribbean", "Cuba", 23.11, -82.37),
    ("Caribbean", "Dominican Republic", 18.49, -69.93),
    ("Central America", "Panama", 8.98, -79.52),
    ("Central America", "Costa Rica", 9.93, -84.08),
    ("South America", "Brazil", -15.79, -47.88),
    ("South America", "Argentina", -34.60, -58.38),
    ("South America", "Chile", -33.45, -70.66),
    ("South America", "Colombia", 4.71, -74.07),
    ("South America", "Peru", -12.05, -77.04),
    ("South America", "Venezuela", 10.48, -66.90),
    ("Western Europe", "United Kingdom", 51.51, -0.13),
    ("Western Europe", "France", 48.86, 2.35),
    ("Central Europe", "Germany", 52.52, 13.41),
    ("Eastern Europe", "Poland", 52.23, 21.01),
    ("Eastern Europe", "Ukraine", 50.45, 30.52),
    ("Baltic Corridor", "Lithuania", 54.69, 25.28),
    ("Southern Europe", "Spain", 40.42, -3.70),
    ("Mediterranean", "Italy", 41.90, 12.50),
    ("Northern Europe", "Sweden", 59.33, 18.07),
    ("Arctic Route", "Norway", 59.91, 10.75),
    ("Black Sea", "Turkey", 39.93, 32.86),
    ("Eastern Mediterranean", "Greece", 37.98, 23.73),
    ("North Africa", "Morocco", 34.02, -6.83),
    ("North Africa", "Algeria", 36.75, 3.04),
    ("North Africa", "Egypt", 30.04, 31.24),
    ("West Africa", "Ghana", 5.56, -0.20),
    ("West Africa", "Nigeria", 9.08, 7.40),
    ("Central Africa", "Angola", -8.84, 13.23),
    ("Horn of Africa", "Ethiopia", 8.98, 38.76),
    ("Horn of Africa", "Djibouti", 11.57, 43.15),
    ("East Africa", "Kenya", -1.29, 36.82),
    ("East Africa", "Tanzania", -6.82, 39.28),
    ("Southern Africa", "South Africa", -25.75, 28.23),
    ("Persian Gulf", "Iran", 35.69, 51.39),
    ("Persian Gulf", "Iraq", 33.31, 44.36),
    ("Persian Gulf", "Saudi Arabia", 24.71, 46.68),
    ("Middle East", "United Arab Emirates", 24.45, 54.37),
    ("Middle East", "Qatar", 25.29, 51.53),
    ("Levant", "Israel", 31.77, 35.21),
    ("Levant", "Jordan", 31.95, 35.93),
    ("South Asia", "Pakistan", 33.68, 73.05),
    ("South Asia", "India", 28.61, 77.21),
    ("South Asia", "Bangladesh", 23.81, 90.41),
    ("Indian Ocean", "Sri Lanka", 6.93, 79.86),
    ("Central Asia", "Kazakhstan", 51.16, 71.47),
    ("Central Asia", "Uzbekistan", 41.31, 69.24),
    ("Central Asia", "Afghanistan", 34.56, 69.21),
    ("East Asia", "China", 39.90, 116.41),
    ("South China Sea", "Taiwan", 25.03, 121.56),
    ("East Asia", "Japan", 35.68, 139.76),
    ("East Asia", "South Korea", 37.57, 126.98),
    ("South China Sea", "Philippines", 14.60, 120.98),
    ("Southeast Asia", "Vietnam", 21.03, 105.85),
    ("Southeast Asia", "Thailand", 13.76, 100.50),
    ("Southeast Asia", "Malaysia", 3.14, 101.69),
    ("Southeast Asia", "Singapore", 1.35, 103.82),
    ("Southeast Asia", "Indonesia", -6.21, 106.85),
    ("Oceania", "Australia", -35.28, 149.13),
    ("Oceania", "New Zealand", -41.29, 174.78),
    ("Pacific Islands", "Papua New Guinea", -9.44, 147.18),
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


def choose_region() -> Location:
    return random.choice(REGIONS)


def balanced_locations(count: int) -> list[Location]:
    rows: list[Location] = []
    locations = REGIONS.copy()
    while len(rows) < count:
        random.shuffle(locations)
        rows.extend(locations)
    return rows[:count]


def military_record(index: int, location: Location | None = None) -> dict[str, Any]:
    region, country, lat, lon = location or choose_region()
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


def cybersecurity_record(index: int, location: Location | None = None) -> dict[str, Any]:
    region, country, lat, lon = location or choose_region()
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


def economic_record(index: int, location: Location | None = None) -> dict[str, Any]:
    region, country, lat, lon = location or choose_region()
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
    military_rows = [military_record(i + 1, location) for i, location in enumerate(balanced_locations(military))]
    cyber_rows = [cybersecurity_record(i + 1, location) for i, location in enumerate(balanced_locations(cyber))]
    economic_rows = [economic_record(i + 1, location) for i, location in enumerate(balanced_locations(economic))]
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
