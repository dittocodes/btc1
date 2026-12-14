"""Migrate all tables + data from connitor → btc on the configured MySQL host."""

from __future__ import annotations

import sys

import pymysql
from pymysql.constants import CLIENT

from app.config import settings

SOURCE_DB = "connitor"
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
    )


def main() -> int:
    print(f"Connecting to {settings.MYSQL_HOST}:{settings.MYSQL_PORT}...")
    root = connect()
    try:
        with root.cursor() as cur:
            cur.execute(
                f"CREATE DATABASE IF NOT EXISTS `{TARGET_DB}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
            cur.execute(f"SHOW TABLES FROM `{SOURCE_DB}`")
            tables = [row[0] for row in cur.fetchall()]
        root.commit()
    finally:
        root.close()

    if not tables:
        print(f"No tables in `{SOURCE_DB}`.")
        return 1

    print(f"Migrating {len(tables)} tables: {SOURCE_DB} -> {TARGET_DB}")
    src = connect(SOURCE_DB)
    dst = connect(TARGET_DB)
    mismatches: list[tuple[str, int, int]] = []
    try:
        with src.cursor() as sc, dst.cursor() as dc:
            dc.execute("SET FOREIGN_KEY_CHECKS=0")
            dc.execute(f"SHOW TABLES FROM `{TARGET_DB}`")
            for name in [row[0] for row in dc.fetchall()]:
                dc.execute(f"DROP TABLE IF EXISTS `{name}`")
            dst.commit()

            for name in tables:
                print(f"  {name}...", end=" ", flush=True)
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

                sc.execute(f"SELECT COUNT(*) FROM `{name}`")
                src_n = sc.fetchone()[0]
                dc.execute(f"SELECT COUNT(*) FROM `{name}`")
                dst_n = dc.fetchone()[0]
                ok = src_n == dst_n
                if not ok:
                    mismatches.append((name, src_n, dst_n))
                print(f"{src_n} rows [{'OK' if ok else 'MISMATCH'}]")

            dc.execute("SET FOREIGN_KEY_CHECKS=1")
            dst.commit()
    finally:
        src.close()
        dst.close()

    if mismatches:
        print("MISMATCHES:", mismatches)
        return 1
    print("Done - all row counts match.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
