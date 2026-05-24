from pydantic import BaseModel
from typing import Optional

class QuestionRequest(BaseModel):
    previous_answer: Optional[str] = None