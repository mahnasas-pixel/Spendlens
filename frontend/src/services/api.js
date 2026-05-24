const API_BASE_URL = 'http://localhost:8000/api';

/**
 * Upload a CSV file to the backend parsing endpoint.
 */
export async function uploadCSV(file) {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });
  
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to upload CSV');
  }
  
  return response.json();
}

/**
 * Common POST request handler for ML endpoints
 */
async function postTransactions(endpoint, transactions, extraPayload = {}) {
  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transactions, ...extraPayload }),
  });
  
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || `Failed to call ${endpoint}`);
  }
  
  return response.json();
}

/**
 * Get anomaly scores via Isolation Forest.
 */
export async function detectAnomalies(transactions) {
  return postTransactions('anomaly', transactions);
}

/**
 * Auto-categorise using TF-IDF + Logistic Regression.
 */
export async function categorize(transactions) {
  return postTransactions('categorize', transactions);
}

/**
 * Forecast next 30 days spend (Exponential Smoothing).
 */
export async function forecast(transactions) {
  return postTransactions('forecast', transactions);
}

/**
 * Cluster spending behaviours using K-Means.
 */
export async function clusterTransactions(transactions) {
  return postTransactions('cluster', transactions);
}
