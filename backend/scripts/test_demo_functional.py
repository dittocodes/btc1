#!/usr/bin/env python3
"""
End-to-end functional tests using all 7 demo profiles.
Run: python scripts/test_demo_functional.py
Requires API at API_PUBLIC_URL (default http://127.0.0.1:8001) and seeded demo users.
"""

from __future__ import annotations

import asyncio
import sys
import time
import uuid
from dataclasses import dataclass
from pathlib import Path

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import settings
from seeds.seed_data import SEED_USERS, seed_password_for

BASE = settings.API_PUBLIC_URL.rstrip("/")
UNIQUE = uuid.uuid4().hex[:8]


@dataclass
class Case:
    role: str
    name: str
    method: str
    path: str
    expected: int | set[int]
    ok: bool = False
    status: int | None = None
    note: str = ""


def expect(status: int, expected: int | set[int]) -> bool:
    if isinstance(expected, set):
        return status in expected
    return status == expected


async def login(client: httpx.AsyncClient, email: str) -> tuple[str, dict]:
    user = next((u for u in SEED_USERS if u["email"] == email), None)
    password = seed_password_for(email, user["role"]) if user else seed_password_for(email, "")
    res = await client.post(f"{BASE}/api/auth/login", json={"email": email, "password": password})
    if res.status_code != 200:
        return "", {}
    data = res.json()
    return data.get("access_token", ""), data.get("user", {})


def hdr(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


async def run_case(
    client: httpx.AsyncClient,
    token: str,
    role: str,
    name: str,
    method: str,
    path: str,
    expected: int | set[int],
    json_body: dict | None = None,
) -> Case:
    c = Case(role=role, name=name, method=method, path=path, expected=expected)
    url = f"{BASE}{path}"
    try:
        if method == "GET":
            res = await client.get(url, headers=hdr(token))
        elif method == "POST":
            res = await client.post(url, headers=hdr(token), json=json_body or {})
        elif method == "PATCH":
            res = await client.patch(url, headers=hdr(token), json=json_body or {})
        elif method == "DELETE":
            res = await client.delete(url, headers=hdr(token))
        else:
            c.note = f"unknown method {method}"
            return c
        c.status = res.status_code
        c.ok = expect(res.status_code, expected)
        if not c.ok:
            c.note = (res.text or "")[:120]
    except Exception as exc:
        c.note = str(exc)[:120]
    return c


async def validate_domain_shapes(
    client: httpx.AsyncClient,
    token: str,
    role: str,
) -> list[Case]:
    """Smoke-check list payloads have fields the UI requires."""
    out: list[Case] = []
    specs: list[tuple[str, str, str]] = [
        ("events-shape", "/api/events", "slug"),
        ("talent-shape", "/api/talent", "id"),
        ("forum-threads-shape", "/api/forum/threads", "id"),
        ("mentors-shape", "/api/mentors", "userId"),
        ("fund-shape", "/api/fund/panels", "slug"),
        ("marketplace-shape", "/api/marketplace", "id"),
        ("cofounder-shape", "/api/cofounder/matches", "userId"),
    ]
    for name, path, key in specs:
        c = Case(role=role, name=name, method="GET", path=path, expected=200)
        try:
            res = await client.get(f"{BASE}{path}", headers=hdr(token))
            c.status = res.status_code
            if res.status_code != 200:
                c.ok = False
                c.note = (res.text or "")[:80]
                out.append(c)
                continue
            items = res.json()
            if not isinstance(items, list):
                c.ok = False
                c.note = "not a list"
            elif not items:
                c.ok = True
            else:
                bad = next((i for i in items if not i or not i.get(key)), None)
                c.ok = bad is None
                if bad is not None:
                    c.note = f"missing {key}"
            out.append(c)
        except Exception as exc:
            c.note = str(exc)[:80]
            out.append(c)
    return out


async def book_first_available_slot(
    client: httpx.AsyncClient,
    token: str,
    mentor_user_id: str,
    dates: list[str],
) -> Case:
    """Book the first open mentor slot (idempotent across re-runs)."""
    c = Case(
        role="founder",
        name="mentor-book",
        method="POST",
        path=f"/api/mentors/{mentor_user_id}/book",
        expected=200,
    )
    for date in dates:
        try:
            res = await client.get(
                f"{BASE}/api/mentors/{mentor_user_id}/available-slots",
                params={"date": date},
                headers=hdr(token),
            )
            if res.status_code != 200:
                continue
            slots = res.json().get("slots") or []
            if not slots:
                continue
            slot_label = slots[0].get("label") or slots[0].get("start")
            if not slot_label:
                continue
            book = await client.post(
                f"{BASE}/api/mentors/{mentor_user_id}/book",
                headers=hdr(token),
                json={
                    "session_type": "video",
                    "slot": slot_label,
                    "date": date,
                    "context": "Need advice on scaling engineering team from 5 to 20.",
                    "amount_inr": 2500,
                },
            )
            c.status = book.status_code
            c.ok = book.status_code == 200
            if not c.ok:
                c.note = (book.text or "")[:120]
            return c
        except Exception as exc:
            c.note = str(exc)[:120]
            return c
    c.ok = False
    c.note = "no open slots on candidate dates"
    return c


async def main() -> None:
    results: list[Case] = []

    async with httpx.AsyncClient(timeout=30.0) as client:
        health = await client.get(f"{BASE}/health")
        if health.status_code != 200:
            print(f"API not reachable at {BASE}/health — start uvicorn on port 8001 first.")
            sys.exit(1)

        tokens: dict[str, str] = {}
        users_by_role: dict[str, dict] = {}

        for u in SEED_USERS:
            token, user = await login(client, u["email"])
            if not token:
                results.append(
                    Case(u["role"], "login", "POST", "/api/auth/login", 200, False, None, "login failed")
                )
                continue
            tokens[u["role"]] = token
            users_by_role[u["role"]] = user
            results.append(Case(u["role"], "login", "POST", "/api/auth/login", 200, True, 200))

        founder = tokens.get("founder", "")
        developer = tokens.get("developer", "")
        investor = tokens.get("investor", "")
        designer = tokens.get("designer", "")
        mentor = tokens.get("mentor", "")
        student = tokens.get("student", "")
        admin = tokens.get("admin", "")

        # --- Shared (each role) ---
        for u in SEED_USERS:
            role = u["role"]
            t = tokens.get(role, "")
            if not t:
                continue
            for name, method, path, exp in [
                ("auth-me", "GET", "/api/auth/me", 200),
                ("users-me-stats", "GET", "/api/users/me/stats", 200),
                ("notifications-list", "GET", "/api/notifications", 200),
                ("messages-conversations", "GET", "/api/messages/conversations", 200),
                ("search", "GET", f"/api/search?q=btc", 200),
            ]:
                results.append(await run_case(client, t, role, name, method, path, exp))

            other_slug = "rahul-verma" if role != "developer" else "priya-sharma"
            results.append(
                await run_case(client, t, role, "users-by-slug", "GET", f"/api/users/{other_slug}", 200)
            )

        # --- Founder ---
        if founder:
            results.append(await run_case(client, founder, "founder", "talent-list", "GET", "/api/talent", 200))
            results.append(await run_case(client, founder, "founder", "events-list", "GET", "/api/events", 200))
            results.append(
                await run_case(
                    client,
                    founder,
                    "founder",
                    "events-create",
                    "POST",
                    "/api/events",
                    200,
                    {
                        "external_id": f"evt-{UNIQUE}",
                        "title": f"Demo Meetup {UNIQUE}",
                        "payload": {
                            "id": f"evt-{UNIQUE}",
                            "slug": f"demo-meetup-{UNIQUE}",
                            "title": f"Demo Meetup {UNIQUE}",
                            "category": "Meetup",
                            "hostId": "u1",
                            "date": "2026-07-01T18:00:00",
                            "duration": "2h",
                            "location": "Bengaluru",
                            "online": False,
                            "cover": "var(--gradient-demo)",
                            "emoji": "🎉",
                            "desc": "Functional test event",
                            "rsvpCount": 0,
                            "capacity": 50,
                            "price": 0,
                        },
                    },
                )
            )
            results.append(
                await run_case(
                    client,
                    founder,
                    "founder",
                    "talent-create",
                    "POST",
                    "/api/talent",
                    200,
                    {
                        "external_id": f"job-{UNIQUE}",
                        "title": f"Demo Role {UNIQUE}",
                        "payload": {
                            "id": f"job-{UNIQUE}",
                            "type": "job",
                            "title": f"Demo Role {UNIQUE}",
                            "company": "NexaPay",
                            "posterId": "u1",
                            "location": "Bengaluru",
                            "remote": False,
                            "comp": "₹30L",
                            "tags": ["Go"],
                            "desc": "Demo listing from functional test",
                            "postedAt": "now",
                            "applicants": 0,
                            "matchScore": 80,
                        },
                    },
                )
            )
            results.append(
                await run_case(client, founder, "founder", "cofounder-list", "GET", "/api/cofounder/matches", 200)
            )
            results.append(
                await run_case(
                    client,
                    founder,
                    "founder",
                    "community-join",
                    "POST",
                    "/api/community/join",
                    200,
                    {"why": "I want to join the inner circle for demo day access and mentor sessions. " * 3, "referrer": "demo"},
                )
            )

        # --- Developer ---
        if developer:
            results.append(await run_case(client, developer, "developer", "talent-list", "GET", "/api/talent", 200))
            results.append(await run_case(client, developer, "developer", "events-list", "GET", "/api/events", 200))
            results.append(
                await run_case(client, developer, "developer", "events-rsvp", "POST", "/api/events/evt-1/rsvp", {200, 404})
            )
            results.append(
                await run_case(
                    client,
                    developer,
                    "developer",
                    "talent-apply",
                    "POST",
                    "/api/talent/applications",
                    200,
                    {"listing_id": "job-1", "message": "Interested in this role — strong Go and Postgres background for early stage."},
                )
            )
            results.append(await run_case(client, developer, "developer", "forum-channels", "GET", "/api/forum/channels", 200))
            results.append(await run_case(client, developer, "developer", "forum-threads", "GET", "/api/forum/threads", 200))
            results.append(
                await run_case(
                    client,
                    developer,
                    "developer",
                    "forum-reply",
                    "POST",
                    "/api/forum/threads/t1/reply",
                    200,
                    {"body": "Great thread — thanks for sharing.", "id": f"reply-{UNIQUE}"},
                )
            )

        # --- Investor ---
        if investor:
            results.append(await run_case(client, investor, "investor", "fund-panels", "GET", "/api/fund/panels", 200))
            results.append(
                await run_case(client, investor, "investor", "fund-nda", "POST", "/api/fund/panels/fp-1/nda", {200, 404})
            )

        # --- Designer ---
        if designer:
            results.append(await run_case(client, designer, "designer", "marketplace", "GET", "/api/marketplace", 200))
            results.append(
                await run_case(client, designer, "designer", "cofounder-skip", "POST", "/api/cofounder/matches/cm-1/skip", {204, 404})
            )

        # --- Mentor ---
        if mentor:
            results.append(await run_case(client, mentor, "mentor", "mentors-list", "GET", "/api/mentors", 200))
            results.append(await run_case(client, mentor, "mentor", "mentor-availability-me", "GET", "/api/mentors/me/availability", 200))
            results.append(
                await run_case(
                    client,
                    mentor,
                    "mentor",
                    "mentor-available-slots",
                    "GET",
                    "/api/mentors/u5/available-slots?date=2026-07-15",
                    200,
                )
            )

        # --- Student ---
        if student:
            results.append(await run_case(client, student, "student", "events-rsvp", "POST", "/api/events/evt-1/rsvp", {200, 404}))
            results.append(
                await run_case(
                    client,
                    student,
                    "student",
                    "talent-apply",
                    "POST",
                    "/api/talent/applications",
                    200,
                    {"listing_id": "job-1", "message": "IIIT Bangalore student — keen on this internship opportunity."},
                )
            )

        # --- Mentor booking (founder books mentor u5) ---
        if founder and mentor:
            results.append(
                await run_case(
                    client,
                    founder,
                    "founder",
                    "payments-checkout",
                    "POST",
                    "/api/payments/checkout",
                    200,
                    {"amount_inr": 2500, "description": "Mentor session", "mentor_id": "u5"},
                )
            )
            results.append(
                await book_first_available_slot(
                    client,
                    founder,
                    "u5",
                    ["2026-07-15", "2026-07-16", "2026-07-17", "2026-08-01"],
                )
            )

        # --- Admin ---
        if admin:
            results.append(await run_case(client, admin, "admin", "admin-stats", "GET", "/api/admin/stats", 200))
            results.append(await run_case(client, admin, "admin", "admin-approvals", "GET", "/api/admin/approvals", 200))
            # Non-admin forbidden
            if founder:
                results.append(
                    await run_case(client, founder, "founder", "admin-stats-forbidden", "GET", "/api/admin/stats", 403)
                )

        # --- Notifications mark read (developer) ---
        if developer:
            results.append(
                await run_case(client, developer, "developer", "notifications-read-all", "PATCH", "/api/notifications/read-all", 204)
            )

        # --- Domain payload shape checks (all logged-in roles) ---
        for role_name, t in tokens.items():
            if t:
                results.extend(await validate_domain_shapes(client, t, role_name))

        # --- Registration OTP smoke (no auth) ---
        reg_email = f"func-{UNIQUE}@example.com"
        send = await client.post(f"{BASE}/api/registration/send-otp", json={"email": reg_email})
        results.append(
            Case("public", "registration-send-otp", "POST", "/api/registration/send-otp", 200, send.status_code == 200, send.status_code)
        )

    # Report
    passed = sum(1 for r in results if r.ok)
    failed = [r for r in results if not r.ok]

    print(f"\n=== Demo functional test report ===\nBase URL: {BASE}\n")
    print(f"{'Role':<12} {'Check':<28} {'Method':<6} {'Status':<6} {'OK'}")
    print("-" * 72)
    for r in results:
        st = str(r.status) if r.status is not None else "—"
        mark = "yes" if r.ok else "NO"
        print(f"{r.role:<12} {r.name:<28} {r.method:<6} {st:<6} {mark}")
        if not r.ok and r.note:
            print(f"             -> {r.note}")

    print(f"\n{passed}/{len(results)} checks passed.")
    if failed:
        print(f"\n{len(failed)} failure(s):")
        for r in failed:
            print(f"  - [{r.role}] {r.name}: expected {r.expected}, got {r.status} — {r.note}")

    sys.exit(0 if not failed else 1)


if __name__ == "__main__":
    asyncio.run(main())
