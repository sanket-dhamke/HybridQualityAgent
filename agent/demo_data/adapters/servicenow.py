"""ServiceNow Incident–shaped fixtures on disk. No ServiceNow account required."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from agent.demo_data.factory import DEMO_LABEL, GeneratedCase, is_open
from agent.demo_data.live_bridge import reset_with_live
from agent.demo_data.store import load_json, save_json, store_dir

_STATE = {"To Do": "1", "In Progress": "2", "Done": "7"}
_STATE_NAME = {"To Do": "New", "In Progress": "In Progress", "Done": "Closed"}
_PRIORITY = {"Highest": "1", "High": "2", "Medium": "3", "Low": "4", "Lowest": "5"}


class ServiceNowAdapter:
    name = "servicenow"

    def __init__(self, store_path: str | Path | None = None) -> None:
        self.store_path = store_dir(store_path)
        self.file = self.store_path / "servicenow_incidents.json"

    @property
    def mode(self) -> str:
        return "servicenow-fixture"

    def _rows(self) -> list[dict[str, Any]]:
        return load_json(self.file)

    def _labeled(self) -> list[dict[str, Any]]:
        return [row for row in self._rows() if DEMO_LABEL in (row.get("labels") or [])]

    def list_labeled(self) -> list[dict[str, Any]]:
        return self._labeled()

    def counts(self) -> dict[str, int]:
        rows = self._labeled()
        open_n = sum(1 for row in rows if is_open(row.get("state_name") or row.get("state")))
        return {"total": len(rows), "open": open_n, "closed": len(rows) - open_n}

    def reset_labeled(self) -> dict[str, Any]:
        kept = [row for row in self._rows() if DEMO_LABEL not in (row.get("labels") or [])]
        deleted = len(self._rows()) - len(kept)
        save_json(self.file, kept)
        disk = {"deleted": deleted, "remaining_labeled": 0, "mode": self.mode}
        return reset_with_live(self.name, self.store_path, disk)

    def ensure(self, cases: list[GeneratedCase], *, replace: bool = False) -> dict[str, Any]:
        if replace:
            self.reset_labeled()
        rows = self._rows()
        have = {
            int(row["demo_index"])
            for row in rows
            if DEMO_LABEL in (row.get("labels") or []) and row.get("demo_index")
        }
        created = 0
        skipped = 0
        for case in cases:
            if case.index in have:
                skipped += 1
                continue
            rows.append(self._to_incident(case))
            if case.image_png and case.image_name:
                (self.store_path / "images" / case.image_name).write_bytes(case.image_png)
            created += 1
        save_json(self.file, rows)
        return {"created": created, "skipped": skipped, "failed": 0, "mode": self.mode, **self.counts()}

    def _to_incident(self, case: GeneratedCase) -> dict[str, Any]:
        account = case.crm or case.account
        comments = [item["body"] for item in case.comments]
        if case.log_text:
            comments.append("[work log]\n" + case.log_text)
        attachments = []
        if case.image_name:
            attachments.append(
                {
                    "file_name": case.image_name,
                    "content_type": "image/png",
                    "path": str(self.store_path / "images" / case.image_name),
                }
            )
        return {
            "number": f"INC{1000000 + case.index:07d}",
            "sys_id": f"demo{case.index:032d}"[:32],
            "short_description": case.summary,
            "description": case.description,
            "state": _STATE.get(case.status, "1"),
            "state_name": _STATE_NAME.get(case.status, "New" if case.open else "Closed"),
            "priority": _PRIORITY.get(case.priority, "3"),
            "urgency": _PRIORITY.get(case.priority, "3"),
            "caller_id": case.reporter,
            "assigned_to": case.assignee or "Unassigned",
            "company": account.get("name"),
            "work_notes": comments,
            "attachments": attachments,
            "CRM": case.crm,
            "labels": list(case.labels),
            "demo_index": case.index,
            "evidence_for": list(case.evidence_for),
            "evidence_from": list(case.evidence_from),
        }
