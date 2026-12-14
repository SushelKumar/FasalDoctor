from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import get_settings
from app.core.database import Base, SessionLocal, engine
from app.routers import admin, auth, consultations, disease, knowledge, notifications, weather
from app.routers.assistant import assistant_router, speech_router
from app.services.seed_service import seed_initial_data


@asynccontextmanager
async def lifespan(_app: FastAPI):
    settings = get_settings()
    settings.upload_path.mkdir(parents=True, exist_ok=True)
    Base.metadata.create_all(bind=engine)
    if settings.SEED_DEMO_DATA:
        db = SessionLocal()
        try:
            seed_initial_data(db)
        finally:
            db.close()
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.APP_NAME,
        version="1.0.0",
        description="Shared FastAPI backend for FasalDoctor (Farmer Mobile App, Expert Web Portal, Admin Web Portal)",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    settings.upload_path.mkdir(parents=True, exist_ok=True)
    app.mount("/uploads", StaticFiles(directory=str(settings.upload_path)), name="uploads")

    @app.get("/health", tags=["Health"])
    def health_check():
        return {"status": "ok", "service": settings.APP_NAME}

    app.include_router(auth.router)
    app.include_router(disease.router)
    app.include_router(weather.router)
    app.include_router(assistant_router)
    app.include_router(speech_router)
    app.include_router(consultations.router)
    app.include_router(knowledge.router)
    app.include_router(notifications.router)
    app.include_router(admin.router)

    return app


app = create_app()
