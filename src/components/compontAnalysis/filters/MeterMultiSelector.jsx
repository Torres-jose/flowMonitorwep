// src/pages/AnalysisPage/components/filters/MeterMultiSelector.jsx
import { useState, useMemo } from 'react';
import { getMeterColor } from '../../../constants/theme';

export function MeterMultiSelector({ meters = [], selected = [], onChange }) {
  const [search, setSearch] = useState('');

  const filteredMeters = useMemo(() => {
    if (!meters) return [];
    return meters.filter(m => 
      m.SerialNumber.toLowerCase().includes(search.toLowerCase()) ||
      (m.Sitio && m.Sitio.toLowerCase().includes(search.toLowerCase()))
    );
  }, [meters, search]);

  const toggleMeter = (serial) => {
    const newSelected = selected.includes(serial)
      ? selected.filter(s => s !== serial)
      : [...selected, serial];
    onChange(newSelected);
  };

  const selectAll = () => {
    onChange(meters.map(m => m.SerialNumber));
  };

  const clearAll = () => {
    onChange([]);
  };

  if (!meters?.length) {
    return (
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-[#527558] uppercase tracking-wider">
          Medidores
        </label>
        <div className="text-sm text-[#90B096]">Cargando medidores...</div>
      </div>
    );
  }

  return (
    <div className="space-y-2 min-w-[300px]">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-[#527558] uppercase tracking-wider">
          Medidores ({selected.length} seleccionados)
        </label>
        <div className="flex gap-2">
          <button
            onClick={selectAll}
            className="text-xs text-[#027A42] hover:underline"
          >
            Todos
          </button>
          <button
            onClick={clearAll}
            className="text-xs text-[#D93025] hover:underline"
          >
            Limpiar
          </button>
        </div>
      </div>

      {/* Buscador */}
      <input
        type="text"
        placeholder="Buscar medidor o sitio..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-3 py-2 bg-white border border-[#DDE8DE] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#027A42] focus:border-transparent"
      />

      {/* Lista de medidores */}
      <div className="max-h-60 overflow-y-auto border border-[#DDE8DE] rounded-md bg-white">
        {filteredMeters.length === 0 ? (
          <div className="p-4 text-center text-[#90B096] text-sm">
            No se encontraron medidores
          </div>
        ) : (
          <div className="divide-y divide-[#DDE8DE]">
            {filteredMeters.map((meter, index) => {
              const isSelected = selected.includes(meter.SerialNumber);
              const color = getMeterColor(index);
              
              return (
                <label
                  key={meter.SerialNumber}
                  className={`flex items-center gap-3 p-3 cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#F4FAF5]' : 'hover:bg-[#F4FAF5]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleMeter(meter.SerialNumber)}
                    className="w-4 h-4 rounded border-[#DDE8DE] text-[#027A42] focus:ring-[#027A42]"
                  />
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-[#0C1E11]">
                      {meter.SerialNumber}
                    </div>
                    {meter.Sitio && (
                      <div className="text-xs text-[#90B096] truncate">
                        {meter.Sitio}
                      </div>
                    )}
                  </div>
                  {isSelected && (
                    <span className="text-xs font-medium text-[#027A42]">
                      Seleccionado
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}