"""
routers/cluster.py
==================
POST /api/cluster — K-Means spending behaviour clustering.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import pandas as pd
from ml.clusterer import cluster_transactions

router = APIRouter()


class Transaction(BaseModel):
    date: str
    description: str
    amount: float
    category: Optional[str] = ""
    predicted_category: Optional[str] = None
    anomaly_score: Optional[float] = None
    is_anomaly: Optional[bool] = None


class ClusterRequest(BaseModel):
    transactions: List[Transaction]
    n_clusters: Optional[int] = 4


@router.post("/cluster", summary="Cluster transactions by spending behaviour")
def run_clustering(body: ClusterRequest):
    """
    Runs K-Means (k=4 default) on transaction amount + category features.

    Returns each transaction with:
    - `cluster`       (int 0–3)
    - `cluster_label` (dominant category name for that cluster)
    """
    if len(body.transactions) < body.n_clusters:
        raise HTTPException(
            status_code=422,
            detail=f"Need at least {body.n_clusters} transactions for {body.n_clusters} clusters.",
        )

    df = pd.DataFrame([t.model_dump() for t in body.transactions])

    try:
        result_df = cluster_transactions(df, n_clusters=body.n_clusters)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Clustering failed: {exc}")

    return {"results": result_df.to_dict(orient="records")}
