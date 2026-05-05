"""Excel exporter for academic-survey content.

学力調査コンテンツファイルのテンプレートに沿って xlsx を生成する。
"""

from __future__ import annotations

import io
from pathlib import Path
from typing import Any

from openpyxl import load_workbook
from openpyxl.workbook.workbook import Workbook

from app.models.survey import Survey, SurveyQuestion

TEMPLATE_PATH = Path("/app/data/assessment-cbt_subject_template.xlsx")

# 教科問題シートの列順 (row 2 ヘッダ)。
# テンプレと完全一致させること。
QUESTION_COLUMNS: list[tuple[str, Any]] = [
    # (excel header, callable | str)
    # callable: receives Question -> value
    # str: payload key with optional [index]
]


def _get_payload(payload: dict, key: str, idx: int | None = None) -> Any:
    if idx is None:
        return payload.get(key)
    arr = payload.get(key) or []
    return arr[idx] if idx < len(arr) else None


def _question_row(q) -> list[Any]:
    """Build 154 column row for 教科問題 sheet matching template header (row 2)."""
    p = q.payload or {}
    row: list[Any] = [
        q.operation,                         # 1 操作*
        q.version_up_flag,                   # 2 バージョンアップフラグ
        q.question_code,                     # 3 問題ID*
        q.unit_id,                           # 4 単元ID*
        q.area_id,                           # 5 領域ID*
        q.perspective_id,                    # 6 観点ID*
        q.curriculum_code,                   # 7 指導要領コード
        q.layout_pattern,                    # 8 問題レイアウトパターン
        q.answer_format_pattern,             # 9 解答形式パターン*
        q.scoring_method,                    # 10 採点方式*
        q.intent,                            # 11 出題の趣旨*
        q.summary_text,                      # 12 問題概要テキスト*
        q.statement,                         # 13 設問文
        q.problem_text1,                     # 14 問題テキスト１
        q.problem_text2,                     # 15 問題テキスト２
        q.body_pre,                          # 16 本文前半
        q.body_post,                         # 17 本文後半
        q.audio_file,                        # 18 音声ファイル名
        q.media_file1,                       # 19 問題メディアファイル名
        q.media_kind1,                       # 20 問題メディア区分
        q.media_file2,                       # 21 問題メディアファイル名2
        q.media_kind2,                       # 22 問題メディア区分2
        q.explanation_top,                   # 23 解説テキスト（上部）
        q.explanation_bottom,                # 24 解説テキスト（下部）
        q.explanation_media_file,            # 25 解説メディアファイル名
        q.explanation_media_kind,            # 26 解説メディア区分
        q.char_recognition_engine,           # 27 文字認識エンジン区分
        q.unordered_flag,                    # 28 順不同フラグ
    ]
    # 29-36 選択肢1〜8
    row.extend(_get_payload(p, "choices", i) for i in range(8))
    # 37 枠数
    row.append(_get_payload(p, "frame_count"))
    # 38-47 枠1〜10
    row.extend(_get_payload(p, "frames", i) for i in range(10))
    # 48-57 枠1〜10の正解 / 選択式・記述式の正解
    row.extend(_get_payload(p, "frame_answers", i) for i in range(10))
    # 58 入力可能文字数
    row.append(_get_payload(p, "input_char_limit"))
    # 59-78 別解・許容1〜20
    row.extend(_get_payload(p, "alternates", i) for i in range(20))
    # 79-88 誤答1〜10
    row.extend(_get_payload(p, "wrongs", i) for i in range(10))
    # 89 正解の類型
    row.append(_get_payload(p, "correct_typology"))
    # 90-109 別解・許容1〜20の類型
    row.extend(_get_payload(p, "alternate_typologies", i) for i in range(20))
    # 110-119 誤答1〜10の類型
    row.extend(_get_payload(p, "wrong_typologies", i) for i in range(10))
    # 120 その他の誤答の類型
    row.append(_get_payload(p, "other_wrong_typology"))
    # 121 無解答の類型
    row.append(_get_payload(p, "no_answer_typology"))
    # 122 正解の類型メッセージ
    row.append(_get_payload(p, "correct_typology_message"))
    # 123-142 別解・許容1〜20の類型メッセージ
    row.extend(_get_payload(p, "alternate_typology_messages", i) for i in range(20))
    # 143-152 誤答1〜10の類型メッセージ
    row.extend(_get_payload(p, "wrong_typology_messages", i) for i in range(10))
    # 153 その他の誤答の類型メッセージ
    row.append(_get_payload(p, "other_wrong_typology_message"))
    # 154 無解答の類型メッセージ
    row.append(_get_payload(p, "no_answer_typology_message"))
    return row


def _survey_row(s: Survey) -> list[Any]:
    return [
        s.operation,                # 1 操作*
        s.version_up_flag,          # 2 バージョンアップフラグ
        s.product_code,             # 3 製品コード
        s.item_code,                # 4 商品コード
        s.survey_name,              # 5 調査名*
        s.survey_code,              # 6 調査ID*
        s.target_value,             # 7 目標値
        s.time_limit_minutes,       # 8 制限時間（分）*
    ]


def _survey_question_row(link: SurveyQuestion) -> list[Any]:
    return [
        link.sort_order,                # 1 並び順
        link.question.question_code,    # 2 問題ID*
        link.discrimination,            # 3 識別力
        link.difficulty,                # 4 困難度
        link.guessing,                  # 5 あて推量
    ]


def export_survey_to_xlsx(survey: Survey) -> bytes:
    """Build xlsx bytes from a Survey ORM with eagerly-loaded relations."""
    wb: Workbook = load_workbook(TEMPLATE_PATH)

    # 教科問題: header rows 1 & 2 → write data starting from row 3
    ws_q = wb["教科問題"]
    questions = [link.question for link in survey.question_links]
    for offset, q in enumerate(questions):
        row_no = 3 + offset
        for col, value in enumerate(_question_row(q), start=1):
            ws_q.cell(row=row_no, column=col, value=value)

    # 調査: header row 1 → write data starting from row 2
    ws_s = wb["調査"]
    for col, value in enumerate(_survey_row(survey), start=1):
        ws_s.cell(row=2, column=col, value=value)

    # 調査_教科問題
    ws_sq = wb["調査_教科問題"]
    for offset, link in enumerate(
        sorted(survey.question_links, key=lambda x: x.sort_order)
    ):
        row_no = 2 + offset
        for col, value in enumerate(_survey_question_row(link), start=1):
            ws_sq.cell(row=row_no, column=col, value=value)

    # 調査観点_目標値
    ws_p = wb["調査観点_目標値"]
    for offset, t in enumerate(survey.perspective_targets):
        row_no = 2 + offset
        ws_p.cell(row=row_no, column=1, value=t.perspective_id)
        ws_p.cell(row=row_no, column=2, value=t.target_value)

    # 領域_目標値
    ws_a = wb["領域_目標値"]
    for offset, t in enumerate(survey.area_targets):
        row_no = 2 + offset
        ws_a.cell(row=row_no, column=1, value=t.area_id)
        ws_a.cell(row=row_no, column=2, value=t.target_value)

    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()
