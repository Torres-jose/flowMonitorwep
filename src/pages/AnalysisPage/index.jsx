// src/pages/AnalysisPage/index.jsx
import { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { getMeters } from '../../services/api';

// ✅ CORRECCIÓN: Importar desde components/compontAnalysis (tu estructura actual)
import { PeriodSelector } from '../../components/compontAnalysis/filters/PeriodSelector';
import { MeterMultiSelector } from '../../components/compontAnalysis/filters/MeterMultiSelector';
import { MetricSelector } from '../../components/compontAnalysis/filters/MetricSelector';
import { AdaptiveChart } from '../../components/compontAnalysis/charts/AdaptiveChart';
import { HeatmapChart } from '../../components/compontAnalysis/charts/HeatmapChart';
import { ColorPalettePicker } from '../../components/compontAnalysis/controls/ColorPalettePicker';
import { DescriptiveStats } from '../../components/compontAnalysis/controls/DescriptiveStats';

// ✅ CORRECCIÓN: Importar desde hooks (NO desde pages/AnalysisPage/hooks)
import { useAnalysisData } from '../../hooks/useAnalysisData';

import { LoadingState, ErrorState, EmptyState } from '../../components/UIKit';

export default function AnalysisPage() {
  const [selectedMeters, setSelectedMeters] = useState([]);
  const [dateRange, setDateRange] = useState({
    from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0],
  });
  const [metric, setMetric] = useState('flow');
  const [chartType, setChartType] = useState('line');
  const [palette, setPalette] = useState('verde');
  const [viewMode, setViewMode] = useState('comparative');
  const [shouldFetch, setShouldFetch] = useState(false);

  const { data: meters, loading: metersLoading } = useApi(getMeters, []);

  // ✅ AHORA USA EL HOOK DESDE LA RUTA CORRECTA
  const { data, loading, error } = useAnalysisData({
    meters: shouldFetch ? selectedMeters : [],
    from: dateRange.from,
    to: dateRange.to,
    metric,
  });

  const handleAnalyze = () => {
    setShouldFetch(true);
  };

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="bg-white rounded-xl border border-[#DDE8DE] p-4 shadow-sm">
        <div className="flex flex-wrap gap-4 items-start">
          <MeterMultiSelector
            meters={meters}
            selected={selectedMeters}
            onChange={setSelectedMeters}
          />
          
          <PeriodSelector
            from={dateRange.from}
            to={dateRange.to}
            onChange={setDateRange}
          />
          
          <MetricSelector value={metric} onChange={setMetric} />
          
          <button
            onClick={handleAnalyze}
            disabled={!selectedMeters.length}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              selectedMeters.length
                ? 'bg-[#027A42] text-white hover:bg-[#015C30] shadow-sm'
                : 'bg-[#DDE8DE] text-[#90B096] cursor-not-allowed'
            }`}
          >
            Analizar
          </button>
        </div>

        {/* Controles de visualización */}
        <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-[#DDE8DE]">
          <div className="flex gap-2 bg-[#F4FAF5] p-1 rounded-lg">
            <button
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                viewMode === 'comparative' 
                  ? 'bg-white text-[#027A42] shadow-sm' 
                  : 'text-[#527558] hover:text-[#0C1E11]'
              }`}
              onClick={() => setViewMode('comparative')}
            >
              📈 Comparativo
            </button>
            <button
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                viewMode === 'heatmap' 
                  ? 'bg-white text-[#027A42] shadow-sm' 
                  : 'text-[#527558] hover:text-[#0C1E11]'
              }`}
              onClick={() => setViewMode('heatmap')}
            >
              🔥 Mapa de Calor
            </button>
          </div>

          {viewMode === 'comparative' && (
            <div className="flex gap-2">
              <button
                onClick={() => setChartType('line')}
                className={`px-3 py-1 rounded-md text-sm ${
                  chartType === 'line' ? 'bg-[#027A42] text-white' : 'bg-gray-100 text-gray-600'
                }`}
              >
                Línea
              </button>
              <button
                onClick={() => setChartType('bar')}
                className={`px-3 py-1 rounded-md text-sm ${
                  chartType === 'bar' ? 'bg-[#027A42] text-white' : 'bg-gray-100 text-gray-600'
                }`}
              >
                Barras
              </button>
              <button
                onClick={() => setChartType('area')}
                className={`px-3 py-1 rounded-md text-sm ${
                  chartType === 'area' ? 'bg-[#027A42] text-white' : 'bg-gray-100 text-gray-600'
                }`}
              >
                Área
              </button>
            </div>
          )}

          {viewMode === 'heatmap' && (
            <ColorPalettePicker value={palette} onChange={setPalette} />
          )}
        </div>
      </div>

      {/* Contenido principal */}
      <div className="bg-white rounded-xl border border-[#DDE8DE] p-6 shadow-sm">
        {metersLoading && <LoadingState message="Cargando medidores..." />}
        
        {!metersLoading && !selectedMeters.length && (
          <EmptyState 
            icon="🔍" 
            message="Selecciona uno o más medidores para comenzar"
          />
        )}

        {selectedMeters.length > 0 && !shouldFetch && (
          <EmptyState 
            icon="📊" 
            message="Presiona 'Analizar' para ver los datos"
          />
        )}

        {loading && <LoadingState message="Cargando datos..." />}
        
        {error && <ErrorState error={error} />}

        {data && data.length > 0 && (
          <>
            {/* Info del período */}
            <div className="flex justify-between items-center mb-4">
              <div className="text-sm text-[#527558]">
                {new Date(dateRange.from).toLocaleDateString('es-PA')} → {' '}
                {new Date(dateRange.to).toLocaleDateString('es-PA')}
                <span className="mx-2">·</span>
                {data.length} puntos
              </div>
            </div>

            {/* Gráfica */}
            {viewMode === 'comparative' && (
              <AdaptiveChart
                data={data}
                type={chartType}
                metric={metric}
                meters={selectedMeters}
              />
            )}

            {viewMode === 'heatmap' && (
              <HeatmapChart
                data={data}
                metric={metric}
                palette={palette}
              />
            )}

            {/* Estadísticas */}
            <DescriptiveStats
              data={data}
              metric={metric}
              meters={selectedMeters}
            />
          </>
        )}
      </div>
    </div>
  );
}