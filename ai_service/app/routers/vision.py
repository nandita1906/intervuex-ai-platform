"""
Vision Analysis Router - Computer vision for confidence metrics.
"""

from fastapi import APIRouter
from app.models.schemas import VisionAnalysisRequest, VisionAnalysisResponse
from app.services.vision_service import analyze_video_frames

router = APIRouter()


@router.post("/analyze-vision", response_model=VisionAnalysisResponse)
async def analyze_vision_endpoint(request: VisionAnalysisRequest):
    """
    Analyze video frames for confidence and body language metrics.

    Uses MediaPipe for face mesh and pose detection.
    Tracks: eye contact, head movement, posture, smile, nervous gestures.
    """
    result = analyze_video_frames(frame_data=request.frame_data)
    return VisionAnalysisResponse(**result)
