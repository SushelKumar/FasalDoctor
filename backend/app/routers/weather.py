from fastapi import APIRouter
from app.services.weather_service import LOCATION_PRESETS, get_weather_advisory

router = APIRouter(prefix="/api/weather", tags=["Weather Advisory"])


@router.get("/locations")
def list_locations():
    return {"locations": list(LOCATION_PRESETS.keys())}


@router.get("/advisory")
async def weather_advisory(location: str = "Multan, Punjab"):
    return await get_weather_advisory(location)
