"""On-disk fixture JSON for adapters that are not live."""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

DEFAULT_STORE = Path(__file__).resolve().parent / "store"


def store_dir(override: str | Path | None = None) -> Path:
    raw = override if override is not None else os.environ.get("DEMO_DATA_STORE", "").strip()
    path = Path(raw) if raw else DEFAULT_STORE
    path.mkdir(parents=True, exist_ok=True)
    (path / "images").mkdir(parents=True, exist_ok=True)
    return path


def load_json(path: Path) -> list[dict[str, Any]]:
    if not path.exists():
        return []
    raw = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(raw, list):
        return [row for row in raw if isinstance(row, dict)]
    if isinstance(raw, dict) and isinstance(raw.get("records"), list):
        return [row for row in raw["records"] if isinstance(row, dict)]
    return []


def save_json(path: Path, rows: list[dict[str, Any]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(rows, indent=2) + "\n", encoding="utf-8")
