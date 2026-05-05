from urllib.parse import quote

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.db.session import get_db
from app.models.survey import Survey, SurveyQuestion
from app.services.excel_exporter import export_survey_to_xlsx

router = APIRouter(prefix="/api/surveys", tags=["export"])

# Notion 仕様: 出力ファイル名はコンテンツ種別ごとに固定
# - 学力調査  : assessment-cbt_subject.xlsx
# - 意識調査  : assessment-cbt_awareness.xlsx
EXPORT_FILENAME_BY_KIND: dict[str, str] = {
    "学力調査": "assessment-cbt_subject.xlsx",
    "意識調査": "assessment-cbt_awareness.xlsx",
}
DEFAULT_EXPORT_FILENAME = "assessment-cbt_subject.xlsx"


@router.get("/{survey_id}/export")
def export_survey(survey_id: int, db: Session = Depends(get_db)) -> Response:
    survey = db.scalar(
        select(Survey)
        .options(
            selectinload(Survey.question_links).selectinload(SurveyQuestion.question),
            selectinload(Survey.perspective_targets),
            selectinload(Survey.area_targets),
        )
        .where(Survey.id == survey_id)
    )
    if survey is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND)

    data = export_survey_to_xlsx(survey)
    filename = EXPORT_FILENAME_BY_KIND.get(
        survey.survey_kind, DEFAULT_EXPORT_FILENAME
    )
    return Response(
        content=data,
        media_type=(
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        ),
        headers={
            "Content-Disposition": (
                f"attachment; filename*=UTF-8''{quote(filename)}"
            ),
        },
    )
