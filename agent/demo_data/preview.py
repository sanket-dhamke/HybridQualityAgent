"""System-native ticket previews for demo chat. Dummy tenant. No paid model."""

from __future__ import annotations

from typing import Any

from agent.demo_data.factory import GeneratedCase

SYSTEM = {
    "jira": "Jira",
    "salesforce": "Salesforce",
    "sap": "SAP Service Cloud",
    "servicenow": "ServiceNow",
    "zendesk": "Zendesk",
}

TICKET_PREVIEW_CAP = 24


def ticket_key(adapter: str, index: int) -> str:
    if adapter == "salesforce":
        return str(1000 + index).zfill(8)
    if adapter == "sap":
        return f"SR-{index:012d}"
    if adapter == "servicenow":
        return f"INC{1000000 + index:07d}"
    if adapter == "zendesk":
        return str(20000 + index)
    return f"MER-DEMO-{index}"


def _status(adapter: str, item: GeneratedCase) -> str:
    if adapter == "salesforce":
        if not item.open:
            return "Closed"
        return "Working" if item.status == "In Progress" else "New"
    if adapter == "sap":
        return {"To Do": "Open", "In Progress": "In Process", "Done": "Completed"}.get(
            item.status, "Open" if item.open else "Completed"
        )
    if adapter == "servicenow":
        return {"To Do": "New", "In Progress": "In Progress", "Done": "Closed"}.get(
            item.status, "New" if item.open else "Closed"
        )
    if adapter == "zendesk":
        return {"To Do": "Open", "In Progress": "Pending", "Done": "Solved"}.get(
            item.status, "Open" if item.open else "Solved"
        )
    return item.status


def _priority(adapter: str, item: GeneratedCase) -> str:
    if adapter == "sap":
        return {
            "Highest": "1 — Very High",
            "High": "1 — Very High",
            "Medium": "3 — Medium",
            "Low": "7 — Low",
            "Lowest": "9 — Very Low",
        }.get(item.priority, "3 — Medium")
    if adapter == "servicenow":
        return {
            "Highest": "1 — Critical",
            "High": "2 — High",
            "Medium": "3 — Moderate",
            "Low": "4 — Low",
            "Lowest": "5 — Planning",
        }.get(item.priority, "3 — Moderate")
    if adapter == "zendesk":
        return {
            "Highest": "Urgent",
            "High": "High",
            "Medium": "Normal",
            "Low": "Low",
            "Lowest": "Low",
        }.get(item.priority, "Normal")
    return item.priority


def _fields(adapter: str, item: GeneratedCase) -> list[dict[str, str]]:
    account = item.crm or item.account
    if adapter == "salesforce":
        return [
            {"label": "Record type", "value": "Support"},
            {"label": "Origin", "value": "Web"},
            {"label": "Account", "value": f"{account['name']} ({account['account_number']})"},
            {"label": "Contact", "value": item.reporter},
            {"label": "Owner", "value": item.assignee or "Unassigned"},
            {"label": "Entitlement", "value": str(account.get("contract") or "")},
        ]
    if adapter == "sap":
        return [
            {"label": "Processing type", "value": "SRRQ — Service Request"},
            {"label": "Buyer party", "value": f"{account['name']} / {account['account_number']}"},
            {"label": "Reported by", "value": item.reporter},
            {"label": "Processor", "value": item.assignee or "Unassigned"},
            {"label": "Region", "value": str(account.get("region") or "")},
        ]
    if adapter == "servicenow":
        return [
            {"label": "Assignment group", "value": "Platform support"},
            {"label": "Caller", "value": item.reporter},
            {"label": "Assigned to", "value": item.assignee or "Unassigned"},
            {"label": "Company", "value": str(account["name"])},
            {"label": "Category", "value": "Software"},
        ]
    if adapter == "zendesk":
        return [
            {"label": "Channel", "value": "Web"},
            {"label": "Requester", "value": item.reporter},
            {"label": "Assignee", "value": item.assignee or "Unassigned"},
            {"label": "Organization", "value": str(account["name"])},
            {"label": "Tags", "value": ", ".join(item.labels[:4])},
        ]
    labels = [label for label in item.labels if not str(label).startswith("meridian-demo-idx")]
    return [
        {"label": "Issue type", "value": "Task"},
        {"label": "Project", "value": "MER · Meridian lab"},
        {"label": "Reporter", "value": item.reporter},
        {"label": "Assignee", "value": item.assignee or "Unassigned"},
        {"label": "Labels", "value": ", ".join(labels[:6])},
    ]


def tickets_from_cases(adapter: str, cases: list[GeneratedCase]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for item in cases:
        links: list[dict[str, str]] = []
        for target in item.evidence_for:
            links.append(
                {
                    "kind": "evidence-for",
                    "key": ticket_key(adapter, target),
                    "note": f"{ticket_key(adapter, item.index)} is evidence for {ticket_key(adapter, target)}",
                }
            )
        for source in item.evidence_from:
            links.append(
                {
                    "kind": "evidence-from",
                    "key": ticket_key(adapter, source),
                    "note": f"Has evidence from {ticket_key(adapter, source)}",
                }
            )
        out.append(
            {
                "adapter": adapter,
                "system": SYSTEM.get(adapter, adapter),
                "key": ticket_key(adapter, item.index),
                "summary": item.summary,
                "status": _status(adapter, item),
                "priority": _priority(adapter, item),
                "assignee": item.assignee or "Unassigned",
                "reporter": item.reporter,
                "account": (item.crm or item.account)["name"],
                "description": item.description[:420],
                "comments": [
                    {"author": row["author"], "body": row["body"][:280]} for row in item.comments[:2]
                ],
                "open": item.open,
                "fields": _fields(adapter, item),
                "links": links,
                "hasImage": bool(item.image_name),
                "hasLog": bool(item.log_text),
            }
        )
    return out
