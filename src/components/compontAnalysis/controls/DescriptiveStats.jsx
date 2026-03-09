// src/pages/AnalysisPage/components/stats/DescriptiveStats.jsx
import { useMemo } from 'react';
import { formatTooltipValue } from '../../../utils/chartHelpers';

function StatCard({ title, value, color, icon }) {
  return (
    <div className="bg-white border border-[#DDE8DE] rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{icon}</span>
        <span className="text-xs font-semibold text-[#527558] uppercase tracking-wider">
          {title}
        </span>
      </div>
      <div className="font-mono text-xl font-bold" style={{ color }}>
        {value}
      </div>
    </div>
  );
}

export function DescriptiveStats({ data, metric, meters }) {
  const stats = useMemo(() => {
    if (!data?.length || !meters?.length) return null;

    const meterStats = {};
    
    meters.forEach(serial => {
      const values = data
        .map(point => point[serial])
        .filter(v => v != null && !isNaN(v));
      
      if (values.length === 0) {
        meterStats[serial] = null;
        return;
      }

      const sum = values.reduce((a, b) => a + b, 0);
      const max = Math.max(...values);
      const min = Math.min(...values);
      const avg = sum / values.length;
      
      // Calcular tendencia (último vs primero)
      const first = values[0];
      const last = values[values.length - 1];
      const trend = ((last - first) / first) * 100;

      meterStats[serial] = {
        max,
        min,
        avg,
        total: sum,
        samples: values.length,
        trend,
      };
    });

    return meterStats;
  }, [data, meters, metric]);

  if (!stats) return null;

  return (
    <div className="mt-6 pt-6 border-t border-[#DDE8DE]">
      <h3 className="text-sm font-bold text-[#0C1E11] mb-4">
        Estadísticas por Medidor
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {meters.map((serial, idx) => {
          const meterStat = stats[serial];
          if (!meterStat) return null;
          
          const color = `hsl(${idx * 60}, 70%, 45%)`; // Color distintivo

          return (
            <div key={serial} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                <span className="font-bold text-[#0C1E11]">{serial}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <StatCard
                  title="Máximo"
                  value={formatTooltipValue(meterStat.max, metric)}
                  color={color}
                  icon="📈"
                />
                <StatCard
                  title="Mínimo"
                  value={formatTooltipValue(meterStat.min, metric)}
                  color={color}
                  icon="📉"
                />
                <StatCard
                  title="Promedio"
                  value={formatTooltipValue(meterStat.avg, metric)}
                  color={color}
                  icon="📊"
                />
                <StatCard
                  title="Muestras"
                  value={meterStat.samples}
                  color={color}
                  icon="🔢"
                />
              </div>

              {meterStat.trend !== 0 && (
                <div className={`text-xs flex items-center gap-1 ${
                  meterStat.trend > 0 ? 'text-[#027A42]' : 'text-[#D93025]'
                }`}>
                  <span>{meterStat.trend > 0 ? '↗' : '↘'}</span>
                  <span>{Math.abs(meterStat.trend).toFixed(1)}% desde el inicio</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}