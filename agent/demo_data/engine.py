"""Create / seed / reset labeled Meridian demo data. Scripts first, no LLM per ticket."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from agent.demo_data.adapters import ADAPTERS, build_adapter
from agent.demo_data.adapters.jira import JiraAdapter, jira_live_configured
from agent.demo_data.factory import generate_cases, stamp_for_live
from agent.demo_data.parse import parse_request
from agent.demo_data.preview import TICKET_PREVIEW_CAP, tickets_from_cases

LAB_NOTE = "Personal Meridian lab — not affiliated with GaussIQ. Dummy tenant."
LLM_COST_PER_100 = "~$6–7"
TEMPLATE_COST_PER_100 = "2 cents"


def run_request(
    question: str,
    *,
    store_path: str | Path | None = None,
    parsed: dict[str, Any] | None = None,
) -> dict[str, Any]:
    spec = parsed if parsed is not None else parse_request(question)
    intent = spec["intent"]
    adapter_name = spec["adapter"]
    extras = spec["extras"]
    count = spec["count"]

    if intent == "reset":
        try:
            wipe = reset_all(store_path=store_path)
            open_counts = _open_snapshot(store_path)
        except RuntimeError as exc:
            return _fail(intent="reset", adapter="all", count=0, extras=[], error=str(exc))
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
            "deleted": sum(int(item.get("deleted") or 0) for item in wipe.values()),
            "open": open_counts["open"],
            "closed": open_counts["closed"],
            "total": open_counts["total"],
            "wipe": wipe,
            "live_jira": any(item.get("mode") == "jira-live" for item in wipe.values()),
            "keys": [],
            "tickets": [],
            "cost": _cost_line(0),
        }

    batches = list(spec.get("batches") or [])
    if not batches:
        batches = [
            {
                "adapter": adapter_name if adapter_name in ADAPTERS else "jira",
                "count": count,
                "extras": extras,
                "extras_count": spec.get("extras_count"),
                "priority": spec.get("priority"),
                "open_count": 0,
                "closed_count": 0,
                "evidence_closed": 0,
                "evidence_open": 0,
            }
        ]
    replace = intent == "seed"
    deleted = 0
    wipe: dict[str, Any] = {}
    created = skipped = failed = 0
    errors: list[str] = []
    keys: list[str] = []
    tickets: list[dict[str, Any]] = []
    batch_results: list[dict[str, Any]] = []
    modes: list[str] = []
    try:
        if replace:
            names = {str(item.get("adapter") or "jira") for item in batches}
            if "jira" in names:
                wipe = reset_all(store_path=store_path)
            else:
                wipe = {
                    name: build_adapter(name, store_path).reset_labeled() for name in names
                }
            deleted = sum(int(item.get("deleted") or 0) for item in wipe.values())
        for batch in batches:
            name = str(batch.get("adapter") or "jira")
            adapter = build_adapter(name, store_path)
            shaped = bool(
                batch.get("open_count")
                or batch.get("closed_count")
                or batch.get("priority")
                or batch.get("extras_count")
                or batch.get("evidence_closed")
            )
            if not replace and shaped:
                adapter.reset_labeled()
            cases = generate_cases(
                int(batch.get("count") or 0),
                list(batch.get("extras") or extras),
                extras_count=batch.get("extras_count"),
                priority=batch.get("priority") or spec.get("priority"),
                open_count=batch.get("open_count") or None,
                closed_count=batch.get("closed_count") or None,
                evidence_closed=int(batch.get("evidence_closed") or 0),
                evidence_open=int(batch.get("evidence_open") or 0),
            )
            if jira_live_configured():
                result = JiraAdapter(store_path).ensure_from_source(
                    stamp_for_live(cases, name),
                    name,
                )
            else:
                result = adapter.ensure(cases, replace=False)
            take = min(8, TICKET_PREVIEW_CAP - len(tickets))
            if take:
                tickets.extend(tickets_from_cases(name, cases)[:take])
            created += int(result.get("created") or 0)
            skipped += int(result.get("skipped") or 0)
            failed += int(result.get("failed") or 0)
            errors.extend(result.get("errors") or [])
            modes.append(str(result.get("mode") or adapter.mode))
            keys.extend(str(item) for item in (result.get("keys") or []) if item)
            batch_results.append(
                {
                    "adapter": name,
                    "mode": result.get("mode") or adapter.mode,
                    "count": int(batch.get("count") or 0),
                    "created": int(result.get("created") or 0),
                    "skipped": int(result.get("skipped") or 0),
                    "failed": int(result.get("failed") or 0),
                    "open": int(result.get("open") or 0),
                    "closed": int(result.get("closed") or 0),
                    "total": int(result.get("total") or 0),
                    "extras": list(batch.get("extras") or []),
                    "priority": batch.get("priority"),
                    "evidence_closed": int(batch.get("evidence_closed") or 0),
                    "evidence_open": int(batch.get("evidence_open") or 0),
                    "keys": list(result.get("keys") or []),
                }
            )
    except RuntimeError as exc:
        return _fail(
            intent=intent,
            adapter=adapter_name,
            count=count,
            extras=extras,
            error=str(exc),
            mode=modes[0] if modes else "jira-fixture",
        )

    snapshot = _open_snapshot(store_path)
    unique_modes = list(dict.fromkeys(modes))
    return {
        "ok": failed == 0,
        "intent": intent,
        "adapter": adapter_name,
        "mode": unique_modes[0] if len(unique_modes) == 1 else "mixed",
        "count": count,
        "extras": extras,
        "created": created,
        "skipped": skipped,
        "failed": failed,
        "deleted": deleted,
        "open": snapshot["open"],
        "closed": snapshot["closed"],
        "total": snapshot["total"],
        "wipe": wipe,
        "errors": errors[:8],
        "live_jira": any("jira-live" in str(mode) for mode in modes),
        "keys": keys,
        "tickets": tickets,
        "cost": _cost_line(count),
        "show_open_count": bool(spec.get("show_open_count")),
        "batches": batch_results,
        "priority": spec.get("priority"),
    }


def reset_all(*, store_path: str | Path | None = None) -> dict[str, dict[str, Any]]:
    """Idempotent reset of labeled meridian-demo records on every adapter."""
    out: dict[str, dict[str, Any]] = {}
    for name in ADAPTERS:
        adapter = build_adapter(name, store_path)
        out[name] = adapter.reset_labeled()
    return out


def _open_snapshot(store_path: str | Path | None) -> dict[str, int]:
    if jira_live_configured():
        return JiraAdapter(store_path).counts()
    open_n = closed_n = total = 0
    for name in ADAPTERS:
        counts = build_adapter(name, store_path).counts()
        open_n += int(counts.get("open") or 0)
        closed_n += int(counts.get("closed") or 0)
        total += int(counts.get("total") or 0)
    return {"open": open_n, "closed": closed_n, "total": total}


def _fail(
    *,
    intent: str,
    adapter: str,
    count: int,
    extras: list[str],
    error: str,
    mode: str = "jira-live",
) -> dict[str, Any]:
    return {
        "ok": False,
        "intent": intent,
        "adapter": adapter,
        "mode": mode,
        "count": count,
        "extras": extras,
        "created": 0,
        "skipped": 0,
        "failed": max(count, 1),
        "deleted": 0,
        "open": 0,
        "closed": 0,
        "total": 0,
        "wipe": {},
        "errors": [error],
        "live_jira": mode == "jira-live",
        "keys": [],
        "tickets": [],
        "cost": _cost_line(count),
    }


def _cost_line(count: int) -> str:
    return (
        f"generator: templates (no paid LLM per ticket). "
        f"About {TEMPLATE_COST_PER_100} CPU per 100 cases vs {LLM_COST_PER_100} "
        f"if a model wrote each ticket"
        + (f" ({count} requested)." if count else ".")
    )
