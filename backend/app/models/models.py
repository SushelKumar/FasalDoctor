from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    phone: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(20), index=True, nullable=False, default="farmer")
    preferred_language: Mapped[str] = mapped_column(String(5), nullable=False, default="en")
    location: Mapped[str] = mapped_column(String(255), nullable=False, default="Multan, Punjab")
    avatar_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    # Farmer fields
    farm_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    farm_size_acres: Mapped[float | None] = mapped_column(Float, nullable=True)
    melon_variety: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # Expert fields
    specialization: Mapped[str | None] = mapped_column(String(255), nullable=True)
    qualifications: Mapped[str | None] = mapped_column(String(255), nullable=True)
    experience_years: Mapped[int | None] = mapped_column(Integer, nullable=True)
    languages: Mapped[list | None] = mapped_column(JSON, nullable=True, default=lambda: ["English", "Urdu"])
    availability: Mapped[str | None] = mapped_column(String(20), nullable=True, default="Available")
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)
    bio_ur: Mapped[str | None] = mapped_column(Text, nullable=True)
    cases_handled: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    response_time_label: Mapped[str | None] = mapped_column(String(120), nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False
    )

    scans: Mapped[list["DiseaseScan"]] = relationship(
        back_populates="farmer", cascade="all, delete-orphan"
    )
    farmer_consultations: Mapped[list["ConsultationRequest"]] = relationship(
        foreign_keys="ConsultationRequest.farmer_id",
        back_populates="farmer",
        cascade="all, delete-orphan",
    )


class DiseaseScan(Base):
    __tablename__ = "disease_scans"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    farmer_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    farmer_name: Mapped[str] = mapped_column(String(150), nullable=False)
    image_url: Mapped[str] = mapped_column(Text, nullable=False)
    disease: Mapped[str] = mapped_column(String(64), nullable=False)
    confidence: Mapped[float] = mapped_column(Float, nullable=False)
    status: Mapped[str] = mapped_column(String(40), nullable=False)
    severity: Mapped[str] = mapped_column(String(20), nullable=False)
    location: Mapped[str] = mapped_column(String(255), nullable=False, default="Multan, Punjab")
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_mock_prediction: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    model_engine: Mapped[str | None] = mapped_column(String(120), nullable=True)
    saved_to_history: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    shared_with_expert: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    scanned_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, index=True, nullable=False
    )

    farmer: Mapped["User"] = relationship(back_populates="scans")


class ConsultationRequest(Base):
    __tablename__ = "consultation_requests"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    farmer_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    farmer_name: Mapped[str] = mapped_column(String(150), nullable=False)
    farmer_location: Mapped[str] = mapped_column(String(255), nullable=False)
    farmer_phone: Mapped[str] = mapped_column(String(40), nullable=False)
    subject: Mapped[str] = mapped_column(String(300), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    crop_type: Mapped[str] = mapped_column(String(120), nullable=False, default="Melon")
    category: Mapped[str] = mapped_column(String(60), nullable=False)
    preferred_language: Mapped[str] = mapped_column(String(5), nullable=False, default="en")
    images: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    expert_id: Mapped[str | None] = mapped_column(
        String(64), ForeignKey("users.id", ondelete="SET NULL"), index=True, nullable=True
    )
    expert_name: Mapped[str | None] = mapped_column(String(150), nullable=True)
    status: Mapped[str] = mapped_column(String(30), index=True, nullable=False, default="Pending")
    priority: Mapped[str] = mapped_column(String(20), nullable=False, default="Medium")
    linked_scan_id: Mapped[str | None] = mapped_column(
        String(64), ForeignKey("disease_scans.id", ondelete="SET NULL"), nullable=True
    )
    linked_scan_summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    weather_context: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False
    )

    farmer: Mapped["User"] = relationship(
        foreign_keys=[farmer_id], back_populates="farmer_consultations"
    )
    messages: Mapped[list["ConsultationMessage"]] = relationship(
        back_populates="consultation",
        cascade="all, delete-orphan",
        order_by="ConsultationMessage.timestamp",
    )


class ConsultationMessage(Base):
    __tablename__ = "consultation_messages"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    consultation_id: Mapped[str] = mapped_column(
        String(64),
        ForeignKey("consultation_requests.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    sender_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    sender_name: Mapped[str] = mapped_column(String(150), nullable=False)
    sender_role: Mapped[str] = mapped_column(String(20), nullable=False)
    language: Mapped[str] = mapped_column(String(5), nullable=False, default="en")
    text: Mapped[str] = mapped_column(Text, nullable=False)
    preventive_suggestions: Mapped[list | None] = mapped_column(JSON, nullable=True)
    treatment_guidance: Mapped[list | None] = mapped_column(JSON, nullable=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    consultation: Mapped["ConsultationRequest"] = relationship(back_populates="messages")


class KnowledgeArticle(Base):
    __tablename__ = "knowledge_articles"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    slug: Mapped[str] = mapped_column(String(160), unique=True, nullable=False)
    category: Mapped[str] = mapped_column(String(80), nullable=False)
    title_en: Mapped[str] = mapped_column(String(300), nullable=False)
    title_ur: Mapped[str] = mapped_column(String(300), nullable=False)
    summary_en: Mapped[str] = mapped_column(Text, nullable=False)
    summary_ur: Mapped[str] = mapped_column(Text, nullable=False)
    content_en: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    content_ur: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    read_time_minutes: Mapped[int] = mapped_column(Integer, nullable=False, default=3)
    image_url: Mapped[str] = mapped_column(Text, nullable=False)
    published_at: Mapped[str] = mapped_column(String(32), nullable=False)
    is_demo_content: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False
    )


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    user_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    role: Mapped[str] = mapped_column(String(20), index=True, nullable=False)
    type: Mapped[str] = mapped_column(String(30), nullable=False)
    title_en: Mapped[str] = mapped_column(String(255), nullable=False)
    title_ur: Mapped[str] = mapped_column(String(255), nullable=False)
    message_en: Mapped[str] = mapped_column(Text, nullable=False)
    message_ur: Mapped[str] = mapped_column(Text, nullable=False)
    read: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    link: Mapped[str] = mapped_column(String(255), nullable=False, default="/")
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class AssistantMessageRecord(Base):
    __tablename__ = "assistant_messages"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    user_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    sender: Mapped[str] = mapped_column(String(20), nullable=False)
    text: Mapped[str] = mapped_column(Text, nullable=False)
    language: Mapped[str] = mapped_column(String(5), nullable=False, default="en")
    via_voice: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_demo_response: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    engine_label: Mapped[str | None] = mapped_column(String(120), nullable=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
