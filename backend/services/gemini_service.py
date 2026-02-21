import google.generativeai as genai
import json
from config import settings

if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)

SYSTEM_PROMPT = """You are BrandCraft AI, an expert brand strategist, copywriter, and creative director.
Generate professional, unique, and strategic branding content.
Think from a marketing psychology perspective. Be creative and avoid generic outputs."""

def gemini_available() -> bool:
    return bool(settings.GEMINI_API_KEY)

def generate_text(prompt: str) -> str:
    if not gemini_available():
        return "Gemini API key not configured. Add GEMINI_API_KEY to your .env file."
    try:
        model = genai.GenerativeModel(
            model_name="gemini-1.5-flash",
            system_instruction=SYSTEM_PROMPT
        )
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        raise Exception(f"Gemini error: {str(e)}")

def generate_json(prompt: str):
    enforced = prompt + "\n\nIMPORTANT: Respond ONLY with valid JSON. No markdown, no explanation, no code fences. Raw JSON only."
    raw = generate_text(enforced)
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        lines = cleaned.split("\n")
        lines = [l for l in lines if not l.strip().startswith("```")]
        cleaned = "\n".join(lines).strip()
    try:
        return json.loads(cleaned)
    except Exception:
        return {"result": raw, "parse_error": True}
