# UI catalog skills

- Read `agent/kb/ui-catalog.json` before clicking.
- Run Playwright from catalog steps only.
- If the UI is down, use the screen’s `api_fallback`.
- Do not mix these tests into `tests/` (API).
- Allure: `pytest --alluredir=../reports/allure-ui-catalog` from this folder.
- The Meridian “alert” is the attention banner. Say **demo alert from catalog**. There is no toast on the hosted desk.
