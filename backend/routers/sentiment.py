from fastapi import APIRouter, Depends
from pydantic import BaseModel
from services.hf_service import analyze_sentiment, extract_keywords, classify_tone
from utils.jwt_handler import verify_token

router = APIRouter(prefix="/sentiment", tags=["NLP and Sentiment"])

class SentimentRequest(BaseModel):
    text: str

class ToneRequest(BaseModel):
    text: str
    intended_tone: str

@router.post("/analyze")
def analyze(req: SentimentRequest, user=Depends(verify_token)):
    sentiment = analyze_sentiment(req.text)
    keywords = extract_keywords(req.text)
    if sentiment.get("sentiment") == "Negative":
        insight = "Negative feedback detected. Review for pain points."
    elif sentiment.get("sentiment") == "Positive":
        insight = "Positive feedback. Consider using as a testimonial."
    else:
        insight = "Neutral feedback. May need follow-up."
    return {
        "success": True,
        "sentiment": sentiment,
        "key_entities": keywords,
        "insight": insight,
        "provider": "HuggingFace Cardiff NLP"
    }

@router.post("/tone-check")
def tone_check(req: ToneRequest, user=Depends(verify_token)):
    result = classify_tone(req.text, req.intended_tone)
    return {"success": True, "analysis": result}
