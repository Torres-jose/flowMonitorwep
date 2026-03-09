// src/pages/AnalysisPage/utils/aggregators.js

/**
 * Agrupa datos por hora
 * @param {Array} data - Datos con timestamp
 * @returns {Object} Datos agrupados por hora
 */
export function aggregateByHour(data) {
  if (!data?.length) return {};
  
  const grouped = {};
  
  data.forEach(item => {
    const date = new Date(item.RegisterDate || item.time);
    const hourKey = date.toISOString().slice(0, 13); // 2026-03-06T15
    
    if (!grouped[hourKey]) {
      grouped[hourKey] = {
        hour: date.getHours(),
        date: date.toISOString().split('T')[0],
        timestamp: hourKey,
        values: [],
        count: 0,
        sum: 0,
        avg: 0,
        min: Infinity,
        max: -Infinity
      };
    }
    
    const value = item.FlowRate || item.value || 0;
    grouped[hourKey].values.push(value);
    grouped[hourKey].count++;
    grouped[hourKey].sum += value;
    grouped[hourKey].min = Math.min(grouped[hourKey].min, value);
    grouped[hourKey].max = Math.max(grouped[hourKey].max, value);
  });
  
  // Calcular promedios
  Object.keys(grouped).forEach(key => {
    grouped[key].avg = grouped[key].sum / grouped[key].count;
  });
  
  return grouped;
}

/**
 * Agrupa datos por día
 * @param {Array} data - Datos con timestamp
 * @returns {Object} Datos agrupados por día
 */
export function aggregateByDay(data) {
  if (!data?.length) return {};
  
  const grouped = {};
  
  data.forEach(item => {
    const date = new Date(item.RegisterDate || item.time);
    const dayKey = date.toISOString().split('T')[0]; // 2026-03-06
    
    if (!grouped[dayKey]) {
      grouped[dayKey] = {
        date: dayKey,
        day: date.getDate(),
        month: date.getMonth() + 1,
        year: date.getFullYear(),
        values: [],
        count: 0,
        sum: 0,
        avg: 0,
        min: Infinity,
        max: -Infinity
      };
    }
    
    const value = item.FlowRate || item.value || 0;
    grouped[dayKey].values.push(value);
    grouped[dayKey].count++;
    grouped[dayKey].sum += value;
    grouped[dayKey].min = Math.min(grouped[dayKey].min, value);
    grouped[dayKey].max = Math.max(grouped[dayKey].max, value);
  });
  
  // Calcular promedios
  Object.keys(grouped).forEach(key => {
    grouped[key].avg = grouped[key].sum / grouped[key].count;
  });
  
  return grouped;
}

/**
 * Agrupa datos por semana
 * @param {Array} data - Datos con timestamp
 * @returns {Object} Datos agrupados por semana
 */
export function aggregateByWeek(data) {
  if (!data?.length) return {};
  
  const grouped = {};
  
  data.forEach(item => {
    const date = new Date(item.RegisterDate || item.time);
    const weekKey = getWeekNumber(date);
    
    if (!grouped[weekKey]) {
      grouped[weekKey] = {
        week: weekKey,
        year: date.getFullYear(),
        weekNumber: getWeekNumber(date, true),
        startDate: getWeekStartDate(date),
        endDate: getWeekEndDate(date),
        values: [],
        count: 0,
        sum: 0,
        avg: 0,
        min: Infinity,
        max: -Infinity
      };
    }
    
    const value = item.FlowRate || item.value || 0;
    grouped[weekKey].values.push(value);
    grouped[weekKey].count++;
    grouped[weekKey].sum += value;
    grouped[weekKey].min = Math.min(grouped[weekKey].min, value);
    grouped[weekKey].max = Math.max(grouped[weekKey].max, value);
  });
  
  // Calcular promedios
  Object.keys(grouped).forEach(key => {
    grouped[key].avg = grouped[key].sum / grouped[key].count;
  });
  
  return grouped;
}

/**
 * Agrupa datos por mes
 * @param {Array} data - Datos con timestamp
 * @returns {Object} Datos agrupados por mes
 */
export function aggregateByMonth(data) {
  if (!data?.length) return {};
  
  const grouped = {};
  
  data.forEach(item => {
    const date = new Date(item.RegisterDate || item.time);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    if (!grouped[monthKey]) {
      grouped[monthKey] = {
        month: monthKey,
        year: date.getFullYear(),
        monthNumber: date.getMonth() + 1,
        monthName: date.toLocaleDateString('es-PA', { month: 'long' }),
        values: [],
        count: 0,
        sum: 0,
        avg: 0,
        min: Infinity,
        max: -Infinity
      };
    }
    
    const value = item.FlowRate || item.value || 0;
    grouped[monthKey].values.push(value);
    grouped[monthKey].count++;
    grouped[monthKey].sum += value;
    grouped[monthKey].min = Math.min(grouped[monthKey].min, value);
    grouped[monthKey].max = Math.max(grouped[monthKey].max, value);
  });
  
  // Calcular promedios
  Object.keys(grouped).forEach(key => {
    grouped[key].avg = grouped[key].sum / grouped[key].count;
  });
  
  return grouped;
}

/**
 * Calcula el número de semana del año
 * @param {Date} date - Fecha
 * @param {boolean} returnNumber - Si debe retornar solo el número
 * @returns {string|number} Clave de semana o número
 */
function getWeekNumber(date, returnNumber = false) {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
  const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  
  if (returnNumber) return weekNumber;
  return `${date.getFullYear()}-W${String(weekNumber).padStart(2, '0')}`;
}

/**
 * Obtiene el inicio de la semana (lunes)
 * @param {Date} date - Fecha
 * @returns {string} Fecha de inicio
 */
function getWeekStartDate(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff)).toISOString().split('T')[0];
}

/**
 * Obtiene el fin de la semana (domingo)
 * @param {Date} date - Fecha
 * @returns {string} Fecha de fin
 */
function getWeekEndDate(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? 0 : 7);
  return new Date(d.setDate(diff)).toISOString().split('T')[0];
}

/**
 * Convierte datos agrupados a formato de array para gráficas
 * @param {Object} groupedData - Datos agrupados
 * @param {string} metric - Métrica a extraer
 * @returns {Array} Array formateado
 */
export function groupedToArray(groupedData, metric = 'avg') {
  return Object.keys(groupedData)
    .sort()
    .map(key => ({
      time: key,
      ...groupedData[key],
      value: groupedData[key][metric] || groupedData[key].avg
    }));
}