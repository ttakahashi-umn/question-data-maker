from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class QuestionPayload(BaseModel):
    """JSON payload for variable-length question fields."""

    model_config = ConfigDict(extra="forbid")

    choices: list[str | None] = Field(default_factory=lambda: [None] * 8)
    frame_count: int | None = None
    frames: list[str | None] = Field(default_factory=lambda: [None] * 10)
    frame_answers: list[str | None] = Field(default_factory=lambda: [None] * 10)
    input_char_limit: int | None = None
    alternates: list[str | None] = Field(default_factory=lambda: [None] * 20)
    wrongs: list[str | None] = Field(default_factory=lambda: [None] * 10)
    correct_typology: int | None = None
    alternate_typologies: list[int | None] = Field(default_factory=lambda: [None] * 20)
    wrong_typologies: list[int | None] = Field(default_factory=lambda: [None] * 10)
    other_wrong_typology: int | None = None
    no_answer_typology: int | None = None
    correct_typology_message: str | None = None
    alternate_typology_messages: list[str | None] = Field(default_factory=lambda: [None] * 20)
    wrong_typology_messages: list[str | None] = Field(default_factory=lambda: [None] * 10)
    other_wrong_typology_message: str | None = None
    no_answer_typology_message: str | None = None


class QuestionBase(BaseModel):
    operation: str | None = None
    version_up_flag: int | None = None

    question_code: str
    unit_id: str | None = None
    area_id: str | None = None
    perspective_id: str | None = None
    curriculum_code: str | None = None
    layout_pattern: str | None = None
    answer_format_pattern: str | None = None
    scoring_method: int | None = None

    intent: str | None = None
    summary_text: str | None = None
    statement: str | None = None
    problem_text1: str | None = None
    problem_text2: str | None = None
    body_pre: str | None = None
    body_post: str | None = None

    audio_file: str | None = None
    media_file1: str | None = None
    media_kind1: int | None = None
    media_file2: str | None = None
    media_kind2: int | None = None
    explanation_top: str | None = None
    explanation_bottom: str | None = None
    explanation_media_file: str | None = None
    explanation_media_kind: int | None = None

    char_recognition_engine: int | None = None
    unordered_flag: int | None = None

    payload: QuestionPayload = Field(default_factory=QuestionPayload)


class QuestionCreate(QuestionBase):
    pass


class QuestionUpdate(BaseModel):
    operation: str | None = None
    version_up_flag: int | None = None

    question_code: str | None = None
    unit_id: str | None = None
    area_id: str | None = None
    perspective_id: str | None = None
    curriculum_code: str | None = None
    layout_pattern: str | None = None
    answer_format_pattern: str | None = None
    scoring_method: int | None = None

    intent: str | None = None
    summary_text: str | None = None
    statement: str | None = None
    problem_text1: str | None = None
    problem_text2: str | None = None
    body_pre: str | None = None
    body_post: str | None = None

    audio_file: str | None = None
    media_file1: str | None = None
    media_kind1: int | None = None
    media_file2: str | None = None
    media_kind2: int | None = None
    explanation_top: str | None = None
    explanation_bottom: str | None = None
    explanation_media_file: str | None = None
    explanation_media_kind: int | None = None

    char_recognition_engine: int | None = None
    unordered_flag: int | None = None

    payload: QuestionPayload | None = None


class QuestionRead(QuestionBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
