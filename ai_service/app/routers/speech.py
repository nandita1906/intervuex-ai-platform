"""
Speech Analysis Router - Analyze transcribed speech.
"""

from fastapi import APIRouter
from app.models.schemas import SpeechAnalysisRequest, SpeechAnalysisResponse
from app.services.speech_service import analyze_speech

router = APIRouter()


@router.post("/analyze-speech", response_model=SpeechAnalysisResponse)
async def analyze_speech_endpoint(request: SpeechAnalysisRequest):
    """
    Analyze transcribed speech for fluency metrics.

    Evaluates: WPM, filler words, vocabulary, sentiment, grammar.
    """
    result = analyze_speech(
        text=request.text,
        duration_seconds=request.duration_seconds,
    )
    return SpeechAnalysisResponse(**result)
