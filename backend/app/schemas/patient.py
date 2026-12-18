
from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class PatientProfileCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=255)
    date_of_birth: date
    gender: str | None = Field(default=None, max_length=30)
    contact_number: str | None = Field(default=None, max_length=20)


class PatientProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=255)
    date_of_birth: date | None = None
    gender: str | None = Field(default=None, max_length=30)
    contact_number: str | None = Field(default=None, max_length=20)


class PatientProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    full_name: str
    date_of_birth: date
    gender: str | None
    contact_number: str | None
    created_at: datetime
