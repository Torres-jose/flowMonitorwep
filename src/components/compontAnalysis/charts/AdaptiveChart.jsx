// src/pages/AnalysisPage/components/charts/AdaptiveChart.jsx
import { useMemo } from 'react';
import { BaseChart } from './BarChart';
import { getOptimalChartConfig, aggregateData } from '../../../utils/chartHelpers';

export function AdaptiveChart({ 
  data, 
  type: forcedType,
  metric,
  meters,
  maxPoints = 200,
}) {
  const chartConfig = useMemo(() => {
    const config = getOptimalChartConfig(data.length);
    return {
      ...config,
      type: forcedType || config.type,
    };
  }, [data.length, forcedType]);

  const processedData = useMemo(() => {
    // Si hay muchos datos, agregar para mejor rendimiento
    if (data.length > maxPoints) {
      return aggregateData(data, maxPoints);
    }
    return data;
  }, [data, maxPoints]);

  if (!data?.length) return null;

  return (
    <div className="w-full">
      <BaseChart
        data={processedData}
        type={chartConfig.type}
        metric={metric}
        meters={meters}
        height={chartConfig.height}
        margin={chartConfig.margin}
        xAxisInterval={chartConfig.xAxisInterval}
        barSize={chartConfig.barSize}
      />
      
      {data.length > maxPoints && (
        <div className="text-xs text-[#90B096] text-center mt-2">
          Mostrando {processedData.length} de {data.length} puntos (agregado para mejor visualización)
        </div>
      )}
    </div>
  );
}