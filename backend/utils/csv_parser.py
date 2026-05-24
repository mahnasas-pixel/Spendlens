"""
utils/csv_parser.py
===================
Validates and normalises an uploaded CSV file into a clean pandas DataFrame.

Expected columns (case-insensitive, with leading/trailing space tolerance):
    date, description, amount, category

Returns a normalised DataFrame or raises a ValueError with a clear message.
"""

import io
import pandas as pd

REQUIRED_COLUMNS = {"date", "description", "amount", "category"}


def parse_and_validate(file_bytes: bytes) -> pd.DataFrame:
    """
    Parse raw CSV bytes into a validated, normalised DataFrame.

    Normalisation steps:
      1. Strip column names of whitespace and lower-case them.
      2. Check all required columns are present.
      3. Parse `date` to datetime; drop rows with unparseable dates.
      4. Coerce `amount` to float; drop rows where coercion fails.
      5. Strip whitespace from string columns.

    Raises
    ------
    ValueError  if required columns are missing.
    """
    try:
        df = pd.read_csv(io.BytesIO(file_bytes))
    except Exception as exc:
        raise ValueError(f"Could not read CSV file: {exc}") from exc

    # Normalise column names
    df.columns = [c.strip().lower() for c in df.columns]

    # Check required columns
    missing = REQUIRED_COLUMNS - set(df.columns)
    if missing:
        raise ValueError(
            f"CSV is missing required columns: {sorted(missing)}. "
            f"Expected: date, description, amount, category."
        )

    # Parse dates — keep only parseable rows
    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    bad_dates = df["date"].isna().sum()
    df = df.dropna(subset=["date"])

    # Coerce amount to float — keep only valid rows
    df["amount"] = pd.to_numeric(df["amount"], errors="coerce")
    bad_amounts = df["amount"].isna().sum()
    df = df.dropna(subset=["amount"])

    # Strip whitespace from string columns
    for col in ["description", "category"]:
        df[col] = df[col].fillna("").astype(str).str.strip()

    # Serialise date back to ISO string for JSON responses
    df["date"] = df["date"].dt.strftime("%Y-%m-%d")

    # Reset index for clean row numbering
    df = df.reset_index(drop=True)

    return df
