import uuid
from typing import Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, get_optional_user
from app.models.models import DiseaseScan, Notification, User
from app.services.disease_model_service import DISEASE_METADATA, disease_model_service
from app.services.serializers import serialize_scan
from app.services.storage_service import save_upload_file

router = APIRouter(prefix="/api/disease", tags=["Disease Detection"])


@router.get("/model-status")
def get_model_status():
    configured = disease_model_service.is_configured()
    return {
        "configured": configured,
        "engine": "MobileNetV2 (PyTorch)" if configured else "Unconfigured (Demo Fallback)",
        "classes": list(DISEASE_METADATA.keys()),
    }


@router.post("/predict", status_code=status.HTTP_201_CREATED)
async def predict_disease(
    file: UploadFile = File(...),
    farmer_id: Optional[str] = Form(None),
    location: Optional[str] = Form(None),
    notes: Optional[str] = Form(None),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    resolved_farmer = current_user
    if resolved_farmer is None and farmer_id:
        resolved_farmer = db.query(User).filter(User.id == farmer_id).first()
    if resolved_farmer is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required to save disease scan records.",
        )

    relative_url, disk_path = await save_upload_file(file, subfolder="scans", kind="image")
    pred = disease_model_service.predict(disk_path, original_filename=file.filename or "")

    scan_id = f"scan-{uuid.uuid4().hex[:6]}"
    scan = DiseaseScan(
        id=scan_id,
        farmer_id=resolved_farmer.id,
        farmer_name=resolved_farmer.name,
        image_url=relative_url,
        disease=pred.disease,
        confidence=pred.confidence,
        status=pred.status,
        severity=pred.severity,
        location=location or resolved_farmer.location or "Multan, Punjab",
        notes=notes,
        is_mock_prediction=pred.is_mock_prediction,
        model_engine=pred.model_engine,
        saved_to_history=True,
        shared_with_expert=False,
    )
    db.add(scan)

    notif = Notification(
        id=f"notif-{uuid.uuid4().hex[:8]}",
        user_id=resolved_farmer.id,
        role="farmer",
        type="scan",
        title_en="Disease scan completed",
        title_ur="پتے کا اسکین مکمل ہو گیا",
        message_en=f"Possible {pred.disease} ({pred.confidence:.1f}% confidence).",
        message_ur=f"ممکنہ نتیجہ: {pred.disease}۔",
        read=False,
        link=f"/farmer/scan-results/{scan_id}",
    )
    db.add(notif)
    db.commit()
    db.refresh(scan)

    return serialize_scan(scan)


@router.get("/history")
def get_scan_history(
    farmer_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(DiseaseScan)
    if current_user.role == "farmer":
        query = query.filter(DiseaseScan.farmer_id == current_user.id)
    elif farmer_id:
        query = query.filter(DiseaseScan.farmer_id == farmer_id)

    scans = query.order_by(DiseaseScan.scanned_at.desc()).all()
    return [serialize_scan(s) for s in scans]


@router.get("/{scan_id}")
def get_scan_by_id(
    scan_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scan = db.query(DiseaseScan).filter(DiseaseScan.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Scan record not found")
    if current_user.role == "farmer" and scan.farmer_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
    return serialize_scan(scan)


@router.patch("/{scan_id}/save")
def mark_scan_saved(
    scan_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scan = db.query(DiseaseScan).filter(DiseaseScan.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Scan record not found")
    if current_user.role == "farmer" and scan.farmer_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
    scan.saved_to_history = True
    db.commit()
    db.refresh(scan)
    return serialize_scan(scan)
