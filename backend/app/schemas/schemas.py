from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field

Language = Literal["en", "ur"]
UserRole = Literal["farmer", "expert", "admin"]
AvailabilityStatus = Literal["Available", "Busy", "Offline"]
ConsultationStatus = Literal["Pending", "Assigned", "In Progress", "Responded", "Closed"]
ConsultationPriority = Literal["Low", "Medium", "High"]
DiseaseSeverity = Literal["healthy", "moderate", "high"]


def to_camel(string: str) -> str:
    parts = string.split("_")
    return parts[0] + "".join(w.capitalize() for w in parts[1:])


class CamelModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
    )


class BilingualText(CamelModel):
    en: str
    ur: str


class BilingualList(CamelModel):
    en: List[str]
    ur: List[str]


# ==================== AUTH & USERS ====================


class UserOut(CamelModel):
    id: str
    name: str
    email: EmailStr
    phone: str
    role: UserRole
    preferred_language: Language = "en"
    location: str
    avatar_url: Optional[str] = None
    is_active: bool = True
    created_at: datetime
    # Farmer specific
    farm_name: Optional[str] = None
    farm_size_acres: Optional[float] = None
    melon_variety: Optional[str] = None
    # Expert specific
    specialization: Optional[str] = None
    qualifications: Optional[str] = None
    experience_years: Optional[int] = None
    languages: Optional[List[str]] = None
    availability: Optional[AvailabilityStatus] = None
    bio: Optional[str] = None


class LoginRequest(CamelModel):
    email: EmailStr
    password: str = Field(min_length=1)
    remember_me: Optional[bool] = True


class DemoLoginRequest(CamelModel):
    role: UserRole


class RegisterRequest(CamelModel):
    name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str = Field(min_length=5, max_length=40)
    password: str = Field(min_length=6)
    preferred_language: Language = "en"
    location: str = Field(min_length=2, max_length=255)
    role: Literal["farmer", "expert"] = "farmer"
    farm_name: Optional[str] = None
    farm_size_acres: Optional[float] = None
    melon_variety: Optional[str] = None
    specialization: Optional[str] = None
    qualifications: Optional[str] = None
    experience_years: Optional[int] = None


class AuthResponse(CamelModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class UpdateProfileRequest(CamelModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    preferred_language: Optional[Language] = None
    avatar_url: Optional[str] = None
    farm_name: Optional[str] = None
    farm_size_acres: Optional[float] = None
    melon_variety: Optional[str] = None
    specialization: Optional[str] = None
    qualifications: Optional[str] = None
    experience_years: Optional[int] = None
    languages: Optional[List[str]] = None
    availability: Optional[AvailabilityStatus] = None
    bio: Optional[str] = None


class ChangePasswordRequest(CamelModel):
    current_password: str
    new_password: str = Field(min_length=6)


class ForgotPasswordRequest(CamelModel):
    email: EmailStr


class ExpertProfileOut(CamelModel):
    id: str
    name: str
    email: EmailStr
    avatar_url: str = ""
    specialization: str
    qualifications: str
    experience_years: int
    languages: List[str]
    availability: AvailabilityStatus
    location: str
    bio: BilingualText
    cases_handled: int
    response_time_label: str
    is_demo_profile: bool = False


# ==================== DISEASE SCANS ====================


class DiseaseScanOut(CamelModel):
    id: str
    farmer_id: str
    farmer_name: str
    image_url: str
    disease: str
    confidence: float
    status: str
    severity: DiseaseSeverity
    scanned_at: datetime
    location: str
    notes: Optional[str] = None
    is_mock_prediction: bool
    model_engine: Optional[str] = None
    saved_to_history: bool
    shared_with_expert: bool = False


# ==================== WEATHER ====================


class WeatherCurrent(CamelModel):
    temperature: float
    feels_like: float
    humidity: float
    rainfall_mm: float
    wind_speed_kmh: float
    condition: str
    uv_index: float = 5.0


class WeatherAdvisoryBlock(CamelModel):
    risk_level: Literal["Low", "Moderate", "High"]
    headline: BilingualText
    message: BilingualText
    environmental_factors: BilingualList
    preventive_actions: BilingualList


class DailyForecastOut(CamelModel):
    day: str
    date: str
    temp_max: float
    temp_min: float
    humidity: float
    rainfall_mm: float
    wind_kmh: float
    condition: str
    risk_level: Literal["Low", "Moderate", "High"]


class WeatherAdvisoryResponse(CamelModel):
    location: str
    updated_at: datetime
    is_mock_data: bool
    source_label: str
    current: WeatherCurrent
    advisory: WeatherAdvisoryBlock
    forecast: List[DailyForecastOut]


# ==================== CONSULTATIONS ====================


class ConsultationMessageOut(CamelModel):
    id: str
    sender_id: str
    sender_name: str
    sender_role: UserRole
    language: Language
    text: str
    preventive_suggestions: Optional[List[str]] = None
    treatment_guidance: Optional[List[str]] = None
    timestamp: datetime


class ConsultationOut(CamelModel):
    id: str
    farmer_id: str
    farmer_name: str
    farmer_location: str
    farmer_phone: str
    subject: str
    description: str
    crop_type: str
    category: str
    preferred_language: Language
    images: List[str]
    expert_id: Optional[str] = None
    expert_name: Optional[str] = None
    status: ConsultationStatus
    priority: ConsultationPriority
    created_at: datetime
    updated_at: datetime
    linked_scan_id: Optional[str] = None
    linked_scan_summary: Optional[str] = None
    weather_context: Optional[str] = None
    messages: List[ConsultationMessageOut] = []


class CreateConsultationRequest(CamelModel):
    farmer_id: Optional[str] = None
    farmer_name: Optional[str] = None
    farmer_location: Optional[str] = None
    farmer_phone: Optional[str] = None
    subject: str = Field(min_length=3)
    description: str = Field(min_length=5)
    crop_type: str = "Melon"
    category: str = "Leaf Disease"
    preferred_language: Language = "en"
    images: List[str] = []
    expert_id: Optional[str] = None
    priority: ConsultationPriority = "Medium"
    linked_scan_id: Optional[str] = None
    linked_scan_summary: Optional[str] = None
    weather_context: Optional[str] = None


class SendConsultationMessageRequest(CamelModel):
    text: str = Field(min_length=1)
    language: Language = "en"
    preventive_suggestions: Optional[List[str]] = None
    treatment_guidance: Optional[List[str]] = None
    new_status: Optional[ConsultationStatus] = None
    assign_expert_id: Optional[str] = None
    assign_expert_name: Optional[str] = None


class UpdateConsultationStatusRequest(CamelModel):
    status: ConsultationStatus
    expert_id: Optional[str] = None
    expert_name: Optional[str] = None


# ==================== KNOWLEDGE CENTER ====================


class KnowledgeArticleOut(CamelModel):
    id: str
    slug: str
    category: str
    title: BilingualText
    summary: BilingualText
    content: BilingualList
    read_time_minutes: int
    image_url: str
    published_at: str
    is_demo_content: bool = False


class KnowledgeArticleWrite(CamelModel):
    slug: Optional[str] = None
    category: str
    title: BilingualText
    summary: BilingualText
    content: BilingualList
    read_time_minutes: int = 4
    image_url: str = "/images/melon-farm-hero.svg"
    published_at: Optional[str] = None
    is_demo_content: bool = False


# ==================== NOTIFICATIONS ====================


class NotificationOut(CamelModel):
    id: str
    user_id: str
    role: UserRole
    type: str
    title: BilingualText
    message: BilingualText
    timestamp: datetime
    read: bool
    link: str


# ==================== ASSISTANT & SPEECH ====================


class AssistantChatRequest(CamelModel):
    message: str = Field(min_length=1)
    language: Language = "en"
    via_voice: bool = False


class AssistantMessageOut(CamelModel):
    id: str
    sender: Literal["user", "assistant"]
    text: str
    language: Language
    timestamp: datetime
    via_voice: bool = False
    is_demo_response: bool = True
    engine_label: Optional[str] = None


class TranscriptionOut(CamelModel):
    text: str
    language: Language
    is_demo_mode: bool
    configured: bool
    engine_label: str


# ==================== ADMIN ====================


class AdminUserUpdate(CamelModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    role: Optional[UserRole] = None
    is_active: Optional[bool] = None
    availability: Optional[AvailabilityStatus] = None
    specialization: Optional[str] = None
    qualifications: Optional[str] = None
    experience_years: Optional[int] = None


class AdminCreateExpertRequest(CamelModel):
    name: str = Field(min_length=2)
    email: EmailStr
    phone: str = Field(min_length=5)
    password: str = Field(min_length=6)
    location: str = "Faisalabad, Punjab"
    preferred_language: Language = "en"
    specialization: str = "Crop Disease Specialist"
    qualifications: str = "Ph.D. Plant Pathology"
    experience_years: int = 5
    languages: List[str] = ["English", "Urdu"]
    availability: AvailabilityStatus = "Available"
    bio: str = ""
