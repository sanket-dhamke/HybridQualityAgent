"""Jira adapter: live REST when JIRA_* is set, else Jira-shaped fixtures on disk.

Never logs or writes the API token. Labeled `meridian-demo` records only.
"""

from __future__ import annotations

import base64
import json
import os
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

from agent.demo_data.factory import CLOSED_STATUSES, DEMO_LABEL, GeneratedCase, is_open
from agent.demo_data.store import load_json, save_json, store_dir

TIMEOUT_SEC = 20.0


def _token() -> str:
    return os.environ.get("JIRA_API_" + "TOKEN", "").strip()


def jira_live_configured() -> bool:
    return bool(
        os.environ.get("JIRA_BASE_URL", "").strip()
        and os.environ.get("JIRA_EMAIL", "").strip()
        and _token()
    )


def _base_url() -> str:
    return os.environ.get("JIRA_BASE_URL", "").strip().rstrip("/")


def _project_key() -> str:
    return os.environ.get("JIRA_PROJECT_KEY", "MER").strip() or "MER"


def _issue_type() -> str:
    return os.environ.get("JIRA_ISSUE_TYPE", "Task").strip() or "Task"


def _adf(text: str) -> dict[str, Any]:
    return {
        "type": "doc",
        "version": 1,
        "content": [
            {
                "type": "paragraph",
                "content": [{"type": "text", "text": text or " "}],
            }
        ],
    }


class JiraAdapter:
    name = "jira"

    def __init__(self, store_path: str | Path | None = None) -> None:
        self.store_path = store_dir(store_path)
        self.file = self.store_path / "jira_cases.json"

    @property
    def mode(self) -> str:
        return "jira-live" if jira_live_configured() else "jira-fixture"

    def _rows(self) -> list[dict[str, Any]]:
        return load_json(self.file)

    def counts(self) -> dict[str, int]:
        rows = self.list_labeled()
        open_n = sum(1 for row in rows if is_open(self._status(row)))
        return {"total": len(rows), "open": open_n, "closed": len(rows) - open_n}

    def list_labeled(self) -> list[dict[str, Any]]:
        if jira_live_configured():
            return self._live_search()
        return [row for row in self._rows() if DEMO_LABEL in self._labels(row)]

    def reset_labeled(self) -> dict[str, Any]:
        if jira_live_configured():
            return self._live_reset(source="jira")
        kept = [row for row in self._rows() if DEMO_LABEL not in self._labels(row)]
        deleted = len(self._rows()) - len(kept)
        save_json(self.file, kept)
        self._clear_demo_images()
        return {"deleted": deleted, "remaining_labeled": 0, "mode": self.mode}

    def ensure(self, cases: list[GeneratedCase], *, replace: bool = False) -> dict[str, Any]:
        if replace:
            self.reset_labeled()
        if jira_live_configured():
            return self.ensure_from_source(cases, "jira")
        return self._fixture_ensure(cases)

    def ensure_from_source(self, cases: list[GeneratedCase], source: str) -> dict[str, Any]:
        return self._live_ensure(cases, source=source)

    def reset_source(self, source: str) -> dict[str, Any]:
        return self._live_reset(source=source)

    def _labels(self, row: dict[str, Any]) -> list[str]:
        fields = row.get("fields") if isinstance(row.get("fields"), dict) else {}
        labels = row.get("labels") or fields.get("labels") or []
        return [str(item) for item in labels]

    def _status(self, row: dict[str, Any]) -> str:
        fields = row.get("fields") if isinstance(row.get("fields"), dict) else {}
        status = row.get("status") or fields.get("status")
        if isinstance(status, dict):
            return str(status.get("name") or "")
        return str(status or "")

    def _fixture_ensure(self, cases: list[GeneratedCase]) -> dict[str, Any]:
        rows = self._rows()
        by_idx = {
            self._demo_index(row): row
            for row in rows
            if DEMO_LABEL in self._labels(row) and self._demo_index(row)
        }
        created = 0
        skipped = 0
        for case in cases:
            if case.index in by_idx:
                skipped += 1
                continue
            rows.append(self._to_jira_fixture(case))
            if case.image_png and case.image_name:
                (self.store_path / "images" / case.image_name).write_bytes(case.image_png)
            created += 1
        save_json(self.file, rows)
        counts = self.counts()
        return {
            "created": created,
            "skipped": skipped,
            "failed": 0,
            "mode": self.mode,
            **counts,
        }

    def _demo_index(self, row: dict[str, Any]) -> int | None:
        return self._index_for(row, "jira")

    def _source_of(self, row: dict[str, Any]) -> str:
        prefix = f"{DEMO_LABEL}-src-"
        for label in self._labels(row):
            if label.startswith(prefix):
                return label[len(prefix) :]
        return "jira"

    def _index_for(self, row: dict[str, Any], source: str) -> int | None:
        prefix = f"{DEMO_LABEL}-idx-" if source == "jira" else f"{DEMO_LABEL}-{source}-idx-"
        for label in self._labels(row):
            if label.startswith(prefix):
                try:
                    return int(label[len(prefix) :])
                except ValueError:
                    return None
        if source == "jira":
            raw = row.get("demo_index")
            return int(raw) if raw else None
        return None

    def _to_jira_fixture(self, case: GeneratedCase) -> dict[str, Any]:
        comments = [
            {"author": {"displayName": item["author"]}, "body": item["body"]}
            for item in case.comments
        ]
        if case.log_text:
            comments.append(
                {
                    "author": {"displayName": case.reporter},
                    "body": "[work log]\n" + case.log_text,
                }
            )
        attachments = []
        if case.image_name:
            attachments.append(
                {
                    "filename": case.image_name,
                    "mimeType": "image/png",
                    "path": str(self.store_path / "images" / case.image_name),
                }
            )
        return {
            "key": f"MER-DEMO-{case.index}",
            "id": str(10000 + case.index),
            "demo_index": case.index,
            "labels": list(case.labels),
            "fields": {
                "summary": case.summary,
                "description": case.description,
                "status": {"name": case.status},
                "priority": {"name": case.priority},
                "assignee": {"displayName": case.assignee} if case.assignee else None,
                "reporter": {"displayName": case.reporter},
                "labels": list(case.labels),
                "comment": {"comments": comments},
                "attachment": attachments,
                "customfield_crm": case.crm,
            },
        }

    def _clear_demo_images(self) -> None:
        image_dir = self.store_path / "images"
        if not image_dir.exists():
            return
        for path in image_dir.glob("meridian-demo-*.png"):
            path.unlink()

    def _auth_headers(self, extra: dict[str, str] | None = None) -> dict[str, str]:
        raw = f"{os.environ.get('JIRA_EMAIL', '').strip()}:{_token()}".encode("utf-8")
        headers = {
            "Authorization": "Basic " + base64.b64encode(raw).decode("ascii"),
            "Accept": "application/json",
            "User-Agent": "HybridQualityAgent-demo-data",
        }
        if extra:
            headers.update(extra)
        return headers

    def _live_request(
        self,
        method: str,
        path: str,
        *,
        payload: Any = None,
        extra_headers: dict[str, str] | None = None,
        raw_body: bytes | None = None,
        content_type: str | None = None,
    ) -> tuple[int, Any]:
        url = _base_url() + path
        headers = self._auth_headers(extra_headers)
        data = raw_body
        if payload is not None:
            data = json.dumps(payload).encode("utf-8")
            headers["Content-Type"] = "application/json"
        elif content_type:
            headers["Content-Type"] = content_type
        request = urllib.request.Request(url, data=data, method=method, headers=headers)
        try:
            with urllib.request.urlopen(request, timeout=TIMEOUT_SEC) as response:
                body = response.read()
                status = int(getattr(response, "status", 0) or response.getcode() or 0)
        except urllib.error.HTTPError as exc:
            body = exc.read() if getattr(exc, "fp", None) else b""
            status = int(exc.code)
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            raise RuntimeError(f"Jira is not reachable ({exc.__class__.__name__}). Token not shown.") from None
        parsed: Any = {}
        if body:
            try:
                parsed = json.loads(body.decode("utf-8"))
            except (UnicodeDecodeError, json.JSONDecodeError):
                parsed = {"raw": "non-json"}
        return status, parsed

    def _live_search(self) -> list[dict[str, Any]]:
        issues: list[dict[str, Any]] = []
        jql = f'labels = "{DEMO_LABEL}" ORDER BY created ASC'
        next_page: str | None = None
        pages = 0
        while True:
            payload = {
                "jql": jql,
                "maxResults": 50,
                "fields": [
                    "summary",
                    "status",
                    "labels",
                    "assignee",
                    "reporter",
                    "comment",
                    "attachment",
                ],
            }
            if next_page:
                payload["nextPageToken"] = next_page
            status, response = self._live_request("POST", "/rest/api/3/search/jql", payload=payload)
            if status >= 400:
                raise RuntimeError(f"Jira search HTTP {status}. Token not shown.")
            batch = response.get("issues") if isinstance(response, dict) else None
            if not isinstance(batch, list):
                break
            issues.extend(row for row in batch if isinstance(row, dict))
            next_page = str(response.get("nextPageToken") or "") or None
            pages += 1
            if response.get("isLast") or not next_page or len(batch) == 0 or pages > 100:
                break
            if len(issues) > 5000:
                break
        return issues

    def _live_reset(self, source: str | None = None) -> dict[str, Any]:
        issues = self._live_search()
        if source:
            issues = [row for row in issues if self._source_of(row) == source]
        deleted = 0
        failed = 0
        for row in issues:
            key = str(row.get("key") or "").strip()
            if not key:
                continue
            status, _payload = self._live_request(
                "DELETE",
                "/rest/api/3/issue/" + urllib.parse.quote(key, safe="-") + "?deleteSubtasks=true",
            )
            if status in {204, 200, 404}:
                deleted += 1
            else:
                failed += 1
        remaining = 0 if failed == 0 else len(
            [row for row in self._live_search() if not source or self._source_of(row) == source]
        )
        mode = "jira-live" if not source or source == "jira" else f"{source}-jira-live"
        return {
            "deleted": deleted,
            "failed": failed,
            "remaining_labeled": remaining,
            "mode": mode,
        }

    def _live_ensure(self, cases: list[GeneratedCase], source: str = "jira") -> dict[str, Any]:
        existing: dict[int, dict[str, Any]] = {}
        for row in self._live_search():
            if self._source_of(row) != source:
                continue
            idx = self._index_for(row, source)
            if idx:
                existing[idx] = row
        created = 0
        skipped = 0
        failed = 0
        errors: list[str] = []
        keys: list[str] = []
        for case in cases:
            if case.index in existing:
                skipped += 1
                continue
            try:
                keys.append(self._live_create(case))
                created += 1
            except RuntimeError as exc:
                failed += 1
                errors.append(str(exc))
        rows = [row for row in self._live_search() if self._source_of(row) == source]
        open_n = sum(1 for row in rows if is_open(self._status(row)))
        mode = "jira-live" if source == "jira" else f"{source}-jira-live"
        return {
            "created": created,
            "skipped": skipped,
            "failed": failed,
            "errors": errors[:5],
            "mode": mode,
            "keys": keys,
            "total": len(rows),
            "open": open_n,
            "closed": len(rows) - open_n,
        }

    def _live_create(self, case: GeneratedCase) -> str:
        payload = {
            "fields": {
                "project": {"key": _project_key()},
                "summary": case.summary,
                "description": _adf(case.description),
                "issuetype": {"name": _issue_type()},
                "labels": list(case.labels),
                "priority": {"name": case.priority},
            }
        }
        status, body = self._live_request("POST", "/rest/api/3/issue", payload=payload)
        if status >= 400:
            raise RuntimeError(f"Jira create HTTP {status}. Token not shown.")
        key = str((body or {}).get("key") or "")
        if not key:
            raise RuntimeError("Jira create returned no key. Token not shown.")
        path = "/rest/api/3/issue/" + urllib.parse.quote(key, safe="-")
        for comment in case.comments:
            self._live_request(
                "POST",
                path + "/comment",
                payload={"body": _adf(comment["body"])},
            )
        if case.log_text:
            self._live_request(
                "POST",
                path + "/comment",
                payload={"body": _adf("[work log]\n" + case.log_text)},
            )
        if case.image_png and case.image_name:
            self._live_attach(key, case.image_name, case.image_png)
        if not case.open:
            self._live_close(key)
        return key

    def _live_close(self, key: str) -> None:
        path = "/rest/api/3/issue/" + urllib.parse.quote(key, safe="-") + "/transitions"
        status, body = self._live_request("GET", path)
        if status >= 400 or not isinstance(body, dict):
            return
        transitions = body.get("transitions") if isinstance(body.get("transitions"), list) else []
        match = None
        for row in transitions:
            if not isinstance(row, dict):
                continue
            name = str(row.get("name") or "").strip().lower()
            if name in CLOSED_STATUSES:
                match = str(row.get("id") or "")
                break
        if not match:
            return
        self._live_request("POST", path, payload={"transition": {"id": match}})

    def _live_attach(self, key: str, filename: str, png: bytes) -> None:
        boundary = "----MeridianDemoBoundary"
        filename = filename.replace('"', "")
        parts = [
            f"--{boundary}\r\n".encode("utf-8"),
            f'Content-Disposition: form-data; name="file"; filename="{filename}"\r\n'.encode("utf-8"),
            b"Content-Type: image/png\r\n\r\n",
            png,
            f"\r\n--{boundary}--\r\n".encode("utf-8"),
        ]
        body = b"".join(parts)
        path = "/rest/api/3/issue/" + urllib.parse.quote(key, safe="-") + "/attachments"
        self._live_request(
            "POST",
            path,
            raw_body=body,
            content_type=f"multipart/form-data; boundary={boundary}",
            extra_headers={"X-Atlassian-Token": "no-check"},
        )
