"""
routers/forecast.py
===================
POST /api/forecast — Prophet-based 30-day spending forecast.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import pandas as pd
from ml.forecaster import forecast_spending

router = APIRouter()


class Transaction(BaseModel):
    date: str
    description: str
    amount: float
    category: Optional[str] = ""
    predicted_category: Optional[str] = None
    anomaly_score: Optional[float] = None
    is_anomaly: Optional[bool] = None
    cluster: Optional[int] = None
    cluster_label: Optional[str] = None


class ForecastRequest(BaseModel):
    transactions: List[Transaction]
    forecast_days: Optional[int] = 30


@router.post("/forecast", summary="Forecast next 30 days of spending")
def run_forecast(body: ForecastRequest):
    """
    Aggregates daily spend from the transaction list and fits a Prophet model.

    Returns:
    - `actual`   — historical daily spend totals
    - `forecast` — next N days with yhat, yhat_lower, yhat_upper
    """
    if len(body.transactions) < 5:
        raise HTTPException(
            status_code=422,
            detail="Need at least 5 transactions for forecasting.",
        )

    df = pd.DataFrame([t.model_dump() for t in body.transactions])

    try:
        result = forecast_spending(df, forecast_days=body.forecast_days)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Forecasting failed: {exc}")

    return result
