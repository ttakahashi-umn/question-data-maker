from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.db.session import get_db
from app.models.question import Question
from app.models.survey import (
    Survey,
    SurveyAreaTarget,
    SurveyPerspectiveTarget,
    SurveyQuestion,
)
from app.schemas.survey import (
    AreaTargetItem,
    PerspectiveTargetItem,
    SurveyCreate,
    SurveyDetail,
    SurveyQuestionAdd,
    SurveyQuestionReorderItem,
    SurveyQuestionUpdate,
    SurveyRead,
    SurveyUpdate,
)

router = APIRouter(prefix="/api/surveys", tags=["surveys"])


def _load_detail(db: Session, survey_id: int) -> Survey:
    stmt = (
        select(Survey)
        .options(
            selectinload(Survey.question_links).selectinload(SurveyQuestion.question),
            selectinload(Survey.perspective_targets),
            selectinload(Survey.area_targets),
        )
        .where(Survey.id == survey_id)
    )
    obj = db.scalar(stmt)
    if obj is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND)
    return obj


@router.get("", response_model=list[SurveyRead])
def list_surveys(db: Session = Depends(get_db)) -> list[Survey]:
    return list(db.scalars(select(Survey).order_by(Survey.id.desc())))


@router.post("", response_model=SurveyRead, status_code=status.HTTP_201_CREATED)
def create_survey(payload: SurveyCreate, db: Session = Depends(get_db)) -> Survey:
    if db.scalar(select(Survey).where(Survey.survey_code == payload.survey_code)):
        raise HTTPException(status.HTTP_409_CONFLICT, detail="survey_code already exists")
    obj = Survey(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.get("/{survey_id}", response_model=SurveyDetail)
def get_survey(survey_id: int, db: Session = Depends(get_db)) -> Survey:
    return _load_detail(db, survey_id)


@router.put("/{survey_id}", response_model=SurveyRead)
def update_survey(
    survey_id: int, payload: SurveyUpdate, db: Session = Depends(get_db)
) -> Survey:
    obj = db.get(Survey, survey_id)
    if obj is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND)
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj


@router.delete("/{survey_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_survey(survey_id: int, db: Session = Depends(get_db)) -> None:
    obj = db.get(Survey, survey_id)
    if obj is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND)
    db.delete(obj)
    db.commit()


# --- Survey questions -----------------------------------------------------


@router.post(
    "/{survey_id}/questions",
    response_model=SurveyDetail,
    status_code=status.HTTP_201_CREATED,
)
def add_survey_question(
    survey_id: int,
    payload: SurveyQuestionAdd,
    db: Session = Depends(get_db),
) -> Survey:
    survey = db.get(Survey, survey_id)
    if survey is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND)
    question = db.get(Question, payload.question_id)
    if question is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="question not found")
    existing = db.scalar(
        select(SurveyQuestion).where(
            SurveyQuestion.survey_id == survey_id,
            SurveyQuestion.question_id == payload.question_id,
        )
    )
    if existing is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, detail="question already linked")

    if payload.sort_order is None:
        max_order = db.scalar(
            select(SurveyQuestion.sort_order)
            .where(SurveyQuestion.survey_id == survey_id)
            .order_by(SurveyQuestion.sort_order.desc())
            .limit(1)
        )
        sort_order = (max_order or 0) + 1
    else:
        sort_order = payload.sort_order

    link = SurveyQuestion(
        survey_id=survey_id,
        question_id=payload.question_id,
        sort_order=sort_order,
        discrimination=payload.discrimination,
        difficulty=payload.difficulty,
        guessing=payload.guessing,
    )
    db.add(link)
    db.commit()
    return _load_detail(db, survey_id)


@router.put("/{survey_id}/questions/{question_id}", response_model=SurveyDetail)
def update_survey_question(
    survey_id: int,
    question_id: int,
    payload: SurveyQuestionUpdate,
    db: Session = Depends(get_db),
) -> Survey:
    link = db.scalar(
        select(SurveyQuestion).where(
            SurveyQuestion.survey_id == survey_id,
            SurveyQuestion.question_id == question_id,
        )
    )
    if link is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND)
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(link, k, v)
    db.commit()
    return _load_detail(db, survey_id)


@router.delete(
    "/{survey_id}/questions/{question_id}", status_code=status.HTTP_204_NO_CONTENT
)
def remove_survey_question(
    survey_id: int, question_id: int, db: Session = Depends(get_db)
) -> None:
    link = db.scalar(
        select(SurveyQuestion).where(
            SurveyQuestion.survey_id == survey_id,
            SurveyQuestion.question_id == question_id,
        )
    )
    if link is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND)
    db.delete(link)
    db.commit()


@router.put("/{survey_id}/questions/reorder", response_model=SurveyDetail)
def reorder_survey_questions(
    survey_id: int,
    items: list[SurveyQuestionReorderItem],
    db: Session = Depends(get_db),
) -> Survey:
    survey = db.get(Survey, survey_id)
    if survey is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND)
    by_qid = {it.question_id: it.sort_order for it in items}
    links = list(
        db.scalars(select(SurveyQuestion).where(SurveyQuestion.survey_id == survey_id))
    )
    for link in links:
        if link.question_id in by_qid:
            link.sort_order = by_qid[link.question_id]
    db.commit()
    return _load_detail(db, survey_id)


# --- Targets --------------------------------------------------------------


@router.put("/{survey_id}/perspective-targets", response_model=SurveyDetail)
def replace_perspective_targets(
    survey_id: int,
    items: list[PerspectiveTargetItem],
    db: Session = Depends(get_db),
) -> Survey:
    survey = db.get(Survey, survey_id)
    if survey is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND)
    db.query(SurveyPerspectiveTarget).filter(
        SurveyPerspectiveTarget.survey_id == survey_id
    ).delete()
    for it in items:
        db.add(
            SurveyPerspectiveTarget(
                survey_id=survey_id,
                perspective_id=it.perspective_id,
                target_value=it.target_value,
            )
        )
    db.commit()
    return _load_detail(db, survey_id)


@router.put("/{survey_id}/area-targets", response_model=SurveyDetail)
def replace_area_targets(
    survey_id: int,
    items: list[AreaTargetItem],
    db: Session = Depends(get_db),
) -> Survey:
    survey = db.get(Survey, survey_id)
    if survey is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND)
    db.query(SurveyAreaTarget).filter(SurveyAreaTarget.survey_id == survey_id).delete()
    for it in items:
        db.add(
            SurveyAreaTarget(
                survey_id=survey_id,
                area_id=it.area_id,
                target_value=it.target_value,
            )
        )
    db.commit()
    return _load_detail(db, survey_id)
