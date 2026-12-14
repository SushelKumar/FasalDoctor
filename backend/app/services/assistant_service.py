import httpx
from app.core.config import get_settings

SYSTEM_PROMPT = (
    "You are Ask FasalDoctor, a helpful, concise bilingual (English and Urdu) agricultural "
    "advisory assistant specializing in melon (cantaloupe, honeydew, garma) crop health, "
    "Powdery Mildew, Downy Mildew, Anthracnose, irrigation timing, and weather-based fungal "
    "prevention. Always remind farmers to verify chemical treatments with local agronomists. "
    "Reply in the user's requested language."
)


def _rule_based_fallback(question: str, language: str) -> str:
    q = question.lower()
    is_urdu = language == "ur" or any("\u0600" <= ch <= "\u06ff" for ch in question)

    if is_urdu:
        if "سفوفی" in q or "سفید" in q or "پاؤڈری" in q:
            return (
                "ڈیمو رہنمائی (AI API غیر فعال): سفوفی پھپھوندی عموماً پرانے اور سایہ دار پتوں "
                "کی اوپری سطح پر سفید آٹے جیسے گول دھبوں کی شکل میں ظاہر ہوتی ہے۔ بیلوں میں ہوا "
                "کے گزر کے لیے فاصلہ برقرار رکھیں اور کسی بھی سپرے سے پہلے مقامی زرعی ماہر سے تصدیق ضرور کروائیں۔"
            )
        if "بارش" in q or "موسم" in q or "نمی" in q:
            return (
                "ڈیمو رہنمائی (AI API غیر فعال): بارش اور زیادہ نمی میں آبپاشی صبح سویرے کریں "
                "تاکہ شام تک پتے خشک ہو جائیں۔ کھیت میں پانی کھڑا نہ ہونے دیں اور بارش کے بعد نچلے "
                "پتوں کی نچلی سطح کا معائنہ کریں۔"
            )
        if "پیلے" in q or "ڈاؤنی" in q:
            return (
                "ڈیمو رہنمائی (AI API غیر فعال): پتوں کی رگوں کے درمیان زاویہ دار پیلے دھبے ڈاؤنی "
                "ملڈیو یا غذائی کمی کا اشارہ ہو سکتے ہیں۔ صبح کے وقت پتے کے نیچے سرمئی تہہ چیک کریں "
                "اور تصدیق کے لیے زرعی ماہر سے مشورہ کریں۔"
            )
        return (
            "ڈیمو رہنمائی (AI API غیر فعال): خربوزے کی فصل کو صحت مند رکھنے کے لیے صبح کی آبپاشی، "
            "جڑی بوٹیوں کی صفائی، متوازن کھاد اور پتوں کا باقاعدہ معائنہ اہم ہے۔ کسی بھی کیمیائی "
            "علاج سے پہلے مقامی زرعی افسر سے تصدیق ضرور کریں۔"
        )

    if "powdery" in q or "white" in q:
        return (
            "Demo Guidance (LLM API unconfigured): Powdery mildew typically begins as circular white, "
            "talcum-like dusty patches on shaded older melon leaves. Improve canopy airflow, remove "
            "heavily coated older leaves carefully, and confirm any fungicide choice with your local agricultural extension office."
        )
    if "rain" in q or "humid" in q or "weather" in q:
        return (
            "Demo Guidance (LLM API unconfigured): During humid or rainy weather, water melon beds early "
            "in the morning so leaves dry before nightfall, maintain furrow drainage, and avoid walking "
            "through wet vines to prevent spreading fungal spores."
        )
    if "yellow" in q or "downy" in q:
        return (
            "Demo Guidance (LLM API unconfigured): Angular yellow spots bounded by leaf veins can be an "
            "early sign of Downy Mildew—check the leaf underside in morning dew for faint gray-purple fuzz. "
            "Consider sharing a clear leaf photo with an agricultural expert in FasalDoctor."
        )
    return (
        "Demo Guidance (LLM API unconfigured): Key preventive steps for melon crops include morning "
        "drip/furrow irrigation, proper vine spacing, balanced potassium/nitrogen nutrition, and weekly "
        "leaf inspection. Always verify treatment decisions with a local agronomist."
    )


async def generate_assistant_reply(question: str, language: str = "en") -> dict:
    settings = get_settings()
    lang_label = "Urdu (اردو)" if language == "ur" else "English"

    # 1. Try Google Gemini API if configured
    if settings.GEMINI_API_KEY:
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}:generateContent"
            async with httpx.AsyncClient(timeout=12.0) as client:
                resp = await client.post(
                    url,
                    params={"key": settings.GEMINI_API_KEY},
                    json={
                        "contents": [
                            {
                                "parts": [
                                    {
                                        "text": f"{SYSTEM_PROMPT}\nRespond in {lang_label}.\n\nFarmer question: {question}"
                                    }
                                ]
                            }
                        ]
                    },
                )
                resp.raise_for_status()
                data = resp.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
                return {
                    "text": text,
                    "isDemoResponse": False,
                    "engineLabel": f"Gemini ({settings.GEMINI_MODEL})",
                }
        except Exception:
            pass

    # 2. Try OpenAI API if configured
    if settings.OPENAI_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=12.0) as client:
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
                    json={
                        "model": settings.OPENAI_MODEL,
                        "messages": [
                            {"role": "system", "content": f"{SYSTEM_PROMPT} Respond in {lang_label}."},
                            {"role": "user", "content": question},
                        ],
                        "temperature": 0.4,
                    },
                )
                resp.raise_for_status()
                data = resp.json()
                text = data["choices"][0]["message"]["content"].strip()
                return {
                    "text": text,
                    "isDemoResponse": False,
                    "engineLabel": f"OpenAI ({settings.OPENAI_MODEL})",
                }
        except Exception:
            pass

    # 3. Honest unconfigured fallback
    return {
        "text": _rule_based_fallback(question, language),
        "isDemoResponse": True,
        "engineLabel": "Unconfigured (Set GEMINI_API_KEY or OPENAI_API_KEY - Rule-Based Fallback)",
    }
