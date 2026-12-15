#!/usr/bin/env python3
"""Idempotent reset of labeled meridian-demo data only. No UI catalog."""

from agent.demo_data.reset import main

if __name__ == "__main__":
    raise SystemExit(main())
