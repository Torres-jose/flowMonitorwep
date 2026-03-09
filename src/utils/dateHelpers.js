// src/utils/dateHelpers.js

/**
 * Convierte una fecha a YYYY-MM-DD SIN problemas de zona horaria
 */
export function toLocalDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Calcula días de diferencia correctamente (ignorando horas)
 */
export function getDaysDifference(from, to) {
  const fromDate = new Date(from);
  const toDate = new Date(to);
  
  // Resetear a medianoche local
  fromDate.setHours(0, 0, 0, 0);
  toDate.setHours(0, 0, 0, 0);
  
  const diffTime = toDate - fromDate;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
}

/**
 * Valida que from sea menor o igual a to
 */
export function isValidRange(from, to) {
  return getDaysDifference(from, to) >= 0;
}

/**
 * Obtiene el primer día del mes en formato local
 */
export function getFirstDayOfMonth(date) {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

/**
 * Obtiene el último día del mes en formato local
 */
export function getLastDayOfMonth(date) {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}