import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.models.models import User
from app.schemas.schemas import (
    ChangePasswordRequest,
    DemoLoginRequest,
    ForgotPasswordRequest,
    LoginRequest,
    RegisterRequest,
    UpdateProfileRequest,
)
from app.services.serializers import serialize_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    normalized_email = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == normalized_email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user_id = f"{payload.role}-{uuid.uuid4().hex[:8]}"
    user = User(
        id=user_id,
        name=payload.name.strip(),
        email=normalized_email,
        phone=payload.phone.strip(),
        password_hash=hash_password(payload.password),
        role=payload.role,
        preferred_language=payload.preferred_language,
        location=payload.location.strip(),
        farm_name=payload.farm_name
        or (f"{payload.name.split()[0]}'s Melon Farm" if payload.role == "farmer" else None),
        farm_size_acres=payload.farm_size_acres or (5.0 if payload.role == "farmer" else None),
        melon_variety=payload.melon_variety
        or ("Cantaloupe / Muskmelon" if payload.role == "farmer" else None),
        specialization=payload.specialization
        or ("Melon & Cucurbit Crop Advisory" if payload.role == "expert" else None),
        qualifications=payload.qualifications
        or ("Agricultural Specialist" if payload.role == "expert" else None),
        experience_years=payload.experience_years or (4 if payload.role == "expert" else None),
        languages=["English", "Urdu"] if payload.role == "expert" else None,
        availability="Available" if payload.role == "expert" else None,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.role)
    return {"accessToken": token, "tokenType": "bearer", "user": serialize_user(user)}


@router.post("/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    normalized_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated by an administrator.",
        )

    token = create_access_token(user.id, user.role)
    return {"accessToken": token, "tokenType": "bearer", "user": serialize_user(user)}


@router.post("/demo-login")
def demo_login(payload: DemoLoginRequest, db: Session = Depends(get_db)):
    user = (
        db.query(User)
        .filter(User.role == payload.role, User.is_active.is_(True))
        .order_by(User.created_at.asc())
        .first()
    )
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No active {payload.role} demo account found.",
        )
    token = create_access_token(user.id, user.role)
    return {"accessToken": token, "tokenType": "bearer", "user": serialize_user(user)}


@router.post("/logout")
def logout():
    return {"message": "Logged out successfully"}


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {"user": serialize_user(current_user)}


@router.put("/profile")
def update_profile(
    payload: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    data = payload.model_dump(exclude_unset=True)
    if "email" in data and data["email"]:
        new_email = str(data["email"]).strip().lower()
        conflict = (
            db.query(User).filter(User.email == new_email, User.id != current_user.id).first()
        )
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email is already used by another account.",
            )
        current_user.email = new_email
        del data["email"]

    for field, value in data.items():
        if hasattr(current_user, field) and value is not None:
            setattr(current_user, field, value)

    db.commit()
    db.refresh(current_user)
    return {"user": serialize_user(current_user)}


@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )
    current_user.password_hash = hash_password(payload.new_password)
    db.commit()
    return {"message": "Password updated successfully"}


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    exists = db.query(User).filter(User.email == payload.email.strip().lower()).first()
    return {
        "message": (
            "If an account exists for that email, password reset instructions have been queued "
            "(configure SMTP to deliver live reset emails)."
        ),
        "accountFound": bool(exists),
    }
