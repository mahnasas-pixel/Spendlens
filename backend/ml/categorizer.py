"""
ml/categorizer.py
=================
TF-IDF + Logistic Regression pipeline for transaction auto-categorisation.

Because we have no external labelled dataset, we bootstrap labels from a
keyword-based rule set applied to the `description` field, then train the
model on those seed labels — semi-supervised style.

At inference time the trained pipeline is used, so even unseen descriptions
get a reasonable category prediction.
"""

import re
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

# ---------------------------------------------------------------------------
# Rule-based keyword seed for bootstrap labelling
# ---------------------------------------------------------------------------
CATEGORY_RULES: dict[str, list[str]] = {
    "Food & Dining": [
        "restaurant", "cafe", "pizza", "burger", "sushi", "mcdonalds", "kfc",
        "starbucks", "dunkin", "dominos", "subway", "zomato", "swiggy",
        "food", "dining", "eatery", "bistro", "diner",
    ],
    "Shopping": [
        "amazon", "flipkart", "myntra", "ebay", "walmart", "mall", "store",
        "shop", "retail", "market", "purchase", "order",
    ],
    "Transport": [
        "uber", "ola", "lyft", "taxi", "cab", "metro", "bus", "train",
        "petrol", "fuel", "parking", "toll", "rapido", "auto",
    ],
    "Entertainment": [
        "netflix", "spotify", "prime", "hulu", "disney", "hotstar", "youtube",
        "cinema", "movie", "theatre", "concert", "game", "gaming",
    ],
    "Utilities": [
        "electricity", "water", "gas", "internet", "broadband", "wifi",
        "phone", "mobile", "recharge", "bill", "utility",
    ],
    "Health": [
        "hospital", "clinic", "doctor", "pharmacy", "medicine", "health",
        "gym", "fitness", "dental", "medical", "lab", "pathology",
    ],
    "Travel": [
        "hotel", "flight", "airline", "airbnb", "booking", "travel",
        "trip", "vacation", "holiday", "tour", "irctc",
    ],
    "Finance": [
        "emi", "loan", "interest", "insurance", "premium", "investment",
        "mutual fund", "sip", "tax", "bank", "transfer", "upi",
    ],
    "Groceries": [
        "grocery", "supermarket", "bigbasket", "grofers", "blinkit",
        "dmart", "reliance fresh", "vegetables", "fruits", "milk",
    ],
    "Education": [
        "school", "college", "university", "course", "udemy", "coursera",
        "book", "stationery", "tuition", "fees", "exam",
    ],
    "Other": [],   # Fallback
}


def _rule_based_label(description: str) -> str:
    """Return a category label using keyword matching on the description."""
    text = description.lower()
    text = re.sub(r"[^a-z0-9 ]", " ", text)
    for category, keywords in CATEGORY_RULES.items():
        if category == "Other":
            continue
        if any(kw in text for kw in keywords):
            return category
    return "Other"


def categorize_transactions(df: pd.DataFrame) -> pd.DataFrame:
    """
    Auto-categorise transactions.

    If the `category` column is already filled, use it as ground truth;
    otherwise fall back to rule-based seeding followed by model training.

    Returns the DataFrame with a `predicted_category` column added.
    """
    result = df.copy()
    descriptions = result["description"].fillna("").astype(str).tolist()

    # --- Generate seed labels --------------------------------------------------
    # Use existing category if present and non-empty, else use rule-based label
    seed_labels = []
    for i, row in result.iterrows():
        existing = str(row.get("category", "")).strip()
        if existing and existing.lower() not in ("nan", "none", ""):
            seed_labels.append(existing)
        else:
            seed_labels.append(_rule_based_label(row["description"]))

    # --- Train ML pipeline on seed labels -------------------------------------
    pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(
            analyzer="word",
            ngram_range=(1, 2),
            max_features=5000,
            sublinear_tf=True,
        )),
        ("clf", LogisticRegression(
            max_iter=1000,
            C=1.0,
            random_state=42,
        )),
    ])

    pipeline.fit(descriptions, seed_labels)
    predictions = pipeline.predict(descriptions)

    result["predicted_category"] = predictions
    return result
