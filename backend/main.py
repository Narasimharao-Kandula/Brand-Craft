from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os

from database import Base, engine
from config import settings

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    os.makedirs("static/logos", exist_ok=True)
    print("BrandCraft API started successfully")
    print("Swagger Docs: http://localhost:8000/docs")
    yield

app = FastAPI(
    title="BrandCraft API",
    description="AI-Powered Brand Automation using Gemini and HuggingFace",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("static", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

from routers import auth, logo, text_gen, sentiment, brand_kit
app.include_router(auth.router)
app.include_router(logo.router)
app.include_router(text_gen.router)
app.include_router(sentiment.router)
app.include_router(brand_kit.router)

@app.get("/")
def root():
    return {
        "app": settings.APP_NAME,
        "status": "running",
        "docs": "http://localhost:8000/docs",
        "endpoints": {
            "auth": ["/auth/signup", "/auth/signin"],
            "generate": ["/generate/brand-names", "/generate/taglines", "/generate/content", "/generate/ad-copy", "/generate/brand-story", "/generate/social-post", "/generate/color-palette", "/generate/fonts"],
            "logo": ["/logo/generate"],
            "sentiment": ["/sentiment/analyze", "/sentiment/tone-check"],
            "brand_kit": ["/brand-kit/generate", "/brand-kit/checklist"]
        }
    }

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "gemini": "configured" if settings.GEMINI_API_KEY else "not configured",
        "huggingface": "configured" if settings.HF_API_KEY else "not configured"
    }
