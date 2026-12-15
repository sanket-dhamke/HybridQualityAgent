"""Playwright runs catalog steps only. Never mix this module into API tests."""

from __future__ import annotations

import pytest

from agent.ui_catalog import load_catalog, playwright_enabled, run_screen

pytestmark = [pytest.mark.ui, pytest.mark.smoke]

SCREENS = [row["id"] for row in load_catalog()["screens"]]


@pytest.fixture(scope="session")
def playwright_ready() -> None:
    pytest.importorskip("playwright.sync_api")
    if not playwright_enabled():
        pytest.skip("HYBRID_UI_PLAYWRIGHT=0")


@pytest.mark.parametrize("screen_id", SCREENS)
def test_catalog_screen_playwright(screen_id: str, playwright_ready: None) -> None:
    result = run_screen(screen_id, use_playwright=True)
    if result.get("error") == "desk_down":
        pytest.skip(str(result.get("detail") or "Meridian desk not reachable"))
    if (result.get("playwright") or {}).get("error") == "playwright_missing":
        pytest.skip("Playwright is not installed in this environment")
    assert result.get("ok") is True, result
    assert result.get("screen_id") == screen_id


def test_attention_banner_is_the_catalog_alert(playwright_ready: None) -> None:
    result = run_screen("attention_banner", use_playwright=True)
    if result.get("error") == "desk_down":
        pytest.skip("Meridian desk not reachable")
    assert result.get("ok") is True, result
    assert result.get("goal") == "alert present"
