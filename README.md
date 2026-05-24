# 💸 SpendLens — AI Finance Dashboard & Anomaly Detector

SpendLens is a full-stack, machine-learning-powered personal finance dashboard. It automatically ingests financial transactions, categorizes descriptions using a semi-supervised natural language pipeline, flags unusual spending behaviors with an Isolation Forest anomaly engine, clusters transactions to segment behaviors, and projects future expenses using Holt-Winters exponential smoothing. 

The frontend showcases a premium **Editorial-Style Dashboard** inspired by Material Design 3 and fine typography, providing an engaging, executive-level visual experience.

---

## ✨ Features & Capabilities

### 🔍 1. Machine Learning Engines
* **Semi-Supervised Auto-Categorization**: Uses a **TF-IDF Vectorizer + Logistic Regression** pipeline. If category labels are missing, it bootstraps training data using high-confidence keyword heuristics, then trains an ML model to generalize and categorize unseen, complex transaction descriptions.
* **Isolation Forest Anomaly Detection**: Unsupervised anomaly detection that evaluates transaction amounts and calendar details (day of the week, day of the month). It fits an **Isolation Forest** model to calculate continuous anomaly scores scaled between `0.0` (fully normal) and `1.0` (highly anomalous) for visual highlighting.
* **K-Means Behavioral Clustering**: Segments transaction profiles into groups using **K-Means Clustering** based on scaled transaction sizes and categorical features, labeling each cluster dynamically by its dominant category.
* **Holt-Winters Spending Forecasting**: Fits a robust **Exponential Smoothing (Additive Trend)** time-series model on daily transactional aggregates to project the next 30 days of spending, complete with a ±15% confidence interval band.

### 🎨 2. Premium Editorial UI
* **Material Design 3 Aesthetics**: Built with high-fidelity custom CSS tokens, elegant animations, custom HSL palettes, and refined spacing.
* **Refined Typography**: Employs serif headings (`Newsreader`) coupled with high-legibility body copy (`DM Sans`).
* **Visual Data Analysis**: Implements SVG-based KPI metric cards, interactive data grids, anomaly alert tables, and clean trend visualizations.

### 🔌 3. Developer-First Backend
* Built with **FastAPI** for high-performance, async API operations.
* Fully interactive documentation via **Swagger UI** (`/docs`) and **ReDoc** (`/redoc`).
* Modular, lightweight service architecture without external database bloat — processing files on the fly for ultimate responsive speed.

---

## 🏗️ Core Architecture

```mermaid
graph TD
    User([User CSV Upload]) -->|Ingest API| FastAPI[FastAPI Backend]
    FastAPI -->|Extract & Parse| Parser[CSV Parser]
    
    subgraph ML_Pipelines [ML Core Services]
        Parser --> Categorizer[TF-IDF + Logistic Regression]
        Parser --> Anomaly[Isolation Forest Anomaly Detector]
        Parser --> Clusterer[K-Means Spending Clustering]
        Parser --> Forecaster[Holt-Winters Forecaster]
    end
    
    ML_Pipelines -->|Clean JSON Payload| Frontend[React + Vite Frontend]
    
    subgraph UI_Modules [Editorial View Canvas]
        Frontend --> Dash[Dashboard & KPIs]
        Frontend --> Analytics[Anomaly Analytics]
        Frontend --> Forecast[Forecast Experiments]
    end
```

---

## 📁 Repository Structure

```text
Spend lens/
├── backend/
│   ├── main.py               # FastAPI application entry point
│   ├── requirements.txt      # Python backend packages
│   ├── ml/
│   │   ├── anomaly_detector.py # Isolation Forest engine
│   │   ├── categorizer.py      # TF-IDF + Logistic Regression
│   │   ├── clusterer.py        # K-Means clustering algorithm
│   │   └── forecaster.py       # Holt-Winters forecasting
│   ├── routers/
│   │   ├── upload.py           # Ingestion API endpoint
│   │   ├── anomaly.py          # Anomaly endpoints
│   │   ├── categorize.py       # Categorizer endpoints
│   │   ├── forecast.py         # Forecaster endpoints
│   │   └── cluster.py          # Clustering endpoints
│   └── utils/
│       └── csv_parser.py       # Robust CSV sanitizer and parser
│
└── frontend/
    ├── package.json          # React node manifest
    ├── vite.config.js        # Vite build tool configuration
    ├── index.html            # Core entry layout
    ├── src/
    │   ├── main.jsx          # React app mounting script
    │   ├── App.jsx           # Main routing & layout structure
    │   ├── index.css         # Custom editorial theme variables & components
    │   ├── components/       # UI Components (KPI Cards, Dropzone, Tables)
    │   ├── pages/            # Analytics, Dashboard, and Forecast Pages
    │   ├── context/          # Global Spend Context provider
    │   └── services/         # API consumer functions
```

---

## 🚀 Quick Start Guide

Follow these simple steps to run both backend and frontend development environments locally.

### 🐍 1. Spin up the Backend (FastAPI)

1. Open your terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # macOS/Linux:
   source .venv/bin/activate
   ```
3. Install the required Python packages:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI development server:
   ```bash
   uvicorn main:app --reload
   ```
5. The interactive API documentation will be available at: **[http://localhost:8000/docs](http://localhost:8000/docs)**.

---

### ⚛️ 2. Spin up the Frontend (React + Vite)

1. Open a new terminal session and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Boot up the Vite dev server:
   ```bash
   npm run dev
   ```
4. Open your web browser to access the dashboard at: **[http://localhost:5173/](http://localhost:5173/)**.

---

## 📊 Sample Dataset
The project includes a ready-to-test dataset located inside:
`backend/sample_data/transactions.csv`

Feel free to drag-and-drop this CSV straight into the **Datasets Upload page** of the UI to immediately witness the entire model-suite calculate anomalies, categorization, clustering, and forecasts!

---

## 🎨 Visual Identity & Style Tokens

SpendLens is crafted using a bespoke, editorial design system based on Material Design 3 tokens:
- **Primary Color**: Deep Forest Green (`hsl(143, 30%, 20%)`) — suggesting safety, stability, and growth.
- **Accents**: Natural sage and warm earthy tones.
- **Typography Layout**:
  - Headings: Serif elegance using the premium Google Font `Newsreader`.
  - Content: High legibility sans-serif using the sleek Google Font `DM Sans`.
- **Interactive States**: Smooth cubic-bezier transitions on hover states, cards, and navigation links.

---
*Created by [mahnasas-pixel](https://github.com/mahnasas-pixel).*
