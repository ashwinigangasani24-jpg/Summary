"""Local extractive summarizer when OpenAI is unavailable."""

import re

from app.schemas.summary import SummaryMode


def _sentences(text: str) -> list[str]:
    parts = re.split(r"(?<=[.!?])\s+", text.strip())
    return [s.strip() for s in parts if len(s.strip()) > 20]


def demo_summarize(content: str, mode: SummaryMode) -> str:
    sentences = _sentences(content)
    if not sentences:
        words = content.split()
        chunk = " ".join(words[:80])
        return chunk + ("..." if len(words) > 80 else "")

    if mode == SummaryMode.SHORT:
        return " ".join(sentences[:2])

    if mode == SummaryMode.DETAILED:
        body = sentences[:6] if len(sentences) >= 6 else sentences
        return "\n\n".join(body)

    if mode == SummaryMode.BULLET:
        picks = sentences[:6] if len(sentences) >= 6 else sentences
        return "\n".join(f"• {s}" for s in picks)

    # key_insights
    picks = sentences[:5] if len(sentences) >= 5 else sentences
    return "\n".join(f"{i + 1}. {s}" for i, s in enumerate(picks))
