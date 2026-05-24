"""
STAR Format Detection Service - Transformer-based classification.
Detects Situation, Task, Action, Result components in responses.
"""

import re
from typing import Optional

# HuggingFace Transformers (optional — graceful fallback)
try:
    from transformers import pipeline
    _classifier = pipeline(
        "zero-shot-classification",
        model="facebook/bart-large-mnli",
        device=-1,  # CPU
    )
    TRANSFORMERS_AVAILABLE = True
except Exception:
    TRANSFORMERS_AVAILABLE = False
    _classifier = None
    print("⚠️  HuggingFace Transformers not available. Using rule-based STAR detection.")


# Keywords associated with each STAR component
STAR_KEYWORDS = {
    "situation": [
        "when i was", "at my previous", "there was a time", "in my role",
        "we were facing", "the situation was", "the context was",
        "during my time", "while working at", "i was working on",
        "the challenge was", "the problem was", "we had a",
    ],
    "task": [
        "my responsibility", "i was tasked", "i needed to", "my goal was",
        "i was responsible", "my job was", "i had to", "my role was",
        "the objective was", "i was asked to", "my assignment",
        "the requirement was", "expected to",
    ],
    "action": [
        "i decided to", "i implemented", "i created", "i built",
        "i designed", "i developed", "i collaborated", "i led",
        "i initiated", "i organized", "i analyzed", "my approach was",
        "the steps i took", "i used", "i applied", "i wrote",
        "i set up", "i configured", "i researched",
    ],
    "result": [
        "as a result", "the outcome was", "this led to", "we achieved",
        "the impact was", "the result was", "this improved",
        "successfully", "reduced by", "increased by", "saved",
        "this resulted in", "the benefit was", "in the end",
        "ultimately", "consequently",
    ],
}


async def detect_star_format(text: str) -> dict:
    """
    Analyze text for STAR format components.

    Uses transformer-based classification when available,
    falls back to keyword-based detection.

    Args:
        text: The candidate's answer text.

    Returns:
        STAR analysis dictionary.
    """
    if not text or not text.strip():
        return _empty_star()

    if TRANSFORMERS_AVAILABLE and _classifier:
        return await _transformer_detection(text)
    else:
        return _keyword_detection(text)


async def _transformer_detection(text: str) -> dict:
    """Use zero-shot classification for STAR detection."""
    sentences = _split_sentences(text)
    components = {"situation": False, "task": False, "action": False, "result": False}
    component_texts = {"situation": [], "task": [], "action": [], "result": []}
    confidence_scores = {"situation": 0, "task": 0, "action": 0, "result": 0}

    labels = [
        "describing a situation or context",
        "describing a task or responsibility",
        "describing an action taken",
        "describing a result or outcome",
    ]
    label_map = {
        "describing a situation or context": "situation",
        "describing a task or responsibility": "task",
        "describing an action taken": "action",
        "describing a result or outcome": "result",
    }

    for sentence in sentences:
        if len(sentence.strip()) < 10:
            continue

        try:
            result = _classifier(sentence, labels, multi_label=True)
            for label, score in zip(result["labels"], result["scores"]):
                component = label_map.get(label)
                if component and score > 0.5:
                    components[component] = True
                    component_texts[component].append(sentence)
                    confidence_scores[component] = max(
                        confidence_scores[component], round(score, 2)
                    )
        except Exception:
            continue

    missing = [k for k, v in components.items() if not v]
    detected = [k for k, v in components.items() if v]
    star_score = (len(detected) / 4) * 100

    return {
        "situation": components["situation"],
        "task": components["task"],
        "action": components["action"],
        "result": components["result"],
        "missing_components": missing,
        "detected_components": detected,
        "star_score": round(star_score, 1),
        "confidence_scores": confidence_scores,
        "component_excerpts": {
            k: v[:1] for k, v in component_texts.items() if v  # First excerpt per component
        },
        "method": "transformer",
    }


def _keyword_detection(text: str) -> dict:
    """Keyword-based STAR detection (fallback)."""
    text_lower = text.lower()
    components = {"situation": False, "task": False, "action": False, "result": False}
    matched_keywords = {"situation": [], "task": [], "action": [], "result": []}

    for component, keywords in STAR_KEYWORDS.items():
        for keyword in keywords:
            if keyword in text_lower:
                components[component] = True
                matched_keywords[component].append(keyword)

    missing = [k for k, v in components.items() if not v]
    detected = [k for k, v in components.items() if v]
    star_score = (len(detected) / 4) * 100

    return {
        "situation": components["situation"],
        "task": components["task"],
        "action": components["action"],
        "result": components["result"],
        "missing_components": missing,
        "detected_components": detected,
        "star_score": round(star_score, 1),
        "matched_keywords": matched_keywords,
        "method": "keyword",
    }


def _split_sentences(text: str) -> list[str]:
    """Split text into sentences."""
    sentences = re.split(r'[.!?]+', text)
    return [s.strip() for s in sentences if s.strip()]


def _empty_star() -> dict:
    """Return empty STAR analysis."""
    return {
        "situation": False,
        "task": False,
        "action": False,
        "result": False,
        "missing_components": ["situation", "task", "action", "result"],
        "detected_components": [],
        "star_score": 0,
        "method": "none",
    }
