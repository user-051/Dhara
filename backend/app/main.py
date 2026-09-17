"""
Main FastAPI Application Entrypoint for DHARA (SIH26074).
Updated with Live Official IMD Gateway Integration.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from backend.app.config import settings
from backend.app.models.database import init_db
from backend.app.api.endpoints import router
from backend.app.services.forecast_service import forecast_service

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("Starting DHARA Agromet Downscaling Backend...")
    print(f"Strict Real Data Enforcement: ALLOW_DUMMY_DATA = {settings.ALLOW_DUMMY_DATA}")
    init_db()
    forecast_service.load_data_and_models()
    yield
    # Shutdown
    print("Shutting down DHARA Backend...")

app = FastAPI(
    title="DHARA: Real-Data Agromet Downscaling API",
    description=(
        "Downscaling of official weather forecasts from Block level to Panchayat level "
        "for agro-meteorological advisory services using real datasets and conservative ML residual correction."
    ),
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routes at both root and /api prefix for full reverse proxy and deployment compatibility
app.include_router(router, prefix="")
app.include_router(router, prefix="/api")

@app.get("/")
def root():
    return {
        "system": "DHARA Agro-Meteorological Downscaling MVP (SIH26074)",
        "pilot_region": f"{settings.PILOT_STATE_NAME} (LGD State {settings.PILOT_STATE_CODE})",
        "documentation": "/docs",
        "health": "/health",
        "provenance_manifest": "/datasets/status"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
