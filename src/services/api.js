// src/services/api.js - Añadir función para verificar conexión
const BASE = "http://192.168.10.90:3000/api";

async function request(path) {
  const res = await fetch(`${BASE}${path}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error || "Error en la API");
  return json.data;
}

//función para verificar conexión al backend
export async function checkBackendConnection() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(`${BASE}/meters`, { 
      method: 'HEAD',
      signal: controller.signal 
    });
    
    clearTimeout(timeoutId);
    return response.ok;
  } catch (error) {
    console.warn("Backend no responde:", error.message);
    return false;
  }
}

export const getMeters = () => request("/meters");
export const getCurrentAll = () => request("/current-all");
export const getCurrent = (serial) => request(`/current?serial=${encodeURIComponent(serial)}`);
export const getLast = (serial, limit = 50) => request(`/last?serial=${encodeURIComponent(serial)}&limit=${limit}`);
export const getDaily = (serial) => request(`/daily?serial=${encodeURIComponent(serial)}`);
export const getMonthly = (serial) => request(`/monthly?serial=${encodeURIComponent(serial)}`);
export const getHistory = (serial, from, to) => request(`/history?serial=${encodeURIComponent(serial)}&from=${from}&to=${to}`);
export const getRealtime = () => request("/realtime");
export const getHourly = (serial, date) => request(`/hourly?serial=${encodeURIComponent(serial)}&date=${date}`);