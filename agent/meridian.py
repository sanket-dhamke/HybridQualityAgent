"""Thin live client for Sanket Dhamke's personal Meridian product.

Every ticket question hits GET /api/jira and GET /api/jira/case/{id} with
no cache against the hosted desk (override with MERIDIAN_BASE_URL). Jira
tokens stay on the desk; this module never reads them. Not affiliated with
GaussIQ. Dummy tenant. Never replays sample desk data as if it were live.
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

DEFAULT_BASE_URL = "https://meridian-4b89.apps.grok.bot"
TIMEOUT_SEC = 10.0
LAB_NOTE = "Personal Meridian lab — not affiliated with GaussIQ. Dummy tenant."

# Helios-style case ids (CS-4391) and Jira keys (SCRUM-1, MER-12).
_TICKET_REF = re.compile(r"\b([A-Za-z][A-Za-z0-9]{1,9}-\d{1,6})\b")
_CLOSED = frozenset({"done", "closed", "resolved", "cancelled", "canceled"})
_NO_CACHE_HEADERS = {
    "Accept": "application/json",
    "User-Agent": "HybridQualityAgent-meridian",
    "Cache-Control": "no-cache, no-store, must-revalidate",
    "Pragma": "no-cache",
}


class MeridianUnavailable(Exception):
    """The Meridian host did not answer (down, refused, or timed out)."""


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
        gated = _visitor_gate_payload(status, payload)
        if gated is not None:
            return gated
        raise MeridianHttpError(status, _http_error_message(status, payload)) from None
    except urllib.error.URLError as exc:
        raise MeridianUnavailable(desk_down_message()) from exc
    except (TimeoutError, socket.timeout) as exc:
        raise MeridianUnavailable(desk_down_message()) from exc

    payload = _decode_json(raw)
    gated = _visitor_gate_payload(status, payload)
    if gated is not None:
        return gated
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


def _visitor_gate_payload(status: int, payload: Any) -> dict[str, Any] | None:
    """Hosted apps.grok.bot returns 401 JSON instead of connected:false.

    That is a live product read, not a down desk. Do not treat it as sample data.
    """
    if status != 401 or not isinstance(payload, dict):
        return None
    error = payload.get("error")
    reason = payload.get("reason")
    return {
        "connected": False,
        "error": error if error is not None else "unauthorized",
        "reason": reason if reason is not None else "unauthorized",
        "status_code": 401,
    }


def _disconnected_answer(queue: dict[str, Any]) -> str:
    error = str(queue.get("error") or "").strip()
    reason = str(queue.get("reason") or "").strip()
    gate = error.lower() in {"unauthorized", "unauthorised"} or reason.lower() in {
        "missing_header",
        "unauthorized",
        "unauthorised",
    }
    if gate:
        return (
            "The hosted Meridian product is reachable, but Jira is not connected "
            "for this request. That is the live product response, not a local desk "
            "outage. I will not substitute sample desk data as live tickets. "
            "Ruled out: a live Jira queue on this request. "
            "Not the cause: the hosted product being down — it returned JSON."
        )
    text = reason or (
        "The Meridian desk is running, but Jira is not connected. "
        "I will not substitute sample desk data."
    )
    lowered = text.lower()
    if "sample" not in lowered and "substitut" not in lowered:
        text = text.rstrip(".") + ". I will not substitute sample desk data."
    return text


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


def _add_id(ids: list[str], value: Any) -> None:
    text = str(value or "").strip().upper()
    if text and text not in ids:
        ids.append(text)


def _case_ids_to_fetch(queue: dict[str, Any], ref: str | None) -> list[str]:
    ids: list[str] = []
    issues = _issues(queue)
    matched = _match_issue(issues, ref)
    if matched:
        _add_id(ids, matched.get("caseId"))
        _add_id(ids, matched.get("key"))
    _add_id(ids, ref)
    for row in issues:
        _add_id(ids, row.get("caseId"))
        _add_id(ids, row.get("key"))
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


def _detail_for(issue: dict[str, Any], cases: dict[str, Any]) -> dict[str, Any] | None:
    case_id = str(issue.get("caseId") or "").upper()
    key = str(issue.get("key") or "").upper()
    for needle in (case_id, key):
        detail = cases.get(needle)
        if isinstance(detail, dict) and detail.get("connected") and detail.get("linked"):
            return detail
    return cases.get(case_id) or cases.get(key)


def _hydrated_rows(live: dict[str, Any]) -> list[dict[str, Any]]:
    queue = live.get("queue") if isinstance(live.get("queue"), dict) else {}
    cases = live.get("cases") if isinstance(live.get("cases"), dict) else {}
    rows = []
    seen: set[str] = set()
    for issue in _issues(queue):
        case_id = str(issue.get("caseId") or "").upper()
        key = str(issue.get("key") or "").upper()
        row = _overlay_case(issue, _detail_for(issue, cases))
        rows.append(row)
        if case_id:
            seen.add(case_id)
        if key:
            seen.add(key)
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
        answer, metrics = _format(live, intent, question)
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
        "tools": [f"http:GET {base_url()}{path}" for path in paths],
        "answer": answer,
        "metrics": metrics if metrics.get("ok") is False else {"ok": ok, **metrics},
        "citations": ["agent/kb/meridian.md"],
        "ui": "meridian",
        "caveat": (
            "Keyword/rule router. Live ticket fields are a no-cache read of the "
            f"Meridian product ({base_url()}) at this moment, not fixtures "
            f"and not Jira tokens in git. {LAB_NOTE}"
        ),
    }


def _format(live: dict[str, Any], intent: str, question: str = "") -> tuple[str, dict[str, Any]]:
    queue = live.get("queue") if isinstance(live.get("queue"), dict) else {}
    if queue.get("connected") is False:
        return f"{_disconnected_answer(queue)} {LAB_NOTE}", {
            "ok": True,
            "connected": False,
            "mode": "live",
            "error": queue.get("error"),
            "reason": queue.get("reason"),
            "status_code": queue.get("status_code"),
            "paths": live.get("paths"),
        }

    rows = _hydrated_rows(live)
    ref = live.get("ref")

    if intent == "open_count":
        return _format_open_count(rows)
    if intent == "person_tickets":
        return _format_person_tickets(rows, question)
    if intent == "recommend":
        return _format_recommend(rows, ref)
    if intent == "rebalance":
        return _format_rebalance(rows)
    if intent == "history":
        return _format_history(rows, question)
    if intent == "assignee" and not ref:
        return _format_assignee_roster(rows)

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


def _empty_person() -> dict[str, Any]:
    return {
        "open_assigned": 0,
        "closed_assigned": 0,
        "reported_open": 0,
        "reported_closed": 0,
        "comments": 0,
        "keys_open": [],
        "keys_closed": [],
        "keys_reported": [],
    }


def _people_stats(rows: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    stats: dict[str, dict[str, Any]] = {}

    def ensure(name: str) -> dict[str, Any]:
        stats.setdefault(name, _empty_person())
        return stats[name]

    for row in rows:
        label = _ticket_label(row.get("caseId"), row.get("key"))
        assignee = str(row.get("assignee") or "").strip()
        reporter = str(row.get("reporter") or "").strip()
        open_row = _is_open(row.get("status"))
        if assignee:
            person = ensure(assignee)
            if open_row:
                person["open_assigned"] += 1
                person["keys_open"].append(label)
            else:
                person["closed_assigned"] += 1
                person["keys_closed"].append(label)
        if reporter:
            person = ensure(reporter)
            person["keys_reported"].append(label)
            if open_row:
                person["reported_open"] += 1
            else:
                person["reported_closed"] += 1
        for comment in row.get("comments") or []:
            if not isinstance(comment, dict):
                continue
            author = str(comment.get("author") or "").strip()
            if author:
                ensure(author)["comments"] += 1
    return stats


def _person_from_question(question: str, stats: dict[str, dict[str, Any]]) -> str | None:
    blob = (question or "").lower()
    names = sorted(stats, key=len, reverse=True)
    for name in names:
        if name.lower() in blob:
            return name
    if "sanket" in blob:
        for name in names:
            if "sanket" in name.lower():
                return name
    return names[0] if len(names) == 1 else None


def _strength_score(row: dict[str, Any]) -> int:
    return (
        int(row["closed_assigned"]) * 4
        + int(row["comments"]) * 2
        + int(row["reported_closed"])
        - int(row["open_assigned"])
    )


def _ranked_people(stats: dict[str, dict[str, Any]]) -> list[str]:
    return sorted(
        stats,
        key=lambda name: (-_strength_score(stats[name]), stats[name]["open_assigned"], name.lower()),
    )


def _format_open_count(rows: list[dict[str, Any]]) -> tuple[str, dict[str, Any]]:
    open_rows = [row for row in rows if _is_open(row.get("status"))]
    unassigned = [row for row in open_rows if not str(row.get("assignee") or "").strip()]
    n = len(open_rows)
    noun = "case" if n == 1 else "cases"
    line = f"{n} open {noun} on the live Meridian Jira queue"
    if unassigned:
        line += f" ({len(unassigned)} Unassigned)"
    line += "."
    keys = [_ticket_label(row.get("caseId"), row.get("key")) for row in open_rows]
    return f"{line} {LAB_NOTE}", {
        "ok": True,
        "connected": True,
        "mode": "live",
        "open": n,
        "unassigned": len(unassigned),
        "keys": keys,
    }


def _format_assignee_roster(rows: list[dict[str, Any]]) -> tuple[str, dict[str, Any]]:
    open_rows = [row for row in rows if _is_open(row.get("status"))]
    if not open_rows:
        return (
            f"There are no open Jira tickets on the live Meridian desk right now. {LAB_NOTE}",
            {"ok": True, "connected": True, "mode": "live", "open": 0},
        )
    grouped: dict[str, list[str]] = {}
    for row in open_rows:
        name = str(row.get("assignee") or "").strip() or "Unassigned"
        grouped.setdefault(name, []).append(_ticket_label(row.get("caseId"), row.get("key")))
    lines = ["Who is assigned (live Meridian Jira, no cache):"]
    for name in sorted(grouped, key=lambda item: (item == "Unassigned", item.lower())):
        labels = ", ".join(grouped[name])
        lines.append(f"- {name} ({len(grouped[name])}): {labels}")
    lines.append(LAB_NOTE)
    return "\n".join(lines), {
        "ok": True,
        "connected": True,
        "mode": "live",
        "open": len(open_rows),
        "unassigned": len(grouped.get("Unassigned") or []),
        "assignees": {name: labels for name, labels in grouped.items() if name != "Unassigned"},
    }


def _format_person_tickets(rows: list[dict[str, Any]], question: str) -> tuple[str, dict[str, Any]]:
    stats = _people_stats(rows)
    person = _person_from_question(question, stats)
    if not person:
        named = "Sanket Dhamke" if "sanket" in (question or "").lower() else "that person"
        return (
            f"No live Jira tickets name {named} as assignee or reporter. "
            "That is the live read, not sample data. "
            f"{LAB_NOTE}",
            {"ok": True, "connected": True, "mode": "live", "person": named, "assigned": []},
        )
    info = stats[person]
    lines = [f"{person} on the live Meridian Jira queue (no cache):"]
    if info["keys_open"]:
        lines.append(
            f"- Assigned open ({info['open_assigned']}): " + ", ".join(info["keys_open"])
        )
    else:
        lines.append("- Assigned open: none")
    if info["keys_closed"]:
        lines.append(
            f"- Assigned closed ({info['closed_assigned']}): " + ", ".join(info["keys_closed"])
        )
    if info["keys_reported"]:
        lines.append(f"- Reporter on: " + ", ".join(info["keys_reported"]))
    lines.append(LAB_NOTE)
    return "\n".join(lines), {
        "ok": True,
        "connected": True,
        "mode": "live",
        "person": person,
        "assigned": list(info["keys_open"]),
        "closed": list(info["keys_closed"]),
        "reported": list(info["keys_reported"]),
    }


def _format_recommend(rows: list[dict[str, Any]], ref: str | None) -> tuple[str, dict[str, Any]]:
    stats = _people_stats(rows)
    ranked = _ranked_people(stats)
    targets = []
    if ref:
        matched = _row_for_ref(rows, ref)
        if not matched:
            return (
                f"No live Jira ticket matching {ref} is on the Meridian desk right now. {LAB_NOTE}",
                {"ok": True, "connected": True, "mode": "live", "ref": ref, "recommend": None},
            )
        targets = [matched]
    else:
        targets = [
            row
            for row in rows
            if _is_open(row.get("status")) and not str(row.get("assignee") or "").strip()
        ]
        if not targets:
            targets = [row for row in rows if _is_open(row.get("status"))]
    if not targets:
        return (
            f"There are no open Jira tickets to recommend an owner for. {LAB_NOTE}",
            {"ok": True, "connected": True, "mode": "live", "recommend": None},
        )
    if not ranked:
        lines = [
            "The live queue has no assignee or reporter names, so I will not invent an owner.",
            LAB_NOTE,
        ]
        return "\n".join(lines), {"ok": True, "connected": True, "mode": "live", "recommend": None}

    pick = ranked[0]
    lines = [
        "Who should own the ticket (live Jira history on Meridian, not a GaussIQ clone):"
    ]
    recs = []
    for row in targets:
        label = _ticket_label(row.get("caseId"), row.get("key"))
        current = str(row.get("assignee") or "").strip()
        reporter = str(row.get("reporter") or "").strip()
        owner = current or pick
        why = []
        if current:
            why.append(f"already assigned to {current}")
        else:
            why.append(f"Unassigned; live history ranks {pick} first")
            if reporter:
                why.append(f"reporter is {reporter}")
            info = stats.get(pick) or _empty_person()
            why.append(
                f"{pick} has {info['closed_assigned']} closed-as-assignee, "
                f"{info['open_assigned']} open assigned"
            )
        recs.append(owner)
        lines.append(f"- {label} should go to {owner}. " + "; ".join(why) + ".")
    lines.append("Recommendation uses only people named on the live tickets.")
    lines.append(LAB_NOTE)
    return "\n".join(lines), {
        "ok": True,
        "connected": True,
        "mode": "live",
        "recommend": recs[0] if recs else None,
        "ranked": ranked,
    }


def _format_rebalance(rows: list[dict[str, Any]]) -> tuple[str, dict[str, Any]]:
    stats = _people_stats(rows)
    open_rows = [row for row in rows if _is_open(row.get("status"))]
    unassigned = [row for row in open_rows if not str(row.get("assignee") or "").strip()]
    ranked = _ranked_people(stats)
    lines = ["Should another user take some tickets (live Meridian Jira, no cache):"]
    if not open_rows:
        lines.append("No open tickets on the live queue.")
        lines.append(LAB_NOTE)
        return "\n".join(lines), {"ok": True, "connected": True, "mode": "live", "rebalance": False}

    for name in ranked:
        info = stats[name]
        lines.append(
            f"- {name}: {info['open_assigned']} open assigned, "
            f"{info['closed_assigned']} closed-as-assignee, "
            f"{info['reported_open']} reported open."
        )
    lines.append(f"Unassigned open: {len(unassigned)} of {len(open_rows)}.")

    rebalance = False
    if len(ranked) <= 1:
        only = ranked[0] if ranked else None
        if only:
            lines.append(
                f"Only {only} is named on the live tickets. There is no other live Jira user "
                "to take work until someone else is assigned, comments, or reports a ticket."
            )
        else:
            lines.append("No live Jira people to rebalance to. I will not invent a user.")
    else:
        heavy = max(ranked, key=lambda name: stats[name]["open_assigned"])
        light = min(ranked, key=lambda name: (stats[name]["open_assigned"], -_strength_score(stats[name])))
        if unassigned and light != heavy:
            rebalance = True
            sample = ", ".join(
                _ticket_label(row.get("caseId"), row.get("key")) for row in unassigned[:5]
            )
            extra = "…" if len(unassigned) > 5 else ""
            lines.append(
                f"Yes. {len(unassigned)} Unassigned tickets ({sample}{extra}) can go to {light} "
                f"so {heavy} is not the only owner once people start taking work."
            )
        elif stats[heavy]["open_assigned"] - stats[light]["open_assigned"] >= 2:
            rebalance = True
            lines.append(
                f"Yes. {heavy} has {stats[heavy]['open_assigned']} open assigned vs "
                f"{light} with {stats[light]['open_assigned']}. Move some of {heavy}'s "
                f"open tickets to {light} based on live closed history."
            )
        else:
            lines.append(
                "Open assigned load is already close across live users. No forced move."
            )
    lines.append(LAB_NOTE)
    return "\n".join(lines), {
        "ok": True,
        "connected": True,
        "mode": "live",
        "rebalance": rebalance,
        "unassigned": len(unassigned),
        "people": ranked,
    }


def _format_history(rows: list[dict[str, Any]], question: str) -> tuple[str, dict[str, Any]]:
    stats = _people_stats(rows)
    if not stats:
        return (
            f"No live Jira people (assignee, reporter, or comment author) on the queue. {LAB_NOTE}",
            {"ok": True, "connected": True, "mode": "live", "people": []},
        )
    focus = _person_from_question(question, stats)
    names = [focus] if focus and focus in stats else _ranked_people(stats)
    lines = [
        "Live user history / strength from Meridian Jira (no cache, not a GaussIQ clone):"
    ]
    for name in names:
        info = stats[name]
        lines.append(
            f"- {name}: assigned open {info['open_assigned']}, "
            f"closed-as-assignee {info['closed_assigned']}, "
            f"reported {info['reported_open'] + info['reported_closed']}, "
            f"comments {info['comments']}."
        )
        if info["closed_assigned"] or info["comments"]:
            lines.append(
                f"  Strength: finished/commented work on the live tickets "
                f"(score {_strength_score(info)})."
            )
        elif info["reported_open"] or info["reported_closed"]:
            lines.append(
                "  Strength: named as reporter on the live queue; no closed-as-assignee work in this read."
            )
        else:
            lines.append("  Strength: named on live comments only.")
    lines.append("Counts come only from this moment's GET /api/jira and GET /api/jira/case/{id}.")
    lines.append(LAB_NOTE)
    return "\n".join(lines), {
        "ok": True,
        "connected": True,
        "mode": "live",
        "people": names,
        "focus": focus,
    }
