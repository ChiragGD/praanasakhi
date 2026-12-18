
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class AllergyCreate(BaseModel):
    allergen: str = Field(min_length=1, max_length=255)
    reaction: str | None = Field(default=None, max_length=255)
    notes: str | None = None


class AllergyUpdate(BaseModel):
    allergen: str | None = Field(default=None, min_length=1, max_length=255)
    reaction: str | None = Field(default=None, max_length=255)
    notes: str | None = None


class AllergyResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    patient_id: UUID
    allergen: str
    reaction: str | None
    notes: str | None
    created_at: datetime
