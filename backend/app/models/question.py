from datetime import UTC, datetime

from sqlalchemy import JSON, DateTime, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


class Question(Base):
    __tablename__ = "questions"
    __table_args__ = (UniqueConstraint("question_code", name="uq_questions_question_code"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)

    operation: Mapped[str | None] = mapped_column(String(16))
    version_up_flag: Mapped[int | None] = mapped_column(Integer)

    question_code: Mapped[str] = mapped_column(String(64), nullable=False)
    unit_id: Mapped[str | None] = mapped_column(String(64))
    area_id: Mapped[str | None] = mapped_column(String(64))
    perspective_id: Mapped[str | None] = mapped_column(String(64))
    curriculum_code: Mapped[str | None] = mapped_column(String(32))
    layout_pattern: Mapped[str | None] = mapped_column(String(32))
    answer_format_pattern: Mapped[str | None] = mapped_column(String(32))
    scoring_method: Mapped[int | None] = mapped_column(Integer)

    intent: Mapped[str | None] = mapped_column(Text)
    summary_text: Mapped[str | None] = mapped_column(Text)
    statement: Mapped[str | None] = mapped_column(Text)
    problem_text1: Mapped[str | None] = mapped_column(Text)
    problem_text2: Mapped[str | None] = mapped_column(Text)
    body_pre: Mapped[str | None] = mapped_column(Text)
    body_post: Mapped[str | None] = mapped_column(Text)

    audio_file: Mapped[str | None] = mapped_column(String(255))
    media_file1: Mapped[str | None] = mapped_column(String(255))
    media_kind1: Mapped[int | None] = mapped_column(Integer)
    media_file2: Mapped[str | None] = mapped_column(String(255))
    media_kind2: Mapped[int | None] = mapped_column(Integer)
    explanation_top: Mapped[str | None] = mapped_column(Text)
    explanation_bottom: Mapped[str | None] = mapped_column(Text)
    explanation_media_file: Mapped[str | None] = mapped_column(String(255))
    explanation_media_kind: Mapped[int | None] = mapped_column(Integer)

    char_recognition_engine: Mapped[int | None] = mapped_column(Integer)
    unordered_flag: Mapped[int | None] = mapped_column(Integer)

    payload: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(UTC), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(UTC),
        onupdate=lambda: datetime.now(UTC),
        nullable=False,
    )

    survey_links: Mapped[list["SurveyQuestion"]] = relationship(  # noqa: F821
        back_populates="question",
        cascade="all, delete-orphan",
    )
