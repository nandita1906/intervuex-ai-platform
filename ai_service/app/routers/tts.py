"""
Text-to-Speech Router - Generates speech audio from text using OpenAI TTS.
"""

import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from openai import AsyncOpenAI
from pydantic import BaseModel
from typing import Optional
import io

router = APIRouter()

client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY", ""))


class TTSRequest(BaseModel):
    """Request to convert text to speech."""
    text: str
    voice: str = "alloy"  # alloy, echo, fable, onyx, nova, shimmer
    speed: float = 1.0


@router.post("/tts")
async def text_to_speech(request: TTSRequest):
    """Convert text to speech using OpenAI TTS API."""
    try:
        response = await client.audio.speech.create(
            model="tts-1",
            voice=request.voice,
            input=request.text,
            speed=request.speed,
            response_format="mp3",
        )

        audio_bytes = response.content

        return StreamingResponse(
            io.BytesIO(audio_bytes),
            media_type="audio/mpeg",
            headers={
                "Content-Disposition": "inline",
                "Content-Length": str(len(audio_bytes)),
            },
        )

    except Exception as e:
        print(f"TTS Error: {e}")
        raise HTTPException(status_code=500, detail=f"TTS generation failed: {str(e)}")


class STTRequest(BaseModel):
    """Placeholder for server-side STT if needed."""
    audio_url: Optional[str] = None


@router.post("/stt")
async def speech_to_text_endpoint(file: bytes = None):
    """
    Speech-to-text endpoint using OpenAI Whisper.
    Note: Primary STT uses browser Web Speech API for real-time.
    This endpoint is for fallback/recording transcription.
    """
    # For now, STT is handled client-side via Web Speech API
    # This can be expanded to use OpenAI Whisper for recorded audio
    return {"message": "STT is handled client-side via Web Speech API"}
