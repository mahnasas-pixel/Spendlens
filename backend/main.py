"""
SpendLens – FastAPI Entry Point
================================
Mounts all ML-backed routers and configures CORS so the React
dev server (port 5173) can communicate with this API (port 8000).
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import upload, anomaly, categorize, forecast, cluster

app = FastAPI(
    title="SpendLens API",
    description="Personal Finance Anomaly Detector — ML backend",
    version="1.0.0",
)

# ---------------------------------------------------------------------------
# CORS – allow the React Vite dev server and any localhost origin
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Routers
# ---------------------------------------------------------------------------
app.include_router(upload.router,     prefix="/api", tags=["Upload"])
app.include_router(anomaly.router,    prefix="/api", tags=["Anomaly Detection"])
app.include_router(categorize.router, prefix="/api", tags=["Categorization"])
app.include_router(forecast.router,   prefix="/api", tags=["Forecast"])
app.include_router(cluster.router,    prefix="/api", tags=["Clustering"])


@app.get("/", tags=["Health"])
def health_check():
    """Basic liveness probe."""
    return {"status": "ok", "service": "SpendLens API"}
