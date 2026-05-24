"""
ml/anomaly_detector.py
======================
Wraps Isolation Forest to flag anomalous transactions.

Strategy:
  - Fit on the `amount` column (and optionally `day_of_week`, `hour`).
  - Isolation Forest returns -1 (anomaly) or +1 (normal).
  - We normalise the raw decision_function scores to a [0, 1] anomaly score
    so the frontend can colour-code severity.
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import MinMaxScaler


def detect_anomalies(df: pd.DataFrame, contamination: float = 0.05) -> pd.DataFrame:
    """
    Run Isolation Forest on the transaction DataFrame.

    Parameters
    ----------
    df            : DataFrame with at least columns [date, description, amount, category]
    contamination : expected fraction of anomalies (default 5 %)

    Returns
    -------
    DataFrame with two extra columns:
        anomaly_score  float  – 0 (normal) … 1 (very anomalous)
        is_anomaly     bool   – True if Isolation Forest flagged the row
    """
    result = df.copy()

    # --- Feature engineering ---------------------------------------------------
    result["date"] = pd.to_datetime(result["date"], errors="coerce")
    result["day_of_week"] = result["date"].dt.dayofweek.fillna(0).astype(int)
    result["day_of_month"] = result["date"].dt.day.fillna(1).astype(int)
    result["amount_abs"] = result["amount"].abs()

    feature_cols = ["amount_abs", "day_of_week", "day_of_month"]
    X = result[feature_cols].fillna(0).values

    # --- Fit model -------------------------------------------------------------
    model = IsolationForest(
        n_estimators=200,
        contamination=contamination,
        random_state=42,
    )
    model.fit(X)

    # Raw scores: more negative  →  more anomalous
    raw_scores = model.decision_function(X)           # shape (n,)
    predictions = model.predict(X)                    # +1 normal / -1 anomaly

    # Flip so higher = more anomalous, then normalise to [0, 1]
    flipped = -raw_scores
    scaler = MinMaxScaler()
    anomaly_scores = scaler.fit_transform(flipped.reshape(-1, 1)).flatten()

    result["anomaly_score"] = np.round(anomaly_scores, 4)
    result["is_anomaly"] = predictions == -1

    # Drop helper columns before returning
    result.drop(columns=["amount_abs", "day_of_week", "day_of_month"], inplace=True)

    # Convert date back to string for JSON serialization
    result["date"] = result["date"].dt.strftime("%Y-%m-%d")

    return result
