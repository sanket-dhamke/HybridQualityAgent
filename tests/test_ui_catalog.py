"""UI catalog routing and fallback — no Playwright import in the API tree."""

from __future__ import annotations

import ast
import json
from pathlib import Path

import pytest

from agent import ui_catalog
from agent.router import route

pytestmark = pytest.mark.smoke

ROOT = Path(__file__).resolve().parents[1]
CATALOG = json.loads((ROOT / "agent" / "kb" / "ui-catalog.json").read_text(encoding="utf-8"))


def _html_ok(_path: str, _accept: str) -> tuple[int, str]:
    return 200, "2 cases need attention now lucide-alert-triangle Open cases Reset demo Live Jira tickets"


def test_catalog_has_alert_goal_and_fallbacks() -> None:
    ids = [row["id"] for row in CATALOG["screens"]]
    assert "attention_banner" in ids
    assert CATALOG["default_screen"] == "attention_banner"
    for row in CATALOG["screens"]:
        assert row["screen"]
        assert row["goal"]
        assert row["steps"]
        assert row["locators"]
        assert row["expected"]
        assert row["api_fallback"]["path"]
        assert row["steps"][0]["action"] == "goto"


def test_check_alert_routes_to_catalog_not_datahub(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("HYBRID_UI_PLAYWRIGHT", "0")
    monkeypatch.setattr(ui_catalog, "_fetch", _html_ok)
    result = route("check alert is present on Meridian")
    assert result["route"] == "ui_catalog_check"
    assert result["source"] == "handler:ui_catalog_check"
    assert result["source_label"] == "UI catalog · Playwright steps"
    assert result["metrics"]["screen_id"] == "attention_banner"
    assert result["metrics"]["goal"] == "alert present"
    assert result["answer"].startswith("pass")
    assert "demo alert from catalog" in result["answer"]
    assert "not a toast" in result["answer"]
    assert "No paid language model" in result["answer"]


def test_howto_lists_catalog_steps_without_guessing(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("HYBRID_UI_PLAYWRIGHT", "0")
    result = route("how do I get to that alert")
    assert result["route"] == "ui_catalog_howto"
    assert result["metrics"]["screen_id"] == "attention_banner"
    assert "1. open /" in result["answer"]
    assert "attention now" in result["answer"]
    assert "lucide-alert-triangle" in result["answer"]
    assert "not guessed clicks" in result["answer"]
    assert result["answer"].startswith("How to get to")


def test_datahub_alerts_still_use_incidents_api() -> None:
    result = route("How many alerts are in DataHub?")
    assert result["source"] == "handler:execute_api:graphql.listIncidents"
    assert result["metrics"]["open"] == 3


def test_check_ui_sanity_is_not_stolen() -> None:
    result = route("Check UI sanity")
    assert result["route"] == "run_suite"
    assert result["metrics"]["layer"] == "ui"


def test_toast_question_uses_toast_absent_screen(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("HYBRID_UI_PLAYWRIGHT", "0")

    def fetch(path: str, accept: str) -> tuple[int, str]:
        return 200, "attention now lucide-alert-triangle"

    monkeypatch.setattr(ui_catalog, "_fetch", fetch)
    result = route("is there a toast")
    assert result["metrics"]["screen_id"] == "toast_absent"
    assert result["answer"].startswith("pass")
    assert "do not invent" in result["answer"].lower() or "no toast" in result["answer"].lower()


def test_fallback_when_ui_marker_missing(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("HYBRID_UI_PLAYWRIGHT", "0")

    def fetch(path: str, accept: str) -> tuple[int, str]:
        return 200, "Meridian desk with no banner"

    monkeypatch.setattr(ui_catalog, "_fetch", fetch)
    result = route("check alert is present on Meridian")
    assert result["answer"].startswith("fail")
    assert result["metrics"]["ok"] is False
    assert "Ruled out: guessed clicks" in result["answer"]
    assert "Not the cause" in result["answer"]


def test_api_tests_do_not_import_playwright_at_module_level() -> None:
    tree = ast.parse(Path(ui_catalog.__file__).read_text(encoding="utf-8"))
    top = [
        node
        for node in tree.body
        if isinstance(node, (ast.Import, ast.ImportFrom))
    ]
    names: list[str] = []
    for node in top:
        if isinstance(node, ast.Import):
            names.extend(alias.name for alias in node.names)
        else:
            names.append(node.module or "")
    assert all("playwright" not in name for name in names)
