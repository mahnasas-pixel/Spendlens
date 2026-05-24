"""
ml/forecaster.py
================
statsmodels-based 30-day spending forecast (replaces Prophet).

Uses Exponential Smoothing (Holt-Winters) — a robust, pure-Python
forecasting method that handles trend and seasonality without any
C++ build tools.

Steps:
  1. Aggregate daily spend from the transaction DataFrame.
  2. Fit ExponentialSmoothing on the daily totals.
  3. Predict the next N days.
  4. Return actual + predicted series for the frontend chart.
"""

import warnings
import pandas as pd
import numpy as np
from statsmodels.tsa.holtwinters import ExponentialSmoothing


def forecast_spending(df: pd.DataFrame, forecast_days: int = 30) -> dict:
    """
    Forecast next `forecast_days` days of spending.

    Parameters
    ----------
    df            : DataFrame with at least [date, amount]
    forecast_days : number of future days to predict (default 30)

    Returns
    -------
    dict with keys:
        actual    – list of {date, amount} for historical daily spend
        forecast  – list of {date, yhat, yhat_lower, yhat_upper}
    """
    work = df.copy()
    work["date"] = pd.to_datetime(work["date"], errors="coerce")
    work = work.dropna(subset=["date"])

    # Aggregate to daily totals (absolute values — total spend per day)
    daily = (
        work.groupby("date")["amount"]
        .apply(lambda x: x.abs().sum())
        .reset_index()
    )
    daily.columns = ["ds", "y"]
    daily = daily.sort_values("ds").reset_index(drop=True)

    # Need at least 4 data points for Holt-Winters
    if len(daily) < 4:
        return {"actual": [], "forecast": []}

    # --- Fit Exponential Smoothing --------------------------------------------
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        model = ExponentialSmoothing(
            daily["y"],
            trend="add",
            seasonal=None,      # skip seasonal (not enough data for weekly seasonality)
            initialization_method="estimated",
        )
        fit = model.fit(optimized=True)

    # --- Predict ---------------------------------------------------------------
    forecast_values = fit.forecast(forecast_days)
    forecast_values = np.maximum(forecast_values, 0)  # spending can't be negative

    # Build forecast dates starting the day after the last actual
    last_date = daily["ds"].max()
    forecast_dates = pd.date_range(
        start=last_date + pd.Timedelta(days=1),
        periods=forecast_days,
        freq="D",
    )

    # Simple confidence interval: ±15% of predicted value
    forecast_out = [
        {
            "date": str(d.date()),
            "yhat": round(float(v), 2),
            "yhat_lower": round(float(v * 0.85), 2),
            "yhat_upper": round(float(v * 1.15), 2),
        }
        for d, v in zip(forecast_dates, forecast_values)
    ]

    # Historical actuals
    actual = [
        {"date": str(row.ds.date()), "amount": round(row.y, 2)}
        for _, row in daily.iterrows()
    ]

    return {"actual": actual, "forecast": forecast_out}
