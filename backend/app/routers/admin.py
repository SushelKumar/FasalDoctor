import re
import uuid
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import hash_password, require_roles
from app.models.models import (
    ConsultationRequest,
    DiseaseScan,
    KnowledgeArticle,
    User,
)
from app.schemas.schemas import (
    AdminCreateExpertRequest,
    AdminUserUpdate,
    KnowledgeArticleWrite,
    UpdateConsultationStatusRequest,
)
from app.services.disease_model_service import disease_model_service
from app.services.serializers import (
    serialize_article,
    serialize_consultation,
    serialize_scan,
    serialize_user,
)

router = APIRouter(
    prefix="/api/admin",
    tags=["Admin Management"],
    dependencies=[Depends(require_roles("admin"))],
)


@router.get("/overview")
def get_admin_overview(db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    farmers_count = db.query(User).filter(User.role == "farmer").count()
    experts_count = db.query(User).filter(User.role == "expert").count()
    admins_count = db.query(User).filter(User.role == "admin").count()
    total_scans = db.query(DiseaseScan).count()
    healthy_scans = db.query(DiseaseScan).filter(DiseaseScan.severity == "healthy").count()
    flagged_scans = db.query(DiseaseScan).filter(DiseaseScan.severity != "healthy").count()
    total_consultations = db.query(ConsultationRequest).count()
    pending_consultations = (
        db.query(ConsultationRequest)
        .filter(ConsultationRequest.status.in_(["Pending", "Assigned", "In Progress"]))
        .count()
    )
    responded_consultations = (
        db.query(ConsultationRequest)
        .filter(ConsultationRequest.status.in_(["Responded", "Closed"]))
        .count()
    )
    articles_count = db.query(KnowledgeArticle).count()

    disease_rows = (
        db.query(DiseaseScan.disease, func.count(DiseaseScan.id))
        .group_by(DiseaseScan.disease)
        .all()
    )
    disease_breakdown = [{"disease": d, "count": c} for d, c in disease_rows]

    status_rows = (
        db.query(ConsultationRequest.status, func.count(ConsultationRequest.id))
        .group_by(ConsultationRequest.status)
        .all()
    )
    consultation_breakdown = [{"status": s, "count": c} for s, c in status_rows]

    return {
        "counts": {
            "totalUsers": total_users,
            "farmers": farmers_count,
            "experts": experts_count,
            "admins": admins_count,
            "totalScans": total_scans,
            "healthyScans": healthy_scans,
            "flaggedScans": flagged_scans,
            "totalConsultations": total_consultations,
            "pendingConsultations": pending_consultations,
            "respondedConsultations": responded_consultations,
            "knowledgeArticles": articles_count,
        },
        "diseaseBreakdown": disease_breakdown,
        "consultationBreakdown": consultation_breakdown,
        "integrations": {
            "mobilenetV2Configured": disease_model_service.is_configured(),
            "databaseEngine": "PostgreSQL / SQLAlchemy",
        },
    }


@router.get("/users")
def list_users(role: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(User)
    if role and role != "ALL":
        q = q.filter(User.role == role)
    users = q.order_by(User.created_at.desc()).all()
    return [serialize_user(u) for u in users]


@router.post("/experts", status_code=status.HTTP_201_CREATED)
def create_expert(payload: AdminCreateExpertRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    expert = User(
        id=f"expert-{uuid.uuid4().hex[:6]}",
        name=payload.name.strip(),
        email=email,
        phone=payload.phone.strip(),
        password_hash=hash_password(payload.password),
        role="expert",
        preferred_language=payload.preferred_language,
        location=payload.location.strip(),
        specialization=payload.specialization,
        qualifications=payload.qualifications,
        experience_years=payload.experience_years,
        languages=payload.languages,
        availability=payload.availability,
        bio=payload.bio,
        cases_handled=0,
        response_time_label="Usually replies within 6 hrs",
    )
    db.add(expert)
    db.commit()
    db.refresh(expert)
    return serialize_user(expert)


@router.patch("/users/{user_id}")
def update_user(user_id: str, payload: AdminUserUpdate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        if hasattr(user, k) and v is not None:
            setattr(user, k, v)
    db.commit()
    db.refresh(user)
    return serialize_user(user)


@router.delete("/users/{user_id}")
def delete_user(user_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    if user.role == "admin" and db.query(User).filter(User.role == "admin").count() <= 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete the last admin account.",
        )
    db.delete(user)
    db.commit()
    return {"deleted": True, "id": user_id}


@router.get("/scans")
def list_all_scans(disease: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(DiseaseScan)
    if disease and disease != "ALL":
        q = q.filter(DiseaseScan.disease == disease)
    return [serialize_scan(s) for s in q.order_by(DiseaseScan.scanned_at.desc()).all()]


@router.delete("/scans/{scan_id}")
def delete_scan(scan_id: str, db: Session = Depends(get_db)):
    scan = db.query(DiseaseScan).filter(DiseaseScan.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Scan not found")
    db.delete(scan)
    db.commit()
    return {"deleted": True, "id": scan_id}


@router.get("/consultations")
def list_all_consultations(status_filter: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(ConsultationRequest)
    if status_filter and status_filter != "ALL":
        q = q.filter(ConsultationRequest.status == status_filter)
    return [serialize_consultation(c) for c in q.order_by(ConsultationRequest.updated_at.desc()).all()]


@router.patch("/consultations/{consultation_id}")
def assign_or_update_consultation(
    consultation_id: str,
    payload: UpdateConsultationStatusRequest,
    db: Session = Depends(get_db),
):
    req = db.query(ConsultationRequest).filter(ConsultationRequest.id == consultation_id).first()
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Consultation not found")
    req.status = payload.status
    if payload.expert_id:
        exp = db.query(User).filter(User.id == payload.expert_id, User.role == "expert").first()
        if exp:
            req.expert_id = exp.id
            req.expert_name = exp.name
    elif payload.expert_name:
        req.expert_name = payload.expert_name
    req.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(req)
    return serialize_consultation(req)


@router.post("/knowledge", status_code=status.HTTP_201_CREATED)
def create_knowledge_article(payload: KnowledgeArticleWrite, db: Session = Depends(get_db)):
    art_id = f"art-{uuid.uuid4().hex[:6]}"
    raw_slug = payload.slug or re.sub(r"[^a-z0-9]+", "-", payload.title.en.lower()).strip("-")
    slug = f"{raw_slug}-{art_id[-4:]}"
    art = KnowledgeArticle(
        id=art_id,
        slug=slug,
        category=payload.category,
        title_en=payload.title.en,
        title_ur=payload.title.ur,
        summary_en=payload.summary.en,
        summary_ur=payload.summary.ur,
        content_en=payload.content.en,
        content_ur=payload.content.ur,
        read_time_minutes=payload.read_time_minutes,
        image_url=payload.image_url or "/images/melon-farm-hero.svg",
        published_at=payload.published_at or datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        is_demo_content=payload.is_demo_content,
    )
    db.add(art)
    db.commit()
    db.refresh(art)
    return serialize_article(art)


@router.put("/knowledge/{article_id}")
def update_knowledge_article(
    article_id: str, payload: KnowledgeArticleWrite, db: Session = Depends(get_db)
):
    art = db.query(KnowledgeArticle).filter(KnowledgeArticle.id == article_id).first()
    if not art:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found")
    art.category = payload.category
    art.title_en = payload.title.en
    art.title_ur = payload.title.ur
    art.summary_en = payload.summary.en
    art.summary_ur = payload.summary.ur
    art.content_en = payload.content.en
    art.content_ur = payload.content.ur
    art.read_time_minutes = payload.read_time_minutes
    art.image_url = payload.image_url
    art.is_demo_content = payload.is_demo_content
    db.commit()
    db.refresh(art)
    return serialize_article(art)


@router.delete("/knowledge/{article_id}")
def delete_knowledge_article(article_id: str, db: Session = Depends(get_db)):
    art = db.query(KnowledgeArticle).filter(KnowledgeArticle.id == article_id).first()
    if not art:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found")
    db.delete(art)
    db.commit()
    return {"deleted": True, "id": article_id}
