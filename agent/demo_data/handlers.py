"""Console answers: pass/fail + counts. No LLM per ticket."""

from __future__ import annotations

import os
from typing import Any

from agent.demo_data.engine import LAB_NOTE, run_request
from agent.demo_data.parse import parse_request

CITATIONS = [
    "agent/kb/demo_data.md",
    "agent/demo_data/templates/cases.json",
]


def _base(question: str, route: str) -> dict[str, Any]:
    return {
        "question": question,
        "route": route,
        "source": f"handler:{route}",
        "tools": ["demo_data:templates", "demo_data:adapter"],
        "answer": "",
        "metrics": None,
        "citations": list(CITATIONS),
        "ui": "demo_data",
        "caveat": (
            "Separate demo-data agent. Keyword/rule router. Templates fill tickets. "
            "A paid model is not called per ticket. "
            f"{LAB_NOTE}"
        ),
    }


def create_cases(question: str) -> dict[str, Any]:
    spec = parse_request(question)
    spec["intent"] = "create"
    return format_result(question, run_request(question, parsed=spec), route="demo_data_create")


def seed_demo(question: str) -> dict[str, Any]:
    spec = parse_request(question)
    spec["intent"] = "seed"
    return format_result(question, run_request(question, parsed=spec), route="demo_data_seed")


def reset_demo(question: str) -> dict[str, Any]:
    spec = parse_request(question)
    spec["intent"] = "reset"
    return format_result(question, run_request(question, parsed=spec), route="demo_data_reset")


def format_result(question: str, result: dict[str, Any], route: str | None = None) -> dict[str, Any]:
    route = route or f"demo_data_{result.get('intent') or 'create'}"
    payload = _base(question, route)
    verdict = "PASS" if result.get("ok") else "FAIL"
    intent = str(result.get("intent") or "create")
    requested = int(result.get("count") or 0)
    created = int(result.get("created") or 0)
    total = int(result.get("total") or 0)
    batches = result.get("batches") or []
    if intent == "reset":
        headline = f"{verdict}  reset Meridian demo (labeled {result.get('deleted') or 0} removed)"
        fraction = f"{result.get('deleted') or 0} labeled"
    elif len(batches) > 1:
        names = "/".join(str(item.get("adapter")) for item in batches)
        headline = (
            f"{verdict}  {intent} {requested} {names} cases "
            f"({created} created, {total} labeled)"
        )
        fraction = f"{created}/{requested}"
    else:
        headline = (
            f"{verdict}  {intent} {requested} {result.get('adapter') or 'jira'} cases "
            f"({created} created, {total} labeled)"
        )
        fraction = f"{created}/{requested}"

    lines = [headline, ""]
    live = bool(result.get("live_jira"))
    mode = str(result.get("mode") or "")
    if intent == "reset":
        if live:
            lines.append("scope: labeled meridian-demo records only (live Jira if JIRA_* set, plus disk fixtures).")
        else:
            lines.append("scope: labeled meridian-demo records only (disk fixtures; JIRA_* unset).")
    elif live:
        lines.append(
            "adapter: live Jira (JIRA_* set). SAP/Salesforce/ServiceNow/Zendesk "
            "are opened as labeled Jira issues in that project so Meridian can list them."
        )
        keys = [str(item) for item in (result.get("keys") or []) if item]
        if keys:
            site = os.environ.get("JIRA_BASE_URL", "").strip().rstrip("/")
            shown = keys[:12]
            lines.append("jira keys: " + ", ".join(shown) + (" …" if len(keys) > 12 else ""))
            if site:
                lines.append("browse: " + site + "/browse/" + shown[0])
        lines.append(
            "Meridian: https://meridian-4b89.apps.grok.bot/ — public visitors see the Helios "
            "sample desk. Live Jira tickets overlay after Connect Jira as a signed-in viewer, "
            "same site and project."
        )
    elif mode.startswith("jira"):
        lines.append("adapter: jira-fixture (JIRA_* unset — live Jira not used).")
    else:
        lines.append(f"adapter: {mode} on disk. No remote {result.get('adapter')} account.")
    extras = result.get("extras") or []
    lines.append(
        f"created: {created}  skipped: {result.get('skipped') or 0}  "
        f"failed: {result.get('failed') or 0}  deleted: {result.get('deleted') or 0}"
    )
    lines.append(
        "extras: "
        + (", ".join(extras) if extras else "none")
        + f"  comments/log/CRM/image flags={'on' if extras else 'off'}"
    )
    if result.get("priority"):
        lines.append(f"priority: {result.get('priority')} (P0 maps to Highest)")
    tickets = result.get("tickets") or []
    if tickets:
        lines.append(
            f"queue: {len(tickets)} native-looking tickets rendered "
            "(Jira / Salesforce / SAP / ServiceNow / Zendesk keys, fields, logos, linked evidence)."
        )
    for batch in batches:
        extra = f"  extras={','.join(batch.get('extras') or []) or 'none'}"
        ev = ""
        if int(batch.get("evidence_closed") or 0):
            ev = (
                f"  evidence: {batch.get('evidence_closed')} closed → "
                f"{batch.get('evidence_open')} open"
            )
        lines.append(
            f"batch {batch.get('adapter')}: created {batch.get('created')}  "
            f"open {batch.get('open')}  closed {batch.get('closed')}  {batch.get('mode')}{extra}{ev}"
        )
    lines.append(
        f"open: {result.get('open') or 0}  closed: {result.get('closed') or 0}  "
        f"labeled total: {total}"
    )
    if result.get("show_open_count") or intent in {"seed", "create", "reset"}:
        lines.append(f"open count: {result.get('open') or 0}")
    lines.append(str(result.get("cost") or ""))
    for err in result.get("errors") or []:
        lines.append(f"error: {err}")
    lines.append("")
    lines.append(LAB_NOTE)
    payload["answer"] = "\n".join(lines)
    payload["metrics"] = {
        "verdict": verdict,
        "ok": bool(result.get("ok")),
        "intent": intent,
        "adapter": result.get("adapter"),
        "mode": mode,
        "requested": requested,
        "created": created,
        "skipped": result.get("skipped") or 0,
        "failed": result.get("failed") or 0,
        "deleted": result.get("deleted") or 0,
        "open": result.get("open") or 0,
        "closed": result.get("closed") or 0,
        "total": total,
        "extras": extras,
        "live_jira": live,
        "keys": list(result.get("keys") or []),
        "fraction": fraction,
        "llm_per_ticket": False,
    }
    payload["report"] = result
    payload["tickets"] = list(result.get("tickets") or [])
    return payload
