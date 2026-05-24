"""
Feedback Generation Router - Generate comprehensive interview feedback.
"""

from fastapi import APIRouter
from app.models.schemas import (
    FeedbackRequest,
    FeedbackResponse,
    ResumeParseRequest,
    ResumeParseResponse,
)
from app.services.llm_service import generate_feedback, parse_resume

router = APIRouter()


@router.post("/generate-feedback", response_model=FeedbackResponse)
async def generate_interview_feedback(request: FeedbackRequest):
    """
    Generate comprehensive feedback and improvement plan.

    Includes: summary, focus areas, goals, resources, practice questions.
    """
    result = await generate_feedback(
        scores=request.scores,
        overall_score=request.overall_score,
        answers=request.answers,
    )
    return FeedbackResponse(**result)


@router.post("/parse-resume", response_model=ResumeParseResponse)
async def parse_resume_endpoint(request: ResumeParseRequest):
    """
    Parse resume text and extract structured skills/education data.
    """
    result = await parse_resume(resume_text=request.resume_text)
    return ResumeParseResponse(**result)
