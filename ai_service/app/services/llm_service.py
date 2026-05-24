"""
LLM Service - OpenAI integration for question generation and evaluation.
"""

import json
import os
from typing import Optional
from openai import AsyncOpenAI
from app.prompts.templates import (
    SYSTEM_PROMPT,
    QUESTION_GENERATION_PROMPT,
    ANSWER_EVALUATION_PROMPT,
    FEEDBACK_GENERATION_PROMPT,
    RESUME_PARSING_PROMPT,
)

client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY", ""))
MODEL = os.getenv("OPENAI_MODEL", "gpt-4")


async def _call_llm(prompt: str, system: str = SYSTEM_PROMPT) -> dict:
    """Make an LLM API call and parse JSON response."""
    try:
        response = await client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": prompt},
            ],
            temperature=0.7,
            max_tokens=2000,
            response_format={"type": "json_object"},
        )
        content = response.choices[0].message.content
        return json.loads(content)
    except json.JSONDecodeError:
        # Try to extract JSON from response
        try:
            start = content.index("{")
            end = content.rindex("}") + 1
            return json.loads(content[start:end])
        except (ValueError, json.JSONDecodeError):
            return {}
    except Exception as e:
        print(f"LLM Error: {e}")
        return {}


async def generate_question(
    role: str,
    template_name: str,
    difficulty: float,
    question_number: int,
    previous_questions: list[str],
    skills: list[str],
    last_answer: Optional[str] = None,
) -> dict:
    """Generate an interview question using LLM."""
    followup_context = ""
    if last_answer:
        followup_context = f"""
Last Answer Given: {last_answer}
Consider asking a follow-up question based on this answer to dig deeper."""

    prompt = QUESTION_GENERATION_PROMPT.format(
        role=role,
        template_name=template_name,
        difficulty=difficulty,
        question_number=question_number,
        previous_questions="\n".join(f"- {q}" for q in previous_questions) or "None yet",
        skills=", ".join(skills) or "Not specified",
        followup_context=followup_context,
    )

    result = await _call_llm(prompt)

    # Defaults
    return {
        "question": result.get("question", "Tell me about your experience with this technology."),
        "category": result.get("category", "technical"),
        "difficulty": result.get("difficulty", difficulty),
        "expected_topics": result.get("expected_topics", []),
        "is_followup": result.get("is_followup", bool(last_answer)),
    }


async def evaluate_answer(
    question: str,
    answer: str,
    category: str,
    expected_topics: list[str],
    duration: float,
) -> dict:
    """Evaluate a candidate's answer using LLM."""
    prompt = ANSWER_EVALUATION_PROMPT.format(
        question=question,
        category=category,
        expected_topics=", ".join(expected_topics) or "General",
        answer=answer,
        duration=duration,
    )

    result = await _call_llm(prompt)

    return {
        "technical_score": min(100, max(0, result.get("technical_score", 50))),
        "communication_score": min(100, max(0, result.get("communication_score", 50))),
        "confidence_score": min(100, max(0, result.get("confidence_score", 50))),
        "behavioral_score": min(100, max(0, result.get("behavioral_score", 50))),
        "relevance_score": min(100, max(0, result.get("relevance_score", 50))),
        "star_analysis": result.get("star_analysis", {}),
        "feedback": result.get("feedback", ""),
        "topics_covered": result.get("topics_covered", []),
        "improvement_tips": result.get("improvement_tips", []),
    }


async def generate_feedback(
    scores: dict,
    overall_score: float,
    answers: list[dict],
) -> dict:
    """Generate comprehensive interview feedback."""
    answers_text = "\n".join(
        f"- Answer: {a.get('text', '')[:200]}... | Feedback: {a.get('ai_feedback', '')[:100]}"
        for a in answers
    )

    prompt = FEEDBACK_GENERATION_PROMPT.format(
        overall_score=overall_score,
        scores=json.dumps(scores),
        answers=answers_text or "No answers recorded.",
    )

    result = await _call_llm(prompt)

    return {
        "summary": result.get("summary", "Interview completed."),
        "focus_areas": result.get("focus_areas", []),
        "short_term_goals": result.get("short_term_goals", []),
        "long_term_goals": result.get("long_term_goals", []),
        "resources": result.get("resources", []),
        "practice_questions": result.get("practice_questions", []),
        "notes": result.get("notes", ""),
    }


async def parse_resume(resume_text: str) -> dict:
    """Parse resume text and extract structured information."""
    prompt = RESUME_PARSING_PROMPT.format(resume_text=resume_text[:5000])
    result = await _call_llm(prompt)

    return {
        "skills": result.get("skills", []),
        "experience_years": result.get("experience_years", 0),
        "education": result.get("education", []),
        "suggested_roles": result.get("suggested_roles", []),
    }
