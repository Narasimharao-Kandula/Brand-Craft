import requests
from config import settings

HF_BASE = "https://api-inference.huggingface.co/models"
HEADERS = {"Authorization": f"Bearer {settings.HF_API_KEY}", "Content-Type": "application/json"}

def hf_post(model: str, payload: dict, timeout: int = 30):
    url = f"{HF_BASE}/{model}"
    try:
        response = requests.post(url, headers=HEADERS, json=payload, timeout=timeout)
        if response.status_code == 503:
            return {"error": "Model loading, retry in 20 seconds", "loading": True}
        response.raise_for_status()
        return response.json()
    except requests.exceptions.Timeout:
        return {"error": "HuggingFace API timeout"}
    except Exception as e:
        return {"error": str(e)}

def analyze_sentiment(text: str) -> dict:
    data = hf_post("cardiffnlp/twitter-roberta-base-sentiment-latest", {"inputs": text})
    if isinstance(data, list) and data:
        scores = data[0]
        label_map = {"LABEL_0": "Negative", "LABEL_1": "Neutral", "LABEL_2": "Positive"}
        best = max(scores, key=lambda x: x["score"])
        return {
            "sentiment": label_map.get(best["label"], best["label"]),
            "confidence": round(best["score"] * 100, 1),
            "breakdown": {label_map.get(s["label"], s["label"]): round(s["score"] * 100, 1) for s in scores}
        }
    return {"sentiment": "Unknown", "confidence": 0, "error": str(data)}

def extract_keywords(text: str) -> list:
    data = hf_post("dslim/bert-base-NER", {"inputs": text})
    if isinstance(data, list):
        seen = set()
        keywords = []
        for item in data:
            word = item.get("word", "").replace("##", "")
            if item.get("score", 0) > 0.85 and word not in seen and len(word) > 2:
                seen.add(word)
                keywords.append(word)
        return keywords
    return []

def classify_tone(text: str, intended_tone: str) -> dict:
    tones = ["professional", "playful", "luxury", "bold", "friendly", "inspirational", "minimal"]
    data = hf_post("facebook/bart-large-mnli", {"inputs": text, "parameters": {"candidate_labels": tones}}, timeout=45)
    if "labels" in data and "scores" in data:
        scores_map = {label: round(score * 100, 1) for label, score in zip(data["labels"], data["scores"])}
        match_score = scores_map.get(intended_tone.lower(), 0)
        return {
            "intended_tone": intended_tone,
            "match_score": match_score,
            "all_tones": scores_map,
            "verdict": "Good match" if match_score > 55 else "Consider revising"
        }
    return {"error": str(data)}

def generate_logo_hf(prompt: str) -> bytes:
    url = f"{HF_BASE}/stabilityai/stable-diffusion-2-1"
    enhanced = (
        f"Professional minimalist logo design, {prompt}, "
        "vector art style, clean white background, scalable, high quality brand identity, no text"
    )
    try:
        response = requests.post(
            url, headers=HEADERS,
            json={"inputs": enhanced, "parameters": {"negative_prompt": "blurry, low quality, text, watermark", "num_inference_steps": 25}},
            timeout=60
        )
        if response.status_code == 200 and "image" in response.headers.get("content-type", ""):
            return response.content
        return None
    except Exception as e:
        raise Exception(f"Logo generation failed: {str(e)}")
