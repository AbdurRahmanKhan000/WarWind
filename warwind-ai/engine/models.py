from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest, RandomForestClassifier, RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler


FEATURE_COLUMNS = ["severity_numeric", "confidence", "target_value", "velocity", "anomaly_score"]
SEVERITY_MAP = {"LOW": 1, "MEDIUM": 2, "HIGH": 3, "CRITICAL": 4}


def load_training_frame(input_dir: Path) -> pd.DataFrame:
    frames = []
    sources = [
        ("military_intelligence.csv", "MILITARY"),
        ("cybersecurity_intelligence.csv", "CYBER"),
        ("economic_intelligence.csv", "ECONOMIC"),
    ]
    for filename, domain in sources:
        path = input_dir / filename
        if path.exists():
            frame = pd.read_csv(path)
            frame["domain"] = domain
            frames.append(frame)
    if not frames:
        raise FileNotFoundError("No generated CSV datasets found. Run the generate command first.")
    data = pd.concat(frames, ignore_index=True)
    data["severity_numeric"] = data["severity"].map(SEVERITY_MAP).fillna(2)
    data["target_value"] = data.get("dataSensitivity", pd.Series(np.nan, index=data.index)).fillna(
        data.get("forceSize", pd.Series(1000, index=data.index)) / 120
    ).fillna(data.get("currencyPressure", pd.Series(50, index=data.index)))
    data["velocity"] = np.clip(data["riskScore"] + np.random.normal(0, 8, len(data)), 0, 100)
    data["anomaly_score"] = np.clip(data["riskScore"] * 0.75 + np.random.normal(0, 12, len(data)), 0, 100)
    data["risk_label"] = pd.cut(data["riskScore"], bins=[-1, 38, 66, 84, 101], labels=["LOW", "MEDIUM", "HIGH", "CRITICAL"])
    return data


def train_models(input_dir: Path, model_dir: Path) -> dict[str, Any]:
    model_dir.mkdir(parents=True, exist_ok=True)
    data = load_training_frame(input_dir)
    x = data[FEATURE_COLUMNS]
    y = data["risk_label"].astype(str)
    y_reg = data["riskScore"].astype(float)

    x_train, x_test, y_train, y_test = train_test_split(x, y, test_size=0.2, random_state=42, stratify=y)
    classifier = Pipeline([
        ("scale", StandardScaler()),
        ("model", RandomForestClassifier(n_estimators=64, max_depth=10, random_state=42, n_jobs=-1)),
    ])
    classifier.fit(x_train, y_train)

    regressor = Pipeline([
        ("scale", StandardScaler()),
        ("model", RandomForestRegressor(n_estimators=64, max_depth=10, random_state=42, n_jobs=-1)),
    ])
    regressor.fit(x, y_reg)

    anomaly = Pipeline([
        ("scale", StandardScaler()),
        ("model", IsolationForest(n_estimators=80, contamination=0.06, random_state=42)),
    ])
    anomaly.fit(x)

    metrics = {
        "classifierAccuracy": round(float(classifier.score(x_test, y_test)), 4),
        "rows": int(len(data)),
        "features": FEATURE_COLUMNS,
    }
    joblib.dump(classifier, model_dir / "threat_classifier.joblib")
    joblib.dump(regressor, model_dir / "strategic_risk_regressor.joblib")
    joblib.dump(anomaly, model_dir / "anomaly_detector.joblib")
    (model_dir / "metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    return metrics


def _normalize_severity(severity: float) -> float:
    if severity <= 4:
        return max(1.0, float(severity))
    if severity >= 84:
        return 4.0
    if severity >= 66:
        return 3.0
    if severity >= 38:
        return 2.0
    return 1.0


def predict(model_dir: Path, severity: float, confidence: float, target_value: float, velocity: float, anomaly_score: float) -> dict[str, Any]:
    classifier_path = model_dir / "threat_classifier.joblib"
    regressor_path = model_dir / "strategic_risk_regressor.joblib"
    anomaly_path = model_dir / "anomaly_detector.joblib"
    if not classifier_path.exists() or not regressor_path.exists() or not anomaly_path.exists():
        raise FileNotFoundError("Models are missing. Run `python -m engine.main train` first.")

    row = pd.DataFrame([{
        "severity_numeric": _normalize_severity(severity),
        "confidence": confidence,
        "target_value": target_value,
        "velocity": velocity,
        "anomaly_score": anomaly_score,
    }])
    classifier = joblib.load(classifier_path)
    regressor = joblib.load(regressor_path)
    anomaly = joblib.load(anomaly_path)

    label = str(classifier.predict(row)[0])
    risk = float(regressor.predict(row)[0])
    anomaly_flag = int(anomaly.predict(row)[0]) == -1
    return {
        "threatClass": label,
        "riskScore": round(max(0, min(100, risk)), 2),
        "anomaly": anomaly_flag,
        "modelFamily": "scikit-learn-lightweight",
    }

