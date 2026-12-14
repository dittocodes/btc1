"""Payload enrichment for domain records."""

from __future__ import annotations

import re


def slugify(value: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", value.lower().strip())
    return s.strip("-")[:80]


def enrich_domain_payload(domain: str, payload: dict, external_id: str) -> dict:
    p = dict(payload)
    if not p.get("id"):
        p["id"] = external_id

    if domain == "events" and not p.get("slug"):
        p["slug"] = slugify(str(p.get("title") or external_id)) or external_id

    if domain in ("fund_panels",) and not p.get("slug"):
        p["slug"] = slugify(str(p.get("name") or external_id)) or external_id

    if domain == "talent" and not p.get("type"):
        p["type"] = "job"

    return p
