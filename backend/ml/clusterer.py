"""
ml/clusterer.py
===============
K-Means clustering of spending behaviour.

Features used:
  - Normalised transaction amount
  - One-hot encoded predicted_category (or category if available)

Returns the DataFrame with a `cluster` column (0–3) and a human-readable
`cluster_label` column derived from the dominant category per cluster.
"""

import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import MinMaxScaler, LabelEncoder


def cluster_transactions(df: pd.DataFrame, n_clusters: int = 4) -> pd.DataFrame:
    """
    Cluster transactions using K-Means.

    Parameters
    ----------
    df         : DataFrame with at least [amount, category] or [predicted_category]
    n_clusters : number of clusters (default 4)

    Returns
    -------
    DataFrame with extra columns: cluster (int), cluster_label (str)
    """
    result = df.copy()

    # --- Determine category column to use -------------------------------------
    cat_col = "predicted_category" if "predicted_category" in result.columns else "category"
    result[cat_col] = result[cat_col].fillna("Other").astype(str)

    # --- Encode category -------------------------------------------------------
    le = LabelEncoder()
    result["_cat_encoded"] = le.fit_transform(result[cat_col])

    # --- Scale amount ----------------------------------------------------------
    scaler = MinMaxScaler()
    result["_amount_scaled"] = scaler.fit_transform(
        result["amount"].abs().values.reshape(-1, 1)
    )

    # --- Build feature matrix -------------------------------------------------
    X = result[["_amount_scaled", "_cat_encoded"]].values

    # Clamp clusters to available rows
    k = min(n_clusters, len(result))

    # --- Fit K-Means -----------------------------------------------------------
    model = KMeans(n_clusters=k, random_state=42, n_init="auto")
    result["cluster"] = model.fit_predict(X)

    # --- Derive human-readable cluster labels ---------------------------------
    # Label each cluster by its most common category
    cluster_labels: dict[int, str] = {}
    for cid in range(k):
        subset = result[result["cluster"] == cid][cat_col]
        if len(subset) > 0:
            cluster_labels[cid] = subset.mode().iloc[0]
        else:
            cluster_labels[cid] = f"Cluster {cid}"

    result["cluster_label"] = result["cluster"].map(cluster_labels)

    # Drop helper columns
    result.drop(columns=["_cat_encoded", "_amount_scaled"], inplace=True)

    return result
