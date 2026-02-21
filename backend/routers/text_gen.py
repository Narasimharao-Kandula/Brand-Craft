from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional
from services.gemini_service import generate_text, generate_json
from services.hf_service import classify_tone
from utils.jwt_handler import verify_token

router = APIRouter(prefix="/generate", tags=["Text Generation"])

class BrandNameRequest(BaseModel):
    business_idea: str
    industry: str
    style: str = "Modern"
    count: int = 5

class TaglineRequest(BaseModel):
    brand_name: str
    tone: str = "Professional"
    count: int = 5

class ContentRequest(BaseModel):
    brand_name: str
    product_service: str
    tone: str = "Professional"
    content_type: str = "website"

class AdCopyRequest(BaseModel):
    product_name: str
    target_audience: str
    platform: str = "Google Ads"

class StoryRequest(BaseModel):
    brand_name: str
    business_type: str
    target_audience: str

class SocialPostRequest(BaseModel):
    platform: str
    topic: str
    tone: str = "Professional"
    include_hashtags: bool = True

class ColorRequest(BaseModel):
    industry: str
    mood: str = "Modern"

class FontRequest(BaseModel):
    industry: str
    style: str = "Modern"

@router.post("/brand-names")
def brand_names(req: BrandNameRequest, user=Depends(verify_token)):
    prompt = f"""Generate {req.count} unique brand names for:
Business Idea: {req.business_idea}
Industry: {req.industry}
Style: {req.style}

Return a JSON array like this:
[{{"name": "BrandName", "meaning": "Why this works", "domain_tip": "Try .com or .io", "style_match": "How it fits {req.style}"}}]"""
    result = generate_json(prompt)
    return {"success": True, "provider": "Gemini 1.5 Flash", "names": result}

@router.post("/taglines")
def taglines(req: TaglineRequest, user=Depends(verify_token)):
    prompt = f"""Create {req.count} taglines for brand "{req.brand_name}" with a {req.tone} tone.
Rules: max 8 words each, no cliches, each must be unique.

Return JSON array:
[{{"tagline": "text", "approach": "emotional/rational/aspirational", "score": 8}}]"""
    result = generate_json(prompt)
    return {"success": True, "provider": "Gemini 1.5 Flash", "taglines": result}

@router.post("/content")
def content(req: ContentRequest, user=Depends(verify_token)):
    prompt = f"""Write {req.content_type} content for:
Brand: {req.brand_name}, Product: {req.product_service}, Tone: {req.tone}

Return JSON:
{{"headline": "under 10 words", "subheadline": "under 20 words", "body": "3 paragraphs", "benefits": ["b1","b2","b3"], "cta": "action text", "meta_description": "under 160 chars"}}"""
    result = generate_json(prompt)
    return {"success": True, "content": result}

@router.post("/ad-copy")
def ad_copy(req: AdCopyRequest, user=Depends(verify_token)):
    prompt = f"""Write high-converting ad copy for {req.platform}:
Product: {req.product_name}, Audience: {req.target_audience}

Return JSON:
{{"headlines": ["h1","h2","h3"], "descriptions": ["d1","d2"], "hook": "emotional hook", "urgency": "urgency phrase", "body_ad": "full ad body"}}"""
    result = generate_json(prompt)
    return {"success": True, "ad_copy": result, "platform": req.platform}

@router.post("/brand-story")
def brand_story(req: StoryRequest, user=Depends(verify_token)):
    prompt = f"""Create a complete brand story for:
Brand: {req.brand_name}, Type: {req.business_type}, Audience: {req.target_audience}

Return JSON:
{{"origin_story": "paragraph", "mission": "one sentence", "vision": "one sentence", "values": [{{"value": "name", "description": "meaning"}}], "brand_promise": "promise", "audience_persona": "description"}}"""
    result = generate_json(prompt)
    return {"success": True, "brand_story": result}

@router.post("/social-post")
def social_post(req: SocialPostRequest, user=Depends(verify_token)):
    rules = {
        "Instagram": "3-5 emojis, storytelling, 2200 chars max, 5 hashtags",
        "LinkedIn": "Professional, insight-led, 1300 chars, 3 hashtags max",
        "Twitter/X": "Punchy, 280 chars max, 2 hashtags",
        "Facebook": "Conversational, question-driven, 500 chars"
    }.get(req.platform, "Engaging and shareable")
    prompt = f"""Create a {req.platform} post about: {req.topic}
Tone: {req.tone}, Rules: {rules}, Include hashtags: {req.include_hashtags}

Return JSON:
{{"post": "main text", "hashtags": ["tag1","tag2"], "best_time": "posting time tip", "variant": "alternative version"}}"""
    result = generate_json(prompt)
    return {"success": True, "post": result, "platform": req.platform}

@router.post("/color-palette")
def color_palette(req: ColorRequest, user=Depends(verify_token)):
    prompt = f"""Generate a brand color palette for {req.industry} industry with {req.mood} mood.

Return JSON:
{{"primary": {{"hex": "#XXXXXX", "name": "name", "psychology": "why"}}, "secondary": {{"hex": "#XXXXXX", "name": "name", "psychology": "why"}}, "accent": {{"hex": "#XXXXXX", "name": "name", "psychology": "why"}}, "background": {{"hex": "#XXXXXX", "name": "name"}}, "text": {{"hex": "#XXXXXX", "name": "name"}}, "palette_name": "name", "usage_tip": "tip"}}"""
    result = generate_json(prompt)
    return {"success": True, "palette": result}

@router.post("/fonts")
def fonts(req: FontRequest, user=Depends(verify_token)):
    prompt = f"""Recommend font pairings for {req.industry} industry, {req.style} style.

Return JSON:
{{"heading_font": "name", "body_font": "name", "accent_font": "name or null", "google_fonts_url": "url", "pairing_reason": "why", "style_personality": "what they communicate"}}"""
    result = generate_json(prompt)
    return {"success": True, "fonts": result}

@router.post("/tone-check")
def tone_check(req: dict, user=Depends(verify_token)):
    text = req.get("text", "")
    intended = req.get("intended_tone", "professional")
    result = classify_tone(text, intended)
    return {"success": True, "analysis": result}
