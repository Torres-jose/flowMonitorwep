// src/hooks/useAnalysisData.js
import { useState, useEffect, useCallback } from 'react';
import { fetchAnalysisData } from '../services/analysisApi';

export function useAnalysisData({ meters, from, to, metric }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    if (!meters?.length || !from || !to) {
      setData(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await fetchAnalysisData({ meters, from, to, metric });
      setData(result);
    } catch (err) {
      setError(err.message || 'Error al cargar los datos');
      console.error('Error en useAnalysisData:', err);
    } finally {
      setLoading(false);
    }
  }, [meters, from, to, metric]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return { data, loading, error, refetch: loadData };
}