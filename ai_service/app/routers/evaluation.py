"""
Answer Evaluation Router - Evaluate interview answers with AI.
"""

from fastapi import APIRouter
from app.models.schemas import EvaluationRequest, EvaluationResponse
from app.services.llm_service import evaluate_answer
from app.services.speech_service import analyze_speech
from app.services.star_service import detect_star_format

router = APIRouter()


@router.post("/evaluate-answer", response_model=EvaluationResponse)
async def evaluate_interview_answer(request: EvaluationRequest):
    """
    Evaluate a candidate's answer using hybrid AI:
    - LLM for technical correctness and feedback
    - NLP for speech analysis
    - STAR format detection
    """
    # LLM evaluation
    llm_result = await evaluate_answer(
        question=request.question_text,
        answer=request.answer_text,
        category=request.category,
        expected_topics=request.expected_topics,
        duration=request.duration_seconds,
    )

    # Speech analysis
    speech_result = analyze_speech(
        text=request.answer_text,
        duration_seconds=request.duration_seconds,
    )

    # STAR format detection
    star_result = await detect_star_format(request.answer_text)

    # Merge STAR into evaluation
    llm_result["star_analysis"] = star_result
    llm_result["speech_metrics"] = speech_result

    # Adjust communication score based on speech metrics
    if speech_result.get("clarity_score", 0) > 0:
        llm_result["communication_score"] = round(
            (llm_result["communication_score"] * 0.6)
            + (speech_result["clarity_score"] * 0.4),
            1,
        )

    return EvaluationResponse(**llm_result)
