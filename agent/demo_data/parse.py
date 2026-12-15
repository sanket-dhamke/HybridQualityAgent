"""Parse create / reset / seed chat. Keyword rules, not a model."""

from __future__ import annotations

import re
from typing import Any

MAX_CASES = 500
DEFAULT_CASES = 10

_RESET = re.compile(
    r"\b(?:reset|wipe|erase|clear|delete)\b.*\b(?:meridian|demo)\b"
    r"|\b(?:meridian|demo)\b.*\b(?:reset|wipe|erase)\b"
    r"|\breset(?:\s+the)?\s+demo\b",
    re.I,
)
_SEED = re.compile(r"\b(?:re)?seed\b", re.I)
_CREATE = re.compile(
    r"\b(?:create|make|generate|add)\s+\d+\s+(?:jira[- ]like\s+)?(?:cases?|tickets?)\b"
    r"|\bjira[- ]like\b",
    re.I,
)
_COUNT = re.compile(r"\b(\d{1,4})\b")
_LOG = re.compile(r"\blogs?\b", re.I)
_IMAGE = re.compile(r"\b(?:images?|screenshots?|attachments?|photos?|png)\b", re.I)


def parse_request(question: str) -> dict[str, Any]:
    blob = " ".join((question or "").lower().split())
    intent = "create"
    if _RESET.search(blob) and not _SEED.search(blob):
        intent = "reset"
    elif _SEED.search(blob):
        intent = "seed"
    elif not _CREATE.search(blob) and not re.search(r"\bcreate\s+\d+", blob):
        if _RESET.search(blob):
            intent = "reset"

    count = DEFAULT_CASES
    match = _COUNT.search(blob)
    if match:
        count = min(MAX_CASES, max(1, int(match.group(1))))

    extras: list[str] = []
    if "comment" in blob:
        extras.append("comments")
    if _LOG.search(blob):
        extras.append("log")
    if re.search(r"\bcrm\b", blob):
        extras.append("crm")
    if _IMAGE.search(blob):
        extras.append("image")

    adapter = "jira"
    if "salesforce" in blob or "sfdc" in blob:
        adapter = "salesforce"
    elif re.search(r"\bsap\b", blob):
        adapter = "sap"

    return {
        "intent": intent,
        "count": count,
        "extras": extras,
        "adapter": adapter,
        "show_open_count": "open count" in blob or "how many" in blob,
        "raw": question or "",
    }
