import re
from collections import Counter
from typing import List, Tuple

from textblob import TextBlob

# Common English stopwords for keyword extraction
STOPWORDS = {
    "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "as", "is", "was", "are", "were", "been",
    "be", "have", "has", "had", "do", "does", "did", "will", "would", "could",
    "should", "may", "might", "must", "shall", "can", "this", "that", "these",
    "those", "i", "you", "he", "she", "it", "we", "they", "what", "which",
    "who", "when", "where", "why", "how", "all", "each", "every", "both",
    "few", "more", "most", "other", "some", "such", "no", "nor", "not",
    "only", "own", "same", "so", "than", "too", "very", "just", "also",
    "about", "into", "through", "during", "before", "after", "above",
    "below", "between", "under", "again", "further", "then", "once", "here",
    "there", "when", "where", "why", "how", "all", "any", "both", "each",
}

WORDS_PER_MINUTE = 200


def count_words(text: str) -> int:
    return len(re.findall(r"\b\w+\b", text))


def estimate_reading_time(text: str) -> float:
    words = count_words(text)
    minutes = words / WORDS_PER_MINUTE
    return round(max(minutes, 0.1), 1)


def extract_keywords(text: str, top_n: int = 10) -> List[str]:
    words = re.findall(r"\b[a-zA-Z]{3,}\b", text.lower())
    filtered = [w for w in words if w not in STOPWORDS and len(w) > 2]
    if not filtered:
        return []
    counts = Counter(filtered)
    return [word for word, _ in counts.most_common(top_n)]


def analyze_sentiment(text: str) -> Tuple[str, float]:
    blob = TextBlob(text[:5000])
    polarity = blob.sentiment.polarity

    if polarity > 0.1:
        label = "positive"
    elif polarity < -0.1:
        label = "negative"
    else:
        label = "neutral"

    return label, round(polarity, 3)


def analyze_content(text: str) -> dict:
    label, score = analyze_sentiment(text)
    return {
        "keywords": extract_keywords(text),
        "reading_time_minutes": estimate_reading_time(text),
        "word_count": count_words(text),
        "sentiment_label": label,
        "sentiment_score": score,
    }
