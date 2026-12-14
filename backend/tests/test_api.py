import asyncio
import io
import os
import tempfile

import httpx
from PIL import Image
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Configure test environment before importing app
TEST_DIR = tempfile.mkdtemp(prefix="fasaldoctor_test_")
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DIR}/test.db"
os.environ["UPLOAD_DIR"] = f"{TEST_DIR}/uploads"
os.environ["SEED_DEMO_DATA"] = "true"
os.environ["WEATHER_PROVIDER"] = "offline"

from app.core.database import Base, get_db  # noqa: E402
from app.main import create_app  # noqa: E402
from app.services.seed_service import seed_initial_data  # noqa: E402

test_engine = create_engine(
    os.environ["DATABASE_URL"], connect_args={"check_same_thread": False}
)
TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

Base.metadata.create_all(bind=test_engine)
with TestSessionLocal() as db:
    seed_initial_data(db)

app = create_app()


def override_get_db():
    db = TestSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


def _create_sample_leaf_bytes() -> bytes:
    img = Image.new("RGB", (224, 224), color=(50, 140, 60))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


def test_health():
    async def _run():
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url="http://test"
        ) as client:
            r = await client.get("/health")
            assert r.status_code == 200
            assert r.json()["status"] == "ok"

    asyncio.run(_run())


def test_full_farmer_expert_admin_sync_workflow():
    async def _run():
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url="http://test"
        ) as client:
            # 1. Farmer Registration
            reg = await client.post(
                "/api/auth/register",
                json={
                    "name": "Zainab Bibi",
                    "email": "zainab.farmer@test.pk",
                    "phone": "+92 300 9988776",
                    "password": "password123",
                    "preferredLanguage": "ur",
                    "location": "Multan, Punjab",
                    "role": "farmer",
                },
            )
            assert reg.status_code == 201, reg.text
            farmer_data = reg.json()
            farmer_token = farmer_data["accessToken"]
            farmer_id = farmer_data["user"]["id"]
            farmer_headers = {"Authorization": f"Bearer {farmer_token}"}

            # 2. Farmer Login
            login = await client.post(
                "/api/auth/login",
                json={"email": "zainab.farmer@test.pk", "password": "password123"},
            )
            assert login.status_code == 200
            assert login.json()["user"]["id"] == farmer_id

            # 3. Disease Image Upload & Prediction
            leaf_bytes = _create_sample_leaf_bytes()
            pred = await client.post(
                "/api/disease/predict",
                headers=farmer_headers,
                files={"file": ("powdery-leaf.jpg", leaf_bytes, "image/jpeg")},
                data={"location": "Multan, Block E", "notes": "White spots on lower leaf"},
            )
            assert pred.status_code == 201, pred.text
            scan = pred.json()
            assert scan["farmerId"] == farmer_id
            assert scan["disease"] == "Powdery Mildew"
            assert scan["imageUrl"].startswith("/uploads/scans/")
            assert scan["isMockPrediction"] is True

            # Verify uploaded file is served cleanly
            img_resp = await client.get(scan["imageUrl"])
            assert img_resp.status_code == 200

            # 4. Scan History Retrieval
            hist = await client.get("/api/disease/history", headers=farmer_headers)
            assert hist.status_code == 200
            assert any(s["id"] == scan["id"] for s in hist.json())

            # 5. Weather Advisory
            weather = await client.get("/api/weather/advisory?location=Multan,%20Punjab")
            assert weather.status_code == 200
            w_data = weather.json()
            assert "advisory" in w_data and len(w_data["forecast"]) == 7

            # 6. AI Assistant & Speech-to-Text
            chat = await client.post(
                "/api/assistant/chat",
                headers=farmer_headers,
                json={"message": "What are symptoms of powdery mildew?", "language": "en"},
            )
            assert chat.status_code == 200
            assert "assistantMessage" in chat.json()

            stt = await client.post(
                "/api/speech/transcribe",
                files={"audio": ("voice.webm", b"dummy-audio-bytes", "audio/webm")},
                data={"language": "ur"},
            )
            assert stt.status_code == 200
            assert stt.json()["configured"] is False
            assert stt.json()["language"] == "ur"

            # 7. Farmer Submits Consultation Request linked to Scan
            consult = await client.post(
                "/api/consultations",
                headers=farmer_headers,
                json={
                    "subject": "Need review for powdery leaf spots",
                    "description": "Uploaded leaf photo from Block E showing white spots.",
                    "cropType": "Melon",
                    "category": "Leaf Disease",
                    "preferredLanguage": "ur",
                    "images": [scan["imageUrl"]],
                    "expertId": "expert-1",
                    "priority": "High",
                    "linkedScanId": scan["id"],
                    "linkedScanSummary": f"Possible {scan['disease']} ({scan['confidence']}%)",
                },
            )
            assert consult.status_code == 201, consult.text
            ticket = consult.json()
            ticket_id = ticket["id"]
            assert ticket["status"] == "Assigned"

            # 8. Expert Logs In & Sees the Farmer's Request
            exp_login = await client.post(
                "/api/auth/login",
                json={"email": "dr.ahmed.expert@fasaldoctor.demo", "password": "demo1234"},
            )
            assert exp_login.status_code == 200
            expert_headers = {"Authorization": f"Bearer {exp_login.json()['accessToken']}"}

            exp_queue = await client.get("/api/consultations/expert", headers=expert_headers)
            assert exp_queue.status_code == 200
            assert any(r["id"] == ticket_id for r in exp_queue.json())

            # 9. Expert Submits Recommendation
            reply = await client.post(
                f"/api/consultations/{ticket_id}/messages",
                headers=expert_headers,
                json={
                    "text": "Remove shaded lower leaves and irrigate before 9 AM.",
                    "language": "en",
                    "preventiveSuggestions": ["Improve airflow between vines"],
                    "treatmentGuidance": ["Confirm wettable sulfur locally"],
                    "newStatus": "Responded",
                },
            )
            assert reply.status_code == 200, reply.text
            assert reply.json()["status"] == "Responded"
            assert len(reply.json()["messages"]) == 2

            # 10. Farmer Views Expert Response & Notification in Shared Backend
            farmer_cases = await client.get(
                f"/api/consultations/farmer/{farmer_id}", headers=farmer_headers
            )
            assert farmer_cases.status_code == 200
            matched = next(c for c in farmer_cases.json() if c["id"] == ticket_id)
            assert matched["status"] == "Responded"
            assert len(matched["messages"]) == 2

            notifs = await client.get("/api/notifications", headers=farmer_headers)
            assert notifs.status_code == 200
            assert len(notifs.json()) >= 2

            # 11. Admin Portal Management Flows
            adm_login = await client.post(
                "/api/auth/login",
                json={"email": "admin@fasaldoctor.demo", "password": "admin1234"},
            )
            assert adm_login.status_code == 200
            admin_headers = {"Authorization": f"Bearer {adm_login.json()['accessToken']}"}

            overview = await client.get("/api/admin/overview", headers=admin_headers)
            assert overview.status_code == 200
            assert overview.json()["counts"]["farmers"] >= 3
            assert overview.json()["counts"]["totalScans"] >= 7

            new_art = await client.post(
                "/api/admin/knowledge",
                headers=admin_headers,
                json={
                    "category": "Prevention",
                    "title": {"en": "Drip Irrigation Hygiene", "ur": "ڈرپ آبپاشی کی صفائی"},
                    "summary": {"en": "Keep lines clean.", "ur": "لائنیں صاف رکھیں۔"},
                    "content": {"en": ["Flush lines weekly."], "ur": ["ہفتہ وار صفائی کریں۔"]},
                    "readTimeMinutes": 3,
                },
            )
            assert new_art.status_code == 201
            art_id = new_art.json()["id"]

            kb = await client.get("/api/knowledge")
            assert kb.status_code == 200
            assert any(a["id"] == art_id for a in kb.json())

            del_art = await client.delete(f"/api/admin/knowledge/{art_id}", headers=admin_headers)
            assert del_art.status_code == 200

    asyncio.run(_run())
