"""Run Meridian UI checks from the catalog. No guessed clicks. No model."""

from __future__ import annotations

import json
import os
import socket
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

from agent.meridian import LAB_NOTE, base_url as meridian_base_url

CATALOG_PATH = Path(__file__).resolve().parent / "kb" / "ui-catalog.json"
COST_NOTE = (
    "Cost: catalog locators + Playwright (or a GET fallback). "
    "No paid language model wrote these steps."
)
_NO_CACHE = {
    "User-Agent": "HybridQualityAgent-ui-catalog",
    "Cache-Control": "no-cache, no-store, must-revalidate",
    "Pragma": "no-cache",
}


def load_catalog() -> dict[str, Any]:
    return json.loads(CATALOG_PATH.read_text(encoding="utf-8"))


def screens() -> list[dict[str, Any]]:
    return list(load_catalog().get("screens") or [])


def get_screen(screen_id: str) -> dict[str, Any] | None:
    for row in screens():
        if row.get("id") == screen_id:
            return row
    return None


def catalog_base_url() -> str:
    return meridian_base_url()


def _blob(question: str) -> str:
    return " ".join((question or "").lower().split())


def match_screen(question: str, *, intent: str = "check") -> dict[str, Any]:
    catalog = load_catalog()
    blob = _blob(question)
    ranked: list[tuple[int, dict[str, Any]]] = []
    for row in catalog.get("screens") or []:
        score = 0
        goal = str(row.get("goal") or "").lower()
        if goal and goal in blob:
            score += 8
        for kw in row.get("keywords") or []:
            if kw.lower() in blob:
                score += 4
        if intent == "check" and "alert" in blob and row.get("id") == catalog.get("default_screen"):
            score += 3
        if intent == "howto" and "alert" in blob and row.get("id") == catalog.get("default_screen"):
            score += 3
        if score:
            ranked.append((score, row))
    if not ranked:
        default = get_screen(str(catalog.get("default_screen") or ""))
        if default is not None:
            return default
        rows = catalog.get("screens") or []
        return rows[0] if rows else {}
    ranked.sort(key=lambda pair: pair[0], reverse=True)
    return ranked[0][1]


def describe_steps(screen: dict[str, Any]) -> list[str]:
    lines = []
    for index, step in enumerate(screen.get("steps") or [], start=1):
        action = step.get("action")
        if action == "goto":
            detail = f"open {step.get('url')}"
        elif action == "expect_text":
            detail = f"expect visible text `{step.get('text')}`"
        elif action == "expect_locator":
            detail = f"expect locator `{step.get('css')}`"
        elif action == "expect_absent":
            detail = f"expect absent `{step.get('css') or step.get('text')}`"
        elif action == "click":
            detail = f"click `{step.get('text') or step.get('css')}`"
        else:
            detail = json.dumps(step)
        note = step.get("note")
        extra = f" — {note}" if note else ""
        lines.append(f"{index}. {detail}{extra}")
    return lines


def _fetch(path: str, accept: str) -> tuple[int, str]:
    url = catalog_base_url() + path
    headers = dict(_NO_CACHE)
    headers["Accept"] = accept
    request = urllib.request.Request(url, method="GET", headers=headers)
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            raw = response.read()
            status = int(getattr(response, "status", 0) or response.getcode() or 0)
            return status, raw.decode("utf-8", errors="replace")
    except urllib.error.HTTPError as exc:
        raw = exc.read() if getattr(exc, "fp", None) else b""
        return int(exc.code), raw.decode("utf-8", errors="replace")
    except (urllib.error.URLError, TimeoutError, socket.timeout) as exc:
        raise RuntimeError(
            f"The Meridian desk is not reachable at {catalog_base_url()} ({exc})."
        ) from exc


def run_api_fallback(screen: dict[str, Any]) -> dict[str, Any]:
    fallback = screen.get("api_fallback") or {}
    path = str(fallback.get("path") or "/")
    accept = str(fallback.get("accept") or "text/html")
    try:
        status, body = _fetch(path, accept)
    except RuntimeError as exc:
        return {
            "ok": False,
            "mode": "api_fallback",
            "error": "desk_down",
            "detail": str(exc),
            "path": path,
        }
    missing = [
        token
        for token in fallback.get("must_contain") or []
        if token.lower() not in body.lower()
    ]
    unexpected = [
        token
        for token in fallback.get("must_not_contain") or []
        if token.lower() in body.lower()
    ]
    ok = not missing and not unexpected
    if fallback.get("must_contain") and status >= 400 and accept.startswith("application/json"):
        # 401 JSON from the hosted gate is a live product read.
        ok = not missing and not unexpected
    return {
        "ok": ok,
        "mode": "api_fallback",
        "status": status,
        "path": path,
        "missing": missing,
        "unexpected": unexpected,
        "url": catalog_base_url() + path,
    }


def playwright_enabled() -> bool:
    if os.environ.get("HYBRID_UI_PLAYWRIGHT", "1").strip() == "0":
        return False
    try:
        import playwright  # noqa: F401
    except ImportError:
        return False
    return True


def _locator(page: Any, step: dict[str, Any]) -> Any:
    css = step.get("css")
    text = step.get("text")
    role = step.get("role")
    if role and text:
        return page.get_by_role(role, name=text)
    if css:
        return page.locator(css).first
    if text:
        return page.get_by_text(text).first
    raise RuntimeError("Catalog step is missing css, text, or role.")


def run_playwright(screen: dict[str, Any]) -> dict[str, Any]:
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        return {
            "ok": False,
            "mode": "playwright",
            "error": "playwright_missing",
            "detail": "Playwright is not installed in this environment.",
        }

    base = catalog_base_url()
    steps_ok: list[str] = []
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True)
            page = browser.new_page()
            page.set_default_timeout(15_000)
            try:
                for step in screen.get("steps") or []:
                    action = step.get("action")
                    if action == "goto":
                        path = str(step.get("url") or "/")
                        if not path.startswith("/"):
                            path = "/" + path
                        url = base + path
                        page.goto(url, wait_until="domcontentloaded")
                        steps_ok.append(f"goto {url}")
                    elif action == "expect_text":
                        loc = page.get_by_text(str(step.get("text")))
                        loc.first.wait_for(state="visible")
                        steps_ok.append(f"text {step.get('text')}")
                    elif action == "expect_locator":
                        loc = _locator(page, step)
                        loc.wait_for(state="visible")
                        steps_ok.append(f"locator {step.get('css')}")
                    elif action == "expect_absent":
                        loc = page.locator(str(step.get("css")))
                        if loc.count() > 0:
                            raise RuntimeError(f"Expected absent {step.get('css')}, found {loc.count()}")
                        steps_ok.append(f"absent {step.get('css')}")
                    elif action == "click":
                        _locator(page, step).click()
                        steps_ok.append(f"click {step.get('text') or step.get('css')}")
                    else:
                        raise RuntimeError(f"Unknown catalog action {action!r}")
            finally:
                browser.close()
    except Exception as exc:
        return {
            "ok": False,
            "mode": "playwright",
            "error": "playwright_failed",
            "detail": str(exc),
            "completed": steps_ok,
        }
    return {"ok": True, "mode": "playwright", "completed": steps_ok}


def run_screen(screen: dict[str, Any] | str, *, use_playwright: bool | None = None) -> dict[str, Any]:
    if isinstance(screen, str):
        row = get_screen(screen)
        if row is None:
            return {"ok": False, "error": "unknown_screen", "screen_id": screen}
        screen = row
    want_pw = playwright_enabled() if use_playwright is None else use_playwright
    if want_pw:
        result = run_playwright(screen)
        if result.get("ok"):
            return {**result, "screen_id": screen.get("id"), "goal": screen.get("goal")}
        fallback = run_api_fallback(screen)
        return {
            "ok": fallback.get("ok", False),
            "screen_id": screen.get("id"),
            "goal": screen.get("goal"),
            "mode": "playwright_then_fallback" if fallback.get("ok") else result.get("mode"),
            "playwright": result,
            "fallback": fallback,
            "error": None if fallback.get("ok") else (result.get("error") or fallback.get("error")),
            "detail": None if fallback.get("ok") else (result.get("detail") or fallback.get("detail")),
        }
    fallback = run_api_fallback(screen)
    return {
        **fallback,
        "screen_id": screen.get("id"),
        "goal": screen.get("goal"),
    }


def _format_howto(screen: dict[str, Any]) -> str:
    steps = describe_steps(screen)
    lines = [
        f"How to get to `{screen.get('goal')}` on {screen.get('screen')} "
        f"(catalog `{screen.get('id')}`, not guessed clicks):",
        *steps,
        f"Expected: {screen.get('expected')}",
        str(screen.get("honesty") or load_catalog().get("honesty")),
        COST_NOTE,
        "Ruled out: a language model inventing locators.",
        "Not the cause: DataHub incident alerts — this path is the Meridian desk catalog.",
        LAB_NOTE,
    ]
    return "\n".join(lines)


def _format_check(screen: dict[str, Any], result: dict[str, Any]) -> str:
    ok = bool(result.get("ok"))
    headline = "pass" if ok else "fail"
    honesty = str(screen.get("honesty") or load_catalog().get("honesty"))
    mode = result.get("mode") or "unknown"
    lines = [
        headline,
        f"Catalog `{screen.get('id')}` goal `{screen.get('goal')}` via {mode}.",
        f"Expected: {screen.get('expected')}",
        honesty,
    ]
    completed = result.get("completed") or (result.get("playwright") or {}).get("completed") or []
    if completed:
        lines.append("Steps run:")
        for item in completed:
            lines.append(f"- {item}")
    else:
        lines.append("Ordered catalog steps:")
        lines.extend(f"- {item}" for item in describe_steps(screen))
    fallback = result.get("fallback") or (result if result.get("mode") == "api_fallback" else None)
    if fallback:
        status = fallback.get("status")
        path = fallback.get("path")
        lines.append(f"API fallback GET {path} → {status}.")
        if fallback.get("missing"):
            lines.append("Missing in fallback body: " + ", ".join(fallback["missing"]))
        if fallback.get("unexpected"):
            lines.append("Unexpected in fallback body: " + ", ".join(fallback["unexpected"]))
    if result.get("playwright") and not result["playwright"].get("ok"):
        lines.append(
            "Playwright did not finish ("
            + str(result["playwright"].get("error"))
            + "). Used the catalog API fallback instead of guessed clicks."
        )
    if not ok:
        lines.append(f"Detail: {result.get('detail') or result.get('error') or 'check failed'}")
        lines.append("Ruled out: guessed clicks. The handler only runs catalog steps.")
        if result.get("error") == "desk_down":
            lines.append(
                "Not the cause: a toast we invented. The desk was not reachable, "
                "so the catalog API fallback could not read the attention banner."
            )
        else:
            lines.append(
                "Not the cause: a paid model missing the locator. "
                "The banner copy and triangle icon are in agent/kb/ui-catalog.json."
            )
    lines.append(COST_NOTE)
    lines.append(LAB_NOTE)
    return "\n".join(lines)


def handle(question: str, intent: str) -> dict[str, Any]:
    screen = match_screen(question, intent=intent)
    if not screen:
        answer = (
            "No UI catalog screen matched that question. "
            "I will not guess clicks. Try: check alert is present on Meridian, "
            "or how do I get to that alert. "
            f"{LAB_NOTE}"
        )
        return {
            "question": question,
            "route": f"ui_catalog_{intent}",
            "source": f"handler:ui_catalog_{intent}",
            "tools": ["kb:agent/kb/ui-catalog.json"],
            "answer": answer,
            "metrics": {"ok": False, "matched": False},
            "citations": ["agent/kb/ui-catalog.json"],
            "ui": "ui_catalog",
            "caveat": "Keyword/rule router. UI steps come from the catalog, not a model.",
        }

    if intent == "howto":
        result = {
            "ok": True,
            "mode": "catalog_steps",
            "screen_id": screen.get("id"),
            "goal": screen.get("goal"),
        }
        answer = _format_howto(screen)
    else:
        result = run_screen(screen)
        answer = _format_check(screen, result)

    return {
        "question": question,
        "route": f"ui_catalog_{intent}",
        "source": f"handler:ui_catalog_{intent}",
        "tools": [
            "kb:agent/kb/ui-catalog.json",
            f"ui_catalog:{screen.get('id')}",
        ],
        "answer": answer,
        "metrics": {
            "ok": bool(result.get("ok")),
            "screen_id": screen.get("id"),
            "goal": screen.get("goal"),
            "mode": result.get("mode"),
            "honesty": screen.get("honesty"),
            "playwright": bool((result.get("playwright") or {}).get("ok"))
            if result.get("playwright")
            else result.get("mode") == "playwright" and result.get("ok"),
        },
        "citations": ["agent/kb/ui-catalog.json"],
        "ui": "ui_catalog",
        "catalog": {
            "id": screen.get("id"),
            "goal": screen.get("goal"),
            "steps": describe_steps(screen),
            "run": result,
        },
        "caveat": (
            "Keyword/rule router. Playwright follows agent/kb/ui-catalog.json. "
            "A model does not pick locators. "
            f"{LAB_NOTE}"
        ),
    }
