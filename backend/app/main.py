from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.health import router as health_router

app = FastAPI(
    title="PraanaSakhi API",
    description="Backend foundation for the PraanaSakhi health companion.",
    version="0.1.0",
)

# The frontend uses a same-origin Next.js rewrite in this scaffold.
# CORS is configured for local development and can be restricted later.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health", tags=["system"])
def liveness():
    return {"status": "ok", "service": "praanasakhi-api"}

app.include_router(health_router, prefix="/api/v1")
