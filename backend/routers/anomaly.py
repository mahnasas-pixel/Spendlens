"""
routers/anomaly.py
==================
POST /api/anomaly — Run Isolation Forest on uploaded transactions.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import pandas as pd
from ml.anomaly_detector import detect_anomalies

router = APIRouter()


class Transaction(BaseModel):
    date: str
    description: str
    amount: float
    category: Optional[str] = ""
    predicted_category: Optional[str] = None


class AnomalyRequest(BaseModel):
    transactions: List[Transaction]
    contamination: Optional[float] = 0.05   # expected anomaly fraction


@router.post("/anomaly", summary="Detect anomalous transactions")
def run_anomaly_detection(body: AnomalyRequest):
    """
    Runs Isolation Forest on the provided transaction list.

    Returns each transaction enriched with:
    - `anomaly_score` (0 = normal, 1 = highly anomalous)
    - `is_anomaly` (boolean flag)
    """
    if len(body.transactions) < 2:
        raise HTTPException(status_code=422, detail="Need at least 2 transactions.")

    df = pd.DataFrame([t.model_dump() for t in body.transactions])

    try:
        result_df = detect_anomalies(df, contamination=body.contamination)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Anomaly detection failed: {exc}")

    return {"results": result_df.to_dict(orient="records")}
