from services.hf_service import generate_logo_hf

def generate_logo(business_name: str, industry: str, style: str, color: str) -> bytes:
    prompt = f"{style} logo for {business_name}, {industry} company, {color} color scheme"
    return generate_logo_hf(prompt)
