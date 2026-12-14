"""Full mock-parity domain records exported from src/mocks/*.ts."""

from __future__ import annotations

import json
from pathlib import Path

_JSON_PATH = Path(__file__).resolve().parent / "sample_domains.json"


def load_sample_domain_records() -> list[tuple[str, str, dict]]:
    if not _JSON_PATH.exists():
        return []
    raw = json.loads(_JSON_PATH.read_text(encoding="utf-8"))
    return [(row[0], row[1], row[2]) for row in raw]


SAMPLE_DOMAIN_RECORDS: list[tuple[str, str, dict]] = load_sample_domain_records()
