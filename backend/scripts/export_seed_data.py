#!/usr/bin/env python3
"""Export INSERT statements for all non-empty tables in the local BTC database."""

from __future__ import annotations

import json
import sys
from datetime import date, datetime
from decimal import Decimal
from pathlib import Path

import pymysql
from pymysql.constants import FIELD_TYPE

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import settings

OUTPUT = Path(__file__).resolve().parent / "seed_data.sql"


def sql_literal(val, field_type: int | None) -> str:
    if val is None:
        return "NULL"
    if isinstance(val, (datetime, date)):
        return f"'{val.strftime('%Y-%m-%d %H:%M:%S')}'"
    if isinstance(val, Decimal):
        return str(val)
    if isinstance(val, bytes):
        return "0x" + val.hex()
    if isinstance(val, bool):
        return "1" if val else "0"
    if isinstance(val, (int, float)):
        return str(val)
    if isinstance(val, (dict, list)):
        text = json.dumps(val, ensure_ascii=False)
    elif field_type == FIELD_TYPE.JSON and isinstance(val, str):
        text = val
    else:
        text = str(val)
    escaped = pymysql.converters.escape_string(text)
    if isinstance(escaped, bytes):
        escaped = escaped.decode("utf-8")
    return f"'{escaped}'"


def export_inserts() -> tuple[list[str], list[tuple[str, int]]]:
    lines: list[str] = [
        "-- BTC Backend — seed data (INSERT statements)",
        "-- Exported from local MySQL database",
        f"-- Database: `{settings.MYSQL_DB}` @ {settings.MYSQL_HOST}:{settings.MYSQL_PORT}",
        "--",
        "-- Usage:",
        "--   1. Run scripts/schema.sql first (creates empty tables)",
        "--   2. mysql -u root -p BTC < scripts/seed_data.sql",
        "",
        f"USE `{settings.MYSQL_DB}`;",
        "",
        "SET FOREIGN_KEY_CHECKS = 0;",
        "",
    ]
    summary: list[tuple[str, int]] = []

    conn = pymysql.connect(
        host=settings.MYSQL_HOST,
        port=settings.MYSQL_PORT,
        user=settings.MYSQL_USER,
        password=settings.MYSQL_PASSWORD,
        database=settings.MYSQL_DB,
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
    )
    try:
        cur = conn.cursor()
        cur.execute("SHOW TABLES")
        tables = [list(row.values())[0] for row in cur.fetchall()]

        for table in tables:
            cur.execute(f"SELECT COUNT(*) AS c FROM `{table}`")
            count = int(cur.fetchone()["c"])
            if count == 0:
                continue

            summary.append((table, count))
            cur.execute(f"SELECT * FROM `{table}`")
            rows = cur.fetchall()
            if not rows:
                continue

            columns = list(rows[0].keys())
            col_sql = ", ".join(f"`{c}`" for c in columns)
            desc = cur.description or []
            type_map = {d[0]: d[1] for d in desc}

            lines.append(f"-- {table} ({count} row{'s' if count != 1 else ''})")
            for row in rows:
                values = ", ".join(sql_literal(row[col], type_map.get(col)) for col in columns)
                lines.append(f"INSERT INTO `{table}` ({col_sql}) VALUES ({values});")
            lines.append("")

        lines.append("SET FOREIGN_KEY_CHECKS = 1;")
        lines.append("")
    finally:
        conn.close()

    return lines, summary


def main() -> None:
    lines, summary = export_inserts()
    OUTPUT.write_text("\n".join(lines), encoding="utf-8")

    total_rows = sum(c for _, c in summary)
    print(f"Wrote {OUTPUT}")
    print(f"Tables with data: {len(summary)}")
    print(f"Total rows exported: {total_rows}")
    for table, count in summary:
        print(f"  {table}: {count}")


if __name__ == "__main__":
    main()
