"""Parse create / reset / seed chat. Keyword rules, not a model.

Free-form counts across Jira, Salesforce, SAP, ServiceNow, and Zendesk:
open/closed splits, P0–P3, logs/CRM/images/evidence on a subset, and
closed tickets used as evidence for open tickets.
"""

from __future__ import annotations

import re
from typing import Any

MAX_CASES = 500
DEFAULT_CASES = 10

ADAPTER_NAMES = ("jira", "salesforce", "sap", "servicenow", "zendesk")

_RESET = re.compile(
    r"^(?:please )?(?:reset|wipe|erase|clear|delete)\b.+\b(?:meridian|demo)\b"
    r"|\breset meridian\b",
    re.I,
)
_SEED = re.compile(r"\b(?:re)?seed\b", re.I)
_CREATE = re.compile(
    r"\b(?:create|make|generate|add)\s+\d+\s+(?:jira[- ]like\s+)?(?:cases?|tickets?)\b"
    r"|\bjira[- ]like\b",
    re.I,
)
_LOG = re.compile(r"\blogs?\b", re.I)
_IMAGE = re.compile(
    r"\b(?:images?|screenshots?|attachments?|photos?|png)\b",
    re.I,
)
_EVIDENCE = re.compile(r"evid(?:en|an)[a-z]*", re.I)
_ADAPTER_TOKEN = re.compile(
    r"service\s*now|servicenow|salesforce|\bsfdc\b|zendesk|"
    r"jira[- ]?like|\bjira\b|\batlassian\b|\bsap\b",
    re.I,
)
_ADAPTER_ALT = (
    r"(?:service\s*now|servicenow|salesforce|sfdc|zendesk|"
    r"jira[- ]?like|jira|atlassian|sap)"
)
_SLASH_GROUP = re.compile(
    rf"(\d{{1,4}})\s+({_ADAPTER_ALT}(?:\s*[/,]+\s*{_ADAPTER_ALT})+)",
    re.I,
)
_COUNTED_ADAPTER = re.compile(
    rf"(\d{{1,4}})\s+{_ADAPTER_ALT}\b|{_ADAPTER_ALT}\s+(\d{{1,4}})\b",
    re.I,
)
_OPEN_N = re.compile(
    rf"(\d{{1,4}})\s+(?:{_ADAPTER_ALT}\s+)?(?:cases?|tickets?|incidents?)?\s*"
    r"(?:in\s+)?(?:an?\s+)?open\b",
    re.I,
)
_CLOSED_N = re.compile(
    rf"(\d{{1,4}})\s+(?:{_ADAPTER_ALT}\s+)?(?:cases?|tickets?|incidents?)?\s*"
    r"(?:in\s+)?(?:an?\s+)?clos(?:ed|e)\b",
    re.I,
)
_EXTRAS_COUNT = re.compile(
    r"(?:for|on)\s+(\d{1,4})\s+(?:of\s+(?:them|these|this)|cases?\s+out\s+of)"
    r"|(\d{1,4})\s+(?:cases?\s+)?(?:must\s+(?:have|be)|out\s+of\s+this)",
    re.I,
)
_EVIDENCE_LINK = re.compile(
    r"(?:out\s+of\s+)?clos(?:ed|e)\s+(\d{1,4}).{0,80}evid(?:en|an)[a-z]*.{0,60}(\d{1,4})\s+open"
    r"|(\d{1,4})\s+clos(?:ed|e).{0,80}evid(?:en|an)[a-z]*.{0,60}(\d{1,4})\s+open",
    re.I,
)
_PRIORITY = re.compile(
    r"\b(p0|p1|p2|p3|p4|blocker|critical|highest|high|medium|low|lowest)\b",
    re.I,
)
_PRIORITY_MAP = {
    "p0": "Highest",
    "blocker": "Highest",
    "critical": "Highest",
    "highest": "Highest",
    "p1": "High",
    "high": "High",
    "p2": "Medium",
    "medium": "Medium",
    "p3": "Low",
    "low": "Low",
    "p4": "Lowest",
    "lowest": "Lowest",
}


def normalize_adapter(token: str) -> str | None:
    blob = re.sub(r"\s+", "", (token or "").lower())
    if blob in {"servicenow"}:
        return "servicenow"
    if blob in {"salesforce", "sfdc"}:
        return "salesforce"
    if blob == "zendesk":
        return "zendesk"
    if blob in {"jira", "jiralike", "atlassian"}:
        return "jira"
    if blob == "sap":
        return "sap"
    return None


def _adapters_in(text: str) -> list[str]:
    found: list[str] = []
    for match in _ADAPTER_TOKEN.finditer(text or ""):
        name = normalize_adapter(match.group(0))
        if name and name not in found:
            found.append(name)
    return found


def _extras(blob: str) -> list[str]:
    extras: list[str] = []
    if "comment" in blob:
        extras.append("comments")
    if _LOG.search(blob):
        extras.append("log")
    if re.search(r"\bcrm\b", blob):
        extras.append("crm")
    if _IMAGE.search(blob) or _EVIDENCE.search(blob):
        extras.append("image")
    if _EVIDENCE.search(blob):
        extras.append("evidence")
    return extras


def _priority(blob: str) -> str | None:
    match = _PRIORITY.search(blob)
    if not match:
        return None
    token = match.group(1).lower()
    # "high" in "highest" already handled; skip medium-as-noise in CRM text.
    if token in {"high", "medium", "low"} and not re.search(
        rf"\b(?:priority|p0|p1|p2|p3|{token}\s+status)\b", blob
    ):
        if re.search(rf"\bwith\s+{token}\b|\b{token}\s+priority\b", blob):
            return _PRIORITY_MAP[token]
        if token != "p0" and "p0" not in blob:
            return None
    return _PRIORITY_MAP.get(token)


def _clamp(value: int) -> int:
    return min(MAX_CASES, max(1, value))


def _empty_batch(adapter: str) -> dict[str, Any]:
    return {
        "adapter": adapter,
        "count": 0,
        "extras": [],
        "extras_count": None,
        "priority": None,
        "open_count": 0,
        "closed_count": 0,
        "evidence_closed": 0,
        "evidence_open": 0,
    }


def _merge(batches: list[dict[str, Any]]) -> list[dict[str, Any]]:
    order: list[str] = []
    by_name: dict[str, dict[str, Any]] = {}
    for batch in batches:
        name = batch["adapter"]
        if name not in by_name:
            order.append(name)
            by_name[name] = {**_empty_batch(name), **batch}
            continue
        cur = by_name[name]
        cur["open_count"] = int(cur.get("open_count") or 0) + int(batch.get("open_count") or 0)
        cur["closed_count"] = int(cur.get("closed_count") or 0) + int(batch.get("closed_count") or 0)
        if int(batch.get("open_count") or 0) or int(batch.get("closed_count") or 0):
            cur["count"] = int(cur.get("open_count") or 0) + int(cur.get("closed_count") or 0)
        else:
            cur["count"] = int(cur.get("count") or 0) + int(batch.get("count") or 0)
        if batch.get("priority"):
            cur["priority"] = batch["priority"]
        if batch.get("extras_count"):
            cur["extras_count"] = batch["extras_count"]
        extras = list(cur.get("extras") or [])
        for extra in batch.get("extras") or []:
            if extra not in extras:
                extras.append(extra)
        cur["extras"] = extras
    out = []
    for name in order:
        cur = by_name[name]
        if int(cur.get("open_count") or 0) or int(cur.get("closed_count") or 0):
            cur["count"] = int(cur.get("open_count") or 0) + int(cur.get("closed_count") or 0)
        cur["count"] = _clamp(int(cur.get("count") or DEFAULT_CASES))
        out.append(cur)
    return out


def parse_request(question: str) -> dict[str, Any]:
    raw = question or ""
    blob = " ".join(raw.lower().lstrip("> ").split())
    intent = "create"
    if _RESET.search(blob) and not _SEED.search(blob):
        intent = "reset"
    elif _SEED.search(blob):
        intent = "seed"
    elif not _CREATE.search(blob) and not re.search(r"\bcreate\s+\d+", blob):
        if _RESET.search(blob):
            intent = "reset"

    extras = _extras(blob)
    priority = _priority(blob)
    extras_count = None
    extras_match = _EXTRAS_COUNT.search(blob)
    if extras_match:
        extras_count = _clamp(int(next(g for g in extras_match.groups() if g)))

    evidence_closed = 0
    evidence_open = 0
    batches: list[dict[str, Any]] = []
    used_spans: list[tuple[int, int]] = []
    extras_match_span = extras_match.span() if extras_match else None
    if extras_match_span:
        used_spans.append(extras_match_span)
    evidence_match = _EVIDENCE_LINK.search(blob)
    if evidence_match:
        used_spans.append(evidence_match.span())
        groups = [g for g in evidence_match.groups() if g]
        if len(groups) >= 2:
            evidence_closed = _clamp(int(groups[0]))
            evidence_open = _clamp(int(groups[1]))

    for match in _SLASH_GROUP.finditer(blob):
        count = _clamp(int(match.group(1)))
        used_spans.append(match.span())
        for adapter in _adapters_in(match.group(2)):
            batch = _empty_batch(adapter)
            batch["count"] = count
            batch["extras"] = list(extras)
            batch["extras_count"] = extras_count
            batch["priority"] = priority
            batches.append(batch)

    def _consumed(span: tuple[int, int]) -> bool:
        start, end = span
        for left, right in used_spans:
            if start >= left and end <= right:
                return True
        return False

    open_hits = list(_OPEN_N.finditer(blob))
    closed_hits = list(_CLOSED_N.finditer(blob))
    for match in open_hits + closed_hits:
        if _consumed(match.span()):
            continue
        count = _clamp(int(match.group(1)))
        nearby = blob[max(0, match.start() - 24) : match.end() + 24]
        adapters = _adapters_in(nearby) or _adapters_in(blob) or ["jira"]
        used_spans.append(match.span())
        for adapter in adapters[:1]:
            batch = _empty_batch(adapter)
            if match in open_hits:
                batch["open_count"] = count
            else:
                batch["closed_count"] = count
            batch["count"] = count
            batch["extras"] = list(extras)
            batch["extras_count"] = extras_count
            batch["priority"] = priority
            batches.append(batch)

    if not batches:
        for match in _COUNTED_ADAPTER.finditer(blob):
            if _consumed(match.span()):
                continue
            number = match.group(1) or match.group(2)
            if not number:
                continue
            adapters = _adapters_in(match.group(0))
            if not adapters:
                continue
            used_spans.append(match.span())
            batch = _empty_batch(adapters[0])
            batch["count"] = _clamp(int(number))
            batch["extras"] = list(extras)
            batch["extras_count"] = extras_count
            batch["priority"] = priority
            batches.append(batch)

    if not batches and intent != "reset":
        count = DEFAULT_CASES
        match = re.search(r"\b(\d{1,4})\b", blob)
        if match:
            count = _clamp(int(match.group(1)))
        adapters = _adapters_in(blob) or ["jira"]
        if (
            intent == "seed"
            or _CREATE.search(blob)
            or re.search(r"\b(?:create|make|generate|add|cases?|tickets?|incidents?)\b", blob)
            or match
        ):
            for adapter in adapters:
                batch = _empty_batch(adapter)
                batch["count"] = count
                batch["extras"] = list(extras)
                batch["extras_count"] = extras_count
                batch["priority"] = priority
                batches.append(batch)

    batches = _merge(batches)
    for batch in batches:
        if evidence_closed or evidence_open:
            batch["evidence_closed"] = evidence_closed
            batch["evidence_open"] = evidence_open
            if "evidence" not in batch["extras"]:
                batch["extras"].append("evidence")
            if "image" not in batch["extras"]:
                batch["extras"].append("image")

    if not batches:
        adapter = "jira"
        count = DEFAULT_CASES
    else:
        adapter = batches[0]["adapter"] if len(batches) == 1 else "mixed"
        count = sum(int(item["count"]) for item in batches)

    if intent == "create" and not batches:
        if not (
            _CREATE.search(blob)
            or re.search(r"\b(?:cases?|tickets?|incidents?)\b", blob)
            or _adapters_in(blob)
        ):
            pass

    return {
        "intent": intent,
        "count": count,
        "extras": extras,
        "adapter": adapter,
        "show_open_count": "open count" in blob or "how many" in blob,
        "raw": raw,
        "batches": batches,
        "priority": priority,
        "extras_count": extras_count,
    }


def looks_like_demo_request(question: str) -> bool:
    spec = parse_request(question)
    if spec["intent"] in {"reset", "seed"}:
        return True
    if spec.get("batches"):
        blob = " ".join((question or "").lower().split())
        return bool(
            _CREATE.search(blob)
            or _adapters_in(blob)
            or re.search(r"\b(?:create|make|generate|add|cases?|tickets?|incidents?|seed)\b", blob)
        )
    return False
