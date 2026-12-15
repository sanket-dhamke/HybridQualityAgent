"""Fill case templates. Deterministic. No language-model call per ticket."""

from __future__ import annotations

import json
from dataclasses import dataclass, field, replace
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


SYSTEM_PREFIX = {
    "jira": "",
    "sap": "[SAP] ",
    "salesforce": "[Salesforce] ",
    "servicenow": "[ServiceNow] ",
    "zendesk": "[Zendesk] ",
}


def source_label(adapter: str) -> str:
    return f"{DEMO_LABEL}-src-{adapter}"


def source_index_label(adapter: str, index: int) -> str:
    if adapter == "jira":
        return index_label(index)
    return f"{DEMO_LABEL}-{adapter}-idx-{int(index)}"


def stamp_for_live(cases: list[GeneratedCase], adapter: str) -> list[GeneratedCase]:
    """Tag template cases so SAP/Salesforce/etc. can live as labeled Jira issues."""
    prefix = SYSTEM_PREFIX.get(adapter, f"[{adapter}] ")
    stamped: list[GeneratedCase] = []
    for case in cases:
        labels = [DEMO_LABEL, source_label(adapter), source_index_label(adapter, case.index)]
        labels.extend(
            label
            for label in case.labels
            if label != DEMO_LABEL and not str(label).startswith(f"{DEMO_LABEL}-idx-")
        )
        summary = case.summary if (not prefix or case.summary.startswith(prefix)) else prefix + case.summary
        stamped.append(replace(case, summary=summary, labels=labels))
    return stamped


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
    evidence_for: list[int] = field(default_factory=list)
    evidence_from: list[int] = field(default_factory=list)

    @property
    def open(self) -> bool:
        return is_open(self.status)


def generate_cases(
    count: int,
    extras: list[str] | None = None,
    *,
    extras_count: int | None = None,
    priority: str | None = None,
    open_count: int | None = None,
    closed_count: int | None = None,
    evidence_closed: int = 0,
    evidence_open: int = 0,
) -> list[GeneratedCase]:
    extras = list(extras or [])
    open_n = int(open_count or 0)
    closed_n = int(closed_count or 0)
    if open_n or closed_n:
        count = open_n + closed_n
    count = int(count)
    blanket = list(extras)
    if int(evidence_closed or 0) or int(evidence_open or 0):
        blanket = [item for item in blanket if item not in {"image", "evidence"}]
    cases_tmpl = _load("cases.json")
    comments_tmpl = _load("comments.json")
    logs_tmpl = _load("logs.json")
    crm_tmpl = _load("crm.json")
    out: list[GeneratedCase] = []
    for index in range(1, count + 1):
        account = dict(_pick(crm_tmpl["accounts"], index))
        summary = _pick(cases_tmpl["summaries"], index).format(n=index)
        symptom = _pick(cases_tmpl["symptoms"], index)
        repro = _pick(cases_tmpl["repro"], index)
        reporter = _pick(cases_tmpl["reporters"], index)
        assignee = _pick(cases_tmpl["assignees"], index)
        case_priority = priority or _pick(cases_tmpl["priorities"], index)
        if open_n or closed_n:
            status = "To Do" if index <= open_n else "Done"
        else:
            status = _status_for(index)
        extras_here = blanket
        if extras_count is not None and index > int(extras_count):
            extras_here = []
        description = (
            f"Dummy tenant case {index} for Meridian demo data.\n"
            f"Account: {account['name']} ({account['account_number']}).\n"
            f"Symptom: {symptom}.\n"
            f"Repro: {repro}\n"
            "Personal Meridian lab — not affiliated with GaussIQ. Dummy tenant.\n"
            "Filled from templates. No paid language model per ticket."
        )
        comments: list[dict[str, str]] = []
        if "comments" in extras_here:
            for offset, body in enumerate(comments_tmpl["bodies"], start=1):
                author = comments_tmpl["authors"][(index + offset) % len(comments_tmpl["authors"])]
                comments.append(
                    {
                        "author": author,
                        "body": body.format(n=index, account=account["name"], author=author),
                    }
                )
        log_text = None
        if "log" in extras_here:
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
        crm = dict(account) if "crm" in extras_here else None
        if crm:
            description += (
                f"\nCRM: account={crm['name']} industry={crm['industry']} "
                f"region={crm['region']} tier={crm['tier']} contract={crm['contract']}"
            )
        image_png = (
            demo_png_bytes(index) if ("image" in extras_here or "evidence" in extras_here) else None
        )
        image_name = f"meridian-demo-{index}.png" if image_png else None
        out.append(
            GeneratedCase(
                index=index,
                summary=summary,
                description=description,
                status=status,
                priority=case_priority,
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
        if case_priority == "Highest":
            out[-1].labels.append("p0")
        if "evidence" in extras_here:
            out[-1].labels.append("evidence")
            out[-1].comments.append(
                {
                    "author": reporter,
                    "body": (
                        f"Evidence pack on demo case {index}. Screenshot attached. "
                        "Dummy tenant — not a production record."
                    ),
                }
            )
    _attach_evidence_links(out, int(evidence_closed or 0), int(evidence_open or 0))
    return out


def _attach_evidence_links(
    cases: list[GeneratedCase], evidence_closed: int, evidence_open: int
) -> None:
    if not evidence_closed or not evidence_open or not cases:
        return
    open_idx = [case.index for case in cases if case.open]
    closed_idx = [case.index for case in cases if not case.open]
    if not open_idx or not closed_idx:
        return
    ev_open = open_idx[: min(evidence_open, len(open_idx))]
    ev_closed = closed_idx[: min(evidence_closed, len(closed_idx))]
    by_index = {case.index: case for case in cases}
    for offset, open_i in enumerate(ev_open):
        closed_i = ev_closed[offset % len(ev_closed)]
        by_index[closed_i].evidence_for.append(open_i)
        by_index[open_i].evidence_from.append(closed_i)
    for case in cases:
        if case.evidence_for:
            case.labels.append("evidence")
            for target in case.evidence_for:
                case.labels.append(f"evidence-for-idx-{target}")
            if not case.image_png:
                case.image_png = demo_png_bytes(case.index)
                case.image_name = f"meridian-demo-evidence-{case.index}.png"
            targets = ", ".join(str(item) for item in case.evidence_for)
            case.comments.append(
                {
                    "author": case.reporter,
                    "body": (
                        f"Closed case {case.index} is evidence for open demo indexes {targets}."
                    ),
                }
            )
        if case.evidence_from:
            sources = ", ".join(str(item) for item in case.evidence_from)
            case.comments.append(
                {
                    "author": case.reporter,
                    "body": (
                        f"Open case {case.index} has evidence from closed demo indexes {sources}."
                    ),
                }
            )
            for source in case.evidence_from:
                case.labels.append(f"evidence-from-idx-{source}")
