"""Fill case templates. Deterministic. No language-model call per ticket."""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from agent.demo_data.png import demo_png_bytes

TEMPLATES = Path(__file__).resolve().parent / "templates"
DEMO_LABEL = "meridian-demo"
CLOSED_STATUSES = frozenset(
    {"done", "closed", "resolved", "cancelled", "canceled", "completed"}
)


def _load(name: str) -> dict[str, Any]:
    return json.loads((TEMPLATES / name).read_text(encoding="utf-8"))


def _pick(items: list[Any], index: int) -> Any:
    return items[(index - 1) % len(items)]


def _status_for(index: int) -> str:
    if index % 10 == 0:
        return "Done"
    if index % 5 == 0:
        return "In Progress"
    return "To Do"


def is_open(status: Any) -> bool:
    return str(status or "").strip().lower() not in CLOSED_STATUSES


def index_label(index: int) -> str:
    return f"{DEMO_LABEL}-idx-{int(index)}"


@dataclass
class GeneratedCase:
    index: int
    summary: str
    description: str
    status: str
    priority: str
    assignee: str | None
    reporter: str
    account: dict[str, Any]
    comments: list[dict[str, str]] = field(default_factory=list)
    log_text: str | None = None
    crm: dict[str, Any] | None = None
    image_png: bytes | None = None
    image_name: str | None = None
    labels: list[str] = field(default_factory=list)

    @property
    def open(self) -> bool:
        return is_open(self.status)


def generate_cases(count: int, extras: list[str] | None = None) -> list[GeneratedCase]:
    extras = list(extras or [])
    cases_tmpl = _load("cases.json")
    comments_tmpl = _load("comments.json")
    logs_tmpl = _load("logs.json")
    crm_tmpl = _load("crm.json")
    out: list[GeneratedCase] = []
    for index in range(1, int(count) + 1):
        account = dict(_pick(crm_tmpl["accounts"], index))
        summary = _pick(cases_tmpl["summaries"], index).format(n=index)
        symptom = _pick(cases_tmpl["symptoms"], index)
        repro = _pick(cases_tmpl["repro"], index)
        reporter = _pick(cases_tmpl["reporters"], index)
        assignee = _pick(cases_tmpl["assignees"], index)
        priority = _pick(cases_tmpl["priorities"], index)
        status = _status_for(index)
        description = (
            f"Dummy tenant case {index} for Meridian demo data.\n"
            f"Account: {account['name']} ({account['account_number']}).\n"
            f"Symptom: {symptom}.\n"
            f"Repro: {repro}\n"
            "Personal Meridian lab — not affiliated with GaussIQ. Dummy tenant.\n"
            "Filled from templates. No paid language model per ticket."
        )
        comments: list[dict[str, str]] = []
        if "comments" in extras:
            for offset, body in enumerate(comments_tmpl["bodies"], start=1):
                author = comments_tmpl["authors"][(index + offset) % len(comments_tmpl["authors"])]
                comments.append(
                    {
                        "author": author,
                        "body": body.format(n=index, account=account["name"], author=author),
                    }
                )
        log_text = None
        if "log" in extras:
            ts = datetime(2026, 12, 15, 7, 0, index % 60, tzinfo=timezone.utc).strftime(
                "%Y-%m-%dT%H:%M:%SZ"
            )
            log_text = "\n".join(
                line.format(
                    ts=ts,
                    n=index,
                    open=1 if is_open(status) else 0,
                    closed=0 if is_open(status) else 1,
                    author=reporter,
                )
                for line in logs_tmpl["lines"]
            )
        crm = dict(account) if "crm" in extras else None
        if crm:
            description += (
                f"\nCRM: account={crm['name']} industry={crm['industry']} "
                f"region={crm['region']} tier={crm['tier']} contract={crm['contract']}"
            )
        image_png = demo_png_bytes(index) if "image" in extras else None
        image_name = f"meridian-demo-{index}.png" if image_png else None
        out.append(
            GeneratedCase(
                index=index,
                summary=summary,
                description=description,
                status=status,
                priority=priority,
                assignee=assignee,
                reporter=reporter,
                account=account,
                comments=comments,
                log_text=log_text,
                crm=crm,
                image_png=image_png,
                image_name=image_name,
                labels=[DEMO_LABEL, index_label(index)],
            )
        )
    return out
