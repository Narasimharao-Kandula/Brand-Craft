from fastapi import APIRouter, Depends
from pydantic import BaseModel
from services.gemini_service import generate_json
from utils.jwt_handler import verify_token

router = APIRouter(prefix="/brand-kit", tags=["Brand Kit"])

class BrandKitRequest(BaseModel):
    brand_name: str
    industry: str
    tone: str = "Professional"

@router.post("/generate")
def generate_brand_kit(req: BrandKitRequest, user=Depends(verify_token)):
    prompt = f"""Create a complete brand kit for:
Brand: {req.brand_name}, Industry: {req.industry}, Tone: {req.tone}

Return JSON:
{{"brand_name": "{req.brand_name}", "tagline": "best tagline", "mission": "one sentence", "vision": "one sentence", "color_palette": {{"primary": "#hex", "secondary": "#hex", "accent": "#hex", "background": "#hex"}}, "fonts": {{"heading": "font name", "body": "font name"}}, "brand_voice": "description", "target_audience": "description", "brand_values": ["v1","v2","v3"], "elevator_pitch": "30 second pitch", "social_bio": "bio under 150 chars"}}"""
    result = generate_json(prompt)
    return {"success": True, "brand": req.brand_name, "kit": result, "generated_by": "Gemini 1.5 Flash"}

@router.get("/checklist")
def checklist(user=Depends(verify_token)):
    return {
        "checklist": [
            {"item": "Logo", "endpoint": "/logo/generate"},
            {"item": "Brand Names", "endpoint": "/generate/brand-names"},
            {"item": "Tagline", "endpoint": "/generate/taglines"},
            {"item": "Color Palette", "endpoint": "/generate/color-palette"},
            {"item": "Fonts", "endpoint": "/generate/fonts"},
            {"item": "Brand Story", "endpoint": "/generate/brand-story"},
            {"item": "Social Post", "endpoint": "/generate/social-post"},
            {"item": "Ad Copy", "endpoint": "/generate/ad-copy"},
            {"item": "Full Kit", "endpoint": "/brand-kit/generate"}
        ]
    }
