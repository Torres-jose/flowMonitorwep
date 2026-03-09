// src/services/analysisApi.js
import { getHistory, getDaily, getMonthly, getHourly } from './api';
import { getDaysDifference } from '../utils/dateHelpers';

// ✅ SOLO UNA VERSIÓN de getAggregationLevel (usando dateHelpers)
function getAggregationLevel(from, to) {
  const daysDiff = getDaysDifference(from, to);
  
  console.log('📅 Días de diferencia:', daysDiff, 'Rango:', from, '→', to);
  
  if (daysDiff === 0) return 'hourly';      // Mismo día → 24 horas
  if (daysDiff <= 31) return 'daily';       // Hasta 31 días → datos diarios
  if (daysDiff <= 365) return 'monthly';    // Hasta 1 año → datos mensuales
  return 'yearly';                           // Más de 1 año → datos anuales (agregados)
}


function getValueByMetric(item, metric) {
  if (!item) return 0;
  
  switch (metric) {
    case 'flow': 
      // Prioridad: avg_flow (daily/monthly) > FlowRate (hourly/history) > value (genérico)
      return Number(item.avg_flow || item.FlowRate || item.value || 0);
      
    case 'velocity': 
      return Number(item.avg_velocity || item.Velocity || 0);
      
    case 'temperature': 
      return Number(item.avg_temp || item.Temperature || 0);
      
    case 'total': 
      // Para total acumulado: consumption (daily/monthly) > TotalFlowDecimal (history)
      return Number(item.consumption || item.TotalFlowDecimal || 0);
      
    default: 
      return Number(item.FlowRate || 0);
  }
}

// 
function formatHourlyData(results, meters, date, metric) {
  const hours = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    time: `${date} ${String(i).padStart(2, '0')}:00`,
    label: `${String(i).padStart(2, '0')}:00`,
  }));

  return hours.map((hourData) => {
    const point = {
      time: hourData.time,
      hour: hourData.hour,
      label: hourData.label,
    };
    
    results.forEach((result, idx) => {
      const meterData = result.find(r => r.hour === hourData.hour);
      // ✅ Usar getValueByMetric para obtener el valor correcto
      point[meters[idx]] = meterData ? getValueByMetric(meterData, metric) : 0;
    });
    
    return point;
  }).filter(point => meters.some(serial => point[serial] > 0)); // Filtrar solo puntos con datos
}

// ✅ Versión mejorada de formatDailyData
function formatDailyData(results, meters, from, to, metric) {
  const dateMap = new Map();
  const fromDate = new Date(from);
  const toDate = new Date(to);
  
  // Resetear horas para comparación correcta
  fromDate.setHours(0, 0, 0, 0);
  toDate.setHours(0, 0, 0, 0);
  
  results.forEach((meterData, meterIdx) => {
    meterData.forEach(day => {
      const dayDate = new Date(day.date);
      dayDate.setHours(0, 0, 0, 0);
      
      if (dayDate >= fromDate && dayDate <= toDate) {
        if (!dateMap.has(day.date)) {
          dateMap.set(day.date, { 
            time: day.date,
            date: day.date,
            label: new Date(day.date).toLocaleDateString('es-PA', { 
              day: '2-digit', 
              month: 'short'
            })
          });
        }
        const entry = dateMap.get(day.date);
        
        entry[meters[meterIdx]] = getValueByMetric(day, metric);
      }
    });
  });
  
  return Array.from(dateMap.values()).sort((a, b) => a.date.localeCompare(b.date));
}

// ✅ Versión mejorada de formatMonthlyData
function formatMonthlyData(results, meters, from, to, metric) {
  const monthMap = new Map();
  const fromDate = new Date(from);
  const toDate = new Date(to);
  
  fromDate.setHours(0, 0, 0, 0);
  toDate.setHours(0, 0, 0, 0);
  
  results.forEach((meterData, meterIdx) => {
    meterData.forEach(month => {
      const [year, monthNum] = month.month.split('-');
      const date = new Date(year, monthNum - 1, 15); // Día 15 para representar el mes
      date.setHours(0, 0, 0, 0);
      
      if (date >= fromDate && date <= toDate) {
        if (!monthMap.has(month.month)) {
          monthMap.set(month.month, {
            time: month.month,
            label: date.toLocaleDateString('es-PA', { 
              month: 'short', 
              year: 'numeric' 
            })
          });
        }
        const entry = monthMap.get(month.month);
        //
        entry[meters[meterIdx]] = getValueByMetric(month, metric);
      }
    });
  });
  
  return Array.from(monthMap.values()).sort((a, b) => a.time.localeCompare(b.time));
}

// ✅ Función principal EXPORTADA
export async function fetchAnalysisData({ meters, from, to, metric = 'flow' }) {
  if (!meters?.length) return [];
  
  console.log('🔍 Fetching analysis data:', { meters, from, to, metric });
  
  try {
    if (!from || !to) throw new Error('Fechas inválidas');

    const level = getAggregationLevel(from, to);
    console.log('📊 Nivel de agregación:', level);
    
    let results;
    let formattedData;
    
    switch (level) {
      case 'hourly':
        console.log('⏰ Obteniendo datos por hora para:', from);
        results = await Promise.all(
          meters.map(serial => getHourly(serial, from))
        );
        formattedData = formatHourlyData(results, meters, from, metric);
        break;
        
      case 'daily':
        console.log('📅 Obteniendo datos diarios para:', from, '→', to);
        results = await Promise.all(
          meters.map(serial => getDaily(serial))
        );
        formattedData = formatDailyData(results, meters, from, to, metric);
        break;
        
      case 'monthly':
        console.log('📆 Obteniendo datos mensuales para:', from, '→', to);
        results = await Promise.all(
          meters.map(serial => getMonthly(serial))
        );
        formattedData = formatMonthlyData(results, meters, from, to, metric);
        break;
        
      default:
        console.log('📊 Usando datos históricos (sin agregar)');
        results = await Promise.all(
          meters.map(serial => getHistory(serial, from, to))
        );
        formattedData = formatHistoryData(results, meters, metric); // Necesitarías esta función
        break;
    }
    
    console.log('✅ Datos formateados:', formattedData?.length || 0, 'puntos');
    return formattedData || [];
    
  } catch (error) {
    console.error('❌ Error en fetchAnalysisData:', error);
    throw error;
  }
}

// Función adicional para datos históricos sin agregar (opcional)
function formatHistoryData(results, meters, metric) {
  const pointMap = new Map();
  
  results.forEach((meterData, meterIdx) => {
    meterData.forEach(record => {
      const time = new Date(record.RegisterDate).toLocaleString('es-PA');
      
      if (!pointMap.has(time)) {
        pointMap.set(time, { 
          time,
          label: time
        });
      }
      const entry = pointMap.get(time);
      entry[meters[meterIdx]] = getValueByMetric(record, metric);
    });
  });
  
  return Array.from(pointMap.values()).sort((a, b) => a.time.localeCompare(b.time));
}