"""Salesforce-shaped Case fixtures on disk. No Salesforce account required."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from agent.demo_data.factory import DEMO_LABEL, GeneratedCase, is_open
from agent.demo_data.live_bridge import reset_with_live
from agent.demo_data.store import load_json, save_json, store_dir


class SalesforceAdapter:
    name = "salesforce"

    def __init__(self, store_path: str | Path | None = None) -> None:
        self.store_path = store_dir(store_path)
        self.file = self.store_path / "salesforce_cases.json"

    @property
    def mode(self) -> str:
        return "salesforce-fixture"

    def _rows(self) -> list[dict[str, Any]]:
        return load_json(self.file)

    def _labeled(self) -> list[dict[str, Any]]:
        return [row for row in self._rows() if DEMO_LABEL in (row.get("labels") or [])]

    def list_labeled(self) -> list[dict[str, Any]]:
        return self._labeled()

    def counts(self) -> dict[str, int]:
        rows = self._labeled()
        open_n = sum(1 for row in rows if is_open(row.get("Status")))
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
            rows.append(self._to_salesforce(case))
            if case.image_png and case.image_name:
                (self.store_path / "images" / case.image_name).write_bytes(case.image_png)
            created += 1
        save_json(self.file, rows)
        return {"created": created, "skipped": skipped, "failed": 0, "mode": self.mode, **self.counts()}

    def _to_salesforce(self, case: GeneratedCase) -> dict[str, Any]:
        sid = f"500DEMO{case.index:09d}"
        status = "Closed" if not case.open else ("Working" if case.status == "In Progress" else "New")
        comments = {
            "records": [
                {
                    "CommentBody": item["body"],
                    "CreatedBy": {"Name": item["author"]},
                }
                for item in case.comments
            ]
        }
        if case.log_text:
            comments["records"].append(
                {"CommentBody": "[work log]\n" + case.log_text, "CreatedBy": {"Name": case.reporter}}
            )
        attachments = {"records": []}
        if case.image_name:
            attachments["records"].append(
                {
                    "Name": case.image_name,
                    "ContentType": "image/png",
                    "PathOnClient": str(self.store_path / "images" / case.image_name),
                }
            )
        account = case.crm or case.account
        return {
            "attributes": {
                "type": "Case",
                "url": f"/services/data/v59.0/sobjects/Case/{sid}",
            },
            "Id": sid,
            "CaseNumber": f"{1000 + case.index:08d}",
            "Subject": case.summary,
            "Description": case.description,
            "Status": status,
            "Origin": "Web",
            "Priority": case.priority,
            "Account": {
                "Name": account.get("name"),
                "Industry": account.get("industry"),
                "AccountNumber": account.get("account_number"),
            },
            "Contact": {"Name": case.reporter},
            "Owner": {"Name": case.assignee or "Unassigned"},
            "labels": list(case.labels),
            "demo_index": case.index,
            "CaseComments": comments,
            "CombinedAttachments": attachments,
            "CRM": case.crm,
        }
