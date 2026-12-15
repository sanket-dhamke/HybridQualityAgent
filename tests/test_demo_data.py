"""Factory + reset for the separate Meridian demo-data agent. No LLM per ticket."""

from __future__ import annotations

import io
import json
import urllib.error
from pathlib import Path

import pytest

from agent.demo_data.engine import run_request
from agent.demo_data.factory import generate_cases
from agent.demo_data.parse import parse_request
from agent.demo_data.png import demo_png_bytes
from agent.demo_data.reset import reset_labeled
from agent.demo_data.router import DEMO_DATA_CHIPS, route as demo_route
from agent.demo_data.store import load_json
from agent.router import route

pytestmark = pytest.mark.smoke

LAB_NOTE = "Personal Meridian lab — not affiliated with GaussIQ. Dummy tenant."
ROOT = Path(__file__).resolve().parents[1]
CHAT_CREATE_100 = "create 100 Jira-like cases"
CHAT_CREATE_20 = "create 20 cases with comments, log, CRM, image"
CHAT_RESET = "reset Meridian demo"
CHAT_SEED = "seed 50 cases then show open count"


@pytest.fixture
def demo_store(tmp_path, monkeypatch):
    monkeypatch.setenv("DEMO_DATA_STORE", str(tmp_path))
    monkeypatch.delenv("JIRA_BASE_URL", raising=False)
    monkeypatch.delenv("JIRA_EMAIL", raising=False)
    monkeypatch.delenv("JIRA_API_" + "TOKEN", raising=False)
    return tmp_path


def test_exact_chat_lines_are_documented() -> None:
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    agent_readme = (ROOT / "agent/demo_data/README.md").read_text(encoding="utf-8")
    kb = (ROOT / "agent/kb/demo_data.md").read_text(encoding="utf-8")
    for line in (CHAT_CREATE_100, CHAT_CREATE_20, CHAT_RESET, CHAT_SEED):
        assert line in readme
        assert line in agent_readme
        assert line in kb
        assert line in DEMO_DATA_CHIPS


def test_parse_four_chat_lines() -> None:
    create100 = parse_request(CHAT_CREATE_100)
    assert create100["intent"] == "create"
    assert create100["count"] == 100
    assert create100["adapter"] == "jira"
    assert create100["extras"] == []

    rich = parse_request(CHAT_CREATE_20)
    assert rich["intent"] == "create"
    assert rich["count"] == 20
    assert rich["extras"] == ["comments", "log", "crm", "image"]

    reset = parse_request(CHAT_RESET)
    assert reset["intent"] == "reset"

    seed = parse_request(CHAT_SEED)
    assert seed["intent"] == "seed"
    assert seed["count"] == 50
    assert seed["show_open_count"] is True


def test_factory_is_deterministic_and_mostly_open() -> None:
    first = generate_cases(10)
    second = generate_cases(10)
    assert [case.summary for case in first] == [case.summary for case in second]
    assert first[0].labels[0] == "meridian-demo"
    assert first[0].index == 1
    closed = [case for case in generate_cases(100) if not case.open]
    assert len(closed) == 10
    assert generate_cases(100)[9].status == "Done"


def test_factory_extras_comments_log_crm_image() -> None:
    bare = generate_cases(1, [])[0]
    assert bare.comments == []
    assert bare.log_text is None
    assert bare.crm is None
    assert bare.image_png is None

    rich = generate_cases(1, ["comments", "log", "crm", "image"])[0]
    assert len(rich.comments) == 3
    assert "worklog" in rich.log_text.lower() or "handshake" in rich.log_text.lower()
    assert rich.crm["name"]
    assert rich.image_png.startswith(b"\x89PNG")
    assert "Helios North" in rich.description or rich.crm["name"] in rich.description


def test_png_header() -> None:
    blob = demo_png_bytes(3)
    assert blob[:8] == b"\x89PNG\r\n\x1a\n"
    assert b"IHDR" in blob
    assert b"IEND" in blob


def test_create_100_fixture_pass_and_counts(demo_store) -> None:
    result = route(CHAT_CREATE_100)
    assert result["route"] == "demo_data_create"
    assert result["source_label"] == "Demo-data agent · templates (no LLM per ticket)"
    assert result["metrics"]["verdict"] == "PASS"
    assert result["metrics"]["created"] == 100
    assert result["metrics"]["open"] == 90
    assert result["metrics"]["closed"] == 10
    assert result["metrics"]["llm_per_ticket"] is False
    assert result["metrics"]["live_jira"] is False
    assert result["answer"].startswith("PASS")
    assert "open count: 90" in result["answer"]
    assert "jira-fixture" in result["answer"]
    assert "JIRA_* unset" in result["answer"]
    assert "2 cents" in result["answer"]
    assert "$6–7" in result["answer"] or "$6-7" in result["answer"]
    assert LAB_NOTE in result["answer"]
    rows = load_json(demo_store / "jira_cases.json")
    assert len(rows) == 100
    assert rows[0]["key"] == "MER-DEMO-1"
    assert "meridian-demo" in rows[0]["fields"]["labels"]


def test_create_is_idempotent(demo_store) -> None:
    first = route(CHAT_CREATE_100)
    second = route(CHAT_CREATE_100)
    assert first["metrics"]["created"] == 100
    assert second["metrics"]["created"] == 0
    assert second["metrics"]["skipped"] == 100
    assert second["metrics"]["total"] == 100
    assert second["metrics"]["verdict"] == "PASS"
    assert len(load_json(demo_store / "jira_cases.json")) == 100


def test_create_20_with_extras(demo_store) -> None:
    result = route(CHAT_CREATE_20)
    assert result["route"] == "demo_data_create"
    assert result["metrics"]["created"] == 20
    assert result["metrics"]["extras"] == ["comments", "log", "crm", "image"]
    row = load_json(demo_store / "jira_cases.json")[0]
    comments = row["fields"]["comment"]["comments"]
    assert len(comments) >= 3
    assert any("[work log]" in item["body"] for item in comments)
    assert row["fields"]["customfield_crm"]["account_number"]
    assert row["fields"]["attachment"][0]["filename"].endswith(".png")
    png_path = Path(row["fields"]["attachment"][0]["path"])
    assert png_path.exists()
    assert png_path.read_bytes()[:8] == b"\x89PNG\r\n\x1a\n"


def test_reset_is_idempotent_and_labeled_only(demo_store) -> None:
    route(CHAT_CREATE_100)
    other = {
        "key": "KEEP-1",
        "labels": ["production"],
        "fields": {"summary": "not demo", "status": {"name": "To Do"}, "labels": ["production"]},
    }
    path = demo_store / "jira_cases.json"
    rows = load_json(path)
    rows.append(other)
    path.write_text(json.dumps(rows, indent=2), encoding="utf-8")

    first = route(CHAT_RESET)
    assert first["route"] == "demo_data_reset"
    assert first["metrics"]["verdict"] == "PASS"
    assert first["metrics"]["deleted"] == 100
    kept = load_json(path)
    assert [row["key"] for row in kept] == ["KEEP-1"]

    second = route(CHAT_RESET)
    assert second["metrics"]["deleted"] == 0
    assert second["metrics"]["verdict"] == "PASS"
    assert load_json(path)[0]["key"] == "KEEP-1"


def test_seed_50_then_open_count(demo_store) -> None:
    route(CHAT_CREATE_100)
    result = route(CHAT_SEED)
    assert result["route"] == "demo_data_seed"
    assert result["metrics"]["verdict"] == "PASS"
    assert result["metrics"]["created"] == 50
    assert result["metrics"]["total"] == 50
    assert result["metrics"]["open"] == 45
    assert result["metrics"]["deleted"] == 100
    assert "open count: 45" in result["answer"]
    assert result["answer"].startswith("PASS")
    assert len(load_json(demo_store / "jira_cases.json")) == 50


def test_salesforce_and_sap_are_disk_fixtures(demo_store) -> None:
    sf = route("create 5 Salesforce cases with comments, CRM")
    assert sf["metrics"]["created"] == 5
    assert sf["metrics"]["live_jira"] is False
    assert "salesforce-fixture" in sf["answer"]
    assert "No remote salesforce account" in sf["answer"]
    records = load_json(demo_store / "salesforce_cases.json")
    assert records[0]["attributes"]["type"] == "Case"
    assert records[0]["Account"]["Name"]
    assert records[0]["CaseComments"]["records"]

    sap = route("create 4 SAP tickets with log")
    assert sap["metrics"]["created"] == 4
    incidents = load_json(demo_store / "sap_incidents.json")
    assert incidents[0]["ProcessingTypeCode"] == "SRRQ"
    assert any("[work log]" in note for note in incidents[0]["Notes"])


def test_separate_agent_does_not_run_ui_catalog() -> None:
    result = demo_route("Check UI sanity")
    assert result["route"] == "demo_data_fallback"
    assert "UI catalog" in result["answer"]
    assert "Playwright" in result["answer"]
    assert CHAT_CREATE_100 in result["answer"]


def test_main_router_ui_sanity_is_not_stolen_by_demo_data() -> None:
    result = route("Check UI sanity")
    assert result["route"] == "run_suite"
    assert result["metrics"]["layer"] == "ui"


def test_howto_reset_demo_stays_on_ui_catalog(demo_store) -> None:
    result = route("how do I get to reset demo")
    assert result["route"] == "ui_catalog_howto"
    assert result["route"] != "demo_data_reset"


def test_check_alert_stays_on_ui_catalog(demo_store, monkeypatch) -> None:
    monkeypatch.setenv("HYBRID_UI_PLAYWRIGHT", "0")

    def _html_ok(_path: str, _accept: str = "") -> tuple[int, str]:
        return 200, "2 cases need attention now lucide-alert-triangle Open cases Reset demo"

    monkeypatch.setattr("agent.ui_catalog._fetch", _html_ok)
    result = route("check alert is present on Meridian")
    assert result["route"] == "ui_catalog_check"


def test_reset_script_pass_fail_counts(demo_store) -> None:
    run_request(CHAT_CREATE_100)
    payload = reset_labeled()
    assert payload["ok"] is True
    assert payload["deleted"] == 100
    again = reset_labeled()
    assert again["deleted"] == 0
    assert again["ok"] is True


def test_count_is_capped_at_500(demo_store) -> None:
    spec = parse_request("create 9999 Jira-like cases")
    assert spec["count"] == 500


def test_live_jira_create_and_reset_mocked(demo_store, monkeypatch) -> None:
    monkeypatch.setenv("JIRA_BASE_URL", "https://example.invalid")
    monkeypatch.setenv("JIRA_EMAIL", "demo@example.invalid")
    monkeypatch.setenv("JIRA_API_" + "TOKEN", "unit-test-secret")

    created: list[dict] = []
    deleted: list[str] = []

    def fake_open(request, timeout=0):
        url = request.get_full_url()
        method = request.get_method()
        auth = request.get_header("Authorization") or ""
        assert auth.startswith("Basic ")
        assert "unit-test-secret" not in url

        class Resp:
            def __init__(self, status: int, body: bytes):
                self.status = status
                self._body = body

            def read(self) -> bytes:
                return self._body

            def getcode(self) -> int:
                return self.status

            def __enter__(self):
                return self

            def __exit__(self, *_args):
                return False

        if method == "POST" and url.endswith("/rest/api/3/search/jql"):
            issues = [
                {
                    "key": row["key"],
                    "fields": {"labels": ["meridian-demo", f"meridian-demo-idx-{i+1}"], "status": {"name": "To Do"}},
                }
                for i, row in enumerate(created)
            ]
            return Resp(200, json.dumps({"issues": issues, "isLast": True}).encode())
        if method == "POST" and url.endswith("/rest/api/3/issue"):
            key = f"MER-{len(created) + 1}"
            created.append({"key": key})
            return Resp(201, json.dumps({"key": key, "id": "1"}).encode())
        if method == "POST" and "/comment" in url:
            return Resp(201, b"{}")
        if method == "DELETE":
            deleted.append(url)
            return Resp(204, b"")
        raise AssertionError(f"unexpected {method} {url}")

    monkeypatch.setattr("agent.demo_data.adapters.jira.urllib.request.urlopen", fake_open)
    result = route("create 2 Jira-like cases")
    assert result["metrics"]["live_jira"] is True
    assert result["metrics"]["created"] == 2
    assert result["metrics"]["verdict"] == "PASS"
    assert "live Jira" in result["answer"]
    assert "unit-test-secret" not in result["answer"]

    reset = route(CHAT_RESET)
    assert reset["metrics"]["verdict"] == "PASS"
    assert len(deleted) == 2


def test_live_sap_creates_jira_issues(demo_store, monkeypatch) -> None:
    monkeypatch.setenv("JIRA_BASE_URL", "https://example.invalid")
    monkeypatch.setenv("JIRA_EMAIL", "demo@example.invalid")
    monkeypatch.setenv("JIRA_API_" + "TOKEN", "unit-test-secret")

    created: list[dict] = []
    deleted: list[str] = []

    def fake_open(request, timeout=0):
        url = request.get_full_url()
        method = request.get_method()

        class Resp:
            def __init__(self, status: int, body: bytes):
                self.status = status
                self._body = body

            def read(self) -> bytes:
                return self._body

            def getcode(self) -> int:
                return self.status

            def __enter__(self):
                return self

            def __exit__(self, *_args):
                return False

        if method == "POST" and url.endswith("/rest/api/3/search/jql"):
            issues = [
                {
                    "key": row["key"],
                    "fields": {
                        "labels": row["labels"],
                        "status": {"name": "To Do"},
                    },
                }
                for row in created
            ]
            return Resp(200, json.dumps({"issues": issues, "isLast": True}).encode())
        if method == "POST" and url.endswith("/rest/api/3/issue"):
            payload = json.loads(request.data.decode("utf-8"))
            fields = payload["fields"]
            assert str(fields["summary"]).startswith("[SAP] ")
            labels = list(fields["labels"])
            assert "meridian-demo" in labels
            assert "meridian-demo-src-sap" in labels
            assert any(item.startswith("meridian-demo-sap-idx-") for item in labels)
            key = f"MER-{len(created) + 1}"
            created.append({"key": key, "labels": labels})
            return Resp(201, json.dumps({"key": key, "id": "1"}).encode())
        if method == "POST" and "/comment" in url:
            return Resp(201, b"{}")
        if method == "DELETE":
            deleted.append(url)
            return Resp(204, b"")
        raise AssertionError(f"unexpected {method} {url}")

    monkeypatch.setattr("agent.demo_data.adapters.jira.urllib.request.urlopen", fake_open)
    result = route("create 2 sap tickets")
    assert result["metrics"]["live_jira"] is True
    assert result["metrics"]["created"] == 2
    assert result["metrics"]["verdict"] == "PASS"
    assert "sap-jira-live" in result["answer"]
    assert "unit-test-secret" not in result["answer"]
    assert len(created) == 2

    reset = route("reset Meridian demo")
    assert reset["metrics"]["verdict"] == "PASS"
    assert len(deleted) == 2


def test_live_jira_http_error_is_fail_without_token(demo_store, monkeypatch) -> None:
    monkeypatch.setenv("JIRA_BASE_URL", "https://example.invalid")
    monkeypatch.setenv("JIRA_EMAIL", "demo@example.invalid")
    monkeypatch.setenv("JIRA_API_" + "TOKEN", "unit-test-secret")

    def boom(request, timeout=0):
        from email.message import EmailMessage

        headers = EmailMessage()
        headers["Content-Type"] = "application/json"
        raise urllib.error.HTTPError(
            request.get_full_url(),
            401,
            "Unauthorized",
            headers,
            io.BytesIO(b'{"errorMessages":["auth"]}'),
        )

    monkeypatch.setattr("agent.demo_data.adapters.jira.urllib.request.urlopen", boom)
    result = route("create 1 Jira-like cases")
    assert result["metrics"]["verdict"] == "FAIL"
    assert "401" in result["answer"]
    assert "unit-test-secret" not in result["answer"]
    assert "Token not shown" in result["answer"]


def test_no_paid_llm_imports() -> None:
    banned = ("openai", "anthropic", "bedrock", "litellm", "langchain")
    files = list((ROOT / "agent/demo_data").rglob("*.py"))
    files.append(ROOT / "agent/demo_data/templates/cases.json")
    for path in files:
        text = path.read_text(encoding="utf-8").lower()
        for name in banned:
            assert name not in text, path


def test_no_bmc_names_in_demo_data() -> None:
    for path in (ROOT / "agent/demo_data").rglob("*"):
        if not path.is_file() or path.suffix not in {".py", ".md", ".json"}:
            continue
        text = path.read_text(encoding="utf-8").lower()
        assert "bmc" not in text
        assert "beacon" not in text
        assert "gaussiq.html" not in text


def test_demo_data_package_has_no_playwright() -> None:
    for path in (ROOT / "agent/demo_data").rglob("*.py"):
        text = path.read_text(encoding="utf-8").lower()
        assert "playwright" not in text or "does not run" in text


def test_cli_demo_data_agent(demo_store) -> None:
    result = demo_route(CHAT_CREATE_100)
    assert result["metrics"]["verdict"] == "PASS"
    assert result["metrics"]["created"] == 100
    assert result["answer"].startswith("PASS")


def test_parse_mixed_sap_jira_salesforce() -> None:
    spec = parse_request(">20 sap /jira/ salesforce cases creation")
    assert spec["adapter"] == "mixed"
    assert spec["count"] == 60
    assert [row["adapter"] for row in spec["batches"]] == ["sap", "jira", "salesforce"]
    assert all(row["count"] == 20 for row in spec["batches"])


def test_parse_jira_extras_subset_and_p0() -> None:
    rich = parse_request(
        ">100 jira cases with logs , crm , images , and evidances must be there for 30 cases out of this"
    )
    assert rich["count"] == 100
    assert rich["extras_count"] == 30
    assert "evidence" in rich["extras"]
    assert "log" in rich["extras"]
    p0 = parse_request(">create 35 jira cases with P0 status")
    assert p0["count"] == 35
    assert p0["priority"] == "Highest"
    assert p0["batches"][0]["priority"] == "Highest"


def test_parse_sap_open_closed_evidence() -> None:
    spec = parse_request(
        ">create 30 sap cases in open state , 20 sap closed , out of close 5 cases are evidance for 9 open cases"
    )
    batch = spec["batches"][0]
    assert batch["adapter"] == "sap"
    assert batch["open_count"] == 30
    assert batch["closed_count"] == 20
    assert batch["count"] == 50
    assert batch["evidence_closed"] == 5
    assert batch["evidence_open"] == 9


def test_mixed_create_writes_three_adapters(demo_store) -> None:
    result = demo_route("20 sap /jira/ salesforce cases creation")
    assert result["metrics"]["verdict"] == "PASS"
    assert result["metrics"]["created"] == 60
    assert len(load_json(demo_store / "sap_incidents.json")) == 20
    assert len(load_json(demo_store / "jira_cases.json")) == 20
    assert len(load_json(demo_store / "salesforce_cases.json")) == 20


def test_jira_p0_and_subset_evidence(demo_store) -> None:
    result = demo_route("create 35 jira cases with P0 status")
    assert result["metrics"]["verdict"] == "PASS"
    rows = load_json(demo_store / "jira_cases.json")
    assert len(rows) == 35
    assert all(row["fields"]["priority"]["name"] == "Highest" for row in rows)
    assert "p0" in rows[0]["fields"]["labels"]

    demo_store.joinpath("jira_cases.json").write_text("[]\n", encoding="utf-8")
    rich = demo_route(
        "100 jira cases with logs, crm, images, and evidances must be there for 30 cases out of this"
    )
    assert rich["metrics"]["created"] == 100
    rows = load_json(demo_store / "jira_cases.json")
    with_png = [row for row in rows if row["fields"].get("attachment")]
    assert len(with_png) == 30
    assert any(
        "Evidence pack" in item["body"] for item in with_png[0]["fields"]["comment"]["comments"]
    )


def test_sap_open_closed_evidence_links(demo_store) -> None:
    result = demo_route(
        "create 30 sap cases in open state, 20 sap closed, out of close 5 cases are evidance for 9 open cases"
    )
    assert result["metrics"]["verdict"] == "PASS"
    rows = load_json(demo_store / "sap_incidents.json")
    assert len(rows) == 50
    open_rows = [row for row in rows if row["UserStatus"] == "Open"]
    closed_rows = [row for row in rows if row["UserStatus"] == "Completed"]
    assert len(open_rows) == 30
    assert len(closed_rows) == 20
    evidenced = [row for row in closed_rows if row.get("evidence_for")]
    assert len(evidenced) == 5
    linked_open = {idx for row in evidenced for idx in row["evidence_for"]}
    assert len(linked_open) == 9
    assert any(row.get("evidence_from") for row in open_rows)


def test_servicenow_and_zendesk_fixtures(demo_store) -> None:
    snow = demo_route("create 12 servicenow incidents")
    assert snow["metrics"]["created"] == 12
    assert "servicenow-fixture" in snow["answer"]
    incidents = load_json(demo_store / "servicenow_incidents.json")
    assert incidents[0]["number"].startswith("INC")

    zd = demo_route("make 8 zendesk tickets with comments")
    assert zd["metrics"]["created"] == 8
    tickets = load_json(demo_store / "zendesk_tickets.json")
    assert tickets[0]["status"] in {"open", "pending", "closed"}
    assert tickets[0]["comments"]


def test_ticket_preview_shape() -> None:
    from agent.demo_data.preview import ticket_key, tickets_from_cases

    cases = generate_cases(
        9,
        ["comments"],
        extras_count=9,
        open_count=4,
        closed_count=5,
        evidence_closed=5,
        evidence_open=4,
    )
    salesforce = tickets_from_cases("salesforce", cases)
    assert salesforce[0]["key"] == ticket_key("salesforce", 1)
    assert salesforce[0]["key"] == "00001001"
    assert salesforce[0]["fields"][0]["label"] == "Record type"
    sap = tickets_from_cases("sap", cases)
    assert sap[0]["key"].startswith("SR-")
    assert sap[0]["fields"][0]["label"] == "Processing type"
    jira = tickets_from_cases("jira", cases)
    assert jira[0]["key"] == "MER-DEMO-1"
    assert jira[0]["fields"][0] == {"label": "Issue type", "value": "Task"}
    snow = tickets_from_cases("servicenow", cases)
    assert snow[0]["key"].startswith("INC")
    zendesk = tickets_from_cases("zendesk", cases)
    assert zendesk[0]["fields"][0]["label"] == "Channel"
    assert any(item["links"] for item in sap)


def test_create_without_jira_returns_native_tickets(demo_store) -> None:
    result = demo_route("create 8 salesforce cases with comments, CRM")
    assert result["metrics"]["verdict"] == "PASS"
    tickets = result.get("tickets") or []
    assert len(tickets) == 8
    assert tickets[0]["adapter"] == "salesforce"
    assert tickets[0]["fields"][0]["label"] == "Record type"
    mixed = demo_route("20 sap / jira / salesforce cases creation")
    adapters = {item["adapter"] for item in mixed["tickets"]}
    assert adapters == {"sap", "jira", "salesforce"}
    assert "native-looking tickets" in mixed["answer"]
