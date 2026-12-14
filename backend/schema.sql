-- FasalDoctor Shared PostgreSQL Schema
-- Used by Farmer Mobile App, Expert Web Portal, and Admin Web Portal via FastAPI

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users (Farmers, Agricultural Experts, Admins)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(40) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('farmer', 'expert', 'admin')),
    preferred_language VARCHAR(5) NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'ur')),
    location VARCHAR(255) NOT NULL DEFAULT 'Multan, Punjab',
    avatar_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    -- Farmer specific fields
    farm_name VARCHAR(255),
    farm_size_acres DOUBLE PRECISION,
    melon_variety VARCHAR(255),
    -- Expert specific fields
    specialization VARCHAR(255),
    qualifications VARCHAR(255),
    experience_years INTEGER,
    languages JSONB DEFAULT '["English", "Urdu"]'::jsonb,
    availability VARCHAR(20) DEFAULT 'Available' CHECK (availability IN ('Available', 'Busy', 'Offline')),
    bio TEXT,
    bio_ur TEXT,
    cases_handled INTEGER DEFAULT 0,
    response_time_label VARCHAR(120),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 2. Disease Scans
CREATE TABLE IF NOT EXISTS disease_scans (
    id VARCHAR(64) PRIMARY KEY,
    farmer_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    farmer_name VARCHAR(150) NOT NULL,
    image_url TEXT NOT NULL,
    disease VARCHAR(64) NOT NULL,
    confidence DOUBLE PRECISION NOT NULL,
    status VARCHAR(40) NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('healthy', 'moderate', 'high')),
    location VARCHAR(255) NOT NULL,
    notes TEXT,
    is_mock_prediction BOOLEAN NOT NULL DEFAULT TRUE,
    model_engine VARCHAR(120) DEFAULT 'Unconfigured (Demo Fallback)',
    saved_to_history BOOLEAN NOT NULL DEFAULT TRUE,
    shared_with_expert BOOLEAN NOT NULL DEFAULT FALSE,
    scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scans_farmer_id ON disease_scans(farmer_id);
CREATE INDEX IF NOT EXISTS idx_scans_scanned_at ON disease_scans(scanned_at DESC);

-- 3. Consultation Requests
CREATE TABLE IF NOT EXISTS consultation_requests (
    id VARCHAR(64) PRIMARY KEY,
    farmer_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    farmer_name VARCHAR(150) NOT NULL,
    farmer_location VARCHAR(255) NOT NULL,
    farmer_phone VARCHAR(40) NOT NULL,
    subject VARCHAR(300) NOT NULL,
    description TEXT NOT NULL,
    crop_type VARCHAR(120) NOT NULL DEFAULT 'Melon',
    category VARCHAR(60) NOT NULL,
    preferred_language VARCHAR(5) NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'ur')),
    images JSONB NOT NULL DEFAULT '[]'::jsonb,
    expert_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
    expert_name VARCHAR(150),
    status VARCHAR(30) NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'Assigned', 'In Progress', 'Responded', 'Closed')),
    priority VARCHAR(20) NOT NULL DEFAULT 'Medium'
        CHECK (priority IN ('Low', 'Medium', 'High')),
    linked_scan_id VARCHAR(64) REFERENCES disease_scans(id) ON DELETE SET NULL,
    linked_scan_summary TEXT,
    weather_context TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_consultations_farmer_id ON consultation_requests(farmer_id);
CREATE INDEX IF NOT EXISTS idx_consultations_expert_id ON consultation_requests(expert_id);
CREATE INDEX IF NOT EXISTS idx_consultations_status ON consultation_requests(status);

-- 4. Consultation Messages (Threaded farmer <-> expert conversation)
CREATE TABLE IF NOT EXISTS consultation_messages (
    id VARCHAR(64) PRIMARY KEY,
    consultation_id VARCHAR(64) NOT NULL REFERENCES consultation_requests(id) ON DELETE CASCADE,
    sender_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender_name VARCHAR(150) NOT NULL,
    sender_role VARCHAR(20) NOT NULL CHECK (sender_role IN ('farmer', 'expert', 'admin')),
    language VARCHAR(5) NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'ur')),
    text TEXT NOT NULL,
    preventive_suggestions JSONB,
    treatment_guidance JSONB,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_consultation_messages_cid ON consultation_messages(consultation_id);

-- 5. Knowledge Center Articles (Bilingual EN/UR)
CREATE TABLE IF NOT EXISTS knowledge_articles (
    id VARCHAR(64) PRIMARY KEY,
    slug VARCHAR(160) NOT NULL UNIQUE,
    category VARCHAR(80) NOT NULL,
    title_en VARCHAR(300) NOT NULL,
    title_ur VARCHAR(300) NOT NULL,
    summary_en TEXT NOT NULL,
    summary_ur TEXT NOT NULL,
    content_en JSONB NOT NULL DEFAULT '[]'::jsonb,
    content_ur JSONB NOT NULL DEFAULT '[]'::jsonb,
    read_time_minutes INTEGER NOT NULL DEFAULT 3,
    image_url TEXT NOT NULL,
    published_at VARCHAR(32) NOT NULL,
    is_demo_content BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Notifications (Shared across mobile & web)
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('farmer', 'expert', 'admin')),
    type VARCHAR(30) NOT NULL CHECK (type IN ('scan', 'expert', 'weather', 'consultation', 'system')),
    title_en VARCHAR(255) NOT NULL,
    title_ur VARCHAR(255) NOT NULL,
    message_en TEXT NOT NULL,
    message_ur TEXT NOT NULL,
    read BOOLEAN NOT NULL DEFAULT FALSE,
    link VARCHAR(255) NOT NULL DEFAULT '/',
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_role ON notifications(user_id, role);

-- 7. Assistant Chat History (Ask FasalDoctor)
CREATE TABLE IF NOT EXISTS assistant_messages (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender VARCHAR(20) NOT NULL CHECK (sender IN ('user', 'assistant')),
    text TEXT NOT NULL,
    language VARCHAR(5) NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'ur')),
    via_voice BOOLEAN NOT NULL DEFAULT FALSE,
    is_demo_response BOOLEAN NOT NULL DEFAULT TRUE,
    engine_label VARCHAR(120),
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assistant_messages_user ON assistant_messages(user_id);
