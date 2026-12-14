from datetime import datetime, timezone
from typing import Dict, Tuple
import httpx
from app.core.config import get_settings

LOCATION_COORDS: Dict[str, Tuple[float, float]] = {
    "Multan, Punjab": (30.1575, 71.5249),
    "Bahawalpur, Punjab": (29.3956, 71.6836),
    "Faisalabad, Punjab": (31.4504, 73.1350),
    "Rahim Yar Khan, Punjab": (28.4212, 70.2989),
    "Lahore, Punjab": (31.5204, 74.3587),
    "Sargodha, Punjab": (32.0740, 72.6861),
}

LOCATION_PRESETS: Dict[str, dict] = {
    "Multan, Punjab": {
        "temperature": 26,
        "feelsLike": 27,
        "humidity": 76,
        "rainfallMm": 3.4,
        "windSpeedKmh": 11,
        "condition": "Partly Cloudy & Humid",
    },
    "Bahawalpur, Punjab": {
        "temperature": 28,
        "feelsLike": 29,
        "humidity": 68,
        "rainfallMm": 1.2,
        "windSpeedKmh": 14,
        "condition": "Warm & Mild Breeze",
    },
    "Faisalabad, Punjab": {
        "temperature": 24,
        "feelsLike": 24,
        "humidity": 81,
        "rainfallMm": 5.8,
        "windSpeedKmh": 9,
        "condition": "Humid & Overcast",
    },
    "Rahim Yar Khan, Punjab": {
        "temperature": 30,
        "feelsLike": 31,
        "humidity": 54,
        "rainfallMm": 0.0,
        "windSpeedKmh": 12,
        "condition": "Clear & Dry",
    },
    "Lahore, Punjab": {
        "temperature": 25,
        "feelsLike": 26,
        "humidity": 73,
        "rainfallMm": 2.1,
        "windSpeedKmh": 10,
        "condition": "Mild & Humid",
    },
    "Sargodha, Punjab": {
        "temperature": 26,
        "feelsLike": 27,
        "humidity": 65,
        "rainfallMm": 0.6,
        "windSpeedKmh": 12,
        "condition": "Partly Cloudy",
    },
}


def _compute_risk(humidity: float, rainfall_mm: float) -> str:
    if humidity >= 75 or rainfall_mm >= 5.0:
        return "High"
    if humidity >= 62 or rainfall_mm >= 1.0:
        return "Moderate"
    return "Low"


def _build_advisory_block(risk_level: str, humidity: float, rainfall_mm: float) -> dict:
    if risk_level == "High":
        headline = {
            "en": "Elevated Moisture & Fungal Risk Advisory",
            "ur": "نمی اور پھپھوندی کے خطرے کا موسمی مشورہ",
        }
        message = {
            "en": f"High relative humidity ({humidity:.0f}%) and moisture ({rainfall_mm:.1f} mm) may create favorable conditions for Downy Mildew and Anthracnose. Monitor melon leaves regularly. Indicative advisory only.",
            "ur": f"ہوا میں زیادہ نمی ({humidity:.0f}%) اور بارش ({rainfall_mm:.1f} ملی میٹر) ڈاؤنی ملڈیو اور اینتھراکنوز کے لیے سازگار ماحول پیدا کر سکتی ہے۔ پتوں کا باقاعدگی سے معائنہ کریں۔",
        }
    elif risk_level == "Moderate":
        headline = {
            "en": "Moderate Humidity Scouting Advisory",
            "ur": "درمیانی نمی — فصل کے معائنے کا مشورہ",
        }
        message = {
            "en": f"Moderate humidity ({humidity:.0f}%) warrants routine morning inspection of lower melon leaves for early Powdery Mildew or Downy Mildew spots.",
            "ur": f"درمیانی نمی ({humidity:.0f}%) کے باعث صبح کے وقت نچلے پتوں کا باقاعدہ معائنہ مفید رہے گا۔",
        }
    else:
        headline = {
            "en": "Low Fungal Risk — Favorable Dry Conditions",
            "ur": "پھپھوندی کا کم خطرہ — خشک اور سازگار موسم",
        }
        message = {
            "en": f"Relatively dry conditions ({humidity:.0f}% humidity) reduce downy mildew pressure, though shaded dense canopies should still be checked for Powdery Mildew.",
            "ur": f"نسبتاً خشک موسم ({humidity:.0f}% نمی) میں ڈاؤنی ملڈیو کا خطرہ کم ہے، تاہم گھنی بیلوں کو سفوفی پھپھوندی کے لیے چیک کرتے رہیں۔",
        }

    return {
        "riskLevel": risk_level,
        "headline": headline,
        "message": message,
        "environmentalFactors": {
            "en": [
                f"Current relative humidity measured around {humidity:.0f}%",
                f"Recent/forecasted precipitation around {rainfall_mm:.1f} mm",
                "Morning dew retention increases spore germination risk on dense canopies",
            ],
            "ur": [
                f"ہوا میں نمی کی موجودہ سطح تقریباً {humidity:.0f}% ہے",
                f"بارش کی مقدار تقریباً {rainfall_mm:.1f} ملی میٹر ہے",
                "صبح کی شبنم زیادہ دیر رہنے سے پتوں پر فنگس کا خطرہ بڑھ سکتا ہے",
            ],
        },
        "preventiveActions": {
            "en": [
                "Shift irrigation to early morning (6:00–9:00 AM) so leaves dry before sunset",
                "Clear weeds along melon rows to improve air circulation",
                "Inspect lower leaf undersides before and after rain events",
                "Consult a local agronomist if angular yellow spots appear rapidly",
            ],
            "ur": [
                "آبپاشی صبح سویرے کریں تاکہ سورج غروب ہونے سے پہلے پتے خشک ہو جائیں",
                "ہوا کی آمدورفت بہتر بنانے کے لیے بیلوں کے درمیان جڑی بوٹیاں صاف رکھیں",
                "بارش سے پہلے اور بعد میں نچلے پتوں کی نچلی سطح کا معائنہ کریں",
                "اگر پیلے زاویہ دار دھبے تیزی سے بڑھیں تو زرعی ماہر سے رجوع کریں",
            ],
        },
    }


async def get_weather_advisory(location: str = "Multan, Punjab") -> dict:
    settings = get_settings()
    coords = LOCATION_COORDS.get(location, LOCATION_COORDS["Multan, Punjab"])
    lat, lon = coords

    # 1. Try OpenWeatherMap if API key configured
    if settings.OPENWEATHER_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=4.0) as client:
                resp = await client.get(
                    "https://api.openweathermap.org/data/2.5/forecast",
                    params={
                        "lat": lat,
                        "lon": lon,
                        "appid": settings.OPENWEATHER_API_KEY,
                        "units": "metric",
                    },
                )
                resp.raise_for_status()
                owm = resp.json()
                first = owm["list"][0]
                humidity = float(first["main"]["humidity"])
                temp = float(first["main"]["temp"])
                feels_like = float(first["main"]["feels_like"])
                rain_mm = float(first.get("rain", {}).get("3h", 0.0))
                wind_kmh = round(float(first["wind"]["speed"]) * 3.6, 1)
                cond = first["weather"][0]["description"].title()
                risk = _compute_risk(humidity, rain_mm)

                forecast_days = []
                seen_dates = set()
                for item in owm["list"]:
                    dt = datetime.fromtimestamp(item["dt"], tz=timezone.utc)
                    date_key = dt.strftime("%b %d")
                    if date_key in seen_dates:
                        continue
                    seen_dates.add(date_key)
                    d_hum = float(item["main"]["humidity"])
                    d_rain = float(item.get("rain", {}).get("3h", 0.0))
                    forecast_days.append(
                        {
                            "day": dt.strftime("%a"),
                            "date": date_key,
                            "tempMax": round(float(item["main"]["temp_max"]), 1),
                            "tempMin": round(float(item["main"]["temp_min"]), 1),
                            "humidity": round(d_hum),
                            "rainfallMm": round(d_rain, 1),
                            "windKmh": round(float(item["wind"]["speed"]) * 3.6, 1),
                            "condition": "Rain Showers" if d_rain > 1 else ("Humid" if d_hum > 74 else "Sunny"),
                            "riskLevel": _compute_risk(d_hum, d_rain),
                        }
                    )
                    if len(forecast_days) >= 7:
                        break

                return {
                    "location": location,
                    "updatedAt": datetime.now(timezone.utc).isoformat(),
                    "isMockData": False,
                    "sourceLabel": "OpenWeatherMap Live API",
                    "current": {
                        "temperature": round(temp, 1),
                        "feelsLike": round(feels_like, 1),
                        "humidity": round(humidity),
                        "rainfallMm": round(rain_mm, 1),
                        "windSpeedKmh": wind_kmh,
                        "condition": cond,
                        "uvIndex": 5,
                    },
                    "advisory": _build_advisory_block(risk, humidity, rain_mm),
                    "forecast": forecast_days,
                }
        except Exception:
            pass

    # 2. Try Open-Meteo (free no-key live weather API)
    if settings.WEATHER_PROVIDER in ("open-meteo", "auto"):
        try:
            async with httpx.AsyncClient(timeout=4.0) as client:
                resp = await client.get(
                    "https://api.open-meteo.com/v1/forecast",
                    params={
                        "latitude": lat,
                        "longitude": lon,
                        "current": "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m",
                        "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,relative_humidity_2m_mean",
                        "timezone": "Asia/Karachi",
                        "forecast_days": 7,
                    },
                )
                resp.raise_for_status()
                om = resp.json()
                cur = om["current"]
                daily = om["daily"]
                temp = float(cur["temperature_2m"])
                feels_like = float(cur["apparent_temperature"])
                humidity = float(cur["relative_humidity_2m"])
                rain_mm = float(cur["precipitation"])
                wind_kmh = float(cur["wind_speed_10m"])
                risk = _compute_risk(humidity, rain_mm)

                forecast_days = []
                for idx, iso_date in enumerate(daily["time"]):
                    dt = datetime.fromisoformat(iso_date)
                    d_hum = float(daily["relative_humidity_2m_mean"][idx])
                    d_rain = float(daily["precipitation_sum"][idx])
                    d_wind = float(daily["wind_speed_10m_max"][idx])
                    cond = "Rain Showers" if d_rain >= 2.0 else ("Humid" if d_hum >= 72 else ("Breezy" if d_wind >= 18 else "Sunny"))
                    forecast_days.append(
                        {
                            "day": dt.strftime("%a"),
                            "date": dt.strftime("%b %d"),
                            "tempMax": round(float(daily["temperature_2m_max"][idx]), 1),
                            "tempMin": round(float(daily["temperature_2m_min"][idx]), 1),
                            "humidity": round(d_hum),
                            "rainfallMm": round(d_rain, 1),
                            "windKmh": round(d_wind, 1),
                            "condition": cond,
                            "riskLevel": _compute_risk(d_hum, d_rain),
                        }
                    )

                return {
                    "location": location,
                    "updatedAt": datetime.now(timezone.utc).isoformat(),
                    "isMockData": False,
                    "sourceLabel": "Open-Meteo Live Weather API",
                    "current": {
                        "temperature": round(temp, 1),
                        "feelsLike": round(feels_like, 1),
                        "humidity": round(humidity),
                        "rainfallMm": round(rain_mm, 1),
                        "windSpeedKmh": round(wind_kmh, 1),
                        "condition": "Rain Showers" if rain_mm > 1 else ("Humid" if humidity >= 72 else "Clear / Partly Cloudy"),
                        "uvIndex": 5,
                    },
                    "advisory": _build_advisory_block(risk, humidity, rain_mm),
                    "forecast": forecast_days,
                }
        except Exception:
            pass

    # 3. Honest offline fallback when external weather API is unreachable
    preset = LOCATION_PRESETS.get(location, LOCATION_PRESETS["Multan, Punjab"])
    humidity = float(preset["humidity"])
    rainfall = float(preset["rainfallMm"])
    risk = _compute_risk(humidity, rainfall)
    base_temp = float(preset["temperature"])

    fallback_forecast = [
        {"day": "Tue", "date": "Day 1", "tempMax": base_temp, "tempMin": base_temp - 10, "humidity": round(humidity), "rainfallMm": rainfall, "windKmh": preset["windSpeedKmh"], "condition": "Humid" if humidity >= 72 else "Partly Cloudy", "riskLevel": risk},
        {"day": "Wed", "date": "Day 2", "tempMax": base_temp - 2, "tempMin": base_temp - 11, "humidity": min(92, round(humidity + 8)), "rainfallMm": round(rainfall + 8.5, 1), "windKmh": 15, "condition": "Rain Showers", "riskLevel": _compute_risk(humidity + 8, rainfall + 8.5)},
        {"day": "Thu", "date": "Day 3", "tempMax": base_temp - 3, "tempMin": base_temp - 12, "humidity": min(88, round(humidity + 5)), "rainfallMm": round(rainfall + 3.1, 1), "windKmh": 13, "condition": "Rain Showers", "riskLevel": _compute_risk(humidity + 5, rainfall + 3.1)},
        {"day": "Fri", "date": "Day 4", "tempMax": base_temp - 1, "tempMin": base_temp - 11, "humidity": max(45, round(humidity - 6)), "rainfallMm": 0.5, "windKmh": 10, "condition": "Partly Cloudy", "riskLevel": "Moderate"},
        {"day": "Sat", "date": "Day 5", "tempMax": base_temp + 1, "tempMin": base_temp - 11, "humidity": max(42, round(humidity - 16)), "rainfallMm": 0.0, "windKmh": 9, "condition": "Sunny", "riskLevel": "Low"},
        {"day": "Sun", "date": "Day 6", "tempMax": base_temp + 2, "tempMin": base_temp - 10, "humidity": max(40, round(humidity - 20)), "rainfallMm": 0.0, "windKmh": 8, "condition": "Sunny", "riskLevel": "Low"},
        {"day": "Mon", "date": "Day 7", "tempMax": base_temp + 1, "tempMin": base_temp - 10, "humidity": max(42, round(humidity - 17)), "rainfallMm": 0.0, "windKmh": 12, "condition": "Breezy", "riskLevel": "Low"},
    ]

    return {
        "location": f"{location} (Offline Fallback Station)",
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "isMockData": True,
        "sourceLabel": "Offline Fallback (Set OPENWEATHER_API_KEY or enable network for live Open-Meteo)",
        "current": {**preset, "uvIndex": 5},
        "advisory": _build_advisory_block(risk, humidity, rainfall),
        "forecast": fallback_forecast,
    }
