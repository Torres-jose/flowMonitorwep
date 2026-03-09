// src/services/reportsApi.js
// Servicio dedicado a la página de Reportes.
// Llama al mismo BASE que api.js; separado para mantener
// el principio de responsabilidad única (SRP).

const BASE = "http://192.168.10.90:3000/api";

async function request(path) {
  const res  = await fetch(`${BASE}${path}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error || "Error en la API");
  return json.data;
}

/**
 * Historial de un medidor en un rango de fechas.
 * El backend usa DATE(RegisterDate) BETWEEN from AND to
 * → los parámetros deben ser "YYYY-MM-DD".
 *
 * @param {string} serial  SerialNumber del medidor
 * @param {string} from    Fecha inicio  "YYYY-MM-DD"
 * @param {string} to      Fecha fin     "YYYY-MM-DD"
 * @returns {Promise<Array>}
 */
export const getReportHistory = (serial, from, to) =>
  request(`/history?serial=${encodeURIComponent(serial)}&from=${from}&to=${to}`);

/**
 * Lista de medidores disponibles (SerialNumber + Sitio).
 * Reutiliza el mismo endpoint que el resto de la app.
 */
export const getReportMeters = () => request("/meters");

/**
 * Resumen diario: consumo, avg_flow, max_flow, readings.
 * Útil para tabla agregada en el informe.
 */
export const getReportDaily = (serial) =>
  request(`/daily?serial=${encodeURIComponent(serial)}`);