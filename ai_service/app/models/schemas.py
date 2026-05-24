"""
Pydantic schemas for AI service requests/responses.
"""

from pydantic import BaseModel, Field
from typing import Optional


class QuestionRequest(BaseModel):
    """Request to generate an interview question."""

    session_id: str
    template_name: str = "general"
    role: str = "Software Engineer"
    difficulty: float = Field(0.5, ge=0.0, le=1.0)
    question_number: int = 1
    previous_questions: list[str] = []
    previous_answers: list[str] = []
    last_answer: Optional[str] = None
    user_skills: list[str] = []


class QuestionResponse(BaseModel):
    """Generated question response."""

    question: str
    category: str
    difficulty: float
    expected_topics: list[str]
    is_followup: bool = False


class EvaluationRequest(BaseModel):
    """Request to evaluate an answer."""

    answer_text: str
    question_text: str
    category: str = "technical"
    expected_topics: list[str] = []
    duration_seconds: float = 0


class EvaluationResponse(BaseModel):
    """Answer evaluation response."""

    technical_score: float = Field(0, ge=0, le=100)
    communication_score: float = Field(0, ge=0, le=100)
    confidence_score: float = Field(0, ge=0, le=100)
    behavioral_score: float = Field(0, ge=0, le=100)
    relevance_score: float = Field(0, ge=0, le=100)
    star_analysis: dict = {}
    feedback: str = ""
    topics_covered: list[str] = []
    improvement_tips: list[str] = []
    speech_metrics: dict = {}


class SpeechAnalysisRequest(BaseModel):
    """Request for speech analysis."""

    text: str
    duration_seconds: float = 0
    audio_url: Optional[str] = None


class SpeechAnalysisResponse(BaseModel):
    """Speech analysis results."""

    wpm: float = 0
    filler_count: int = 0
    filler_detail: dict = {}
    vocabulary_richness: float = 0
    sentiment_polarity: float = 0
    sentiment_label: str = "neutral"
    grammar_issues: list[dict] = []
    grammar_score: float = 0
    clarity_score: float = 0


class VisionAnalysisRequest(BaseModel):
    """Request for vision analysis."""

    video_url: Optional[str] = None
    frame_data: Optional[list] = None


class VisionAnalysisResponse(BaseModel):
    """Vision analysis results."""

    eye_contact_percentage: float = 0
    head_movement_score: float = 0
    posture_stability_score: float = 0
    smile_frequency: float = 0
    nervous_gesture_count: int = 0
    overall_confidence: float = 0
    frame_analysis: list[dict] = []


class FeedbackRequest(BaseModel):
    """Request for final feedback generation."""

    session_id: str
    scores: dict
    overall_score: float
    answers: list[dict] = []


class FeedbackResponse(BaseModel):
    """Final feedback response."""

    summary: str = ""
    focus_areas: list[str] = []
    short_term_goals: list[str] = []
    long_term_goals: list[str] = []
    resources: list[dict] = []
    practice_questions: list[str] = []
    notes: str = ""


class ResumeParseRequest(BaseModel):
    """Request for resume parsing."""

    resume_text: str


class ResumeParseResponse(BaseModel):
    """Resume parsing results."""

    skills: list[str] = []
    experience_years: int = 0
    education: list[str] = []
    suggested_roles: list[str] = []
