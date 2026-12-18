
from fastapi import FastAPI

from app.api.v1.health import router as health_router
from app.api.v1.auth import router as auth_router
from app.api.v1.patients import router as patients_router
from app.api.v1.allergies import router as allergies_router
from app.api.v1.medical_history import router as medical_history_router

app = FastAPI(
    title="PraanaSakhi API",
    description="AI-powered personal healthcare companion API",
    version="1.0.0",
)

app.include_router(health_router)
app.include_router(auth_router, prefix="/api/v1")
app.include_router(patients_router, prefix="/api/v1")
app.include_router(allergies_router, prefix="/api/v1")
app.include_router(medical_history_router, prefix="/api/v1")


@app.get("/")
def root():
    return {
        "message": "Welcome to PraanaSakhi API",
        "status": "running",
    }
