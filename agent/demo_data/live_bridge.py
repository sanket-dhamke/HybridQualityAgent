"""When live Jira is configured, non-Jira systems are stored as labeled Jira issues."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from agent.demo_data.adapters.jira import JiraAdapter, jira_live_configured


def reset_with_live(name: str, store_path: str | Path | None, disk: dict[str, Any]) -> dict[str, Any]:
    if not jira_live_configured():
        return disk
    live = JiraAdapter(store_path).reset_source(name)
    return {
        "deleted": int(live.get("deleted") or 0) + int(disk.get("deleted") or 0),
        "remaining_labeled": int(live.get("remaining_labeled") or 0),
        "failed": int(live.get("failed") or 0),
        "mode": f"{name}-jira-live",
    }
