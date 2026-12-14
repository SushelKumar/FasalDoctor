import json
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Optional
from PIL import Image
from app.core.config import get_settings

DISEASE_CLASSES: List[str] = [
    "Anthracnose",
    "Downy Mildew",
    "Healthy Leaf",
    "Powdery Mildew",
]

DISEASE_METADATA: Dict[str, dict] = {
    "Healthy Leaf": {
        "status": "Healthy",
        "severity": "healthy",
        "name": {"en": "Healthy Leaf", "ur": "صحت مند پتا"},
    },
    "Powdery Mildew": {
        "status": "Attention Needed",
        "severity": "moderate",
        "name": {"en": "Powdery Mildew", "ur": "سفوفی پھپھوندی (پاؤڈری ملڈیو)"},
    },
    "Downy Mildew": {
        "status": "Action Recommended",
        "severity": "high",
        "name": {"en": "Downy Mildew", "ur": "روئیں دار پھپھوندی (ڈاؤنی ملڈیو)"},
    },
    "Anthracnose": {
        "status": "Action Recommended",
        "severity": "high",
        "name": {"en": "Anthracnose", "ur": "اینتھراکنوز (پتوں اور پھل کے دھبے)"},
    },
}


@dataclass
class PredictionResult:
    disease: str
    confidence: float
    status: str
    severity: str
    is_mock_prediction: bool
    model_engine: str


class MobileNetV2Service:
    """
    Integration point for MobileNetV2 melon leaf disease classification.
    - When MOBILENETV2_MODEL_PATH points to valid PyTorch (.pth/.pt) weights and
      torch/torchvision are installed, runs real MobileNetV2 inference.
    - When unconfigured, explicitly marks predictions with is_mock_prediction=True
      and clearly reports model_engine as Unconfigured Demo Fallback.
    """

    def __init__(self) -> None:
        self._model = None
        self._labels: List[str] = DISEASE_CLASSES
        self._loaded_path: Optional[str] = None

    def is_configured(self) -> bool:
        settings = get_settings()
        if not settings.MOBILENETV2_MODEL_PATH:
            return False
        return Path(settings.MOBILENETV2_MODEL_PATH).exists()

    def _try_load_model(self) -> bool:
        settings = get_settings()
        model_path = settings.MOBILENETV2_MODEL_PATH
        if not model_path or not Path(model_path).exists():
            return False

        if self._model is not None and self._loaded_path == model_path:
            return True

        try:
            import torch
            import torchvision.models as models

            if settings.MOBILENETV2_LABELS_PATH and Path(settings.MOBILENETV2_LABELS_PATH).exists():
                self._labels = json.loads(
                    Path(settings.MOBILENETV2_LABELS_PATH).read_text(encoding="utf-8")
                )

            # Try TorchScript first, then state_dict into MobileNetV2
            try:
                model = torch.jit.load(model_path, map_location="cpu")
            except Exception:
                model = models.mobilenet_v2(weights=None)
                in_features = model.classifier[1].in_features
                model.classifier[1] = torch.nn.Linear(in_features, len(self._labels))
                state = torch.load(model_path, map_location="cpu")
                if isinstance(state, dict) and "state_dict" in state:
                    state = state["state_dict"]
                model.load_state_dict(state)

            model.eval()
            self._model = model
            self._loaded_path = model_path
            return True
        except Exception:
            self._model = None
            return False

    def predict(self, image_path: Path, original_filename: str = "") -> PredictionResult:
        # Attempt live MobileNetV2 inference if configured
        if self._try_load_model():
            try:
                import torch
                from torchvision import transforms

                transform = transforms.Compose(
                    [
                        transforms.Resize((224, 224)),
                        transforms.ToTensor(),
                        transforms.Normalize(
                            mean=[0.485, 0.456, 0.406],
                            std=[0.229, 0.224, 0.225],
                        ),
                    ]
                )
                img = Image.open(image_path).convert("RGB")
                tensor = transform(img).unsqueeze(0)
                with torch.no_grad():
                    logits = self._model(tensor)
                    probs = torch.softmax(logits, dim=1)[0]
                    conf, idx = torch.max(probs, dim=0)
                disease = self._labels[int(idx)]
                meta = DISEASE_METADATA.get(disease, DISEASE_METADATA["Powdery Mildew"])
                return PredictionResult(
                    disease=disease,
                    confidence=round(float(conf) * 100.0, 1),
                    status=meta["status"],
                    severity=meta["severity"],
                    is_mock_prediction=False,
                    model_engine="MobileNetV2 (PyTorch)",
                )
            except Exception:
                pass

        # Honest unconfigured fallback (never claims to be a trained model)
        lower = original_filename.lower()
        if "powder" in lower or "white" in lower:
            disease, confidence = "Powdery Mildew", 89.2
        elif "downy" in lower or "yellow" in lower:
            disease, confidence = "Downy Mildew", 85.6
        elif "anthrac" in lower or "spot" in lower or "brown" in lower:
            disease, confidence = "Anthracnose", 82.4
        elif "health" in lower or "clean" in lower:
            disease, confidence = "Healthy Leaf", 93.8
        else:
            # Simple green-channel visual heuristic just for deterministic demo output
            try:
                with Image.open(image_path) as im:
                    rgb = im.convert("RGB").resize((64, 64))
                    pixels = list(rgb.getdata())
                    avg_r = sum(p[0] for p in pixels) / len(pixels)
                    avg_g = sum(p[1] for p in pixels) / len(pixels)
                    avg_b = sum(p[2] for p in pixels) / len(pixels)
                    if avg_g > avg_r * 1.15 and avg_g > avg_b * 1.15:
                        disease, confidence = "Healthy Leaf", 91.4
                    elif avg_r > 150 and avg_g > 150 and avg_b > 140:
                        disease, confidence = "Powdery Mildew", 86.7
                    elif avg_r > avg_b * 1.3 and avg_g >= avg_r * 0.85:
                        disease, confidence = "Downy Mildew", 83.9
                    else:
                        disease, confidence = "Anthracnose", 81.5
            except Exception:
                disease, confidence = "Powdery Mildew", 84.5

        meta = DISEASE_METADATA[disease]
        return PredictionResult(
            disease=disease,
            confidence=confidence,
            status=meta["status"],
            severity=meta["severity"],
            is_mock_prediction=True,
            model_engine="Unconfigured (Set MOBILENETV2_MODEL_PATH - Demo Fallback)",
        )


disease_model_service = MobileNetV2Service()
