"""Thin import for UI tests — same catalog the chat handler runs."""

from agent.ui_catalog import describe_steps, get_screen, load_catalog, run_screen, screens

__all__ = ["describe_steps", "get_screen", "load_catalog", "run_screen", "screens"]
