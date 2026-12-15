# Meridian UI catalog tests

Separate Playwright tree. Do not run these with the API pytest suite.

```bash
cd ui
pip install -r requirements.txt
playwright install chromium
pytest
# Allure for this suite only:
pytest --alluredir=../reports/allure-ui-catalog
```

From the repo root, `pytest` uses `testpaths = tests` and skips this folder.

Host: `MERIDIAN_BASE_URL` (default `https://meridian-4b89.apps.grok.bot`).
