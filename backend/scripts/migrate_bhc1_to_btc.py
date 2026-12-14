"""
Create database `btc` on RDS and copy all tables + data from `bhc1`.

Usage (from backend/):
  python -m scripts.migrate_bhc1_to_btc

Requires network access to MYSQL_HOST:3306 (open your IP in the RDS security group).
"""

from __future__ import annotations

import sys

import pymysql
from pymysql.constants import CLIENT

from app.config import settings

SOURCE_DB = "bhc1"
TARGET_DB = "btc"


def connect(database: str | None = None):
    return pymysql.connect(
        host=settings.MYSQL_HOST,
        port=settings.MYSQL_PORT,
        user=settings.MYSQL_USER,
        password=settings.MYSQL_PASSWORD,
        database=database,
        charset="utf8mb4",
        autocommit=False,
        client_flag=CLIENT.MULTI_STATEMENTS,
        connect_timeout=20,
        cursorclass=pymysql.cursors.Cursor,
    )


def main() -> int:
    print(f"Connecting to {settings.MYSQL_HOST}:{settings.MYSQL_PORT} as {settings.MYSQL_USER}…")
    try:
        root = connect()
    except Exception as exc:
        print(f"FAILED to connect: {exc}")
        print(
            "Open inbound TCP 3306 on the RDS security group for your current public IP, then retry."
        )
        return 1

    try:
        with root.cursor() as cur:
            cur.execute(f"CREATE DATABASE IF NOT EXISTS `{TARGET_DB}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
            print(f"Database `{TARGET_DB}` ready.")
            cur.execute(f"SHOW TABLES FROM `{SOURCE_DB}`")
            tables = [row[0] for row in cur.fetchall()]
        root.commit()
    finally:
        root.close()

    if not tables:
        print(f"No tables found in `{SOURCE_DB}`. Nothing to migrate.")
        return 1

    print(f"Found {len(tables)} tables in `{SOURCE_DB}`: {', '.join(tables)}")

    src = connect(SOURCE_DB)
    dst = connect(TARGET_DB)
    try:
        with src.cursor() as sc, dst.cursor() as dc:
            dc.execute("SET FOREIGN_KEY_CHECKS=0")
            # Drop existing target tables so re-runs are clean
            dc.execute(f"SHOW TABLES FROM `{TARGET_DB}`")
            existing = [row[0] for row in dc.fetchall()]
            for name in existing:
                dc.execute(f"DROP TABLE IF EXISTS `{name}`")
            dst.commit()

            for name in tables:
                print(f"  → copying `{name}`…", end=" ", flush=True)
                sc.execute(f"SHOW CREATE TABLE `{name}`")
                create_sql = sc.fetchone()[1]
                dc.execute(create_sql)

                sc.execute(f"SELECT * FROM `{name}`")
                rows = sc.fetchall()
                if rows:
                    cols = [d[0] for d in sc.description]
                    placeholders = ", ".join(["%s"] * len(cols))
                    col_list = ", ".join(f"`{c}`" for c in cols)
                    insert = f"INSERT INTO `{name}` ({col_list}) VALUES ({placeholders})"
                    # batch inserts
                    batch = 500
                    for i in range(0, len(rows), batch):
                        dc.executemany(insert, rows[i : i + batch])
                dst.commit()
                print(f"{len(rows)} rows")

            dc.execute("SET FOREIGN_KEY_CHECKS=1")
            dst.commit()

            # sanity counts
            print("\nRow counts (source → target):")
            for name in tables:
                sc.execute(f"SELECT COUNT(*) FROM `{name}`")
                src_n = sc.fetchone()[0]
                dc.execute(f"SELECT COUNT(*) FROM `{name}`")
                dst_n = dc.fetchone()[0]
                mark = "OK" if src_n == dst_n else "MISMATCH"
                print(f"  [{mark}] {name}: {src_n} → {dst_n}")
    finally:
        src.close()
        dst.close()

    print(f"\nDone. Point MYSQL_DB={TARGET_DB} (already set in .env) and restart uvicorn.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
