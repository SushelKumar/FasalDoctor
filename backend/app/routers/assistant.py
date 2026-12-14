import uuid
from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import AssistantMessageRecord, User
from app.schemas.schemas import AssistantChatRequest
from app.services.assistant_service import generate_assistant_reply
from app.services.serializers import serialize_assistant_message
from app.services.speech_service import speech_service
from app.services.storage_service import save_upload_file

assistant_router = APIRouter(prefix="/api/assistant", tags=["AI Assistant"])
speech_router = APIRouter(prefix="/api/speech", tags=["Speech-to-Text"])


@assistant_router.get("/history")
def get_chat_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(AssistantMessageRecord)
        .filter(AssistantMessageRecord.user_id == current_user.id)
        .order_by(AssistantMessageRecord.timestamp.asc())
        .all()
    )
    return [serialize_assistant_message(r) for r in rows]


@assistant_router.post("/chat")
async def chat_with_assistant(
    payload: AssistantChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user_msg = AssistantMessageRecord(
        id=f"u-{uuid.uuid4().hex[:8]}",
        user_id=current_user.id,
        sender="user",
        text=payload.message.strip(),
        language=payload.language,
        via_voice=payload.via_voice,
        is_demo_response=False,
    )
    db.add(user_msg)

    reply = await generate_assistant_reply(payload.message.strip(), payload.language)
    assistant_msg = AssistantMessageRecord(
        id=f"a-{uuid.uuid4().hex[:8]}",
        user_id=current_user.id,
        sender="assistant",
        text=reply["text"],
        language=payload.language,
        via_voice=False,
        is_demo_response=reply["isDemoResponse"],
        engine_label=reply["engineLabel"],
    )
    db.add(assistant_msg)
    db.commit()
    db.refresh(user_msg)
    db.refresh(assistant_msg)

    return {
        "userMessage": serialize_assistant_message(user_msg),
        "assistantMessage": serialize_assistant_message(assistant_msg),
    }


@assistant_router.delete("/history")
def clear_chat_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.query(AssistantMessageRecord).filter(
        AssistantMessageRecord.user_id == current_user.id
    ).delete()
    db.commit()
    return {"message": "Conversation cleared"}


@speech_router.post("/transcribe")
async def transcribe_audio(
    audio: UploadFile = File(...),
    language: str = Form("en"),
):
    _, disk_path = await save_upload_file(audio, subfolder="audio", kind="audio")
    return speech_service.transcribe(disk_path, language=language)
