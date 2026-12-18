
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.patient import PatientProfile
from app.models.medical_history import MedicalHistory
from app.schemas.medical_history import (
    MedicalHistoryCreate,
    MedicalHistoryUpdate,
    MedicalHistoryResponse,
)

router = APIRouter(
    prefix="/medical-history",
    tags=["Medical History"],
)


def get_patient(db: Session, user: User):
    patient = db.scalar(
        select(PatientProfile).where(
            PatientProfile.user_id == user.id
        )
    )

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient profile not found. Create your profile first.",
        )

    return patient


@router.post(
    "/",
    response_model=MedicalHistoryResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_medical_history(
    request: MedicalHistoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    patient = get_patient(db, current_user)

    record = MedicalHistory(
        patient_id=patient.id,
        condition=request.condition,
        diagnosed_on=request.diagnosed_on,
        notes=request.notes,
    )

    db.add(record)
    db.commit()
    db.refresh(record)

    return record


@router.get("/", response_model=list[MedicalHistoryResponse])
def get_medical_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    patient = get_patient(db, current_user)

    return db.scalars(
        select(MedicalHistory).where(
            MedicalHistory.patient_id == patient.id
        )
    ).all()


@router.patch(
    "/{record_id}",
    response_model=MedicalHistoryResponse,
)
def update_medical_history(
    record_id: UUID,
    request: MedicalHistoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    patient = get_patient(db, current_user)

    record = db.scalar(
        select(MedicalHistory).where(
            MedicalHistory.id == record_id,
            MedicalHistory.patient_id == patient.id,
        )
    )

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Medical history record not found",
        )

    updates = request.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(record, field, value)

    db.commit()
    db.refresh(record)

    return record


@router.delete("/{record_id}")
def delete_medical_history(
    record_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    patient = get_patient(db, current_user)

    record = db.scalar(
        select(MedicalHistory).where(
            MedicalHistory.id == record_id,
            MedicalHistory.patient_id == patient.id,
        )
    )

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Medical history record not found",
        )

    db.delete(record)
    db.commit()

    return {"message": "Medical history record deleted successfully"}
