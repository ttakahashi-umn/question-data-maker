from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.question import Question
from app.schemas.question import QuestionCreate, QuestionPayload, QuestionRead, QuestionUpdate

router = APIRouter(prefix="/api/questions", tags=["questions"])


class SuggestCodeResponse(BaseModel):
    available: bool
    seq_no: int | None = None
    code: str | None = None


@router.get("/suggest-code", response_model=SuggestCodeResponse)
def suggest_question_code(
    year: str = Query(..., min_length=2, max_length=2, description="年度2桁 (例: '27')"),
    subject: str = Query(..., min_length=1, max_length=1, description="教科文字 J/M/A/E/S/R/0"),
    grade: int = Query(..., ge=1, le=9),
    semester: int = Query(..., description="1 or 3"),
    kind: str = Query("b", min_length=1, max_length=1, description="b=ベネッセ作成"),
    db: Session = Depends(get_db),
) -> SuggestCodeResponse:
    """既存 question_code を見て、次に空いている連番(8-10桁)で問題IDを提案."""
    sem_char = "1" if semester == 1 else "3"
    prefix = f"{year}{subject}{grade}000"  # 7 chars
    suffix = f"01{kind}{sem_char}"  # 4 chars
    pattern = f"{prefix}___{suffix}"  # SQLite LIKE: _ は1文字
    used: set[int] = set()
    for (code,) in db.execute(
        select(Question.question_code).where(Question.question_code.like(pattern))
    ).all():
        if code and len(code) == 14:
            try:
                used.add(int(code[7:10]))
            except ValueError:
                pass
    next_seq = 1
    while next_seq in used and next_seq <= 999:
        next_seq += 1
    if next_seq > 999:
        return SuggestCodeResponse(available=False)
    seq_str = str(next_seq).zfill(3)
    return SuggestCodeResponse(
        available=True,
        seq_no=next_seq,
        code=f"{prefix}{seq_str}{suffix}",
    )


@router.get("", response_model=list[QuestionRead])
def list_questions(
    q: str | None = Query(default=None, description="部分一致: 問題ID/設問文/問題テキスト1"),
    answer_format_pattern: str | None = None,
    unit_id: str | None = None,
    area_id: str | None = None,
    perspective_id: str | None = None,
    db: Session = Depends(get_db),
) -> list[Question]:
    stmt = select(Question)
    if q:
        like = f"%{q}%"
        stmt = stmt.where(
            or_(
                Question.question_code.like(like),
                Question.statement.like(like),
                Question.problem_text1.like(like),
            )
        )
    if answer_format_pattern is not None:
        stmt = stmt.where(Question.answer_format_pattern == answer_format_pattern)
    if unit_id is not None:
        stmt = stmt.where(Question.unit_id == unit_id)
    if area_id is not None:
        stmt = stmt.where(Question.area_id == area_id)
    if perspective_id is not None:
        stmt = stmt.where(Question.perspective_id == perspective_id)
    return list(db.scalars(stmt.order_by(Question.id.desc())))


@router.post("", response_model=QuestionRead, status_code=status.HTTP_201_CREATED)
def create_question(payload: QuestionCreate, db: Session = Depends(get_db)) -> Question:
    if db.scalar(select(Question).where(Question.question_code == payload.question_code)):
        raise HTTPException(status.HTTP_409_CONFLICT, detail="question_code already exists")
    data = payload.model_dump()
    data["payload"] = payload.payload.model_dump()
    obj = Question(**data)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.get("/{question_id}", response_model=QuestionRead)
def get_question(question_id: int, db: Session = Depends(get_db)) -> Question:
    obj = db.get(Question, question_id)
    if obj is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND)
    return obj


@router.put("/{question_id}", response_model=QuestionRead)
def update_question(
    question_id: int, payload: QuestionUpdate, db: Session = Depends(get_db)
) -> Question:
    obj = db.get(Question, question_id)
    if obj is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND)
    update_data = payload.model_dump(exclude_unset=True)
    if "payload" in update_data and update_data["payload"] is not None:
        update_data["payload"] = QuestionPayload(**update_data["payload"]).model_dump()
    for k, v in update_data.items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj


@router.delete("/{question_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_question(question_id: int, db: Session = Depends(get_db)) -> None:
    obj = db.get(Question, question_id)
    if obj is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND)
    if obj.survey_links:
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            detail=f"question is referenced by {len(obj.survey_links)} survey(s)",
        )
    db.delete(obj)
    db.commit()
