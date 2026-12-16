"""SAP Service Request–shaped fixtures on disk. No SAP account required."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from agent.demo_data.factory import DEMO_LABEL, GeneratedCase, is_open
from agent.demo_data.live_bridge import reset_with_live
from agent.demo_data.store import load_json, save_json, store_dir

_STATUS = {"To Do": "Open", "In Progress": "In Process", "Done": "Completed"}


class SapAdapter:
    name = "sap"

    def __init__(self, store_path: str | Path | None = None) -> None:
        self.store_path = store_dir(store_path)
        self.file = self.store_path / "sap_incidents.json"

    @property
    def mode(self) -> str:
        return "sap-fixture"

    def _rows(self) -> list[dict[str, Any]]:
        return load_json(self.file)

    def _labeled(self) -> list[dict[str, Any]]:
        return [row for row in self._rows() if DEMO_LABEL in (row.get("labels") or [])]

    def list_labeled(self) -> list[dict[str, Any]]:
        return self._labeled()

    def counts(self) -> dict[str, int]:
        rows = self._labeled()
        open_n = sum(
            1
            for row in rows
            if is_open(row.get("UserStatus") or row.get("ServiceRequestUserLifeCycleStatusCode"))
        )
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
            rows.append(self._to_sap(case))
            if case.image_png and case.image_name:
                (self.store_path / "images" / case.image_name).write_bytes(case.image_png)
            created += 1
        save_json(self.file, rows)
        return {"created": created, "skipped": skipped, "failed": 0, "mode": self.mode, **self.counts()}

    def _to_sap(self, case: GeneratedCase) -> dict[str, Any]:
        account = case.crm or case.account
        user_status = _STATUS.get(case.status, "Open")
        notes = [item["body"] for item in case.comments]
        if case.log_text:
            notes.append("[work log]\n" + case.log_text)
        attachments = []
        if case.image_name:
            attachments.append(
                {
                    "Name": case.image_name,
                    "MimeType": "image/png",
                    "Path": str(self.store_path / "images" / case.image_name),
                }
            )
        return {
            "ObjectID": f"SR-{case.index:012d}",
            "ID": str(8000000000 + case.index),
            "Name": case.summary,
            "ProcessingTypeCode": "SRRQ",
            "ServicePriorityCode": {
                "Highest": "1",
                "High": "1",
                "Medium": "3",
                "Low": "7",
                "Lowest": "9",
            }.get(case.priority, "3"),
            "evidence_for": list(case.evidence_for),
            "evidence_from": list(case.evidence_from),
            "UserStatus": user_status,
            "ServiceRequestUserLifeCycleStatusCode": user_status,
            "BuyerParty": {
                "PartyID": account.get("account_number"),
                "PartyName": account.get("name"),
            },
            "ReportedBy": case.reporter,
            "Processor": case.assignee or "Unassigned",
            "Text": case.description,
            "Notes": notes,
            "Attachments": attachments,
            "CRM": case.crm,
            "labels": list(case.labels),
            "demo_index": case.index,
        }
