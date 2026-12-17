import uuid
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.models import (
    ConsultationMessage,
    ConsultationRequest,
    DiseaseScan,
    Notification,
    User,
)
from app.schemas.schemas import (
    CreateConsultationRequest,
    SendConsultationMessageRequest,
    UpdateConsultationStatusRequest,
)
from app.services.serializers import serialize_consultation, serialize_expert_profile
from app.services.storage_service import save_upload_file

router = APIRouter(prefix="/api", tags=["Consultations & Experts"])


@router.get("/experts")
def list_experts(db: Session = Depends(get_db)):
    experts = (
        db.query(User)
        .filter(User.role == "expert", User.is_active.is_(True))
        .order_by(User.cases_handled.desc())
        .all()
    )
    return [serialize_expert_profile(e) for e in experts]


@router.post("/uploads/image", status_code=status.HTTP_201_CREATED)
async def upload_consultation_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    relative_url, _ = await save_upload_file(file, subfolder="consultations", kind="image")
    return {"imageUrl": relative_url}


@router.post("/consultations", status_code=status.HTTP_201_CREATED)
def create_consultation(
    payload: CreateConsultationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    farmer = current_user
    if current_user.role == "admin" and payload.farmer_id:
        found = db.query(User).filter(User.id == payload.farmer_id).first()
        if found:
            farmer = found

    chosen_expert: Optional[User] = None
    if payload.expert_id:
        chosen_expert = (
            db.query(User)
            .filter(User.id == payload.expert_id, User.role == "expert", User.is_active.is_(True))
            .first()
        )

    existing_count = db.query(ConsultationRequest).count()
    req_id = f"REQ-2026-{str(25 + existing_count).zfill(3)}"
    while db.query(ConsultationRequest).filter(ConsultationRequest.id == req_id).first():
        req_id = f"REQ-2026-{uuid.uuid4().hex[:4].upper()}"

    now = datetime.now(timezone.utc)
    req = ConsultationRequest(
        id=req_id,
        farmer_id=farmer.id,
        farmer_name=payload.farmer_name or farmer.name,
        farmer_location=payload.farmer_location or farmer.location,
        farmer_phone=payload.farmer_phone or farmer.phone,
        subject=payload.subject.strip(),
        description=payload.description.strip(),
        crop_type=payload.crop_type or "Melon",
        category=payload.category,
        preferred_language=payload.preferred_language,
        images=payload.images if payload.images else ["/images/leaf-healthy.svg"],
        expert_id=chosen_expert.id if chosen_expert else None,
        expert_name=chosen_expert.name if chosen_expert else None,
        status="Assigned" if chosen_expert else "Pending",
        priority=payload.priority,
        linked_scan_id=payload.linked_scan_id or None,
        linked_scan_summary=payload.linked_scan_summary,
        weather_context=payload.weather_context
        or "Local humidity & field advisory context attached",
        created_at=now,
        updated_at=now,
    )
    db.add(req)
    db.flush()

    initial_msg = ConsultationMessage(
        id=f"msg-{uuid.uuid4().hex[:8]}",
        consultation_id=req_id,
        sender_id=farmer.id,
        sender_name=req.farmer_name,
        sender_role="farmer",
        language=payload.preferred_language,
        text=payload.description.strip(),
        timestamp=now,
    )
    db.add(initial_msg)

    if payload.linked_scan_id:
        scan = db.query(DiseaseScan).filter(DiseaseScan.id == payload.linked_scan_id).first()
        if scan:
            scan.shared_with_expert = True

    # Notify assigned expert (or all active experts when unassigned)
    target_experts: List[User] = (
        [chosen_expert]
        if chosen_expert
        else db.query(User).filter(User.role == "expert", User.is_active.is_(True)).all()
    )
    for exp in target_experts:
        db.add(
            Notification(
                id=f"notif-{uuid.uuid4().hex[:8]}",
                user_id=exp.id,
                role="expert",
                type="consultation",
                title_en=f"New consultation request ({req_id})",
                title_ur=f"نئی مشاورت کی درخواست ({req_id})",
                message_en=f"{req.farmer_name} submitted: {req.subject}",
                message_ur=f"{req.farmer_name} نے نئی درخواست ارسال کی ہے۔",
                read=False,
                link=f"/expert/requests/{req_id}",
            )
        )

    db.commit()
    db.refresh(req)
    return serialize_consultation(req)


@router.get("/consultations/farmer/{farmer_id}")
def get_farmer_consultations(
    farmer_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    target_id = current_user.id if current_user.role == "farmer" else farmer_id
    items = (
        db.query(ConsultationRequest)
        .filter(ConsultationRequest.farmer_id == target_id)
        .order_by(ConsultationRequest.updated_at.desc())
        .all()
    )
    return [serialize_consultation(c) for c in items]


@router.get("/consultations/expert")
def get_expert_consultations(
    current_user: User = Depends(require_roles("expert", "admin")),
    db: Session = Depends(get_db),
):
    items = (
        db.query(ConsultationRequest)
        .order_by(ConsultationRequest.updated_at.desc())
        .all()
    )
    return [serialize_consultation(c) for c in items]


@router.get("/consultations/expert/farmers-history")
def get_farmers_history_for_expert(
    current_user: User = Depends(require_roles("expert", "admin")),
    db: Session = Depends(get_db),
):
    farmers = (
        db.query(User)
        .filter(User.role == "farmer")
        .order_by(User.created_at.desc())
        .all()
    )
    consultations = (
        db.query(ConsultationRequest)
        .order_by(ConsultationRequest.created_at.desc())
        .all()
    )
    scans = db.query(DiseaseScan).order_by(DiseaseScan.scanned_at.desc()).all()

    result = []
    for f in farmers:
        f_cases = [serialize_consultation(c) for c in consultations if c.farmer_id == f.id]
        f_scans = [
            {
                "id": s.id,
                "disease": s.disease,
                "confidence": s.confidence,
                "status": s.status,
                "scannedAt": s.scanned_at.isoformat(),
                "location": s.location,
            }
            for s in scans
            if s.farmer_id == f.id
        ]
        result.append(
            {
                "farmer": {
                    "id": f.id,
                    "name": f.name,
                    "location": f.location,
                    "phone": f.phone,
                    "melonVariety": f.melon_variety,
                    "farmName": f.farm_name,
                    "farmSizeAcres": f.farm_size_acres,
                },
                "cases": f_cases,
                "scans": f_scans,
            }
        )
    return result


@router.get("/consultations/{consultation_id}")
def get_consultation_by_id(
    consultation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    req = (
        db.query(ConsultationRequest)
        .filter(ConsultationRequest.id == consultation_id)
        .first()
    )
    if not req:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Consultation request not found"
        )
    if current_user.role == "farmer" and req.farmer_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
    return serialize_consultation(req)


@router.post("/consultations/{consultation_id}/messages")
def send_consultation_message(
    consultation_id: str,
    payload: SendConsultationMessageRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    req = (
        db.query(ConsultationRequest)
        .filter(ConsultationRequest.id == consultation_id)
        .first()
    )
    if not req:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Consultation request not found"
        )
    if current_user.role == "farmer" and req.farmer_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    now = datetime.now(timezone.utc)
    msg = ConsultationMessage(
        id=f"msg-{uuid.uuid4().hex[:8]}",
        consultation_id=req.id,
        sender_id=current_user.id,
        sender_name=current_user.name,
        sender_role=current_user.role,
        language=payload.language,
        text=payload.text.strip(),
        preventive_suggestions=payload.preventive_suggestions,
        treatment_guidance=payload.treatment_guidance,
        timestamp=now,
    )
    db.add(msg)

    if current_user.role == "expert":
        req.expert_id = payload.assign_expert_id or req.expert_id or current_user.id
        req.expert_name = payload.assign_expert_name or req.expert_name or current_user.name
        req.status = payload.new_status or "Responded"
        current_user.cases_handled = (current_user.cases_handled or 0) + 1

        db.add(
            Notification(
                id=f"notif-{uuid.uuid4().hex[:8]}",
                user_id=req.farmer_id,
                role="farmer",
                type="expert",
                title_en=f"Expert responded to {req.id}",
                title_ur=f"ماہر نے {req.id} کا جواب ارسال کیا",
                message_en=f"{current_user.name} sent recommendations for your melon crop.",
                message_ur=f"{current_user.name} نے آپ کی فصل کے لیے مشورہ ارسال کیا ہے۔",
                read=False,
                link=f"/farmer/consultation/{req.id}",
            )
        )
    elif payload.new_status:
        req.status = payload.new_status

    req.updated_at = now
    db.commit()
    db.refresh(req)
    return serialize_consultation(req)


@router.patch("/consultations/{consultation_id}/status")
def update_consultation_status(
    consultation_id: str,
    payload: UpdateConsultationStatusRequest,
    current_user: User = Depends(require_roles("expert", "admin")),
    db: Session = Depends(get_db),
):
    req = (
        db.query(ConsultationRequest)
        .filter(ConsultationRequest.id == consultation_id)
        .first()
    )
    if not req:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Consultation request not found"
        )
    req.status = payload.status
    if payload.expert_id:
        req.expert_id = payload.expert_id
    elif current_user.role == "expert" and not req.expert_id:
        req.expert_id = current_user.id

    if payload.expert_name:
        req.expert_name = payload.expert_name
    elif current_user.role == "expert" and not req.expert_name:
        req.expert_name = current_user.name

    req.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(req)
    return serialize_consultation(req)
