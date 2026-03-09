// src/components/compontAnalysis/charts/HeatmapChart.jsx - VERSIÓN MEJORADA
import { useMemo } from 'react';

const COLOR_PALETTES = {
  verde: {
    name: 'Verde',
    colors: ['#E8F5E9', '#C8E6C9', '#A5D6A7', '#81C784', '#66BB6A', '#4CAF50', '#43A047', '#388E3C', '#2E7D32', '#1B5E20']
  },
  calida: {
    name: 'Cálida',
    colors: ['#FFF3E0', '#FFE0B2', '#FFCC80', '#FFB74D', '#FFA726', '#FF9800', '#FB8C00', '#F57C00', '#EF6C00', '#E65100']
  },
  multicolor: {
    name: 'Multicolor',
    colors: ['#440154', '#482878', '#3E4A89', '#31688E', '#26828E', '#1F9E89', '#35B779', '#6DCD59', '#B0DD43', '#FDE725']
  },
  teal: {
    name: 'Teal',
    colors: ['#E0F2F1', '#B2DFDB', '#80CBC4', '#4DB6AC', '#26A69A', '#009688', '#00897B', '#00796B', '#00695C', '#004D40']
  }
};

function interpolateColor(colors, intensity) {
  if (intensity <= 0) return colors[0];
  if (intensity >= 1) return colors[colors.length - 1];
  const index = Math.floor(intensity * (colors.length - 1));
  return colors[Math.min(index, colors.length - 1)];
}

function formatValue(value, metric) {
  if (value === null || value === undefined) return '—';
  
  switch (metric) {
    case 'flow': return `${Number(value).toFixed(2)} SCMH`;
    case 'velocity': return `${Number(value).toFixed(3)} m/s`;
    case 'temperature': return `${Number(value).toFixed(1)} °C`;
    case 'total': return `${Number(value).toFixed(2)} SCM`;
    default: return Number(value).toFixed(2);
  }
}

export function HeatmapChart({ 
  data = [], 
  metric = 'flow', 
  palette = 'verde',
  onCellClick
}) {
  const { heatmapType, days, hours, matrix, maxValue } = useMemo(() => {
    if (!data?.length) {
      return { heatmapType: 'none', days: [], hours: [], matrix: {}, maxValue: 1 };
    }

    // Detectar si los datos tienen hora (viene de hourly)
    const hasHourlyData = data.some(item => item.hour !== undefined);
    
    if (hasHourlyData) {
      // 📊 MODO HORARIO: 24 columnas
      const matrix = {};
      let maxVal = 0;
      
      data.forEach(item => {
        const date = item.time?.split(' ')[0] || item.date;
        const hour = item.hour;
        // Buscar cualquier clave que parezca un medidor (MD...)
        const meterKey = Object.keys(item).find(key => key.includes('MD') || key.includes('MD24'));
        const value = meterKey ? Number(item[meterKey]) : 0;
        
        if (value > 0) {
          if (!matrix[date]) matrix[date] = {};
          matrix[date][hour] = value;
          maxVal = Math.max(maxVal, value);
        }
      });
      
      const days = Object.keys(matrix).sort();
      const hours = Array.from({ length: 24 }, (_, i) => i);
      
      return {
        heatmapType: 'hourly',
        days,
        hours,
        matrix,
        maxValue: maxVal || 1
      };
    } else {
      // 📅 MODO DIARIO: un valor por día
      const matrix = {};
      let maxVal = 0;
      
      // Obtener el primer medidor disponible
      const meterKey = data[0] ? Object.keys(data[0]).find(key => key.includes('MD') || key.includes('MD24')) : null;
      
      data.forEach(item => {
        const date = item.date || item.time;
        const value = meterKey ? Number(item[meterKey]) : 0;
        
        if (value > 0) {
          matrix[date] = value;
          maxVal = Math.max(maxVal, value);
        }
      });
      
      const days = Object.keys(matrix).sort();
      
      return {
        heatmapType: 'daily',
        days,
        hours: [], // No aplica para modo diario
        matrix,
        maxValue: maxVal || 1
      };
    }
  }, [data]);

  const selectedPalette = COLOR_PALETTES[palette] || COLOR_PALETTES.verde;

  if (!days.length) {
    return (
      <div className="flex items-center justify-center h-64 text-[#90B096]">
        No hay datos para el heatmap
      </div>
    );
  }

  // 📅 MODO DIARIO (un valor por día) - NÚMEROS MÁS GRANDES
  if (heatmapType === 'daily') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-7 gap-2">
          {days.map(day => {
            const value = matrix[day];
            const intensity = value / maxValue;
            const dayNum = new Date(day).getDate();
            
            return (
              <div
                key={day}
                className="aspect-square rounded-lg cursor-pointer transition-all hover:scale-105 hover:shadow-lg flex flex-col items-center justify-center p-2"
                style={{ 
                  backgroundColor: interpolateColor(selectedPalette.colors, intensity),
                  minWidth: '70px'
                }}
                onClick={() => onCellClick?.(day, null, value)}
                title={`${new Date(day).toLocaleDateString('es-PA')}: ${formatValue(value, metric)}`}
              >
                <span className="text-xs font-bold text-white bg-black bg-opacity-40 px-2 py-1 rounded-full mb-1">
                  {dayNum}
                </span>
                <span className="text-base font-bold text-white drop-shadow-lg">
                  {value.toFixed(0)}
                </span>
              </div>
            );
          })}
        </div>
        
        <div className="flex justify-between items-center text-xs text-[#527558]">
          <span>Mostrando {days.length} días</span>
          <span>Máx: {formatValue(maxValue, metric)}</span>
        </div>
      </div>
    );
  }

  // 📊 MODO HORARIO (24 columnas) - NÚMEROS MÁS GRANDES
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[900px]">
          {/* Encabezado de horas */}
          <div className="flex ml-28 mb-1">
            <div className="w-28 flex-shrink-0" />
            {hours.map(hour => (
              <div key={hour} className="w-12 text-center text-xs text-[#527558] font-mono">
                {hour.toString().padStart(2, '0')}
              </div>
            ))}
          </div>

          {/* Filas de días */}
          <div className="space-y-1">
            {days.map(day => {
              const dateObj = new Date(day);
              const dayLabel = dateObj.toLocaleDateString('es-PA', {
                weekday: 'short',
                day: '2-digit',
                month: 'short'
              });
              
              return (
                <div key={day} className="flex items-center">
                  <div className="w-28 text-sm text-[#527558] font-medium">
                    {dayLabel}
                  </div>
                  <div className="flex gap-1">
                    {hours.map(hour => {
                      const value = matrix[day]?.[hour];
                      const intensity = value ? value / maxValue : 0;
                      
                      return (
                        <div
                          key={`${day}-${hour}`}
                          className="w-12 h-12 rounded cursor-pointer transition-all hover:scale-110 hover:z-10 hover:shadow-lg flex items-center justify-center"
                          style={{ 
                            backgroundColor: value 
                              ? interpolateColor(selectedPalette.colors, intensity)
                              : '#F0F5F1'
                          }}
                          onClick={() => onCellClick?.(day, hour, value)}
                          title={value ? `${dayLabel} ${hour}:00 - ${formatValue(value, metric)}` : 'Sin datos'}
                        >
                          {value ? (
                            <span className="text-sm font-bold text-white drop-shadow-md">
                              {value.toFixed(0)}
                            </span>
                          ) : (
                            <span className="text-[#90B096] text-sm">-</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      
      <div className="flex justify-between items-center text-xs text-[#527558]">
        <span>{days.length} días con datos</span>
        <span>Máx: {formatValue(maxValue, metric)}</span>
      </div>

      {/* Leyenda de colores */}
      <div className="flex items-center gap-4 pt-2 border-t border-[#DDE8DE]">
        <span className="text-xs text-[#527558]">Intensidad:</span>
        <div className="flex">
          {[0, 0.25, 0.5, 0.75, 1].map((intensity, i) => (
            <div
              key={i}
              className="w-8 h-6"
              style={{ backgroundColor: interpolateColor(selectedPalette.colors, intensity) }}
            />
          ))}
        </div>
        <span className="text-xs text-[#90B096]">Baja → Alta</span>
      </div>
    </div>
  );
}