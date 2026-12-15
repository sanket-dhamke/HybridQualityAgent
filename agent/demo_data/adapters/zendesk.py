"""Zendesk ticket–shaped fixtures on disk. No Zendesk account required."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from agent.demo_data.factory import DEMO_LABEL, GeneratedCase, is_open
from agent.demo_data.live_bridge import reset_with_live
from agent.demo_data.store import load_json, save_json, store_dir

_STATUS = {"To Do": "open", "In Progress": "pending", "Done": "closed"}
_PRIORITY = {"Highest": "urgent", "High": "high", "Medium": "normal", "Low": "low", "Lowest": "low"}


class ZendeskAdapter:
    name = "zendesk"

    def __init__(self, store_path: str | Path | None = None) -> None:
        self.store_path = store_dir(store_path)
        self.file = self.store_path / "zendesk_tickets.json"

    @property
    def mode(self) -> str:
        return "zendesk-fixture"

    def _rows(self) -> list[dict[str, Any]]:
        return load_json(self.file)

    def _labeled(self) -> list[dict[str, Any]]:
        return [row for row in self._rows() if DEMO_LABEL in (row.get("labels") or row.get("tags") or [])]

    def list_labeled(self) -> list[dict[str, Any]]:
        return self._labeled()

    def counts(self) -> dict[str, int]:
        rows = self._labeled()
        open_n = sum(1 for row in rows if is_open(row.get("status")))
        return {"total": len(rows), "open": open_n, "closed": len(rows) - open_n}

    def reset_labeled(self) -> dict[str, Any]:
        kept = [
            row
            for row in self._rows()
            if DEMO_LABEL not in (row.get("labels") or row.get("tags") or [])
        ]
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
            if DEMO_LABEL in (row.get("labels") or row.get("tags") or []) and row.get("demo_index")
        }
        created = 0
        skipped = 0
        for case in cases:
            if case.index in have:
                skipped += 1
                continue
            rows.append(self._to_ticket(case))
            if case.image_png and case.image_name:
                (self.store_path / "images" / case.image_name).write_bytes(case.image_png)
            created += 1
        save_json(self.file, rows)
        return {"created": created, "skipped": skipped, "failed": 0, "mode": self.mode, **self.counts()}

    def _to_ticket(self, case: GeneratedCase) -> dict[str, Any]:
        account = case.crm or case.account
        comments = [
            {"author_id": item["author"], "body": item["body"], "public": True}
            for item in case.comments
        ]
        if case.log_text:
            comments.append(
                {"author_id": case.reporter, "body": "[work log]\n" + case.log_text, "public": False}
            )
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
            "id": 20000 + case.index,
            "subject": case.summary,
            "description": case.description,
            "status": _STATUS.get(case.status, "open" if case.open else "closed"),
            "priority": _PRIORITY.get(case.priority, "normal"),
            "requester": case.reporter,
            "assignee": case.assignee or "Unassigned",
            "organization": account.get("name"),
            "tags": list(case.labels),
            "labels": list(case.labels),
            "comments": comments,
            "attachments": attachments,
            "CRM": case.crm,
            "demo_index": case.index,
            "evidence_for": list(case.evidence_for),
            "evidence_from": list(case.evidence_from),
        }
