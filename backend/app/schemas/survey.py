from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.schemas.question import QuestionRead


class SurveyBase(BaseModel):
    survey_kind: str = "学力調査"

    operation: str | None = None
    version_up_flag: int | None = None
    product_code: str | None = None
    item_code: str | None = None

    survey_name: str
    survey_code: str
    target_value: float | None = None
    time_limit_minutes: int
    target_question_count: int | None = None
    display_order: int | None = None

    school_year: int | None = None
    semester: int | None = None
    test_kind: str | None = None
    school_kind: str | None = None
    grade: int | None = None
    subject: str | None = None


class SurveyCreate(SurveyBase):
    pass


class SurveyUpdate(BaseModel):
    survey_kind: str | None = None

    operation: str | None = None
    version_up_flag: int | None = None
    product_code: str | None = None
    item_code: str | None = None

    survey_name: str | None = None
    survey_code: str | None = None
    target_value: float | None = None
    time_limit_minutes: int | None = None
    target_question_count: int | None = None
    display_order: int | None = None

    school_year: int | None = None
    semester: int | None = None
    test_kind: str | None = None
    school_kind: str | None = None
    grade: int | None = None
    subject: str | None = None


class SurveyQuestionLink(BaseModel):
    """調査_教科問題 sheet row."""

    model_config = ConfigDict(from_attributes=True)

    question_id: int
    sort_order: int
    discrimination: float | None = None
    difficulty: float | None = None
    guessing: float | None = None


class SurveyQuestionLinkRead(SurveyQuestionLink):
    question: QuestionRead


class SurveyQuestionAdd(BaseModel):
    question_id: int
    sort_order: int | None = None
    discrimination: float | None = None
    difficulty: float | None = None
    guessing: float | None = None


class SurveyQuestionUpdate(BaseModel):
    sort_order: int | None = None
    discrimination: float | None = None
    difficulty: float | None = None
    guessing: float | None = None


class SurveyQuestionReorderItem(BaseModel):
    question_id: int
    sort_order: int


class PerspectiveTargetItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    perspective_id: str
    target_value: float


class AreaTargetItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    area_id: str
    target_value: float


class SurveyRead(SurveyBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class SurveyDetail(SurveyRead):
    question_links: list[SurveyQuestionLinkRead] = []
    perspective_targets: list[PerspectiveTargetItem] = []
    area_targets: list[AreaTargetItem] = []
