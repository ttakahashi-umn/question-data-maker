"""init.sql から m_unit / m_area を SQLite の master_units / master_areas に取り込む.

Usage::

    python -m app.scripts.seed_masters [--path /app/data/seeds/init.sql] [--truncate]

T-SQL リテラル `N'...'`、`[$(DB_SCHEMA)]` 等を吸収する。
"""

from __future__ import annotations

import argparse
import re
from pathlib import Path
from typing import Iterable

from sqlalchemy import delete

from app.db.session import SessionLocal
from app.models.master import MasterAnswerType, MasterArea, MasterUnit

DEFAULT_PATH = Path("/app/data/seeds/init.sql")


# 1 つの VALUES タプルを切り出す簡易レクサー (T-SQL の N'...' / 'in ''quote''' 対応)
_TUPLE_RE = re.compile(r"\((?:[^()']|'(?:[^']|'')*')+\)", re.DOTALL)
_VALUE_RE = re.compile(r"(N'(?:[^']|'')*')|('(?:[^']|'')*')|(NULL)|([^,]+)", re.IGNORECASE)


def _strip_value(raw: str) -> object:
    raw = raw.strip()
    if raw.upper() == "NULL":
        return None
    if raw.startswith("N'") and raw.endswith("'"):
        return raw[2:-1].replace("''", "'")
    if raw.startswith("'") and raw.endswith("'"):
        return raw[1:-1].replace("''", "'")
    if re.fullmatch(r"-?\d+", raw):
        return int(raw)
    if re.fullmatch(r"-?\d+\.\d+", raw):
        return float(raw)
    return raw  # fallback as-is


def _parse_tuple(tuple_text: str) -> list[object]:
    """`('a', N'b', 1, NULL, ...)` → list of values."""
    inner = tuple_text.strip()[1:-1]  # strip outer ()
    out: list[object] = []
    i = 0
    n = len(inner)
    while i < n:
        ch = inner[i]
        if ch.isspace() or ch == ",":
            i += 1
            continue
        if ch == "N" and i + 1 < n and inner[i + 1] == "'":
            j = i + 2
            while j < n:
                if inner[j] == "'" and (j + 1 >= n or inner[j + 1] != "'"):
                    break
                if inner[j] == "'" and j + 1 < n and inner[j + 1] == "'":
                    j += 2
                    continue
                j += 1
            out.append(inner[i + 2 : j].replace("''", "'"))
            i = j + 1
        elif ch == "'":
            j = i + 1
            while j < n:
                if inner[j] == "'" and (j + 1 >= n or inner[j + 1] != "'"):
                    break
                if inner[j] == "'" and j + 1 < n and inner[j + 1] == "'":
                    j += 2
                    continue
                j += 1
            out.append(inner[i + 1 : j].replace("''", "'"))
            i = j + 1
        else:
            j = i
            while j < n and inner[j] != ",":
                j += 1
            out.append(_strip_value(inner[i:j]))
            i = j
    return out


def _iter_inserts(text: str, table: str) -> Iterable[tuple[list[str], list[list[object]]]]:
    """指定テーブルへの全 INSERT 文を列挙し、(列名リスト, 各行の値リスト) を yield."""
    pat = re.compile(
        rf"INSERT\s+INTO\s+\[\$\(DB_SCHEMA\)\]\.{table}\s*\(([^)]*)\)\s*VALUES\s*(.+?)(?=(?:\bINSERT\s+INTO\b|\bGO\b|\Z))",
        re.IGNORECASE | re.DOTALL,
    )
    for m in pat.finditer(text):
        cols = [c.strip() for c in m.group(1).split(",")]
        body = m.group(2)
        # comments を除去
        body = re.sub(r"--[^\n]*\n", "\n", body)
        body = body.rstrip().rstrip(";")
        rows = [_parse_tuple(t.group(0)) for t in _TUPLE_RE.finditer(body)]
        yield cols, rows


def load(path: Path, truncate: bool = False) -> dict[str, int]:
    text = path.read_text()

    counts = {"units": 0, "areas": 0, "answer_types": 0}
    with SessionLocal() as session:
        if truncate:
            session.execute(delete(MasterUnit))
            session.execute(delete(MasterArea))
            session.execute(delete(MasterAnswerType))
            session.flush()

        # 既存 IDs を 1 度に取得して upsert 判定
        existing_unit_ids = {u for (u,) in session.query(MasterUnit.unit_id).all()}
        existing_area_ids = {a for (a,) in session.query(MasterArea.area_id).all()}

        for cols, rows in _iter_inserts(text, "m_unit"):
            for row in rows:
                rec = dict(zip(cols, row, strict=True))
                values = {
                    "unit_id": rec.get("unit_id"),
                    "publish_company_code": rec.get("publish_company_code"),
                    "grade_id": rec.get("grade_id"),
                    "subject_code": rec.get("subject_code"),
                    "unit_name": rec.get("unit_name"),
                    "sort_no": rec.get("sort_no") or 0,
                    "registration_fiscal_year": rec.get("registration_fiscal_year"),
                    "unit_type": rec.get("unit_type"),
                }
                if values["unit_id"] in existing_unit_ids:
                    obj = (
                        session.query(MasterUnit)
                        .filter(MasterUnit.unit_id == values["unit_id"])
                        .one()
                    )
                    for k, v in values.items():
                        setattr(obj, k, v)
                else:
                    session.add(MasterUnit(**values))
                    existing_unit_ids.add(values["unit_id"])
                counts["units"] += 1

        for cols, rows in _iter_inserts(text, "m_area"):
            for row in rows:
                rec = dict(zip(cols, row, strict=True))
                values = {
                    "area_id": rec.get("area_id"),
                    "subject_code": rec.get("subject_code"),
                    "area_name": rec.get("area_name"),
                    "registration_fiscal_year": rec.get("registration_fiscal_year"),
                }
                if values["area_id"] in existing_area_ids:
                    obj = (
                        session.query(MasterArea)
                        .filter(MasterArea.area_id == values["area_id"])
                        .one()
                    )
                    for k, v in values.items():
                        setattr(obj, k, v)
                else:
                    session.add(MasterArea(**values))
                    existing_area_ids.add(values["area_id"])
                counts["areas"] += 1

        existing_answer_codes = {
            c for (c,) in session.query(MasterAnswerType.answer_type_code).all()
        }
        for cols, rows in _iter_inserts(text, "m_answer_type"):
            for row in rows:
                rec = dict(zip(cols, row, strict=True))
                values = {
                    "answer_type_code": rec.get("answer_type_code"),
                    "is_correct": rec.get("is_correct"),
                    "description": rec.get("description"),
                }
                if values["answer_type_code"] in existing_answer_codes:
                    obj = (
                        session.query(MasterAnswerType)
                        .filter(
                            MasterAnswerType.answer_type_code
                            == values["answer_type_code"]
                        )
                        .one()
                    )
                    for k, v in values.items():
                        setattr(obj, k, v)
                else:
                    session.add(MasterAnswerType(**values))
                    existing_answer_codes.add(values["answer_type_code"])
                counts["answer_types"] += 1

        session.commit()
    return counts


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed master_units / master_areas from init.sql")
    parser.add_argument("--path", type=Path, default=DEFAULT_PATH)
    parser.add_argument("--truncate", action="store_true", help="既存データを全削除してから投入")
    args = parser.parse_args()
    counts = load(args.path, truncate=args.truncate)
    print(
        f"loaded units={counts['units']} areas={counts['areas']} "
        f"answer_types={counts['answer_types']} from {args.path}"
    )


if __name__ == "__main__":
    main()
