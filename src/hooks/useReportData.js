// src/hooks/useReportData.js
// Hook dedicado a la lógica de datos de la página de Reportes.
// Encapsula fetch, estado de carga, errores y cálculos estadísticos.
// El componente solo renderiza — este hook hace el trabajo duro.

import { useState, useCallback, useMemo } from "react";
import { getReportHistory, getReportMeters } from "../services/reportsApi";

// ─── Columnas que el backend devuelve en /history ────────────────────────────
// (ver flow.service.js → getHistory)
// id | FlowRate | Velocity | Temperature | TotalFlowDecimal | RegisterDate
const FLOW_KEY    = "FlowRate";
const TEMP_KEY    = "Temperature";
const TOTAL_KEY   = "TotalFlowDecimal";
const DATE_KEY    = "RegisterDate";
const SERIAL_KEY  = "SerialNumber";   // inyectado en el join cuando se piden varios

// ─── Helpers ─────────────────────────────────────────────────────────────────
const safeNum = (v) => {
  const n = Number(v);
  return isFinite(n) ? n : null;
};

const avg = (arr) =>
  arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : 0;

/**
 * Agrega filas por medidor para el gráfico Donut.
 * Devuelve [{ name, avgFlow, totalFlow, pct, count }]
 */
function buildDonutData(rows, serials) {
  const map = {};
  serials.forEach((s) => { map[s] = { sum: 0, count: 0 }; });

  rows.forEach((r) => {
    const s = r[SERIAL_KEY] || r._serial; // _serial inyectado si se piden varios
    if (!map[s]) map[s] = { sum: 0, count: 0 };
    const f = safeNum(r[FLOW_KEY]);
    if (f !== null) { map[s].sum += f; map[s].count++; }
  });

  const totalSum = Object.values(map).reduce((s, v) => s + v.sum, 0);

  return Object.entries(map).map(([name, { sum, count }]) => ({
    name,
    avgFlow:   count ? +(sum / count).toFixed(3) : 0,
    totalFlow: +sum.toFixed(2),
    count,
    pct: totalSum ? +((sum / totalSum) * 100).toFixed(1) : 0,
  }));
}

/**
 * Reduce la serie temporal para no saturar el gráfico.
 * Devuelve máximo ~300 puntos con una clave por medidor.
 */
function buildTimeSeries(rows, serials) {
  const stride = Math.max(1, Math.floor(rows.length / 300));
  return rows
    .filter((_, i) => i % stride === 0)
    .map((r) => {
      const point = { t: r[DATE_KEY] };
      const s = r[SERIAL_KEY] || r._serial;
      const f = safeNum(r[FLOW_KEY]);
      if (s && f !== null) point[s] = f;
      return point;
    });
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useReportData() {
  const [rows,    setRows]    = useState([]);
  const [meters,  setMeters]  = useState([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [queried, setQueried] = useState(false);
  // Guardamos los parámetros de la última consulta para el PDF
  const [lastQuery, setLastQuery] = useState({ from: "", to: "", serials: [] });

  // ── Carga la lista de medidores (se llama una sola vez al montar) ──────────
  const fetchMeters = useCallback(async () => {
    try {
      const data = await getReportMeters();
      setMeters(data || []);
    } catch {
      // No crítico; el selector simplemente quedará vacío
    }
  }, []);

  // ── Consulta principal ────────────────────────────────────────────────────
  /**
   * @param {string}   from     "YYYY-MM-DD"
   * @param {string}   to       "YYYY-MM-DD"
   * @param {string[]} serials  Array de SerialNumbers seleccionados
   */
  const fetchReport = useCallback(async (from, to, serials) => {
    if (!from || !to || !serials.length) return;

    setLoading(true);
    setError(null);
    setRows([]);
    setQueried(false);

    try {
      // Llamadas paralelas, una por medidor
      const results = await Promise.all(
        serials.map((s) =>
          getReportHistory(s, from, to)
            .then((data) =>
              // Inyectamos SerialNumber en cada fila porque el endpoint
              // /history no lo devuelve (ver flow.service.js)
              (data || []).map((r) => ({ ...r, [SERIAL_KEY]: s }))
            )
            .catch(() => [])
        )
      );

      const combined = results
        .flat()
        .sort((a, b) => new Date(a[DATE_KEY]) - new Date(b[DATE_KEY]));

      setRows(combined);
      setLastQuery({ from, to, serials });
      setQueried(true);
    } catch (e) {
      setError(e.message || "Error al consultar los datos");
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Estadísticas derivadas (memoizadas) ───────────────────────────────────
  const stats = useMemo(() => {
    if (!rows.length) return null;

    const flows = rows.map((r) => safeNum(r[FLOW_KEY])).filter((v) => v !== null);
    const temps = rows.map((r) => safeNum(r[TEMP_KEY])).filter((v) => v !== null);
    const totals = rows.map((r) => safeNum(r[TOTAL_KEY])).filter((v) => v !== null);

    const serials = [...new Set(rows.map((r) => r[SERIAL_KEY]).filter(Boolean))];

    // Consumo neto = diferencia entre primer y último TotalFlowDecimal
    const consumption = totals.length >= 2
      ? +(Math.max(...totals) - Math.min(...totals)).toFixed(2)
      : null;

    return {
      avgFlow:     +avg(flows).toFixed(3),
      maxFlow:     flows.length ? +Math.max(...flows).toFixed(3) : 0,
      minFlow:     flows.length ? +Math.min(...flows).toFixed(3) : 0,
      avgTemp:     +avg(temps).toFixed(1),
      consumption,
      totalRows:   rows.length,
      serials,
      donutData:   buildDonutData(rows, serials),
      timeSeries:  buildTimeSeries(rows, serials),
    };
  }, [rows]);

  return {
    // Estado
    rows,
    meters,
    loading,
    error,
    queried,
    lastQuery,
    // Estadísticas
    stats,
    // Acciones
    fetchMeters,
    fetchReport,
    // Claves de columna (para la tabla)
    COLS: { FLOW_KEY, TEMP_KEY, TOTAL_KEY, DATE_KEY, SERIAL_KEY },
  };
}