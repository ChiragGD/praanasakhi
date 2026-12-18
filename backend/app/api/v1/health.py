from fastapi import APIRouter
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import engine

router = APIRouter(tags=["system"])

@router.get("/health")
def readiness():
    database_status = "connected"
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except SQLAlchemyError:
        database_status = "unavailable"

    return {
        "status": "ok" if database_status == "connected" else "degraded",
        "service": "praanasakhi-api",
        "database": "Connected" if database_status == "connected" else "Unavailable",
    }
router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "praanasakhi-api",
    }