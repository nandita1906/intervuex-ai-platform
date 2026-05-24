from fastapi import APIRouter
from app.schemas import QuestionRequest
from app.services.question_generator import generate_followup

router = APIRouter()

@router.post("/generate-question")
def generate_question(req: QuestionRequest):

    if req.previous_answer and req.previous_answer.strip():
        return {
            "question": generate_followup(req.previous_answer)
        }

    return {
        "question": "Tell me about yourself."
    }