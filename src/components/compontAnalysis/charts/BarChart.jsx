// src/pages/AnalysisPage/components/charts/BaseChart.jsx
import {
  LineChart,
  BarChart,
  AreaChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Line,
  Bar,
  Area
} from 'recharts';
import { getMeterColors, formatTooltipValue, getYAxisLabel } from '../../../utils/chartHelpers';

export function BaseChart({ 
  data, 
  type = 'line', 
  metric = 'flow',
  meters = [],
  height = 400,
  margin = { top: 20, right: 30, left: 40, bottom: 40 },
  xAxisInterval = 0,
  barSize = 20,
  showGrid = true,
  showLegend = true,
}) {
  if (!data?.length || !meters?.length) {
    return (
      <div className="flex items-center justify-center h-64 text-[#90B096]">
        No hay datos para mostrar
      </div>
    );
  }

  const colors = getMeterColors(meters);

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;

    return (
      <div className="bg-white border border-[#DDE8DE] rounded-lg p-3 shadow-lg">
        <div className="text-[#90B096] text-xs font-bold mb-1">{label}</div>
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center gap-2 text-sm">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="font-mono font-bold" style={{ color: entry.color }}>
              {entry.name}: {formatTooltipValue(entry.value, metric)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const renderChart = () => {
    const commonProps = {
      data,
      margin,
    };

    switch (type) {
      case 'bar':
        return (
          <BarChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="4 4" stroke="#E8F0E9" vertical={false} />}
            <XAxis 
              dataKey="label" 
              stroke="transparent"
              tick={{ fill: '#90B096', fontSize: 10.5, fontFamily: 'JetBrains Mono, monospace' }}
              interval={xAxisInterval}
              angle={data.length > 24 ? -45 : 0}
              textAnchor={data.length > 24 ? 'end' : 'middle'}
              height={60}
            />
            <YAxis 
              stroke="transparent"
              tick={{ fill: '#90B096', fontSize: 10.5, fontFamily: 'JetBrains Mono, monospace' }}
              label={{ 
                value: getYAxisLabel(metric), 
                angle: -90, 
                position: 'insideLeft',
                style: { fill: '#527558', fontSize: 11 }
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            {showLegend && <Legend wrapperStyle={{ fontSize: 12, color: '#527558', paddingTop: 10 }} />}
            {meters.map((serial) => (
              <Bar
                key={serial}
                dataKey={serial}
                fill={colors[serial]}
                barSize={barSize}
                radius={[4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        );

      case 'area':
        return (
          <AreaChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="4 4" stroke="#E8F0E9" vertical={false} />}
            <XAxis 
              dataKey="label" 
              stroke="transparent"
              tick={{ fill: '#90B096', fontSize: 10.5, fontFamily: 'JetBrains Mono, monospace' }}
              interval={xAxisInterval}
              angle={data.length > 24 ? -45 : 0}
              textAnchor={data.length > 24 ? 'end' : 'middle'}
              height={60}
            />
            <YAxis 
              stroke="transparent"
              tick={{ fill: '#90B096', fontSize: 10.5, fontFamily: 'JetBrains Mono, monospace' }}
              label={{ 
                value: getYAxisLabel(metric), 
                angle: -90, 
                position: 'insideLeft',
                style: { fill: '#527558', fontSize: 11 }
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            {showLegend && <Legend wrapperStyle={{ fontSize: 12, color: '#527558', paddingTop: 10 }} />}
            {meters.map((serial) => (
              <Area
                key={serial}
                type="monotone"
                dataKey={serial}
                stroke={colors[serial]}
                fill={colors[serial]}
                fillOpacity={0.2}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
              />
            ))}
          </AreaChart>
        );

      default: // line
        return (
          <LineChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="4 4" stroke="#E8F0E9" vertical={false} />}
            <XAxis 
              dataKey="label" 
              stroke="transparent"
              tick={{ fill: '#90B096', fontSize: 10.5, fontFamily: 'JetBrains Mono, monospace' }}
              interval={xAxisInterval}
              angle={data.length > 24 ? -45 : 0}
              textAnchor={data.length > 24 ? 'end' : 'middle'}
              height={60}
            />
            <YAxis 
              stroke="transparent"
              tick={{ fill: '#90B096', fontSize: 10.5, fontFamily: 'JetBrains Mono, monospace' }}
              label={{ 
                value: getYAxisLabel(metric), 
                angle: -90, 
                position: 'insideLeft',
                style: { fill: '#527558', fontSize: 11 }
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            {showLegend && <Legend wrapperStyle={{ fontSize: 12, color: '#527558', paddingTop: 10 }} />}
            {meters.map((serial) => (
              <Line
                key={serial}
                type="monotone"
                dataKey={serial}
                stroke={colors[serial]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
              />
            ))}
          </LineChart>
        );
    }
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      {renderChart()}
    </ResponsiveContainer>
  );
}