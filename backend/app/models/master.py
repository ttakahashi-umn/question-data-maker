"""学調CBT 連携用マスタテーブル (init.sql から取り込み)."""

from sqlalchemy import Index, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class MasterUnit(Base):
    """単元マスタ (m_unit)."""

    __tablename__ = "master_units"
    __table_args__ = (
        UniqueConstraint("unit_id", name="uq_master_units_unit_id"),
        Index("ix_master_units_subject_grade", "subject_code", "grade_id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    unit_id: Mapped[str] = mapped_column(String(32), nullable=False)
    publish_company_code: Mapped[str | None] = mapped_column(String(8))
    grade_id: Mapped[str] = mapped_column(String(8), nullable=False)  # E1-E6 / J1-J3
    subject_code: Mapped[str] = mapped_column(String(8), nullable=False)  # 11000-15000
    unit_name: Mapped[str] = mapped_column(String(255), nullable=False)
    sort_no: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    registration_fiscal_year: Mapped[str | None] = mapped_column(String(8))
    unit_type: Mapped[int | None] = mapped_column(Integer)


class MasterArea(Base):
    """領域マスタ (m_area)."""

    __tablename__ = "master_areas"
    __table_args__ = (
        UniqueConstraint("area_id", name="uq_master_areas_area_id"),
        Index("ix_master_areas_subject", "subject_code"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    area_id: Mapped[str] = mapped_column(String(16), nullable=False)
    subject_code: Mapped[str] = mapped_column(String(8), nullable=False)
    area_name: Mapped[str] = mapped_column(String(255), nullable=False)
    registration_fiscal_year: Mapped[str | None] = mapped_column(String(8))


class MasterAnswerType(Base):
    """解答類型マスタ (m_answer_type) — 類型 1〜10."""

    __tablename__ = "master_answer_types"

    answer_type_code: Mapped[int] = mapped_column(Integer, primary_key=True)
    is_correct: Mapped[int] = mapped_column(Integer, nullable=False)  # 1=正解 / 0=不正解
    description: Mapped[str] = mapped_column(Text, nullable=False)
