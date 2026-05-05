from datetime import UTC, datetime

from sqlalchemy import (
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base
from app.models.question import Question


class Survey(Base):
    __tablename__ = "surveys"
    __table_args__ = (UniqueConstraint("survey_code", name="uq_surveys_survey_code"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)

    survey_kind: Mapped[str] = mapped_column(
        String(16), nullable=False, default="学力調査", server_default="学力調査"
    )

    operation: Mapped[str | None] = mapped_column(String(16))
    version_up_flag: Mapped[int | None] = mapped_column(Integer)
    product_code: Mapped[str | None] = mapped_column(String(32))
    item_code: Mapped[str | None] = mapped_column(String(32))

    survey_name: Mapped[str] = mapped_column(String(255), nullable=False)
    survey_code: Mapped[str] = mapped_column(String(64), nullable=False)
    target_value: Mapped[float | None] = mapped_column(Float)
    time_limit_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    target_question_count: Mapped[int | None] = mapped_column(Integer)  # 予定問題数 (Excelには出力しない)
    display_order: Mapped[int | None] = mapped_column(Integer)  # 調査ID 8-9桁: テスト種別内の表示順 01-99

    # コード組み立て用ソースフィールド (製品コード/商品コードの計算に使う)
    school_year: Mapped[int | None] = mapped_column(Integer)  # 西暦4桁
    semester: Mapped[int | None] = mapped_column(Integer)  # 1 / 3
    test_kind: Mapped[str | None] = mapped_column(String(8))  # 本番 / プレ
    school_kind: Mapped[str | None] = mapped_column(String(16))  # 小学校 / 中学校
    grade: Mapped[int | None] = mapped_column(Integer)  # 1-6
    subject: Mapped[str | None] = mapped_column(String(32))  # 国語/算数・数学/英語/社会/理科/意識調査

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(UTC), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(UTC),
        onupdate=lambda: datetime.now(UTC),
        nullable=False,
    )

    question_links: Mapped[list["SurveyQuestion"]] = relationship(
        back_populates="survey",
        cascade="all, delete-orphan",
        order_by="SurveyQuestion.sort_order",
    )
    perspective_targets: Mapped[list["SurveyPerspectiveTarget"]] = relationship(
        back_populates="survey",
        cascade="all, delete-orphan",
    )
    area_targets: Mapped[list["SurveyAreaTarget"]] = relationship(
        back_populates="survey",
        cascade="all, delete-orphan",
    )


class SurveyQuestion(Base):
    __tablename__ = "survey_questions"
    __table_args__ = (
        UniqueConstraint("survey_id", "question_id", name="uq_survey_questions_pair"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    survey_id: Mapped[int] = mapped_column(
        ForeignKey("surveys.id", ondelete="CASCADE"), nullable=False
    )
    question_id: Mapped[int] = mapped_column(
        ForeignKey("questions.id", ondelete="RESTRICT"), nullable=False
    )

    sort_order: Mapped[int] = mapped_column(Integer, nullable=False)
    discrimination: Mapped[float | None] = mapped_column(Float)
    difficulty: Mapped[float | None] = mapped_column(Float)
    guessing: Mapped[float | None] = mapped_column(Float)

    survey: Mapped[Survey] = relationship(back_populates="question_links")
    question: Mapped[Question] = relationship(back_populates="survey_links")


class SurveyPerspectiveTarget(Base):
    __tablename__ = "survey_perspective_targets"
    __table_args__ = (
        UniqueConstraint(
            "survey_id", "perspective_id", name="uq_survey_perspective_targets_pair"
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    survey_id: Mapped[int] = mapped_column(
        ForeignKey("surveys.id", ondelete="CASCADE"), nullable=False
    )
    perspective_id: Mapped[str] = mapped_column(String(64), nullable=False)
    target_value: Mapped[float] = mapped_column(Float, nullable=False)

    survey: Mapped[Survey] = relationship(back_populates="perspective_targets")


class SurveyAreaTarget(Base):
    __tablename__ = "survey_area_targets"
    __table_args__ = (
        UniqueConstraint("survey_id", "area_id", name="uq_survey_area_targets_pair"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    survey_id: Mapped[int] = mapped_column(
        ForeignKey("surveys.id", ondelete="CASCADE"), nullable=False
    )
    area_id: Mapped[str] = mapped_column(String(64), nullable=False)
    target_value: Mapped[float] = mapped_column(Float, nullable=False)

    survey: Mapped[Survey] = relationship(back_populates="area_targets")
