"""Keyword / rule intent router.

This is deliberately not an LLM. The first matching rule wins. Numbers in
answers always come from handlers (fixture JSON, or the live Meridian desk),
the suite catalog, or cited KB files.
"""

from __future__ import annotations

import re
from typing import Any

from agent import handlers, kb
from agent.demo_data.router import (
    DEMO_DATA_CHIPS,
    DEMO_DATA_QUESTION_BANK,
    DEMO_DATA_RULES,
)
from agent.summarizer import maybe_rephrase

CANNED_QUESTIONS = [
    "Which pods are crashing or restarting after OOM?",
    "Show CPU and memory of datahub-gms",
    "Show postgres and oracle ingestion sources and total assets",
    "Ingest a postgres source",
    "What GraphQL mutation creates an ingestion source?",
]

QUESTION_BANK = [
    {
        "id": "health",
        "title": "App health",
        "questions": [
            "What is the current state of the application?",
            "What is the health of the application?",
        ],
    },
    {
        "id": "pods",
        "title": "Pods / OOM / RCA",
        "questions": [
            "Which pods are crashing or restarting after OOM?",
            "Why is DataHub slow?",
        ],
    },
    {
        "id": "suites",
        "title": "Smoke / sanity / regression",
        "questions": [
            "Run smoke suite",
            "Run API sanity suite",
            "Check UI sanity",
            "Run security smoke",
        ],
    },
    {
        "id": "email",
        "title": "Email / schedule",
        "questions": [
            "How does the email report schedule work?",
            "Send an email preview",
        ],
    },
    {
        "id": "performance",
        "title": "Performance",
        "questions": [
            "Show CPU and memory of datahub-gms",
            "Why is DataHub slow?",
            "What configuration needs to be upgraded to ingest 10m or 1m assets?",
        ],
    },
    {
        "id": "security",
        "title": "Security",
        "questions": [
            "any security issues?",
            "why is GMS exposed?",
            "Is there a secret in the logs?",
            "Is TLS the cause?",
        ],
    },
    {
        "id": "meridian",
        "title": "Live Meridian tickets",
        "questions": [
            "Who is assigned to this Jira ticket?",
            "Who opened the current Jira ticket?",
            "What is the current Jira status?",
            "List live tickets",
            "List open tickets",
            "List closed tickets",
            "Who closed the Jira ticket?",
            "How many cases are open?",
            "Sanket Dhamke assigned to which tickets?",
            "Who should SCRUM-1 go to?",
            "Should another user take some tickets?",
            "What is Sanket Dhamke's history and strength?",
            "Check alert is present on Meridian",
            "How do I get to that alert",
        ],
    },
] + DEMO_DATA_QUESTION_BANK

CHILD_QUESTIONS = {
    "api": [
        {
            "id": "read",
            "title": "Look up",
            "questions": [
                "Why did API sanity fail?",
                "How many API smoke tests are there?",
                "What is the last pipeline SHA?",
            ],
        },
        {
            "id": "run",
            "title": "Run a suite",
            "questions": [
                "Run API smoke",
                "Run API sanity suite",
                "Run API regression",
            ],
        },
    ],
    "ui": [
        {
            "id": "read",
            "title": "Look up",
            "questions": [
                "Why did UI sanity fail?",
                "How many UI smoke tests are there?",
                "What is the last pipeline SHA?",
            ],
        },
        {
            "id": "run",
            "title": "Run a suite",
            "questions": [
                "Run UI smoke",
                "Check UI sanity",
                "Run UI regression",
            ],
        },
    ],
}

CANNED_CHIPS = CANNED_QUESTIONS + [
    "Test the login with username as emuser and password as empass",
    "Run API sanity suite",
    "Check UI sanity",
    "How many alerts are in DataHub?",
    "Why is DataHub slow?",
    "What is the current state of the application?",
    "What configuration needs to be upgraded to ingest 10m or 1m assets?",
    "List the lab tools",
    "Who is assigned to this Jira ticket?",
    "List live tickets",
    "List closed tickets",
    "Who closed the Jira ticket?",
    "How many cases are open?",
    "Who should SCRUM-1 go to?",
    "Check alert is present on Meridian",
    "How do I get to that alert",
] + DEMO_DATA_CHIPS

_YES = re.compile(
    r"^\s*(y|yes|yeah|yep|ok|okay|sure|do it|go ahead|please run|run it|run them|run regression)\b",
    re.I,
)
_NO = re.compile(r"^\s*(n|no|nope|skip|not now|later|don't|dont)\b", re.I)

# Order is the contract. Demo-data create/reset/seed sit in front of live ticket reads
# and generic metrics/KB. UI catalog / Playwright are not this agent's job.
RULES: list[dict[str, Any]] = [
    *DEMO_DATA_RULES,
    {
        "route": "ui_catalog_howto",
        "source": "handler:ui_catalog_howto",
        "handler": handlers.ui_catalog_howto,
        "any": [
            "how do i get to that alert",
            "how do i get to the alert",
            "how do i get to that attention",
            "how do i get to the attention banner",
            "how do i get to that banner",
            "how do i get to the live jira",
            "how do i get to open cases",
            "how do i get to telemetry",
            "how do i get to reset demo",
        ],
        "regex": [
            r"how do i get to (?:that |the )?(?:alert|attention banner|banner)",
            r"how (?:do i|to) (?:reach|open|find) (?:that |the )?alert",
        ],
    },
    {
        "route": "ui_catalog_check",
        "source": "handler:ui_catalog_check",
        "handler": handlers.ui_catalog_check,
        "any": [
            "check alert is present",
            "alert is present on meridian",
            "alert present on meridian",
            "check the alert",
            "check alert on meridian",
            "is the alert present",
            "attention banner",
            "verify the alert",
            "no toast",
            "is there a toast",
        ],
        "regex": [
            r"\bcheck (?:the )?alert\b",
            r"\balert is present\b",
            r"\balert present\b",
            r"\battention (?:banner|now)\b",
        ],
    },
    {
        "route": "meridian_open_count",
        "source": "handler:meridian_open_count",
        "handler": handlers.meridian_open_count,
        "any": [
            "how many cases open",
            "how many cases are open",
            "how many open cases",
            "how many tickets are open",
            "how many open tickets",
            "how many tickets open",
            "open case count",
            "count of open cases",
            "how many open jira",
        ],
        "regex": [
            r"how many (?:cases|tickets) (?:are )?open",
            r"how many open (?:cases|tickets|jira)",
        ],
    },
    {
        "route": "meridian_person_tickets",
        "source": "handler:meridian_person_tickets",
        "handler": handlers.meridian_person_tickets,
        "any": [
            "assigned to which",
            "which tickets",
            "tickets assigned to",
            "sanket dhamke assigned",
            "what tickets does",
            "what tickets is",
            "which ticket is assigned to",
        ],
        "regex": [
            r"assigned to which",
            r"which tickets",
            r"tickets assigned to",
            r"what tickets (?:does|is|are)",
        ],
    },
    {
        "route": "meridian_recommend",
        "source": "handler:meridian_recommend",
        "handler": handlers.meridian_recommend,
        "any": [
            "should go to",
            "should go to whom",
            "go to whom",
            "who should own",
            "who should take",
            "who should work",
            "who should handle",
            "who should be assigned",
            "recommend assignee",
            "ticket should go",
        ],
        "regex": [
            r"should .+\sgo to",
            r"should go to",
            r"go to whom",
            r"who should\b",
        ],
    },
    {
        "route": "meridian_rebalance",
        "source": "handler:meridian_rebalance",
        "handler": handlers.meridian_rebalance,
        "any": [
            "another user take",
            "someone else take",
            "should another",
            "take some tickets",
            "share the tickets",
            "redistribute tickets",
            "too many tickets",
        ],
        "regex": [
            r"should another (?:user|person)",
            r"(?:someone else|another user) take",
            r"take some tickets",
        ],
    },
    {
        "route": "meridian_history",
        "source": "handler:meridian_history",
        "handler": handlers.meridian_history,
        "any": [
            "user history",
            "history and strength",
            "history / strength",
            "who is strong",
            "strength on the tickets",
            "closed the most",
        ],
        "regex": [
            r"\b(?:user history|history and strength|ticket history|jira history)\b",
            r"\bstrength\b",
            r"closed the most",
        ],
    },
    {
        "route": "meridian_closed",
        "source": "handler:meridian_closed",
        "handler": handlers.meridian_closed,
        "any": [
            "who closed",
            "who resolved",
            "who closed this",
            "who closed the ticket",
            "who resolved this",
            "who resolved the ticket",
            "closed by",
            "resolved by",
        ],
        "regex": [
            r"who clos(?:ed|es)",
            r"who resolv(?:ed|es)",
            r"clos(?:ed|e) by",
            r"resolved by",
        ],
    },
    {
        "route": "meridian_closed_tickets",
        "source": "handler:meridian_closed_tickets",
        "handler": handlers.meridian_closed_tickets,
        "any": [
            "list closed tickets",
            "closed tickets",
            "closed jira tickets",
            "list closed jira",
            "show closed tickets",
            "list the closed tickets",
        ],
        "regex": [
            r"list (?:the )?closed (?:jira )?tickets",
            r"\bclosed tickets\b",
        ],
    },
    {
        "route": "meridian_open_tickets",
        "source": "handler:meridian_open_tickets",
        "handler": handlers.meridian_open_tickets,
        "any": [
            "list open tickets",
            "open tickets",
            "open jira tickets",
            "show open tickets",
            "list the open tickets",
        ],
        "regex": [
            r"list (?:the )?open (?:jira )?tickets",
            r"\bopen tickets\b",
        ],
    },
    {
        "route": "meridian_tickets",
        "source": "handler:meridian_tickets",
        "handler": handlers.meridian_tickets,
        "any": [
            "list live tickets",
            "list the live tickets",
            "list live jira",
            "list the live jira tickets",
            "show live tickets",
            "live tickets",
            "live jira tickets",
            "what tickets are live",
        ],
        "regex": [
            r"list (?:the )?(?:live )?(?:jira )?tickets",
            r"\blive tickets\b",
        ],
    },
    {
        "route": "meridian_assignee",
        "source": "handler:meridian_assignee",
        "handler": handlers.meridian_assignee,
        "any": [
            "who is assigned",
            "who's assigned",
            "who is the assignee",
            "assignee of this",
            "assignee of the current",
            "assignee of the ticket",
            "assignee of this ticket",
            "jira assignee",
            "ticket assignee",
            "assigned to this",
            "assigned to the current",
            "assigned to the ticket",
        ],
        "regex": [
            r"who(?:['’]s| is) assigned",
            r"assignee of (?:this|the current|the jira|the ticket)",
            r"(?:jira|ticket) assignee",
            r"assigned to (?:this|the current|the) (?:jira )?ticket",
        ],
    },
    {
        "route": "meridian_reporter",
        "source": "handler:meridian_reporter",
        "handler": handlers.meridian_reporter,
        "any": [
            "who opened",
            "who opened this",
            "who opened the current",
            "who opened the ticket",
            "who reported",
            "who is the reporter",
            "jira reporter",
            "ticket reporter",
            "reporter of this",
            "reporter of the current",
            "reporter of the ticket",
        ],
        "regex": [
            r"who opened",
            r"who reported",
            r"reporter of (?:this|the current|the ticket|the jira)",
            r"(?:jira|ticket) reporter",
        ],
    },
    {
        "route": "meridian_status",
        "source": "handler:meridian_status",
        "handler": handlers.meridian_status,
        "any": [
            "current jira status",
            "jira status",
            "ticket status",
            "status of this ticket",
            "status of the current ticket",
            "status of this jira",
            "status of the jira ticket",
            "status of the current jira",
        ],
        "regex": [
            r"(?:jira|ticket) status",
            r"status of (?:this|the current|the) (?:jira )?ticket",
            r"current status of (?:this|the) (?:jira )?ticket",
        ],
    },
    {
        "route": "login_api",
        "source": "handler:login_api",
        "handler": handlers.login_api,
        "any": [
            "test the login",
            "test login",
            "run login",
            "log in with",
            "login with",
            "username as",
            "password as",
        ],
    },
    {
        "route": "pipeline_status",
        "source": "handler:pipeline_status",
        "handler": handlers.pipeline_status,
        "any": [
            "last sha",
            "last pipeline",
            "pipeline sha",
            "jenkins",
            "github actions",
            "git pull",
            "git fetch",
        ],
    },
    {
        "route": "suite_explain",
        "source": "handler:suite_explain",
        "handler": handlers.suite_explain,
        "any": [
            "why did",
            "why does",
            "how many smoke",
            "how many sanity",
            "how many regression",
            "how many api",
            "how many ui",
            "suite pyramid",
            "test pyramid",
        ],
    },
    {
        "route": "run_suite",
        "source": "handler:run_suite",
        "handler": handlers.run_named_suite,
        "any": [
            "api sanity",
            "ui sanity",
            "sanity suite",
            "smoke suite",
            "run smoke",
            "run sanity",
            "run regression",
            "regression suite",
            "check ui sanity",
            "check api sanity",
            "run api tests",
            "run ui tests",
            "run api smoke",
            "run ui smoke",
            "api smoke",
            "ui smoke",
            "run api regression",
            "run ui regression",
            "security smoke",
            "security sanity",
            "run security smoke",
            "run security sanity",
        ],
    },
    {
        "route": "app_status",
        "source": "handler:app_status",
        "handler": handlers.app_status,
        "any": [
            "current state of the application",
            "current status of the application",
            "current state of application",
            "application status",
            "app status",
            "quality of the application",
            "application quality",
            "verdict on the application",
            "health of the application",
        ],
    },
    {
        "route": "capacity_plan",
        "source": "handler:capacity_plan",
        "handler": handlers.capacity_plan,
        "any": [
            "configuration needs",
            "config needs to be upgraded",
            "upgrade to ingest",
            "ingest 10m",
            "ingest 1m",
            "1 million assets",
            "10 million assets",
            "1m assets",
            "10m assets",
            "capacity",
            "scale to",
        ],
    },
    {
        "route": "tool_catalog",
        "source": "handler:tool_catalog",
        "handler": handlers.tool_catalog,
        "any": [
            "tool catalog",
            "list the lab tools",
            "list the tools",
            "list tools",
            "which tools",
            "what tools",
            "available tools",
            "show tools",
            "lab tools",
        ],
    },
    {
        "route": "email_report",
        "source": "handler:email_report",
        "handler": handlers.email_report,
        "any": [
            "email report",
            "email preview",
            "email schedule",
            "smtp",
            "on new issue",
            "send an email",
            "how does the email",
        ],
    },
    {
        "route": "perf_rca",
        "source": "handler:perf_rca",
        "handler": handlers.perf_rca,
        "any": [
            "why is it slow",
            "why is datahub slow",
            "why is the application slow",
            "root cause",
            "root-cause",
            "perf rca",
            "what is wrong",
            "what's wrong",
            "diagnose performance",
            "why search is empty",
        ],
    },
    {
        "route": "security_rca",
        "source": "handler:security_rca",
        "handler": handlers.security_rca,
        "any": [
            "any security issues",
            "security issues",
            "security",
            "secret",
            "cve",
            "exposed",
            "tls",
            "auth",
            "why is gms exposed",
        ],
    },
    {
        "route": "execute_api",
        "source": "handler:execute_api",
        "handler": handlers.execute_catalog_api,
        "any": [
            "how many alert",
            "how many alerts",
            "total no of alert",
            "total number of alert",
            "alerts in datahub",
            "list incidents",
            "gms health",
            "health api",
            "/health",
        ],
    },
    {
        "route": "ingest_recipe",
        "source": "handler:ingest_recipe",
        "handler": handlers.ingest_recipe,
        "any": [
            "ingest a postgres",
            "ingest postgres source",
            "ingest a postgres source",
            "recipe yaml",
            "starter recipe",
            "ask for recipe",
            "run postgres ingestion",
            "create ingestion source from recipe",
            "postgres recipe",
        ],
    },
    {
        "route": "pod_status",
        "source": "handler:pod_status",
        "handler": handlers.pod_status,
        "any": [
            "crash",
            "crashing",
            "crashloop",
            "oom",
            "oomkilled",
            "failing pod",
            "which pod",
            "pod status",
            "pods are",
            "restarting",
            "restarts",
            "probe fail",
            "liveness",
            "readiness probe",
        ],
    },
    {
        "route": "resource_metrics",
        "source": "handler:resource_metrics",
        "handler": handlers.resource_metrics,
        "any": [
            "cpu",
            "memory",
            " ram",
            "utilization",
            "resource usage",
            "datahub-gms",
            "datahub-mae-consumer",
            "datahub-mce-consumer",
            "datahub-frontend",
            "datahub-actions",
            "mae-consumer",
            "mce-consumer",
        ],
    },
    {
        "route": "ingestion_assets",
        "source": "handler:ingestion_assets",
        "handler": handlers.ingestion_assets,
        "any": [
            "ingestion sources",
            "data sources",
            "oracle",
            "total assets",
            "asset count",
            "how many dataset",
            "how many assets",
            "how many asset",
            "number of assets",
            "dataset count",
            "postgres and oracle",
        ],
    },
    {
        "route": "kb_retrieve",
        "source": "kb",
        "handler": kb.retrieve,
        "any": [
            "graphql",
            "mutation",
            "createingestionsource",
            "createingestionexecutionrequest",
            "listingestionsources",
            "rest call",
            "which endpoint",
            "what rest",
            "api call",
            "which api",
            "ingestproposal",
            "aspect",
        ],
    },
]


def _normalize(question: str) -> str:
    return " ".join(question.lower().split())


def _match_rule(question: str) -> dict[str, Any] | None:
    blob = _normalize(question)
    padded = f" {blob} "
    for rule in RULES:
        for token in rule.get("any") or []:
            needle = token.lower()
            if needle.startswith(" ") or needle.endswith(" "):
                if needle in padded:
                    return rule
            elif needle in blob:
                return rule
        for pattern in rule.get("regex") or []:
            if re.search(pattern, blob, re.I):
                return rule
    return None


def annotate_source(result: dict[str, Any]) -> dict[str, Any]:
    """Visible path: handler (fixtures), kb (cited file), suite (pytest catalog), fallback."""
    source = str(result.get("source") or "")
    route_name = str(result.get("route") or "")
    if source.startswith("kb:") or route_name == "kb_retrieve":
        kind, label = "kb", "Knowledge base · cited catalog"
    elif route_name == "run_suite" or source.startswith("handler:run_suite"):
        kind, label = "suite", "Suite catalog · pytest markers"
    elif route_name.startswith("demo_data_") or source.startswith("handler:demo_data"):
        kind, label = "handler", "Demo-data agent · templates (no LLM per ticket)"
    elif route_name.startswith("ui_catalog") or source.startswith("handler:ui_catalog"):
        kind, label = "handler", "UI catalog · Playwright steps"
    elif route_name.startswith("meridian_") or source.startswith("handler:meridian"):
        kind, label = "handler", "Live Meridian product"
    elif source.startswith("fallback") or route_name == "fallback":
        kind, label = "fallback", "Fallback · no match"
    else:
        kind, label = "handler", "Handler · fixtures only"
    result["source_kind"] = kind
    result["source_label"] = label
    return result


def route(
    question: str,
    *,
    model_available: bool = False,
    session: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Return a structured answer with a visible source field."""
    text = (question or "").strip()
    session = session if session is not None else {}

    if session.get("awaiting_regression") and text:
        if _YES.search(text):
            result = handlers.run_named_suite(text, suite="regression", layer=None)
            result["question"] = text
            result["model_available"] = model_available
            result["session_update"] = {"awaiting_regression": False}
            result["awaiting_regression"] = False
            result["answer"] = maybe_rephrase(
                result["answer"], model_available=model_available
            )
            return annotate_source(result)
        if _NO.search(text):
            result = handlers.skip_regression(text)
            result["question"] = text
            result["model_available"] = model_available
            result["answer"] = maybe_rephrase(
                result["answer"], model_available=model_available
            )
            return annotate_source(result)

    if not text:
        result = handlers.fallback("")
        result["answer"] = maybe_rephrase(
            result["answer"], model_available=model_available
        )
        return annotate_source(result)

    rule = _match_rule(text)
    if rule is None:
        result = handlers.fallback(text)
    else:
        result = rule["handler"](text)
        result["route"] = rule["route"]
        if rule["route"] not in {"kb_retrieve", "run_suite", "execute_api", "login_api"}:
            result["source"] = rule["source"]

    result["question"] = text
    result["model_available"] = model_available
    result["answer"] = maybe_rephrase(result["answer"], model_available=model_available)
    return annotate_source(result)


def rules_for_export() -> list[dict[str, Any]]:
    exported = []
    for rule in RULES:
        row = {
            "route": rule["route"],
            "source": rule["source"],
            "any": list(rule.get("any") or []),
        }
        if rule.get("regex"):
            row["regex"] = list(rule["regex"])
        exported.append(row)
    return exported
