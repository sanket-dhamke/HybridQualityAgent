"""Create / seed / reset labeled Meridian demo data. Scripts first, no LLM per ticket."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from agent.demo_data.adapters import ADAPTERS, build_adapter
from agent.demo_data.factory import generate_cases
from agent.demo_data.parse import parse_request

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
            "cost": _cost_line(0),
        }

    adapter = build_adapter(adapter_name, store_path)
    cases = generate_cases(count, extras)
    replace = intent == "seed"
    deleted = 0
    try:
        if replace:
            wipe = (
                reset_all(store_path=store_path)
                if adapter_name == "jira"
                else {adapter_name: adapter.reset_labeled()}
            )
            deleted = sum(int(item.get("deleted") or 0) for item in wipe.values())
            result = adapter.ensure(cases, replace=False)
        else:
            wipe = {}
            result = adapter.ensure(cases, replace=False)
    except RuntimeError as exc:
        return _fail(
            intent=intent,
            adapter=adapter_name,
            count=count,
            extras=extras,
            error=str(exc),
            mode=adapter.mode,
        )

    failed = int(result.get("failed") or 0)
    created = int(result.get("created") or 0)
    ok = failed == 0
    return {
        "ok": ok,
        "intent": intent,
        "adapter": adapter_name,
        "mode": result.get("mode") or adapter.mode,
        "count": count,
        "extras": extras,
        "created": created,
        "skipped": int(result.get("skipped") or 0),
        "failed": failed,
        "deleted": deleted,
        "open": int(result.get("open") or 0),
        "closed": int(result.get("closed") or 0),
        "total": int(result.get("total") or 0),
        "wipe": wipe,
        "errors": result.get("errors") or [],
        "live_jira": (result.get("mode") == "jira-live"),
        "cost": _cost_line(count),
        "show_open_count": bool(spec.get("show_open_count")),
    }


def reset_all(*, store_path: str | Path | None = None) -> dict[str, dict[str, Any]]:
    """Idempotent reset of labeled meridian-demo records on every adapter."""
    out: dict[str, dict[str, Any]] = {}
    for name in ADAPTERS:
        adapter = build_adapter(name, store_path)
        out[name] = adapter.reset_labeled()
    return out


def _open_snapshot(store_path: str | Path | None) -> dict[str, int]:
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
        "cost": _cost_line(count),
    }


def _cost_line(count: int) -> str:
    return (
        f"generator: templates (no paid LLM per ticket). "
        f"About {TEMPLATE_COST_PER_100} CPU per 100 cases vs {LLM_COST_PER_100} "
        f"if a model wrote each ticket"
        + (f" ({count} requested)." if count else ".")
    )
