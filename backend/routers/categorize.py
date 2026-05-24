"""
routers/categorize.py
=====================
POST /api/categorize — Auto-categorise transactions with TF-IDF + Logistic Regression.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import pandas as pd
from ml.categorizer import categorize_transactions

router = APIRouter()


class Transaction(BaseModel):
    date: str
    description: str
    amount: float
    category: Optional[str] = ""


class CategorizeRequest(BaseModel):
    transactions: List[Transaction]


@router.post("/categorize", summary="Auto-categorise transactions")
def run_categorization(body: CategorizeRequest):
    """
    Runs TF-IDF + Logistic Regression on transaction descriptions.

    Returns each transaction with a `predicted_category` field added.
    """
    if not body.transactions:
        raise HTTPException(status_code=422, detail="Transaction list is empty.")

    df = pd.DataFrame([t.model_dump() for t in body.transactions])

    try:
        result_df = categorize_transactions(df)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Categorization failed: {exc}")

    return {"results": result_df.to_dict(orient="records")}
