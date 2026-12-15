"""API-tree conftest. Do not import Playwright here."""

from __future__ import annotations

import pytest


def pytest_runtest_setup(item: pytest.Item) -> None:
    try:
        import allure
    except ImportError:
        return
    name = item.path.name if hasattr(item, "path") else str(item.fspath)
    if "test_ui_catalog" in name:
        allure.dynamic.suite("ui-catalog-routes")
    elif "test_meridian" in name:
        allure.dynamic.suite("meridian")
    else:
        allure.dynamic.suite("api")
