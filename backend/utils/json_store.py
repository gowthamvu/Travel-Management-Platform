"""Thread-safe JSON file storage helpers for curated TourMate data."""

import json
from pathlib import Path
from threading import Lock
from typing import Any

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
_FILE_LOCK = Lock()


def read_json_file(filename: str) -> list[dict[str, Any]]:
    """Read a JSON array file from backend/data/ safely."""
    filepath = DATA_DIR / filename
    with _FILE_LOCK:
        if not filepath.exists():
            return []
        with filepath.open("r", encoding="utf-8") as handle:
            data = json.load(handle)
            return data if isinstance(data, list) else []


def write_json_file(filename: str, payload: list[dict[str, Any]]) -> None:
    """Persist a JSON array to backend/data/ safely with UTF-8 encoding."""
    filepath = DATA_DIR / filename
    filepath.parent.mkdir(parents=True, exist_ok=True)
    with _FILE_LOCK:
        with filepath.open("w", encoding="utf-8") as handle:
            json.dump(payload, handle, indent=2, ensure_ascii=False)
            handle.write("\n")
