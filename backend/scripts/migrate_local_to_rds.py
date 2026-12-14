"""
Copy all tables + data from a local MySQL database into `btc` on the configured RDS host.

Source: LOCAL_MYSQL_* env vars (defaults: localhost / BTC).
Target: MYSQL_* from backend/.env (RDS) and database name `btc`.

Usage (from backend/):
  python -m scripts.migrate_local_to_rds
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

import pymysql
from dotenv import load_dotenv
from pymysql.constants import CLIENT

from app.config import settings

TARGET_DB = "btc"


def _local(key: str, default: str) -> str:
    return os.environ.get(key, default)


def connect_host(
    host: str,
    port: int,
    user: str,
    password: str,
    database: str | None = None,
):
    return pymysql.connect(
        host=host,
        port=port,
        user=user,
        password=password,
        database=database,
        charset="utf8mb4",
        autocommit=False,
        client_flag=CLIENT.MULTI_STATEMENTS,
        connect_timeout=30,
        cursorclass=pymysql.cursors.Cursor,
    )


def main() -> int:
    load_dotenv(Path(__file__).resolve().parents[1] / ".env")

    src_host = _local("LOCAL_MYSQL_HOST", "localhost")
    src_port = int(_local("LOCAL_MYSQL_PORT", "3306"))
    src_user = _local("LOCAL_MYSQL_USER", "root")
    src_password = _local("LOCAL_MYSQL_PASSWORD", "")
    src_db = _local("LOCAL_MYSQL_DB", "BTC")

    dst_host = settings.MYSQL_HOST
    dst_port = settings.MYSQL_PORT
    dst_user = settings.MYSQL_USER
    dst_password = settings.MYSQL_PASSWORD

    print(f"Source: {src_user}@{src_host}:{src_port}/{src_db}")
    print(f"Target: {dst_user}@{dst_host}:{dst_port}/{TARGET_DB}")

    try:
        src_root = connect_host(src_host, src_port, src_user, src_password)
    except Exception as exc:
        print(f"FAILED to connect to local MySQL: {exc}")
        return 1

    try:
        dst_root = connect_host(dst_host, dst_port, dst_user, dst_password)
    except Exception as exc:
        print(f"FAILED to connect to RDS: {exc}")
        print("Ensure your IP is allowed on the RDS security group (inbound TCP 3306).")
        src_root.close()
        return 1

    tables: list[str] = []
    try:
        with src_root.cursor() as cur:
            cur.execute(f"SHOW TABLES FROM `{src_db}`")
            tables = [row[0] for row in cur.fetchall()]
        with dst_root.cursor() as cur:
            cur.execute(
                f"CREATE DATABASE IF NOT EXISTS `{TARGET_DB}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
        dst_root.commit()
    finally:
        src_root.close()
        dst_root.close()

    if not tables:
        print(f"No tables in local database `{src_db}`. Nothing to migrate.")
        return 1

    print(f"Migrating {len(tables)} tables: {src_db} @ local -> {TARGET_DB} @ RDS")

    src = connect_host(src_host, src_port, src_user, src_password, src_db)
    dst = connect_host(dst_host, dst_port, dst_user, dst_password, TARGET_DB)
    try:
        with src.cursor() as sc, dst.cursor() as dc:
            dc.execute("SET FOREIGN_KEY_CHECKS=0")
            dc.execute(f"SHOW TABLES FROM `{TARGET_DB}`")
            for name in [row[0] for row in dc.fetchall()]:
                dc.execute(f"DROP TABLE IF EXISTS `{name}`")
            dst.commit()

            for name in tables:
                print(f"  - {name}...", end=" ", flush=True)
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
                    batch = 500
                    for i in range(0, len(rows), batch):
                        dc.executemany(insert, rows[i : i + batch])
                dst.commit()
                print(f"{len(rows)} rows")

            dc.execute("SET FOREIGN_KEY_CHECKS=1")
            dst.commit()

            print("\nRow counts (local -> RDS):")
            for name in tables:
                sc.execute(f"SELECT COUNT(*) FROM `{name}`")
                src_n = sc.fetchone()[0]
                dc.execute(f"SELECT COUNT(*) FROM `{name}`")
                dst_n = dc.fetchone()[0]
                mark = "OK" if src_n == dst_n else "MISMATCH"
                print(f"  [{mark}] {name}: {src_n} -> {dst_n}")
    finally:
        src.close()
        dst.close()

    print(f"\nDone. Application uses MYSQL_DB={settings.MYSQL_DB} on {dst_host}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())