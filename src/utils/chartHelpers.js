// src/pages/AnalysisPage/utils/chartHelpers.js

// Colores para los medidores (usando la misma paleta que el dashboard)
import { getMeterColor } from '../constants/theme';

export function getMeterColors(meters) {
  return meters.reduce((acc, serial, index) => {
    acc[serial] = getMeterColor(index);
    return acc;
  }, {});
}

// Determinar configuración óptima según cantidad de datos
export function getOptimalChartConfig(dataLength) {
  if (dataLength <= 24) {
    return {
      type: 'bar',
      height: 400,
      margin: { top: 20, right: 30, left: 40, bottom: 60 },
      barSize: 30,
      xAxisInterval: 0,
      showAllLabels: true,
    };
  }
  
  if (dataLength <= 168) { // 7 días * 24 horas
    return {
      type: 'line',
      height: 380,
      margin: { top: 20, right: 30, left: 40, bottom: 40 },
      xAxisInterval: Math.floor(dataLength / 10),
      showAllLabels: false,
    };
  }
  
  if (dataLength <= 720) { // 30 días * 24 horas
    return {
      type: 'area',
      height: 350,
      margin: { top: 20, right: 30, left: 40, bottom: 40 },
      xAxisInterval: Math.floor(dataLength / 8),
      showAllLabels: false,
    };
  }
  
  return {
    type: 'compact',
    height: 320,
    margin: { top: 20, right: 30, left: 40, bottom: 40 },
    xAxisInterval: Math.floor(dataLength / 6),
    showAllLabels: false,
  };
}

// Formatear tooltip según métrica
export function formatTooltipValue(value, metric) {
  if (value === null || value === undefined) return '—';
  
  switch (metric) {
    case 'flow':
      return `${Number(value).toFixed(2)} SCMH`;
    case 'velocity':
      return `${Number(value).toFixed(3)} m/s`;
    case 'temperature':
      return `${Number(value).toFixed(1)} °C`;
    case 'total':
      return `${Number(value).toFixed(2)} SCM`;
    default:
      return Number(value).toFixed(2);
  }
}

// Título del eje Y según métrica
export function getYAxisLabel(metric) {
  const labels = {
    flow: 'Flujo (SCMH)',
    velocity: 'Velocidad (m/s)',
    temperature: 'Temperatura (°C)',
    total: 'Total Acumulado (SCM)',
  };
  return labels[metric] || 'Valor';
}

// Función para agregar datos (si es necesario)
export function aggregateData(data, targetPoints = 100) {
  if (data.length <= targetPoints) return data;
  
  const factor = Math.ceil(data.length / targetPoints);
  const aggregated = [];
  
  for (let i = 0; i < data.length; i += factor) {
    const slice = data.slice(i, i + factor);
    const avgPoint = { ...slice[0] };
    
    // Promediar valores numéricos
    Object.keys(avgPoint).forEach(key => {
      if (typeof avgPoint[key] === 'number' && key !== 'hour' && key !== 'index') {
        const sum = slice.reduce((acc, item) => acc + (item[key] || 0), 0);
        avgPoint[key] = sum / slice.length;
      }
    });
    
    avgPoint.originalCount = slice.length;
    aggregated.push(avgPoint);
  }
  
  return aggregated;
}