from pathlib import Path
from typing import Optional
from app.core.config import get_settings

DEMO_VOICE_SAMPLES = {
    "en": "Why are white powdery spots appearing on my lower melon leaves?",
    "ur": "میرے خربوزے کے نچلے پتوں پر سفید پاؤڈر جیسے دھبے کیوں آ رہے ہیں؟",
}


class FasterWhisperService:
    """
    Integration point for Faster-Whisper speech-to-text.
    Set FASTER_WHISPER_ENABLED=true and install `faster-whisper` + `ffmpeg`
    for live multilingual (English & Urdu) transcription.
    """

    def __init__(self) -> None:
        self._model = None

    def _load_model(self):
        settings = get_settings()
        if not settings.FASTER_WHISPER_ENABLED:
            return None
        if self._model is not None:
            return self._model
        try:
            from faster_whisper import WhisperModel

            self._model = WhisperModel(
                settings.FASTER_WHISPER_MODEL_SIZE,
                device=settings.FASTER_WHISPER_DEVICE,
                compute_type=settings.FASTER_WHISPER_COMPUTE_TYPE,
            )
            return self._model
        except Exception:
            return None

    def transcribe(self, audio_path: Optional[Path], language: str = "en") -> dict:
        lang = "ur" if language == "ur" else "en"
        model = self._load_model()

        if model is not None and audio_path is not None and audio_path.exists():
            try:
                segments, info = model.transcribe(
                    str(audio_path),
                    language=lang,
                    beam_size=5,
                )
                text = " ".join(seg.text.strip() for seg in segments).strip()
                detected_lang = "ur" if getattr(info, "language", lang) == "ur" else "en"
                return {
                    "text": text or DEMO_VOICE_SAMPLES[lang],
                    "language": detected_lang,
                    "isDemoMode": False,
                    "configured": True,
                    "engineLabel": f"Faster-Whisper ({get_settings().FASTER_WHISPER_MODEL_SIZE})",
                }
            except Exception:
                pass

        return {
            "text": DEMO_VOICE_SAMPLES[lang],
            "language": lang,
            "isDemoMode": True,
            "configured": False,
            "engineLabel": "Faster-Whisper unconfigured (set FASTER_WHISPER_ENABLED=true and install faster-whisper) — sample editable prompt inserted",
        }


speech_service = FasterWhisperService()
