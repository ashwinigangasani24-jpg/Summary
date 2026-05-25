"""Reusable OpenAI prompt templates for summarization."""

from app.schemas.summary import SummaryMode

SYSTEM_PROMPT = """You are an expert content analyst and summarizer.
Produce clear, accurate summaries that preserve the author's intent.
Never invent facts not present in the source text.
Use plain language. Avoid filler phrases like "In conclusion" or "This article discusses".
"""

MODE_INSTRUCTIONS: dict[SummaryMode, str] = {
    SummaryMode.SHORT: (
        "Write a concise summary in 2-4 sentences (under 120 words). "
        "Capture only the core message."
    ),
    SummaryMode.DETAILED: (
        "Write a comprehensive summary in 2-3 paragraphs (200-350 words). "
        "Cover main arguments, supporting points, and conclusions."
    ),
    SummaryMode.BULLET: (
        "Provide 5-8 bullet points. Each bullet is one clear takeaway. "
        "Start each line with '• ' (bullet character)."
    ),
    SummaryMode.KEY_INSIGHTS: (
        "Extract 4-6 key insights as numbered items. "
        "Focus on actionable takeaways, implications, and non-obvious observations. "
        "Format: '1. insight text' on each line."
    ),
}


def build_user_prompt(content: str, mode: SummaryMode) -> str:
    instruction = MODE_INSTRUCTIONS[mode]
    truncated = content[:12_000]
    if len(content) > 12_000:
        truncated += "\n\n[Content truncated for processing]"

    return f"""Summarize the following content.

Mode: {mode.value}
Instructions: {instruction}

---
CONTENT:
{truncated}
---

Return only the summary text with no preamble or meta-commentary."""
