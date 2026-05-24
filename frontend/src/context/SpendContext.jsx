import { createContext, useContext, useState, useCallback } from 'react';
import { uploadCSV, detectAnomalies, categorize, forecast, clusterTransactions } from '../services/api';

const SpendContext = createContext();

export function useSpendContext() {
  return useContext(SpendContext);
}

export function SpendProvider({ children }) {
  const [transactions, setTransactions] = useState([]);
  const [forecastData, setForecastData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Main pipeline:
   * 1. Upload & parse CSV
   * 2. Categorize (TF-IDF model)
   * 3. Anomaly Detection (Isolation Forest)
   * 4. Clustering (K-Means)
   * 5. Forecast generation (ExponentialSmoothing)
   */
  const processDocument = useCallback(async (file) => {
    setIsLoading(true);
    setError(null);
    try {
      // 1. Parse CSV
      const uploadRes = await uploadCSV(file);
      let data = uploadRes.transactions;
      
      if (data.length < 5) {
        throw new Error("CSV requires at least 5 valid transactions for complete analysis.");
      }

      // 2. Add predicted categories
      const catRes = await categorize(data);
      data = catRes.results;
      
      // 3. Flag anomalies
      const anoRes = await detectAnomalies(data);
      data = anoRes.results;
      
      // 4. Group by spending clusters
      const clusterRes = await clusterTransactions(data);
      data = clusterRes.results;
      
      // 5. Build forecast for charting
      const fRes = await forecast(data);
      setForecastData(fRes);
      
      // Final enriched dataset
      setTransactions(data);
      
    } catch (err) {
      console.error(err);
      setError(err.message || "An error occurred passing data to the ML engine.");
      setTransactions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resetData = useCallback(() => {
    setTransactions([]);
    setForecastData(null);
    setError(null);
  }, []);

  const value = {
    transactions,
    forecastData,
    isLoading,
    error,
    processDocument,
    resetData
  };

  return <SpendContext.Provider value={value}>{children}</SpendContext.Provider>;
}
