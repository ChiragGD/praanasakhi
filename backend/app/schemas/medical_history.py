
from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class MedicalHistoryCreate(BaseModel):
    condition: str = Field(..., min_length=1, max_length=255)
    diagnosed_on: date | None = None
    notes: str | None = None


class MedicalHistoryUpdate(BaseModel):
    condition: str | None = Field(default=None, min_length=1, max_length=255)
    diagnosed_on: date | None = None
    notes: str | None = None


class MedicalHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    patient_id: UUID
    condition: str
    diagnosed_on: date | None
    notes: str | None
    created_at: datetime
