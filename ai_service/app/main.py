# ============================================
# IntervueX AI Service - FastAPI Application
# ============================================

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
from contextlib import asynccontextmanager

# ✅ LOAD ENV VARIABLES
load_dotenv()

# ✅ IMPORT ROUTERS
from app.routers import avatar, questions, evaluation, speech, vision, feedback, tts


# ✅ LIFESPAN (START/STOP LOGS)
@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 IntervueX AI Service starting...")
    yield
    print("🛑 IntervueX AI Service shutting down...")


# ✅ CREATE APP (PEHLE YE HONA CHAHIYE)
app = FastAPI(
    title="IntervueX AI Service",
    description="AI-powered interview evaluation microservice",
    version="1.0.0",
    lifespan=lifespan,
)


# ============================================
# ✅ CORS FIX (IMPORTANT)
# ============================================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # 🔥 TEMP FIX (Swagger + frontend dono chalega)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================
# ✅ REGISTER ROUTERS
# ============================================
app.include_router(avatar.router, tags=["Avatar"])
app.include_router(questions.router, tags=["Questions"])
app.include_router(evaluation.router, tags=["Evaluation"])
app.include_router(speech.router, tags=["Speech Analysis"])
app.include_router(vision.router, tags=["Vision Analysis"])
app.include_router(feedback.router, tags=["Feedback"])
app.include_router(tts.router, tags=["Text-to-Speech"])


# ============================================
# ✅ HEALTH CHECK
# ============================================
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "intervuex-ai"
    }