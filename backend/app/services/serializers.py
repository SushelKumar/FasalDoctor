from app.models.models import (
    AssistantMessageRecord,
    ConsultationMessage,
    ConsultationRequest,
    DiseaseScan,
    KnowledgeArticle,
    Notification,
    User,
)


def serialize_user(u: User) -> dict:
    return {
        "id": u.id,
        "name": u.name,
        "email": u.email,
        "phone": u.phone,
        "role": u.role,
        "preferredLanguage": u.preferred_language,
        "location": u.location,
        "avatarUrl": u.avatar_url,
        "isActive": u.is_active,
        "createdAt": u.created_at.isoformat(),
        "farmName": u.farm_name,
        "farmSizeAcres": u.farm_size_acres,
        "melonVariety": u.melon_variety,
        "specialization": u.specialization,
        "qualifications": u.qualifications,
        "experienceYears": u.experience_years,
        "languages": u.languages or ["English", "Urdu"],
        "availability": u.availability,
        "bio": u.bio,
    }


def serialize_expert_profile(u: User) -> dict:
    return {
        "id": u.id,
        "name": u.name,
        "email": u.email,
        "avatarUrl": u.avatar_url or "",
        "specialization": u.specialization or "Agricultural Specialist",
        "qualifications": u.qualifications or "Plant Pathology",
        "experienceYears": u.experience_years or 5,
        "languages": u.languages or ["English", "Urdu"],
        "availability": u.availability or "Available",
        "location": u.location,
        "bio": {
            "en": u.bio or "Agricultural specialist supporting melon farmers.",
            "ur": u.bio_ur or u.bio or "خربوزے کے کاشتکاروں کی رہنمائی کے لیے زرعی ماہر۔",
        },
        "casesHandled": u.cases_handled or 0,
        "responseTimeLabel": u.response_time_label or "Usually replies within 6 hrs",
        "isDemoProfile": False,
    }


def serialize_scan(s: DiseaseScan) -> dict:
    return {
        "id": s.id,
        "farmerId": s.farmer_id,
        "farmerName": s.farmer_name,
        "imageUrl": s.image_url,
        "disease": s.disease,
        "confidence": s.confidence,
        "status": s.status,
        "severity": s.severity,
        "scannedAt": s.scanned_at.isoformat(),
        "location": s.location,
        "notes": s.notes,
        "isMockPrediction": s.is_mock_prediction,
        "modelEngine": s.model_engine,
        "savedToHistory": s.saved_to_history,
        "sharedWithExpert": s.shared_with_expert,
    }


def serialize_consultation_message(m: ConsultationMessage) -> dict:
    return {
        "id": m.id,
        "senderId": m.sender_id,
        "senderName": m.sender_name,
        "senderRole": m.sender_role,
        "language": m.language,
        "text": m.text,
        "preventiveSuggestions": m.preventive_suggestions,
        "treatmentGuidance": m.treatment_guidance,
        "timestamp": m.timestamp.isoformat(),
    }


def serialize_consultation(c: ConsultationRequest) -> dict:
    return {
        "id": c.id,
        "farmerId": c.farmer_id,
        "farmerName": c.farmer_name,
        "farmerLocation": c.farmer_location,
        "farmerPhone": c.farmer_phone,
        "subject": c.subject,
        "description": c.description,
        "cropType": c.crop_type,
        "category": c.category,
        "preferredLanguage": c.preferred_language,
        "images": c.images or [],
        "expertId": c.expert_id,
        "expertName": c.expert_name,
        "status": c.status,
        "priority": c.priority,
        "createdAt": c.created_at.isoformat(),
        "updatedAt": c.updated_at.isoformat(),
        "linkedScanId": c.linked_scan_id,
        "linkedScanSummary": c.linked_scan_summary,
        "weatherContext": c.weather_context,
        "messages": [serialize_consultation_message(m) for m in (c.messages or [])],
    }


def serialize_article(a: KnowledgeArticle) -> dict:
    return {
        "id": a.id,
        "slug": a.slug,
        "category": a.category,
        "title": {"en": a.title_en, "ur": a.title_ur},
        "summary": {"en": a.summary_en, "ur": a.summary_ur},
        "content": {"en": a.content_en or [], "ur": a.content_ur or []},
        "readTimeMinutes": a.read_time_minutes,
        "imageUrl": a.image_url,
        "publishedAt": a.published_at,
        "isDemoContent": a.is_demo_content,
    }


def serialize_notification(n: Notification) -> dict:
    return {
        "id": n.id,
        "userId": n.user_id,
        "role": n.role,
        "type": n.type,
        "title": {"en": n.title_en, "ur": n.title_ur},
        "message": {"en": n.message_en, "ur": n.message_ur},
        "timestamp": n.timestamp.isoformat(),
        "read": n.read,
        "link": n.link,
    }


def serialize_assistant_message(m: AssistantMessageRecord) -> dict:
    return {
        "id": m.id,
        "sender": m.sender,
        "text": m.text,
        "language": m.language,
        "timestamp": m.timestamp.isoformat(),
        "viaVoice": m.via_voice,
        "isDemoResponse": m.is_demo_response,
        "engineLabel": m.engine_label,
    }
