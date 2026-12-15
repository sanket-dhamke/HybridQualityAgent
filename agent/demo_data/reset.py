"""Reset script: labeled meridian-demo data only. Idempotent."""

from __future__ import annotations

import json
import sys

from agent.demo_data.engine import LAB_NOTE, reset_all
from agent.demo_data.handlers import format_result


def reset_labeled(*, store_path: str | None = None) -> dict:
    wipe = reset_all(store_path=store_path)
    deleted = sum(int(item.get("deleted") or 0) for item in wipe.values())
    failed = any(int(item.get("failed") or 0) for item in wipe.values())
    return {
        "ok": not failed,
        "intent": "reset",
        "adapter": "all",
        "mode": "labeled-only",
        "count": 0,
        "extras": [],
        "created": 0,
        "skipped": 0,
        "failed": 0,
        "deleted": deleted,
        "open": 0,
        "closed": 0,
        "total": 0,
        "wipe": wipe,
        "live_jira": any(item.get("mode") == "jira-live" for item in wipe.values()),
        "cost": "reset only; no tickets generated.",
    }


def main(argv: list[str] | None = None) -> int:
    result = reset_labeled()
    payload = format_result("reset Meridian demo", result)
    print(payload["answer"])
    print("---")
    print(json.dumps({k: v for k, v in payload["metrics"].items()}, indent=2))
    print(LAB_NOTE)
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
