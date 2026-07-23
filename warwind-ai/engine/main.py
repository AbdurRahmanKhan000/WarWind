from __future__ import annotations

import argparse
import json
from typing import Any

from .config import load_config
from .generators import generate_datasets, write_datasets
from .models import predict, train_models
from .mongo_client import insert_datasets


def generate_command(args: argparse.Namespace) -> dict[str, Any]:
    config = load_config()
    datasets = generate_datasets(args.military, args.cyber, args.economic, args.logs)
    write_datasets(datasets, config.output_dir)
    result: dict[str, Any] = {
        "outputDir": str(config.output_dir),
        "counts": {name: len(rows) for name, rows in datasets.items()},
    }
    if args.mongo:
        result["mongoInserted"] = insert_datasets(config.mongo_uri, config.database_name, datasets)
    return result


def train_command(args: argparse.Namespace) -> dict[str, Any]:
    config = load_config()
    return train_models(config.output_dir, config.model_dir)


def predict_command(args: argparse.Namespace) -> dict[str, Any]:
    config = load_config()
    return predict(config.model_dir, args.severity, args.confidence, args.target_value, args.velocity, args.anomaly_score)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="WarWind synthetic intelligence engine")
    subparsers = parser.add_subparsers(dest="command", required=True)

    generate = subparsers.add_parser("generate", help="Generate JSON/CSV datasets and optionally insert into MongoDB")
    generate.add_argument("--military", type=int, default=10000)
    generate.add_argument("--cyber", type=int, default=5000)
    generate.add_argument("--economic", type=int, default=4000)
    generate.add_argument("--logs", type=int, default=1200)
    generate.add_argument("--mongo", action="store_true")
    generate.set_defaults(handler=generate_command)

    train = subparsers.add_parser("train", help="Train lightweight Scikit-learn models from generated CSV files")
    train.set_defaults(handler=train_command)

    predict_parser = subparsers.add_parser("predict", help="Run a local model prediction")
    predict_parser.add_argument("--domain", default="CYBER")
    predict_parser.add_argument("--severity", type=float, default=3)
    predict_parser.add_argument("--confidence", type=float, default=0.82)
    predict_parser.add_argument("--target-value", type=float, default=72)
    predict_parser.add_argument("--velocity", type=float, default=48)
    predict_parser.add_argument("--anomaly-score", type=float, default=66)
    predict_parser.set_defaults(handler=predict_command)

    return parser


def main() -> None:
    parser = build_parser()
    args = parser.parse_args()
    result = args.handler(args)
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()

