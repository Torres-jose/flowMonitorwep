// src/pages/AnalysisPage/components/filters/MetricSelector.jsx
const METRICS = [
  { id: 'flow', label: 'Flujo (SCMH)', icon: '💧', color: '#027A42' },
  { id: 'velocity', label: 'Velocidad (m/s)', icon: '⚡', color: '#F2B90F' },
  { id: 'temperature', label: 'Temperatura (°C)', icon: '🌡️', color: '#D98E04' },
  { id: 'total', label: 'Total Acumulado (SCM)', icon: '📊', color: '#1CB87E' },
];

export function MetricSelector({ value = 'flow', onChange }) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#527558] uppercase tracking-wider">
        Métrica
      </label>
      <div className="flex gap-2">
        {METRICS.map((metric) => (
          <button
            key={metric.id}
            onClick={() => onChange(metric.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
              value === metric.id
                ? 'border-[#027A42] bg-[#F4FAF5] shadow-sm'
                : 'border-[#DDE8DE] hover:bg-[#F4FAF5]'
            }`}
            style={{
              borderColor: value === metric.id ? metric.color : undefined,
              backgroundColor: value === metric.id ? `${metric.color}10` : undefined,
            }}
          >
            <span className="text-lg">{metric.icon}</span>
            <span className="text-sm font-medium">{metric.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}