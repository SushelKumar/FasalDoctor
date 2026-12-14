import uuid
from pathlib import Path
from fastapi import HTTPException, UploadFile, status
from app.core.config import get_settings

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_AUDIO_EXTENSIONS = {".webm", ".m4a", ".wav", ".mp3", ".ogg", ".aac", ".mp4"}


async def save_upload_file(
    upload: UploadFile,
    subfolder: str = "scans",
    kind: str = "image",
) -> tuple[str, Path]:
    settings = get_settings()
    original_name = upload.filename or f"upload.{'jpg' if kind == 'image' else 'webm'}"
    ext = Path(original_name).suffix.lower()

    if kind == "image":
        if not ext:
            ext = ".jpg"
        if ext not in ALLOWED_IMAGE_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported image format '{ext}'. Allowed: JPG, PNG, WEBP.",
            )
    else:
        if not ext:
            ext = ".webm"
        if ext not in ALLOWED_AUDIO_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported audio format '{ext}'.",
            )

    content = await upload.read()
    max_bytes = settings.MAX_UPLOAD_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum size of {settings.MAX_UPLOAD_MB} MB.",
        )
    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    target_dir = settings.upload_path / subfolder
    target_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid.uuid4().hex}{ext}"
    file_path = target_dir / filename
    file_path.write_bytes(content)

    # Served via FastAPI StaticFiles mounted at /uploads
    relative_url = f"/uploads/{subfolder}/{filename}"
    return relative_url, file_path
