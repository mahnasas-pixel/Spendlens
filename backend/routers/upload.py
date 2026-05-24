"""
routers/upload.py
=================
POST /api/upload — Accept a CSV file, parse it, return transaction list as JSON.
"""

from fastapi import APIRouter, File, UploadFile, HTTPException
from utils.csv_parser import parse_and_validate

router = APIRouter()


@router.post("/upload", summary="Upload bank statement CSV")
async def upload_csv(file: UploadFile = File(...)):
    """
    Upload a bank statement CSV file with columns:
    `date`, `description`, `amount`, `category`

    Returns a JSON list of transactions (normalised).
    """
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are accepted.")

    raw_bytes = await file.read()

    try:
        df = parse_and_validate(raw_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    transactions = df.to_dict(orient="records")
    return {
        "filename": file.filename,
        "row_count": len(transactions),
        "transactions": transactions,
    }
