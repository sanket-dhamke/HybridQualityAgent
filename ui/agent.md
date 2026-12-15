# UI catalog tree

Playwright lives here only. The API pytest tree (`tests/` at the repo root) never imports Playwright and never collects these files.

- Catalog: `../agent/kb/ui-catalog.json`
- Runner: `../agent/ui_catalog.py` (handlers use the same steps)
- Tests: `ui/tests`
- Config: `ui/pytest.ini`

Chat “check alert is present on Meridian” runs this catalog. Locators are not guessed and are not written by a language model.

Personal Meridian lab — not affiliated with GaussIQ. Dummy tenant.
