from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.master import MasterAnswerType, MasterArea, MasterUnit

router = APIRouter(prefix="/api/master", tags=["master"])


class UnitRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    unit_id: str
    grade_id: str
    subject_code: str
    unit_name: str
    sort_no: int
    publish_company_code: str | None = None
    registration_fiscal_year: str | None = None


class AreaRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    area_id: str
    subject_code: str
    area_name: str
    registration_fiscal_year: str | None = None


class AnswerTypeRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    answer_type_code: int
    is_correct: int
    description: str


@router.get("/units", response_model=list[UnitRead])
def list_units(
    subject_code: str | None = None,
    grade_id: str | None = None,
    db: Session = Depends(get_db),
) -> list[MasterUnit]:
    stmt = select(MasterUnit)
    if subject_code:
        stmt = stmt.where(MasterUnit.subject_code == subject_code)
    if grade_id:
        stmt = stmt.where(MasterUnit.grade_id == grade_id)
    stmt = stmt.order_by(MasterUnit.subject_code, MasterUnit.grade_id, MasterUnit.sort_no)
    return list(db.scalars(stmt))


@router.get("/areas", response_model=list[AreaRead])
def list_areas(
    subject_code: str | None = None,
    db: Session = Depends(get_db),
) -> list[MasterArea]:
    stmt = select(MasterArea)
    if subject_code:
        stmt = stmt.where(MasterArea.subject_code == subject_code)
    stmt = stmt.order_by(MasterArea.subject_code, MasterArea.area_id)
    return list(db.scalars(stmt))


@router.get("/answer-types", response_model=list[AnswerTypeRead])
def list_answer_types(db: Session = Depends(get_db)) -> list[MasterAnswerType]:
    return list(
        db.scalars(select(MasterAnswerType).order_by(MasterAnswerType.answer_type_code))
    )
