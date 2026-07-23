from __future__ import annotations

from typing import Any


def insert_datasets(mongo_uri: str, database_name: str, datasets: dict[str, list[dict[str, Any]]]) -> dict[str, int]:
    try:
        from pymongo import MongoClient
    except ImportError as exc:  # pragma: no cover - dependency is listed in requirements
        raise RuntimeError("pymongo is required for MongoDB insertion. Install requirements.txt first.") from exc

    client = MongoClient(mongo_uri)
    db = client[database_name]
    inserted: dict[str, int] = {}
    for collection_name, rows in datasets.items():
        if not rows:
            inserted[collection_name] = 0
            continue
        collection = db[collection_name]
        total = 0
        for start in range(0, len(rows), 1000):
            chunk = rows[start:start + 1000]
            collection.insert_many(chunk, ordered=False)
            total += len(chunk)
        inserted[collection_name] = total
    client.close()
    return inserted

