import re
from typing import Optional

from pydantic import BaseModel, Field, field_validator

LOGIN_ID_PATTERN = re.compile(r"^[a-zA-Z0-9_-]{3,32}$")


class AuthRegisterRequest(BaseModel):
    login_id: str = Field(..., min_length=3, max_length=32)
    display_name: Optional[str] = Field(None, max_length=100)

    @field_validator("login_id")
    @classmethod
    def validate_login_id(cls, v: str) -> str:
        v = v.strip().lower()
        if not LOGIN_ID_PATTERN.match(v):
            raise ValueError(
                "Login ID must be 3-32 chars: letters, numbers, underscore, hyphen only."
            )
        return v


class AuthLoginRequest(BaseModel):
    login_id: str = Field(..., min_length=3, max_length=32)

    @field_validator("login_id")
    @classmethod
    def normalize(cls, v: str) -> str:
        return v.strip().lower()


class UserResponse(BaseModel):
    id: int
    login_id: str
    display_name: str
    created_at: str

    model_config = {"from_attributes": True}


class UserStatsResponse(BaseModel):
    total_summaries: int
    starred_count: int
    modes_used: list[str]
