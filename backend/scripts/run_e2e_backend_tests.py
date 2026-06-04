import asyncio
import json
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import httpx
import pymysql
import websockets

from app.config import settings


@dataclass
class CaseResult:
    phase: str
    name: str
    method: str
    endpoint: str
    expected_status: int
    actual_status: int | None
    passed: bool
    db_assertion: str = "n/a"
    notes: str = ""
    response_sample: Any = None


def db_conn():
    return pymysql.connect(
        host=settings.MYSQL_HOST,
        port=settings.MYSQL_PORT,
        user=settings.MYSQL_USER,
        password=settings.MYSQL_PASSWORD,
        database=settings.MYSQL_DB,
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=True,
    )


def get_db_snapshots() -> dict[str, int]:
    with db_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT COUNT(*) AS c FROM users")
            users_count = int(cur.fetchone()["c"])
            cur.execute("SELECT COUNT(*) AS c FROM json_records")
            records_count = int(cur.fetchone()["c"])
    return {"users": users_count, "json_records": records_count}


def get_json_record(domain: str, external_id: str) -> dict | None:
    with db_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT domain, external_id, owner_id, is_deleted FROM json_records WHERE domain=%s AND external_id=%s LIMIT 1",
                (domain, external_id),
            )
            return cur.fetchone()


def append_result(
    results: list[CaseResult],
    *,
    phase: str,
    name: str,
    method: str,
    endpoint: str,
    expected_status: int,
    actual_status: int | None,
    response_sample: Any = None,
    db_assertion: str = "n/a",
    notes: str = "",
):
    passed = actual_status == expected_status
    results.append(
        CaseResult(
            phase=phase,
            name=name,
            method=method,
            endpoint=endpoint,
            expected_status=expected_status,
            actual_status=actual_status,
            passed=passed,
            response_sample=response_sample,
            db_assertion=db_assertion,
            notes=notes,
        )
    )


async def test_ws(url: str, payload: str) -> tuple[bool, str]:
    try:
        async with websockets.connect(url) as ws:
            await ws.send(payload)
            response = await ws.recv()
            return True, response
    except Exception as exc:
        return False, str(exc)


async def main():
    base_url = getattr(settings, "API_PUBLIC_URL", "http://127.0.0.1:8001").rstrip("/")
    report_dir = Path("test_reports")
    report_dir.mkdir(exist_ok=True)
    now = datetime.now(tz=timezone.utc).strftime("%Y%m%d_%H%M%S")
    report_json = report_dir / f"e2e_report_{now}.json"
    report_md = report_dir / f"e2e_report_{now}.md"

    results: list[CaseResult] = []
    defects: list[dict[str, str]] = []

    snapshots_before = get_db_snapshots()
    artifacts: dict[str, Any] = {"snapshots_before": snapshots_before}

    async with httpx.AsyncClient(timeout=20.0) as client:
        # Phase 1: platform sanity
        r = await client.get(f"{base_url}/health")
        append_result(
            results,
            phase="phase-1",
            name="health",
            method="GET",
            endpoint="/health",
            expected_status=200,
            actual_status=r.status_code,
            response_sample=r.json() if r.headers.get("content-type", "").startswith("application/json") else r.text,
        )

        reg_send = await client.post(
            f"{base_url}/api/registration/send-otp",
            json={"email": f"e2e-reg-{now}@example.com"},
        )
        append_result(
            results,
            phase="phase-1",
            name="registration-send-otp",
            method="POST",
            endpoint="/api/registration/send-otp",
            expected_status=200,
            actual_status=reg_send.status_code,
        )

        set_pw_bad = await client.post(
            f"{base_url}/api/auth/set-password",
            json={"token": "invalid-token", "password": "Short1"},
        )
        append_result(
            results,
            phase="phase-1",
            name="set-password-invalid",
            method="POST",
            endpoint="/api/auth/set-password",
            expected_status=400,
            actual_status=set_pw_bad.status_code,
        )

        r = await client.options(
            f"{base_url}/api/events",
            headers={
                "Origin": "http://localhost:8080",
                "Access-Control-Request-Method": "GET",
            },
        )
        append_result(
            results,
            phase="phase-1",
            name="cors-preflight",
            method="OPTIONS",
            endpoint="/api/events",
            expected_status=200,
            actual_status=r.status_code,
            notes="Starlette CORS middleware preflight",
        )

        r = await client.get(f"{base_url}/docs")
        append_result(
            results,
            phase="phase-1",
            name="docs",
            method="GET",
            endpoint="/docs",
            expected_status=200,
            actual_status=r.status_code,
        )

        # Phase 2: auth + users
        unique = now.lower()
        user_email = f"tester.{unique}@gmail.com"
        admin_email = f"admin.{unique}@gmail.com"
        password = "Ditto@9497"

        reg_user = await client.post(
            f"{base_url}/api/auth/register",
            json={"email": user_email, "password": password, "name": f"Tester {unique}", "role": "founder"},
        )
        append_result(
            results,
            phase="phase-2",
            name="auth-register-user",
            method="POST",
            endpoint="/api/auth/register",
            expected_status=200,
            actual_status=reg_user.status_code,
            response_sample=reg_user.json() if reg_user.status_code == 200 else reg_user.text,
            db_assertion=f"users {snapshots_before['users']} -> {get_db_snapshots()['users']}",
        )

        reg_dup = await client.post(
            f"{base_url}/api/auth/register",
            json={"email": user_email, "password": password, "name": "Dup User", "role": "founder"},
        )
        append_result(
            results,
            phase="phase-2",
            name="auth-register-duplicate",
            method="POST",
            endpoint="/api/auth/register",
            expected_status=409,
            actual_status=reg_dup.status_code,
            response_sample=reg_dup.text,
        )

        reg_admin = await client.post(
            f"{base_url}/api/auth/register",
            json={"email": admin_email, "password": password, "name": f"Admin {unique}", "role": "admin"},
        )
        append_result(
            results,
            phase="phase-2",
            name="auth-register-admin",
            method="POST",
            endpoint="/api/auth/register",
            expected_status=200,
            actual_status=reg_admin.status_code,
        )

        login_ok = await client.post(f"{base_url}/api/auth/login", json={"email": user_email, "password": password})
        append_result(
            results,
            phase="phase-2",
            name="auth-login-valid",
            method="POST",
            endpoint="/api/auth/login",
            expected_status=200,
            actual_status=login_ok.status_code,
        )
        user_token = login_ok.json().get("access_token") if login_ok.status_code == 200 else ""
        user_headers = {"Authorization": f"Bearer {user_token}"} if user_token else {}

        login_bad = await client.post(f"{base_url}/api/auth/login", json={"email": user_email, "password": "wrong"})
        append_result(
            results,
            phase="phase-2",
            name="auth-login-invalid",
            method="POST",
            endpoint="/api/auth/login",
            expected_status=401,
            actual_status=login_bad.status_code,
        )

        me_ok = await client.get(f"{base_url}/api/auth/me", headers=user_headers)
        append_result(
            results,
            phase="phase-2",
            name="auth-me-valid",
            method="GET",
            endpoint="/api/auth/me",
            expected_status=200,
            actual_status=me_ok.status_code,
        )

        me_missing = await client.get(f"{base_url}/api/auth/me")
        append_result(
            results,
            phase="phase-2",
            name="auth-me-missing-token",
            method="GET",
            endpoint="/api/auth/me",
            expected_status=401,
            actual_status=me_missing.status_code,
        )

        refresh = await client.post(f"{base_url}/api/auth/refresh", headers=user_headers)
        append_result(
            results,
            phase="phase-2",
            name="auth-refresh",
            method="POST",
            endpoint="/api/auth/refresh",
            expected_status=200,
            actual_status=refresh.status_code,
        )

        logout = await client.post(f"{base_url}/api/auth/logout", headers=user_headers)
        append_result(
            results,
            phase="phase-2",
            name="auth-logout",
            method="POST",
            endpoint="/api/auth/logout",
            expected_status=204,
            actual_status=logout.status_code,
        )

        # relogin after logout to continue tests
        login_ok = await client.post(f"{base_url}/api/auth/login", json={"email": user_email, "password": password})
        user_token = login_ok.json().get("access_token") if login_ok.status_code == 200 else ""
        user_headers = {"Authorization": f"Bearer {user_token}"} if user_token else {}

        user_slug = login_ok.json().get("user", {}).get("slug", "")
        get_user_ok = await client.get(f"{base_url}/api/users/{user_slug}", headers=user_headers)
        append_result(
            results,
            phase="phase-2",
            name="users-get-by-slug",
            method="GET",
            endpoint=f"/api/users/{user_slug}",
            expected_status=200,
            actual_status=get_user_ok.status_code,
        )

        get_user_404 = await client.get(f"{base_url}/api/users/not-a-real-slug", headers=user_headers)
        append_result(
            results,
            phase="phase-2",
            name="users-get-404",
            method="GET",
            endpoint="/api/users/not-a-real-slug",
            expected_status=404,
            actual_status=get_user_404.status_code,
        )

        patch_me = await client.patch(f"{base_url}/api/users/me", headers=user_headers, json={"title": "API Tester"})
        append_result(
            results,
            phase="phase-2",
            name="users-patch-me",
            method="PATCH",
            endpoint="/api/users/me",
            expected_status=200,
            actual_status=patch_me.status_code,
            db_assertion="payload merged on users row",
        )

        stats_me = await client.get(f"{base_url}/api/users/me/stats", headers=user_headers)
        append_result(
            results,
            phase="phase-2",
            name="users-me-stats",
            method="GET",
            endpoint="/api/users/me/stats",
            expected_status=200,
            actual_status=stats_me.status_code,
            response_sample=stats_me.json() if stats_me.status_code == 200 else stats_me.text,
        )
        if stats_me.status_code != 200:
            defects.append(
                {
                    "severity": "functional",
                    "item": "GET /api/users/me/stats",
                    "detail": "Route order likely shadowed by /api/users/{slug}.",
                }
            )

        # prepare admin token
        admin_login = await client.post(
            f"{base_url}/api/auth/login", json={"email": admin_email, "password": password}
        )
        admin_token = admin_login.json().get("access_token") if admin_login.status_code == 200 else ""
        admin_headers = {"Authorization": f"Bearer {admin_token}"} if admin_token else {}

        # Phase 3 + 4 helper for generic domains
        async def generic_crud(phase: str, endpoint: str, domain: str, external_id: str):
            before = get_db_snapshots()["json_records"]
            create = await client.post(
                f"{base_url}{endpoint}",
                headers=user_headers,
                json={
                    "external_id": external_id,
                    "title": f"{domain} test",
                    "payload": {"id": external_id, "title": f"{domain} test"},
                    "content": f"{domain} content",
                },
            )
            append_result(
                results,
                phase=phase,
                name=f"{domain}-create",
                method="POST",
                endpoint=endpoint,
                expected_status=200,
                actual_status=create.status_code,
                db_assertion=f"json_records {before} -> {get_db_snapshots()['json_records']}",
            )

            list_r = await client.get(f"{base_url}{endpoint}", headers=user_headers)
            append_result(
                results,
                phase=phase,
                name=f"{domain}-list",
                method="GET",
                endpoint=endpoint,
                expected_status=200,
                actual_status=list_r.status_code,
            )

            get_r = await client.get(f"{base_url}{endpoint}/{external_id}", headers=user_headers)
            append_result(
                results,
                phase=phase,
                name=f"{domain}-get",
                method="GET",
                endpoint=f"{endpoint}/{external_id}",
                expected_status=200,
                actual_status=get_r.status_code,
            )

            patch_r = await client.patch(
                f"{base_url}{endpoint}/{external_id}", headers=user_headers, json={"title": f"{domain} updated"}
            )
            append_result(
                results,
                phase=phase,
                name=f"{domain}-patch",
                method="PATCH",
                endpoint=f"{endpoint}/{external_id}",
                expected_status=200,
                actual_status=patch_r.status_code,
            )

            del_r = await client.delete(f"{base_url}{endpoint}/{external_id}", headers=user_headers)
            append_result(
                results,
                phase=phase,
                name=f"{domain}-delete",
                method="DELETE",
                endpoint=f"{endpoint}/{external_id}",
                expected_status=204,
                actual_status=del_r.status_code,
            )

            row = get_json_record(domain, external_id)
            db_note = "is_deleted=true" if row and int(row["is_deleted"]) == 1 else "is_deleted-not-set"
            append_result(
                results,
                phase=phase,
                name=f"{domain}-delete-db-assert",
                method="DB",
                endpoint=f"json_records:{domain}:{external_id}",
                expected_status=200,
                actual_status=200 if db_note == "is_deleted=true" else 500,
                db_assertion=db_note,
            )

        # Core tests
        no_auth_talent = await client.get(f"{base_url}/api/talent")
        append_result(
            results,
            phase="phase-3",
            name="talent-unauthorized",
            method="GET",
            endpoint="/api/talent",
            expected_status=401,
            actual_status=no_auth_talent.status_code,
        )
        await generic_crud("phase-3", "/api/talent", "talent", f"talent-{unique}")
        await generic_crud("phase-3", "/api/events", "events", f"events-{unique}")

        rsvp = await client.post(f"{base_url}/api/events/events-{unique}/rsvp", headers=user_headers)
        append_result(
            results,
            phase="phase-3",
            name="events-rsvp",
            method="POST",
            endpoint="/api/events/{id}/rsvp",
            expected_status=200,
            actual_status=rsvp.status_code,
        )
        cancel_rsvp = await client.delete(f"{base_url}/api/events/events-{unique}/rsvp", headers=user_headers)
        append_result(
            results,
            phase="phase-3",
            name="events-rsvp-cancel",
            method="DELETE",
            endpoint="/api/events/{id}/rsvp",
            expected_status=204,
            actual_status=cancel_rsvp.status_code,
        )

        await generic_crud("phase-3", "/api/forum/channels", "forum_channels", f"fc-{unique}")
        await generic_crud("phase-3", "/api/forum/threads", "forum_threads", f"ft-{unique}")

        reply = await client.post(
            f"{base_url}/api/forum/threads/ft-{unique}/reply",
            headers=user_headers,
            json={"id": f"fr-{unique}", "body": "reply body"},
        )
        append_result(
            results,
            phase="phase-3",
            name="forum-reply",
            method="POST",
            endpoint="/api/forum/threads/{id}/reply",
            expected_status=200,
            actual_status=reply.status_code,
        )

        vote = await client.post(
            f"{base_url}/api/forum/vote",
            headers=user_headers,
            json={"targetType": "thread", "targetId": f"ft-{unique}", "direction": 1},
        )
        append_result(
            results,
            phase="phase-3",
            name="forum-vote",
            method="POST",
            endpoint="/api/forum/vote",
            expected_status=200,
            actual_status=vote.status_code,
        )

        search = await client.get(f"{base_url}/api/search", headers=user_headers, params={"q": "test"})
        append_result(
            results,
            phase="phase-3",
            name="search-query",
            method="GET",
            endpoint="/api/search?q=test",
            expected_status=200,
            actual_status=search.status_code,
            response_sample=search.json() if search.status_code == 200 else search.text,
        )

        # Specialized tests
        await generic_crud("phase-4", "/api/fund/panels", "fund_panels", f"fp-{unique}")
        nda = await client.post(f"{base_url}/api/fund/panels/fp-{unique}/nda", headers=user_headers)
        append_result(
            results,
            phase="phase-4",
            name="fund-nda",
            method="POST",
            endpoint="/api/fund/panels/{id}/nda",
            expected_status=200,
            actual_status=nda.status_code,
        )
        deck = await client.get(f"{base_url}/api/fund/panels/fp-{unique}/deck", headers=user_headers)
        append_result(
            results,
            phase="phase-4",
            name="fund-deck",
            method="GET",
            endpoint="/api/fund/panels/{id}/deck",
            expected_status=200,
            actual_status=deck.status_code,
        )

        await generic_crud("phase-4", "/api/mentors", "mentors", f"m-{unique}")
        await generic_crud("phase-4", "/api/cofounder/matches", "cofounder_matches", f"cm-{unique}")
        await generic_crud("phase-4", "/api/marketplace", "marketplace_products", f"mp-{unique}")

        purchase = await client.post(f"{base_url}/api/marketplace/mp-{unique}/purchase", headers=user_headers)
        append_result(
            results,
            phase="phase-4",
            name="marketplace-purchase",
            method="POST",
            endpoint="/api/marketplace/{id}/purchase",
            expected_status=200,
            actual_status=purchase.status_code,
        )

        conv_create = await client.post(
            f"{base_url}/api/marketplace",
            headers=user_headers,
            json={
                "external_id": f"conv-{unique}",
                "title": "conversation",
                "payload": {"id": f"conv-{unique}", "participants": [login_ok.json()["user"]["id"]]},
                "content": "conversation",
            },
        )
        _ = conv_create

        convs = await client.get(f"{base_url}/api/messages/conversations", headers=user_headers)
        append_result(
            results,
            phase="phase-4",
            name="messages-conversations",
            method="GET",
            endpoint="/api/messages/conversations",
            expected_status=200,
            actual_status=convs.status_code,
        )

        msg_send = await client.post(
            f"{base_url}/api/messages/conv-{unique}",
            headers=user_headers,
            json={"id": f"msg-{unique}", "body": "hello"},
        )
        append_result(
            results,
            phase="phase-4",
            name="messages-send",
            method="POST",
            endpoint="/api/messages/{conv_id}",
            expected_status=200,
            actual_status=msg_send.status_code,
        )

        msg_get = await client.get(f"{base_url}/api/messages/conv-{unique}", headers=user_headers)
        append_result(
            results,
            phase="phase-4",
            name="messages-thread",
            method="GET",
            endpoint="/api/messages/{conv_id}",
            expected_status=200,
            actual_status=msg_get.status_code,
        )

        await client.post(
            f"{base_url}/api/forum/channels",
            headers=user_headers,
            json={
                "external_id": f"n-{unique}",
                "title": "notification",
                "payload": {"id": f"n-{unique}", "title": "hello", "unread": True},
                "content": "notif",
            },
        )

        notif_list = await client.get(f"{base_url}/api/notifications", headers=user_headers)
        append_result(
            results,
            phase="phase-4",
            name="notifications-list",
            method="GET",
            endpoint="/api/notifications",
            expected_status=200,
            actual_status=notif_list.status_code,
        )

        notif_read = await client.patch(f"{base_url}/api/notifications/n-1/read", headers=user_headers)
        append_result(
            results,
            phase="phase-4",
            name="notifications-read-one",
            method="PATCH",
            endpoint="/api/notifications/{id}/read",
            expected_status=204,
            actual_status=notif_read.status_code,
        )

        notif_all = await client.patch(f"{base_url}/api/notifications/read-all", headers=user_headers)
        append_result(
            results,
            phase="phase-4",
            name="notifications-read-all",
            method="PATCH",
            endpoint="/api/notifications/read-all",
            expected_status=204,
            actual_status=notif_all.status_code,
        )

        admin_stats_ok = await client.get(f"{base_url}/api/admin/stats", headers=admin_headers)
        append_result(
            results,
            phase="phase-4",
            name="admin-stats-admin",
            method="GET",
            endpoint="/api/admin/stats",
            expected_status=200,
            actual_status=admin_stats_ok.status_code,
        )

        admin_stats_forbidden = await client.get(f"{base_url}/api/admin/stats", headers=user_headers)
        append_result(
            results,
            phase="phase-4",
            name="admin-stats-non-admin",
            method="GET",
            endpoint="/api/admin/stats",
            expected_status=403,
            actual_status=admin_stats_forbidden.status_code,
        )

        admin_approvals = await client.get(f"{base_url}/api/admin/approvals", headers=admin_headers)
        append_result(
            results,
            phase="phase-4",
            name="admin-approvals-list",
            method="GET",
            endpoint="/api/admin/approvals",
            expected_status=200,
            actual_status=admin_approvals.status_code,
        )

        admin_approve = await client.post(f"{base_url}/api/admin/approvals/a-1/approve", headers=admin_headers)
        append_result(
            results,
            phase="phase-4",
            name="admin-approve",
            method="POST",
            endpoint="/api/admin/approvals/{id}/approve",
            expected_status=204,
            actual_status=admin_approve.status_code,
        )

        admin_reject = await client.post(f"{base_url}/api/admin/approvals/a-1/reject", headers=admin_headers)
        append_result(
            results,
            phase="phase-4",
            name="admin-reject",
            method="POST",
            endpoint="/api/admin/approvals/{id}/reject",
            expected_status=204,
            actual_status=admin_reject.status_code,
        )

    # Phase 5 WS tests
    ws_n_ok, ws_n_resp = await test_ws("ws://localhost:8000/ws/notifications?user_id=tester", "ping-notif")
    append_result(
        results,
        phase="phase-5",
        name="ws-notifications-echo",
        method="WS",
        endpoint="/ws/notifications",
        expected_status=200,
        actual_status=200 if ws_n_ok else 500,
        response_sample=ws_n_resp,
    )

    ws_m_ok, ws_m_resp = await test_ws("ws://localhost:8000/ws/messages?conversation_id=test", "ping-msg")
    append_result(
        results,
        phase="phase-5",
        name="ws-messages-echo",
        method="WS",
        endpoint="/ws/messages",
        expected_status=200,
        actual_status=200 if ws_m_ok else 500,
        response_sample=ws_m_resp,
    )

    # task runner smoke
    try:
        from app.tasks import WorkerSettings  # noqa: F401

        append_result(
            results,
            phase="phase-5",
            name="tasks-import-smoke",
            method="PY",
            endpoint="app.tasks.WorkerSettings",
            expected_status=200,
            actual_status=200,
        )
    except Exception as exc:
        append_result(
            results,
            phase="phase-5",
            name="tasks-import-smoke",
            method="PY",
            endpoint="app.tasks.WorkerSettings",
            expected_status=200,
            actual_status=500,
            notes=str(exc),
        )

    snapshots_after = get_db_snapshots()
    artifacts["snapshots_after"] = snapshots_after

    total = len(results)
    passed = sum(1 for r in results if r.passed)
    failed = total - passed

    for r in results:
        if not r.passed:
            defects.append(
                {
                    "severity": "functional",
                    "item": f"{r.method} {r.endpoint}",
                    "detail": f"expected {r.expected_status}, got {r.actual_status}",
                }
            )

    output = {
        "timestamp_utc": datetime.now(tz=timezone.utc).isoformat(),
        "summary": {"total": total, "passed": passed, "failed": failed},
        "artifacts": artifacts,
        "results": [asdict(r) for r in results],
        "defects": defects,
    }
    report_json.write_text(json.dumps(output, indent=2), encoding="utf-8")

    lines = [
        "# Backend E2E Test Report",
        "",
        f"- Total: **{total}**",
        f"- Passed: **{passed}**",
        f"- Failed: **{failed}**",
        "",
        "## DB Snapshots",
        f"- Before: `{snapshots_before}`",
        f"- After: `{snapshots_after}`",
        "",
        "## Endpoint Matrix",
        "| Phase | Name | Endpoint | Expected | Actual | Pass | DB Assertion |",
        "|---|---|---|---:|---:|---|---|",
    ]
    for r in results:
        lines.append(
            f"| {r.phase} | {r.name} | `{r.method} {r.endpoint}` | {r.expected_status} | {r.actual_status} | {'yes' if r.passed else 'no'} | {r.db_assertion} |"
        )

    lines.append("")
    lines.append("## Defects")
    if defects:
        for d in defects:
            lines.append(f"- [{d['severity']}] {d['item']}: {d['detail']}")
    else:
        lines.append("- None")

    report_md.write_text("\n".join(lines), encoding="utf-8")

    print(f"REPORT_JSON={report_json}")
    print(f"REPORT_MD={report_md}")
    print(json.dumps(output["summary"]))


if __name__ == "__main__":
    asyncio.run(main())
