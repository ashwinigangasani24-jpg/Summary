from openai import AsyncOpenAI, OpenAIError as SDKOpenAIError

from app.config import get_settings
from app.core.exceptions import OpenAIError
from app.schemas.summary import SummaryMode
from app.services.demo_service import demo_summarize
from app.services.prompts import SYSTEM_PROMPT, build_user_prompt

settings = get_settings()


class OpenAIService:
    def __init__(self):
        if not settings.openai_api_key:
            self._client = None
        else:
            self._client = AsyncOpenAI(api_key=settings.openai_api_key)

    @property
    def uses_demo(self) -> bool:
        return not self._client and settings.demo_mode

    async def summarize(self, content: str, mode: SummaryMode) -> str:
        if not self._client:
            if settings.demo_mode:
                return (
                    "[Demo Mode — add OPENAI_API_KEY for AI summaries]\n\n"
                    + demo_summarize(content, mode)
                )
            raise OpenAIError(
                "OpenAI API key not configured. Set OPENAI_API_KEY in backend/.env"
            )

        try:
            response = await self._client.chat.completions.create(
                model=settings.openai_model,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": build_user_prompt(content, mode)},
                ],
                temperature=0.3,
                max_tokens=1024,
            )
            summary = response.choices[0].message.content
            if not summary or not summary.strip():
                raise OpenAIError("AI returned an empty summary.")
            return summary.strip()
        except SDKOpenAIError as e:
            raise OpenAIError(f"OpenAI API error: {str(e)}") from e


openai_service = OpenAIService()
