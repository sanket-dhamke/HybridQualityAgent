"""Thin live client for Sanket Dhamke's personal Meridian desk.

Every ticket question hits GET /api/jira and GET /api/jira/case/{id} with
no cache. Jira tokens stay on the desk; this module never reads them.
Not affiliated with GaussIQ. Dummy tenant. Never replays sample desk data
as if it were live.
"""

from __future__ import annotations

import json
import os
import re
import socket
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

DEFAULT_BASE_URL = "http://127.0.0.1:3847"
TIMEOUT_SEC = 5.0
LAB_NOTE = "Personal Meridian lab — not affiliated with GaussIQ. Dummy tenant."

_TICKET_REF = re.compile(r"\b([A-Za-z]{2,4}-\d{1,6})\b")
_CLOSED = frozenset({"done", "closed", "resolved", "cancelled", "canceled"})
_NO_CACHE_HEADERS = {
    "Accept": "application/json",
    "User-Agent": "HybridQualityAgent-meridian",
    "Cache-Control": "no-cache, no-store, must-revalidate",
    "Pragma": "no-cache",
}


class MeridianUnavailable(Exception):
    """The local desk did not answer (down, refused, or timed out)."""


class MeridianHttpError(Exception):
    def __init__(self, status: int, message: str) -> None:
        super().__init__(message)
        self.status = status
        self.message = message


def base_url() -> str:
    raw = os.environ.get("MERIDIAN_BASE_URL", DEFAULT_BASE_URL).strip()
    return (raw or DEFAULT_BASE_URL).rstrip("/")


def extract_ticket_ref(question: str) -> str | None:
    match = _TICKET_REF.search(question or "")
    return match.group(1).upper() if match else None


def desk_down_message() -> str:
    return (
        f"The Meridian desk is not reachable at {base_url()}. "
        "I cannot read live Jira tickets, and I will not substitute sample desk data. "
        f"{LAB_NOTE}"
    )


def fetch_json(path: str) -> dict[str, Any]:
    url = base_url() + path
    request = urllib.request.Request(url, method="GET", headers=dict(_NO_CACHE_HEADERS))
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT_SEC) as response:
            raw = response.read()
            status = int(getattr(response, "status", 0) or response.getcode() or 0)
    except urllib.error.HTTPError as exc:
        raw = exc.read() if getattr(exc, "fp", None) else b""
        status = int(exc.code)
        payload = _decode_json(raw)
        raise MeridianHttpError(status, _http_error_message(status, payload)) from None
    except urllib.error.URLError as exc:
        raise MeridianUnavailable(desk_down_message()) from exc
    except (TimeoutError, socket.timeout) as exc:
        raise MeridianUnavailable(desk_down_message()) from exc

    payload = _decode_json(raw)
    if status >= 400:
        raise MeridianHttpError(status, _http_error_message(status, payload))
    if not isinstance(payload, dict):
        raise MeridianHttpError(
            status or 502,
            "The Meridian desk is not reachable with a readable live payload. "
            "I will not substitute sample desk data. " + LAB_NOTE,
        )
    return payload


def _decode_json(raw: bytes) -> Any:
    if not raw:
        return {}
    try:
        return json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError):
        return {}


def _http_error_message(status: int, payload: Any) -> str:
    if isinstance(payload, dict):
        error = str(payload.get("error") or "").strip()
        if error:
            return f"{error} {LAB_NOTE}".strip()
    if status >= 500:
        return (
            "The Meridian desk is not reachable for this live ticket lookup. "
            "I will not substitute sample desk data. "
            f"{LAB_NOTE}"
        )
    return f"The Meridian desk returned HTTP {status}. {LAB_NOTE}"


def _case_path(ref: str) -> str:
    return "/api/jira/case/" + urllib.parse.quote(ref, safe="-")


def _issues(queue: dict[str, Any] | None) -> list[dict[str, Any]]:
    if not queue or queue.get("connected") is False:
        return []
    rows = queue.get("issues") or []
    return [row for row in rows if isinstance(row, dict)]


def _match_issue(issues: list[dict[str, Any]], ref: str | None) -> dict[str, Any] | None:
    if not ref:
        return None
    needle = ref.upper()
    for row in issues:
        key = str(row.get("key") or "").upper()
        case_id = str(row.get("caseId") or "").upper()
        if needle in {key, case_id}:
            return row
    return None


def _case_ids_to_fetch(queue: dict[str, Any], ref: str | None) -> list[str]:
    ids: list[str] = []
    issues = _issues(queue)
    matched = _match_issue(issues, ref)
    if matched and matched.get("caseId"):
        ids.append(str(matched["caseId"]).upper())
    if ref and ref not in ids:
        ids.append(ref)
    for row in issues:
        case_id = str(row.get("caseId") or "").strip().upper()
        if case_id and case_id not in ids:
            ids.append(case_id)
    return ids


def load_live(question: str) -> dict[str, Any]:
    """Always GET /api/jira and GET /api/jira/case/{id} with no cache."""
    paths = ["/api/jira"]
    queue = fetch_json("/api/jira")
    ref = extract_ticket_ref(question)
    cases: dict[str, dict[str, Any]] = {}
    for case_id in _case_ids_to_fetch(queue, ref):
        path = _case_path(case_id)
        paths.append(path)
        try:
            cases[case_id] = fetch_json(path)
        except MeridianHttpError as exc:
            cases[case_id] = {"connected": False, "error": exc.message, "status_code": exc.status}
    return {
        "ref": ref,
        "paths": paths,
        "queue": queue,
        "cases": cases,
    }


def _person(value: Any, empty: str) -> str:
    text = str(value or "").strip()
    return text if text else empty


def _is_open(status: Any) -> bool:
    return str(status or "").strip().lower() not in _CLOSED


def _ticket_label(case_id: Any, key: Any) -> str:
    cid = str(case_id or "").strip()
    jira = str(key or "").strip()
    if cid and jira and cid.upper() != jira.upper():
        return f"{cid} ({jira})"
    return cid or jira or "this ticket"


def _overlay_case(issue: dict[str, Any], detail: dict[str, Any] | None) -> dict[str, Any]:
    row = dict(issue)
    if not detail or detail.get("connected") is False:
        return row
    if not detail.get("linked"):
        return row
    for field in ("key", "url", "status", "assignee", "reporter", "summary"):
        if detail.get(field) is not None:
            row[field] = detail[field]
    row["comments"] = list(detail.get("comments") or [])
    row["linked"] = True
    return row


def _hydrated_rows(live: dict[str, Any]) -> list[dict[str, Any]]:
    queue = live.get("queue") if isinstance(live.get("queue"), dict) else {}
    cases = live.get("cases") if isinstance(live.get("cases"), dict) else {}
    rows = []
    seen: set[str] = set()
    for issue in _issues(queue):
        case_id = str(issue.get("caseId") or "").upper()
        detail = cases.get(case_id)
        row = _overlay_case(issue, detail)
        rows.append(row)
        if case_id:
            seen.add(case_id)
    ref = live.get("ref")
    if ref and str(ref).upper() not in seen:
        detail = cases.get(str(ref).upper())
        if isinstance(detail, dict) and detail.get("connected") and detail.get("linked"):
            rows.append(
                _overlay_case(
                    {"caseId": ref, "key": detail.get("key")},
                    detail,
                )
            )
    return rows


def _row_for_ref(rows: list[dict[str, Any]], ref: str | None) -> dict[str, Any] | None:
    return _match_issue(rows, ref)


def handle(question: str, intent: str) -> dict[str, Any]:
    try:
        live = load_live(question)
        answer, metrics = _format(live, intent)
        paths = list(live.get("paths") or ["/api/jira"])
        ok = True
    except MeridianUnavailable as exc:
        answer, metrics, paths, ok = (
            str(exc),
            {"ok": False, "error": "desk_down"},
            ["/api/jira"],
            False,
        )
    except MeridianHttpError as exc:
        answer, metrics, paths, ok = (
            exc.message,
            {"ok": False, "error": "http", "status": exc.status},
            ["/api/jira"],
            False,
        )

    if LAB_NOTE not in answer:
        answer = f"{answer}\n{LAB_NOTE}"

    return {
        "question": question,
        "route": f"meridian_{intent}",
        "source": f"handler:meridian_{intent}",
        "tools": [f"http:GET {path}" for path in paths],
        "answer": answer,
        "metrics": metrics if metrics.get("ok") is False else {"ok": ok, **metrics},
        "citations": ["agent/kb/meridian.md"],
        "ui": "meridian",
        "caveat": (
            "Keyword/rule router. Live ticket fields are a no-cache read of the "
            f"local Meridian desk ({base_url()}) at this moment, not fixtures "
            f"and not Jira tokens in git. {LAB_NOTE}"
        ),
    }


def _format(live: dict[str, Any], intent: str) -> tuple[str, dict[str, Any]]:
    queue = live.get("queue") if isinstance(live.get("queue"), dict) else {}
    if queue.get("connected") is False:
        reason = str(
            queue.get("reason")
            or "The Meridian desk is running, but Jira is not connected. "
            "I will not substitute sample desk data."
        )
        return f"{reason} {LAB_NOTE}", {
            "ok": True,
            "connected": False,
            "mode": "live",
            "paths": live.get("paths"),
        }

    rows = _hydrated_rows(live)
    ref = live.get("ref")
    if ref:
        matched = _row_for_ref(rows, ref)
        if matched:
            return _format_issue_intent(matched, intent)
        return (
            f"No live Jira ticket matching {ref} is on the Meridian desk right now. "
            "That is the live read, not sample data. "
            f"{LAB_NOTE}",
            {
                "ok": True,
                "connected": True,
                "mode": "live",
                "ref": ref,
                "ticket_count": len(rows),
            },
        )

    if intent == "list_open":
        return _format_list([row for row in rows if _is_open(row.get("status"))], which="open")
    if intent in {"list_closed", "closed_by"}:
        closed = [row for row in rows if not _is_open(row.get("status"))]
        if intent == "closed_by":
            return _format_closed_by(closed)
        return _format_list(closed, which="closed")
    if intent == "list":
        return _format_grouped(rows)
    open_rows = [row for row in rows if _is_open(row.get("status"))]
    focus = open_rows or rows
    if not focus:
        return (
            f"There are no live Jira tickets on the Meridian desk right now. {LAB_NOTE}",
            {"ok": True, "connected": True, "mode": "live", "ticket_count": 0},
        )
    if len(focus) > 1:
        return _format_list(focus, which="open" if open_rows else "all")
    return _format_issue_intent(focus[0], intent)


def _last_comment_author(row: dict[str, Any]) -> str | None:
    comments = row.get("comments") or []
    if not comments:
        return None
    last = comments[-1] if isinstance(comments[-1], dict) else {}
    author = str(last.get("author") or "").strip()
    return author or None


def _format_issue_intent(row: dict[str, Any], intent: str) -> tuple[str, dict[str, Any]]:
    label = _ticket_label(row.get("caseId"), row.get("key"))
    assignee = _person(row.get("assignee"), "Unassigned")
    reporter = _person(row.get("reporter"), "No reporter on the live ticket")
    status = _person(row.get("status"), "Unknown")
    summary = str(row.get("summary") or "").strip()
    extra = f" — {summary}" if summary else ""
    closed = not _is_open(row.get("status"))
    last_author = _last_comment_author(row)

    if intent == "assignee":
        line = (
            f"{label}{extra} is unassigned."
            if assignee == "Unassigned"
            else f"{label}{extra} is assigned to {assignee}."
        )
        if closed:
            line += f" Live Jira status is {status} (closed)."
    elif intent == "reporter":
        line = (
            f"{label}{extra} has no reporter on the live ticket."
            if reporter.startswith("No reporter")
            else f"{label}{extra} was opened by {reporter}."
        )
    elif intent == "status":
        kind = "closed" if closed else "open"
        line = f"Current Jira status of {label}{extra}: {status} ({kind})."
    elif intent in {"closed_by", "list_closed"}:
        line = _closed_line(row)
    else:
        line = (
            f"{label}{extra}: status={status}, assignee={assignee}, "
            f"opened by={reporter}."
        )
        if closed and last_author:
            line += f" Last comment from {last_author}."

    metrics = {
        "ok": True,
        "connected": True,
        "linked": True,
        "mode": "live",
        "case_id": row.get("caseId"),
        "key": row.get("key"),
        "status": row.get("status"),
        "assignee": row.get("assignee"),
        "reporter": row.get("reporter"),
        "open": _is_open(row.get("status")),
    }
    return f"{line} {LAB_NOTE}", metrics


def _closed_line(row: dict[str, Any]) -> str:
    label = _ticket_label(row.get("caseId"), row.get("key"))
    status = _person(row.get("status"), "Unknown")
    if _is_open(row.get("status")):
        assignee = _person(row.get("assignee"), "Unassigned")
        return (
            f"{label} is not closed. Live Jira status is {status}, assignee {assignee}."
        )
    assignee = _person(row.get("assignee"), "")
    reporter = _person(row.get("reporter"), "")
    last_author = _last_comment_author(row)
    bits = [f"{label} is closed — live Jira status {status}."]
    if assignee:
        bits.append(f"Assignee on the closed ticket: {assignee}.")
    else:
        bits.append("No assignee on the closed ticket.")
    if reporter:
        bits.append(f"Opened by {reporter}.")
    if last_author:
        bits.append(f"Last comment from {last_author}.")
    bits.append("Meridian does not expose a separate closer field; this is the live ticket as Jira has it now.")
    return " ".join(bits)


def _format_closed_by(rows: list[dict[str, Any]]) -> tuple[str, dict[str, Any]]:
    if not rows:
        return (
            f"There are no closed Jira tickets on the live Meridian desk right now. {LAB_NOTE}",
            {"ok": True, "connected": True, "mode": "live", "ticket_count": 0, "closed": 0},
        )
    lines = ["Who closed / resolved (live from Meridian, no cache):"]
    for row in rows:
        lines.append(f"- {_closed_line(row)}")
    lines.append(LAB_NOTE)
    return "\n".join(lines), {
        "ok": True,
        "connected": True,
        "mode": "live",
        "ticket_count": len(rows),
        "closed": len(rows),
        "keys": [row.get("key") for row in rows],
    }


def _bullet(row: dict[str, Any]) -> str:
    label = _ticket_label(row.get("caseId"), row.get("key"))
    status = _person(row.get("status"), "Unknown")
    assignee = _person(row.get("assignee"), "Unassigned")
    reporter = _person(row.get("reporter"), "unknown reporter")
    kind = "open" if _is_open(row.get("status")) else "closed"
    return (
        f"- {label}: status={status} ({kind}), assignee={assignee}, opened by {reporter}"
    )


def _format_list(rows: list[dict[str, Any]], *, which: str) -> tuple[str, dict[str, Any]]:
    headings = {
        "open": "Open Jira tickets (live from Meridian, no cache):",
        "closed": "Closed Jira tickets (live from Meridian, no cache):",
        "all": "Live Jira tickets on the personal Meridian desk (no cache):",
    }
    empty = {
        "open": "There are no open Jira tickets on the Meridian desk right now.",
        "closed": "There are no closed Jira tickets on the Meridian desk right now.",
        "all": "There are no live Jira tickets on the Meridian desk right now.",
    }
    if not rows:
        return f"{empty[which]} {LAB_NOTE}", {
            "ok": True,
            "connected": True,
            "mode": "live",
            "ticket_count": 0,
            "filter": which,
        }
    lines = [headings[which]]
    lines.extend(_bullet(row) for row in rows)
    lines.append(LAB_NOTE)
    return "\n".join(lines), {
        "ok": True,
        "connected": True,
        "mode": "live",
        "ticket_count": len(rows),
        "filter": which,
        "keys": [row.get("key") for row in rows],
    }


def _format_grouped(rows: list[dict[str, Any]]) -> tuple[str, dict[str, Any]]:
    open_rows = [row for row in rows if _is_open(row.get("status"))]
    closed_rows = [row for row in rows if not _is_open(row.get("status"))]
    if not rows:
        return (
            f"There are no live Jira tickets on the Meridian desk right now. {LAB_NOTE}",
            {"ok": True, "connected": True, "mode": "live", "ticket_count": 0},
        )
    lines = ["Live Jira tickets from Meridian at this moment (no cache):"]
    lines.append("Open:")
    if open_rows:
        lines.extend(_bullet(row) for row in open_rows)
    else:
        lines.append("- none")
    lines.append("Closed:")
    if closed_rows:
        lines.extend(_bullet(row) for row in closed_rows)
    else:
        lines.append("- none")
    lines.append(LAB_NOTE)
    return "\n".join(lines), {
        "ok": True,
        "connected": True,
        "mode": "live",
        "ticket_count": len(rows),
        "open": len(open_rows),
        "closed": len(closed_rows),
        "keys": [row.get("key") for row in rows],
    }
