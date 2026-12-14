from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import Notification, User
from app.services.serializers import serialize_notification

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])


@router.get("")
def list_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    items = (
        db.query(Notification)
        .filter(
            (Notification.user_id == current_user.id)
            | (Notification.role == current_user.role)
        )
        .order_by(Notification.timestamp.desc())
        .limit(50)
        .all()
    )
    return [serialize_notification(n) for n in items]


@router.patch("/{notif_id}/read")
def mark_read(
    notif_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    notif = db.query(Notification).filter(Notification.id == notif_id).first()
    if notif and (notif.user_id == current_user.id or notif.role == current_user.role):
        notif.read = True
        db.commit()
    return list_notifications(current_user=current_user, db=db)


@router.post("/read-all")
def mark_all_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.query(Notification).filter(
        (Notification.user_id == current_user.id) | (Notification.role == current_user.role)
    ).update({Notification.read: True}, synchronize_session=False)
    db.commit()
    return list_notifications(current_user=current_user, db=db)


@router.delete("")
def clear_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.query(Notification).filter(
        (Notification.user_id == current_user.id) | (Notification.role == current_user.role)
    ).delete(synchronize_session=False)
    db.commit()
    return []
