"""
Speech Analysis Service - NLP-based speech evaluation.
Analyzes transcribed text for fluency, filler words, grammar, sentiment.
"""

import re
import math
from collections import Counter
from typing import Optional


# Common filler words in English
FILLER_WORDS = {
    "um", "uh", "like", "you know", "basically", "actually", "literally",
    "right", "so", "well", "I mean", "kind of", "sort of", "you see",
    "honestly", "essentially", "anyway", "whatever", "stuff",
}


def analyze_speech(text: str, duration_seconds: float = 0) -> dict:
    """
    Perform comprehensive speech analysis on transcribed text.

    Args:
        text: Transcribed speech text.
        duration_seconds: Duration of the speech in seconds.

    Returns:
        Dictionary with speech metrics.
    """
    if not text or not text.strip():
        return _empty_metrics()

    words = text.split()
    word_count = len(words)

    # Words per minute
    wpm = 0.0
    if duration_seconds > 0:
        wpm = round((word_count / duration_seconds) * 60, 1)
    else:
        # Estimate ~150 WPM average
        wpm = 150.0

    # Filler word analysis
    filler_count, filler_detail = _count_fillers(text)

    # Vocabulary richness (type-token ratio)
    unique_words = set(w.lower().strip(".,!?;:'\"") for w in words)
    vocabulary_richness = round(len(unique_words) / max(word_count, 1), 3)

    # Sentiment analysis (simple rule-based)
    sentiment_polarity, sentiment_label = _analyze_sentiment(text)

    # Grammar analysis
    grammar_issues, grammar_score = _check_grammar(text)

    # Clarity score (composite)
    clarity_score = _compute_clarity(
        wpm, filler_count, word_count, vocabulary_richness, grammar_score
    )

    return {
        "wpm": wpm,
        "filler_count": filler_count,
        "filler_detail": filler_detail,
        "vocabulary_richness": vocabulary_richness,
        "sentiment_polarity": sentiment_polarity,
        "sentiment_label": sentiment_label,
        "grammar_issues": grammar_issues,
        "grammar_score": grammar_score,
        "clarity_score": clarity_score,
    }


def _count_fillers(text: str) -> tuple[int, dict]:
    """Count filler words in text."""
    text_lower = text.lower()
    detail = {}
    total = 0

    for filler in FILLER_WORDS:
        count = text_lower.count(filler)
        if count > 0:
            detail[filler] = count
            total += count

    return total, detail


def _analyze_sentiment(text: str) -> tuple[float, str]:
    """Simple rule-based sentiment analysis."""
    positive_words = {
        "good", "great", "excellent", "amazing", "wonderful", "fantastic",
        "love", "enjoy", "happy", "success", "achieved", "improved",
        "excited", "passion", "proud", "accomplish", "effective",
    }
    negative_words = {
        "bad", "terrible", "awful", "hate", "difficult", "problem",
        "fail", "struggle", "unfortunately", "mistake", "wrong",
        "challenge", "issue", "concern", "worried",
    }

    words = set(text.lower().split())
    pos_count = len(words & positive_words)
    neg_count = len(words & negative_words)
    total = pos_count + neg_count

    if total == 0:
        return 0.0, "neutral"

    polarity = round((pos_count - neg_count) / total, 2)

    if polarity > 0.2:
        label = "positive"
    elif polarity < -0.2:
        label = "negative"
    else:
        label = "neutral"

    return polarity, label


def _check_grammar(text: str) -> tuple[list[dict], float]:
    """Basic grammar checking using pattern matching."""
    issues = []
    score = 100.0

    # Check for common grammar patterns
    patterns = [
        (r"\bi\b(?!\s*')", "Capitalize 'I'"),
        (r"\s{2,}", "Multiple consecutive spaces"),
        (r"[.!?]\s*[a-z]", "Sentence should start with capital letter"),
        (r"\b(dont|cant|wont|isnt|arent|wasnt|werent|hasnt|havent|didnt|doesnt)\b",
         "Use apostrophe in contractions"),
    ]

    for pattern, description in patterns:
        matches = re.findall(pattern, text)
        if matches:
            issues.append({
                "type": "grammar",
                "description": description,
                "count": len(matches),
            })
            score -= len(matches) * 3

    return issues, max(0, min(100, score))


def _compute_clarity(
    wpm: float,
    filler_count: int,
    word_count: int,
    vocab_richness: float,
    grammar_score: float,
) -> float:
    """Compute overall clarity score (0-100)."""
    score = 100.0

    # Penalize extreme WPM (too fast or too slow)
    if wpm > 0:
        if wpm < 100:
            score -= (100 - wpm) * 0.3  # Too slow
        elif wpm > 180:
            score -= (wpm - 180) * 0.3  # Too fast

    # Penalize filler words
    filler_ratio = filler_count / max(word_count, 1)
    score -= filler_ratio * 200

    # Reward vocabulary richness
    score += (vocab_richness - 0.3) * 30

    # Factor in grammar
    score = (score * 0.7) + (grammar_score * 0.3)

    return round(max(0, min(100, score)), 1)


def _empty_metrics() -> dict:
    """Return empty metrics structure."""
    return {
        "wpm": 0,
        "filler_count": 0,
        "filler_detail": {},
        "vocabulary_richness": 0,
        "sentiment_polarity": 0,
        "sentiment_label": "neutral",
        "grammar_issues": [],
        "grammar_score": 0,
        "clarity_score": 0,
    }
