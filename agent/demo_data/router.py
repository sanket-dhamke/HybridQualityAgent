"""Keyword router for the demo-data agent only (create / reset / seed).

Imported by the main HybridQualityAgent router as DEMO_DATA_RULES so chat
`python -m agent` can hit the same four lines. This module is the separate
agent: `python -m agent.demo_data` never runs UI catalog or Playwright.
"""

from __future__ import annotations

import re
from typing import Any

from agent.demo_data import handlers
from agent.demo_data.engine import LAB_NOTE
from agent.demo_data.parse import looks_like_demo_request, parse_request

DEMO_DATA_CHIPS = [
    "create 100 Jira-like cases",
    "create 20 cases with comments, log, CRM, image",
    "reset Meridian demo",
    "seed 50 cases then show open count",
    "20 sap / jira / salesforce cases creation",
    "100 jira cases with logs, crm, images, evidence for 30",
    "create 30 sap open, 20 sap closed, 5 closed evidence for 9 open",
    "create 8 salesforce cases with comments, CRM",
    "create 35 jira cases with P0",
    "create 12 servicenow incidents",
    "make 8 zendesk tickets with comments",
]

DEMO_DATA_QUESTION_BANK = [
    {
        "id": "demo_data",
        "title": "Meridian demo data (separate agent)",
        "questions": list(DEMO_DATA_CHIPS),
    }
]

DEMO_DATA_RULES: list[dict[str, Any]] = [
    {
        "route": "demo_data_reset",
        "source": "handler:demo_data_reset",
        "handler": handlers.reset_demo,
        "any": [
            "reset meridian demo",
            "reset meridian",
            "wipe demo",
            "erase demo",
            "clear demo data",
        ],
        "regex": [
            r"^(?:please )?(?:reset|wipe|erase|clear)\b.+\b(?:meridian|demo)\b",
            r"\breset meridian\b",
        ],
    },
    {
        "route": "demo_data_seed",
        "source": "handler:demo_data_seed",
        "handler": handlers.seed_demo,
        "any": [
            "seed 50 cases",
            "seed cases then show open count",
            "reseed",
            "seed meridian",
            "seed the demo",
        ],
        "regex": [
            r"\bseed\s+\d+",
            r"\b(?:re)?seed\b.*\b(?:cases|tickets|demo|meridian)\b",
        ],
    },
    {
        "route": "demo_data_create",
        "source": "handler:demo_data_create",
        "handler": handlers.create_cases,
        "any": [
            "jira-like cases",
            "jira like cases",
            "create cases with comments",
            "create jira-like",
        ],
        "regex": [
            r"\bcreate\s+\d+\s+(?:jira[- ]like\s+|salesforce\s+|sfdc\s+|sap\s+|servicenow\s+|zendesk\s+)?(?:cases?|tickets?|incidents?)\b",
            r"\bcreate\s+\d+\s+.+\b(?:cases?|tickets?|incidents?)\b",
            r"\bmake\s+\d+\s+(?:cases?|tickets?|incidents?)\b",
            r"\bgenerate\s+\d+\s+(?:cases?|tickets?|incidents?)\b",
            r"\d+\s+(?:sap|jira|salesforce|sfdc|servicenow|service\s*now|zendesk)",
            r"\b(?:cases?|tickets?|incidents?)\s+creation\b",
        ],
    },
]


def _normalize(question: str) -> str:
    return " ".join(question.lower().split())


def _match_rule(question: str) -> dict[str, Any] | None:
    blob = _normalize(question)
    padded = f" {blob} "
    for rule in DEMO_DATA_RULES:
        for token in rule.get("any") or []:
            needle = token.lower()
            if needle in blob or needle in padded:
                return rule
        for pattern in rule.get("regex") or []:
            if re.search(pattern, blob, re.I):
                return rule
    return None


def fallback(question: str) -> dict[str, Any]:
    lines = [
        "This is the Meridian demo-data agent. It only creates, seeds, or resets "
        "labeled demo tickets. It does not run UI catalog steps or Playwright.",
        "",
        "Try these exact lines:",
    ]
    lines.extend(f"- {chip}" for chip in DEMO_DATA_CHIPS)
    lines.append("")
    lines.append(LAB_NOTE)
    return {
        "question": question,
        "route": "demo_data_fallback",
        "source": "fallback:demo_data",
        "tools": [],
        "answer": "\n".join(lines),
        "metrics": None,
        "citations": ["agent/kb/demo_data.md"],
        "ui": "demo_data",
        "source_kind": "fallback",
        "source_label": "Demo-data agent · templates (no LLM per ticket)",
        "caveat": LAB_NOTE,
    }


def route(question: str) -> dict[str, Any]:
    text = (question or "").strip()
    if not text:
        result = fallback("")
        result["question"] = text
        return result
    rule = _match_rule(text)
    if rule is None and looks_like_demo_request(text):
        spec = parse_request(text)
        if spec["intent"] == "reset":
            rule = DEMO_DATA_RULES[0]
        elif spec["intent"] == "seed":
            rule = DEMO_DATA_RULES[1]
        else:
            rule = DEMO_DATA_RULES[2]
    if rule is None:
        return fallback(text)
    result = rule["handler"](text)
    result["route"] = rule["route"]
    result["source"] = rule["source"]
    result["source_kind"] = "handler"
    result["source_label"] = "Demo-data agent · templates (no LLM per ticket)"
    return result
