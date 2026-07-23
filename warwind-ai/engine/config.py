from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

try:
    from dotenv import load_dotenv
except ImportError:  # pragma: no cover - dependency is listed in requirements
    load_dotenv = None


ROOT_DIR = Path(__file__).resolve().parents[1]


@dataclass(frozen=True)
class EngineConfig:
    mongo_uri: str
    database_name: str
    output_dir: Path
    model_dir: Path


def load_config() -> EngineConfig:
    if load_dotenv:
        load_dotenv(ROOT_DIR / ".env")
    output = Path(os.getenv("WARWIND_OUTPUT_DIR", ROOT_DIR / "data" / "generated"))
    model_dir = Path(os.getenv("WARWIND_MODEL_DIR", ROOT_DIR / "models"))
    return EngineConfig(
        mongo_uri=os.getenv("MONGODB_URI", "mongodb://localhost:27017/warwind"),
        database_name=os.getenv("WARWIND_DB", "warwind"),
        output_dir=output,
        model_dir=model_dir,
    )

