from __future__ import annotations

import pytest

pytestmark = pytest.mark.ui


def pytest_configure(config: pytest.Config) -> None:
    config.addinivalue_line("markers", "ui: Meridian UI catalog Playwright paths")
    config.addinivalue_line("markers", "smoke: catalog smoke")


def pytest_runtest_setup(item: pytest.Item) -> None:
    try:
        import allure
    except ImportError:
        return
    allure.dynamic.suite("ui-catalog")
    allure.dynamic.feature("Meridian UI catalog")
