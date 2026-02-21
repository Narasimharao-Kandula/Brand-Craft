from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
import base64
from services.hf_service import generate_logo_hf
from utils.jwt_handler import verify_token

router = APIRouter(prefix="/logo", tags=["Logo Generation"])

class LogoRequest(BaseModel):
    business_name: str
    industry: str
    style: str = "Modern"
    color: str = "Blue"

@router.post("/generate")
def generate_logo(req: LogoRequest, user=Depends(verify_token)):
    prompt = f"{req.style} logo for {req.business_name}, {req.industry} company, {req.color} color"
    try:
        image_bytes = generate_logo_hf(prompt)
        if image_bytes is None:
            raise HTTPException(status_code=503, detail="Model loading. Please retry in 30 seconds.")
        return {
            "success": True,
            "image_base64": base64.b64encode(image_bytes).decode("utf-8"),
            "format": "PNG",
            "provider": "Stable Diffusion via HuggingFace"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
