"""Live Meridian ticket routes — HTTP is always mocked, never cached."""

from __future__ import annotations

import urllib.error
import urllib.parse

import pytest

from agent import meridian
from agent.router import route

pytestmark = pytest.mark.smoke

LAB_NOTE = "Personal Meridian lab — not affiliated with GaussIQ. Dummy tenant."

CASE_CS_4391 = {
    "connected": True,
    "linked": True,
    "key": "MER-12",
    "url": "https://example.invalid/browse/MER-12",
    "status": "In Progress",
    "assignee": "Alice Chen",
    "reporter": "Bob Singh",
    "summary": "Edge TLS handshake",
    "comments": [],
    "files": [],
    "knowledge": [],
    "telemetry": [],
}

CASE_CS_4390 = {
    "connected": True,
    "linked": True,
    "key": "MER-11",
    "url": "https://example.invalid/browse/MER-11",
    "status": "To Do",
    "assignee": None,
    "reporter": "Bob Singh",
    "summary": "Capacity review",
    "comments": [],
    "files": [],
    "knowledge": [],
    "telemetry": [],
}

CASE_CS_4408 = {
    "connected": True,
    "linked": True,
    "key": "MER-13",
    "url": "https://example.invalid/browse/MER-13",
    "status": "Done",
    "assignee": "Sanket Dhamke",
    "reporter": "Bob Singh",
    "summary": "Leaf reload",
    "comments": [
        {"id": "1", "author": "Sanket Dhamke", "created": "2026-12-08T07:30:00Z", "body": "Resolved after reload."}
    ],
    "files": [],
    "knowledge": [],
    "telemetry": [],
}

QUEUE = {
    "connected": True,
    "site": "https://example.invalid",
    "account": "Sanket Dhamke",
    "projectKey": "MER",
    "issues": [
        {
            "caseId": "CS-4391",
            "key": "MER-12",
            "url": "https://example.invalid/browse/MER-12",
            "status": "In Progress",
            "assignee": "Alice Chen",
            "reporter": "Bob Singh",
        },
        {
            "caseId": "CS-4390",
            "key": "MER-11",
            "url": "https://example.invalid/browse/MER-11",
            "status": "To Do",
            "assignee": None,
            "reporter": "Bob Singh",
        },
        {
            "caseId": "CS-4408",
            "key": "MER-13",
            "url": "https://example.invalid/browse/MER-13",
            "status": "Done",
            "assignee": "Sanket Dhamke",
            "reporter": "Bob Singh",
        },
    ],
}

CASES = {
    "CS-4391": CASE_CS_4391,
    "CS-4390": CASE_CS_4390,
    "CS-4408": CASE_CS_4408,
}


def _install_live(monkeypatch, queue=QUEUE, cases=None):
    cases = dict(CASES if cases is None else cases)
    calls: list[str] = []

    def fake(path: str):
        calls.append(path)
        if path == "/api/jira":
            if isinstance(queue, Exception):
                raise queue
            return queue
        prefix = "/api/jira/case/"
        if path.startswith(prefix):
            cid = urllib.parse.unquote(path[len(prefix) :]).upper()
            if cid not in cases:
                raise meridian.MeridianHttpError(400, "That case id is not valid. " + LAB_NOTE)
            value = cases[cid]
            if isinstance(value, Exception):
                raise value
            return value
        raise AssertionError(f"unexpected live path {path}")

    monkeypatch.setattr(meridian, "fetch_json", fake)
    return calls


def _assert_dual_fetch(calls: list[str]) -> None:
    assert "/api/jira" in calls
    assert any(path.startswith("/api/jira/case/") for path in calls)
    assert calls[0] == "/api/jira"


def test_assignee_hits_queue_and_case(monkeypatch) -> None:
    calls = _install_live(monkeypatch)
    result = route("Who is assigned to CS-4391?")
    assert result["route"] == "meridian_assignee"
    assert result["source_label"] == "Handler · live Meridian desk"
    _assert_dual_fetch(calls)
    assert "/api/jira/case/CS-4391" in calls
    assert "Alice Chen" in result["answer"]
    assert LAB_NOTE in result["answer"]
    assert "not affiliated with GaussIQ" in result["answer"]
    assert "Dummy tenant" in result["answer"]
    assert result["metrics"]["assignee"] == "Alice Chen"
    assert result["metrics"]["mode"] == "live"


def test_assignee_of_current_ticket_still_dual_fetches(monkeypatch) -> None:
    calls = _install_live(monkeypatch)
    result = route("Who is assigned to the current Jira ticket?")
    assert result["route"] == "meridian_assignee"
    _assert_dual_fetch(calls)
    assert "/api/jira/case/CS-4391" in calls
    assert "/api/jira/case/CS-4390" in calls
    assert "Alice Chen" in result["answer"]
    assert LAB_NOTE in result["answer"]


def test_reporter_with_jira_key_hits_both_endpoints(monkeypatch) -> None:
    calls = _install_live(monkeypatch)
    result = route("Who opened MER-12?")
    assert result["route"] == "meridian_reporter"
    _assert_dual_fetch(calls)
    assert "/api/jira/case/MER-12" in calls or "/api/jira/case/CS-4391" in calls
    assert "Bob Singh" in result["answer"]
    assert "opened by" in result["answer"]


def test_current_jira_status_is_live(monkeypatch) -> None:
    calls = _install_live(monkeypatch)
    result = route("What is the current Jira status?")
    assert result["route"] == "meridian_status"
    _assert_dual_fetch(calls)
    assert "In Progress" in result["answer"] or "To Do" in result["answer"]
    assert LAB_NOTE in result["answer"]


def test_list_live_tickets_groups_open_and_closed(monkeypatch) -> None:
    calls = _install_live(monkeypatch)
    result = route("List live tickets")
    assert result["route"] == "meridian_tickets"
    _assert_dual_fetch(calls)
    assert result["metrics"]["open"] == 2
    assert result["metrics"]["closed"] == 1
    assert "Open:" in result["answer"]
    assert "Closed:" in result["answer"]
    assert "MER-13" in result["answer"]
    assert "closed" in result["answer"]


def test_list_open_tickets_excludes_done(monkeypatch) -> None:
    calls = _install_live(monkeypatch)
    result = route("List open tickets")
    assert result["route"] == "meridian_open_tickets"
    _assert_dual_fetch(calls)
    assert "MER-13" not in result["answer"]
    assert "MER-12" in result["answer"]
    assert result["metrics"]["filter"] == "open"


def test_list_closed_tickets(monkeypatch) -> None:
    calls = _install_live(monkeypatch)
    result = route("List closed tickets")
    assert result["route"] == "meridian_closed_tickets"
    _assert_dual_fetch(calls)
    assert "MER-13" in result["answer"]
    assert "Done" in result["answer"]
    assert "In Progress" not in result["answer"]


def test_who_closed_uses_live_closed_ticket(monkeypatch) -> None:
    calls = _install_live(monkeypatch)
    result = route("Who closed the Jira ticket CS-4408?")
    assert result["route"] == "meridian_closed"
    _assert_dual_fetch(calls)
    assert "/api/jira/case/CS-4408" in calls
    assert "Sanket Dhamke" in result["answer"]
    assert "closed" in result["answer"].lower()
    assert "Done" in result["answer"]
    assert "Last comment from Sanket Dhamke" in result["answer"]
    assert LAB_NOTE in result["answer"]


def test_who_closed_open_ticket_does_not_invent(monkeypatch) -> None:
    _install_live(monkeypatch)
    result = route("Who closed CS-4391?")
    assert "is not closed" in result["answer"]
    assert "In Progress" in result["answer"]
    assert "sample" not in result["answer"].lower() or "not substitute sample" in result["answer"]


def test_second_question_refetches_updated_assignee(monkeypatch) -> None:
    calls: list[str] = []
    n = {"queue": 0}

    def fake(path: str):
        calls.append(path)
        if path == "/api/jira":
            n["queue"] += 1
            assignee = "Alice Chen" if n["queue"] == 1 else "Priya Nair"
            payload = {
                "connected": True,
                "issues": [
                    {
                        "caseId": "CS-4391",
                        "key": "MER-12",
                        "status": "In Progress",
                        "assignee": assignee,
                        "reporter": "Bob Singh",
                    }
                ],
            }
            return payload
        if path == "/api/jira/case/CS-4391":
            assignee = "Alice Chen" if n["queue"] == 1 else "Priya Nair"
            return {**CASE_CS_4391, "assignee": assignee}
        raise meridian.MeridianHttpError(400, "That case id is not valid. " + LAB_NOTE)

    monkeypatch.setattr(meridian, "fetch_json", fake)
    first = route("Who is assigned to CS-4391?")
    second = route("Who is assigned to CS-4391?")
    assert "Alice Chen" in first["answer"]
    assert "Priya Nair" in second["answer"]
    assert calls.count("/api/jira") == 2
    assert calls.count("/api/jira/case/CS-4391") == 2


def test_desk_down_is_not_reachable_and_not_sample(monkeypatch) -> None:
    _install_live(
        monkeypatch,
        queue=meridian.MeridianUnavailable(meridian.desk_down_message()),
    )
    result = route("List live tickets")
    assert result["metrics"]["ok"] is False
    assert result["metrics"]["error"] == "desk_down"
    assert "not reachable" in result["answer"]
    assert "127.0.0.1:3847" in result["answer"]
    assert "sample desk data" in result["answer"]
    assert "Alice Chen" not in result["answer"]
    assert "CS-4391" not in result["answer"]
    assert LAB_NOTE in result["answer"]
    assert "Traceback" not in result["answer"]


def test_fetch_json_times_out_without_real_http(monkeypatch) -> None:
    def boom(*_args, **_kwargs):
        raise TimeoutError("timed out")

    monkeypatch.setattr(meridian.urllib.request, "urlopen", boom)
    with pytest.raises(meridian.MeridianUnavailable, match="not reachable"):
        meridian.fetch_json("/api/jira")


def test_fetch_json_connection_refused(monkeypatch) -> None:
    def boom(*_args, **_kwargs):
        raise urllib.error.URLError(ConnectionRefusedError("refused"))

    monkeypatch.setattr(meridian.urllib.request, "urlopen", boom)
    with pytest.raises(meridian.MeridianUnavailable, match="not reachable"):
        meridian.fetch_json("/api/jira")


def test_fetch_json_sends_no_cache_and_uses_base_url(monkeypatch) -> None:
    seen: list[str] = []

    class FakeResp:
        status = 200

        def read(self) -> bytes:
            return b'{"connected": true, "issues": []}'

        def getcode(self) -> int:
            return 200

        def __enter__(self):
            return self

        def __exit__(self, *_args):
            return False

    def fake_open(request, timeout=0):
        seen.append(request.get_full_url())
        assert timeout == meridian.TIMEOUT_SEC
        assert not request.has_header("Authorization")
        cache = request.get_header("Cache-control") or request.get_header("Cache-Control") or ""
        assert "no-cache" in cache
        return FakeResp()

    monkeypatch.setenv("MERIDIAN_BASE_URL", "http://127.0.0.1:3999")
    monkeypatch.setattr(meridian.urllib.request, "urlopen", fake_open)
    payload = meridian.fetch_json("/api/jira")
    assert payload["connected"] is True
    assert seen == ["http://127.0.0.1:3999/api/jira"]


def test_connected_false_does_not_invent_live_tickets(monkeypatch) -> None:
    _install_live(
        monkeypatch,
        queue={"connected": False, "reason": "Jira is not connected on the Meridian desk."},
        cases={},
    )
    result = route("List live tickets")
    assert "Jira is not connected" in result["answer"]
    assert "Alice Chen" not in result["answer"]
    assert result["metrics"]["connected"] is False


def test_app_status_is_not_stolen_by_jira_status() -> None:
    result = route("What is the current status of the application?")
    assert result["route"] == "app_status"


def test_lab_tools_is_not_stolen_by_live_tickets() -> None:
    result = route("List the lab tools")
    assert result["route"] == "tool_catalog"


def test_jira_tokens_are_not_in_this_tree() -> None:
    from pathlib import Path

    root = Path(__file__).resolve().parents[1]
    hits: list[str] = []
    skip_names = {".git", ".venv", "__pycache__", ".pytest_cache"}
    token_name = "JIRA_API_" + "TOKEN="
    atlassian_prefix = "ATAT" + "T"
    for path in root.rglob("*"):
        if path.resolve() == Path(__file__).resolve():
            continue
        if any(part in skip_names for part in path.parts):
            continue
        if not path.is_file():
            continue
        if path.suffix.lower() not in {".py", ".md", ".json", ".yml", ".txt", ".ini"}:
            continue
        text = path.read_text(encoding="utf-8")
        if token_name in text or atlassian_prefix in text:
            hits.append(str(path))
    assert hits == []


def test_no_splunk_or_datadog_connector() -> None:
    from pathlib import Path

    text = Path(meridian.__file__).read_text(encoding="utf-8").lower()
    assert "splunk" not in text
    assert "datadog" not in text
