from __future__ import annotations

import json
import sys

from agent.demo_data.router import route


def main(argv: list[str]) -> int:
    question = " ".join(argv[1:]).strip()
    if not question:
        print(
            "Usage: python -m agent.demo_data \"create 100 Jira-like cases\"\n"
            "       python -m agent.demo_data \"create 20 cases with comments, log, CRM, image\"\n"
            "       python -m agent.demo_data \"reset Meridian demo\"\n"
            "       python -m agent.demo_data \"seed 50 cases then show open count\""
        )
        return 2
    result = route(question)
    print(result["answer"])
    print("---")
    print(json.dumps(result.get("metrics"), indent=2))
    verdict = (result.get("metrics") or {}).get("verdict")
    if verdict == "FAIL":
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
