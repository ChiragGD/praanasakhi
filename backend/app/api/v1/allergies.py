
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.patient import PatientProfile
from app.models.allergy import Allergy
from app.schemas.allergy import (
    AllergyCreate,
    AllergyUpdate,
    AllergyResponse,
)

router = APIRouter(prefix="/allergies", tags=["Allergies"])


def get_user_patient(
    db: Session,
    current_user: User,
):
    patient = db.scalar(
        select(PatientProfile).where(
            PatientProfile.user_id == current_user.id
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
    response_model=AllergyResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_allergy(
    request: AllergyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    patient = get_user_patient(db, current_user)

    allergy = Allergy(
        patient_id=patient.id,
        allergen=request.allergen,
        reaction=request.reaction,
        notes=request.notes,
    )

    db.add(allergy)
    db.commit()
    db.refresh(allergy)

    return allergy


@router.get("/", response_model=list[AllergyResponse])
def get_allergies(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    patient = get_user_patient(db, current_user)

    return db.scalars(
        select(Allergy).where(
            Allergy.patient_id == patient.id
        )
    ).all()


@router.patch("/{allergy_id}", response_model=AllergyResponse)
def update_allergy(
    allergy_id: UUID,
    request: AllergyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    patient = get_user_patient(db, current_user)

    allergy = db.scalar(
        select(Allergy).where(
            Allergy.id == allergy_id,
            Allergy.patient_id == patient.id,
        )
    )

    if not allergy:
        raise HTTPException(
            status_code=404,
            detail="Allergy not found",
        )

    updates = request.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(allergy, field, value)

    db.commit()
    db.refresh(allergy)

    return allergy


@router.delete("/{allergy_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_allergy(
    allergy_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    patient = get_user_patient(db, current_user)

    allergy = db.scalar(
        select(Allergy).where(
            Allergy.id == allergy_id,
            Allergy.patient_id == patient.id,
        )
    )

    if not allergy:
        raise HTTPException(
            status_code=404,
            detail="Allergy not found",
        )

    db.delete(allergy)
    db.commit()
