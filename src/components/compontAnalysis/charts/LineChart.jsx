// src/pages/AnalysisPage/components/charts/LineChart.jsx
import { BaseChart } from './BaseChart';
import React from 'react';

export function LineChart({ 
  data, 
  metric = 'flow',
  meters = [],
  height = 400,
  margin = { top: 20, right: 30, left: 40, bottom: 40 },
  xAxisInterval = 0,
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

  return (
    <BaseChart
      data={data}
      type="line"
      metric={metric}
      meters={meters}
      height={height}
      margin={margin}
      xAxisInterval={xAxisInterval}
      showGrid={showGrid}
      showLegend={showLegend}
    />
  );
}