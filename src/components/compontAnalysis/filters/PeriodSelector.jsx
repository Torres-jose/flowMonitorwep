// src/components/compontAnalysis/filters/PeriodSelector.jsx
import { useState, useEffect } from 'react';
import { toLocalDate, getDaysDifference, getFirstDayOfMonth, getLastDayOfMonth } from '../../../utils/dateHelpers';

const quickRanges = [
  { 
    label: 'Hoy', 
    getRange: () => {
      const today = new Date();
      return {
        from: toLocalDate(today),
        to: toLocalDate(today)
      };
    }
  },
  { 
    label: 'Ayer', 
    getRange: () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      return {
        from: toLocalDate(yesterday),
        to: toLocalDate(yesterday)
      };
    }
  },
  { 
    label: 'Últimos 7 días', 
    getRange: () => {
      const to = new Date();
      const from = new Date();
      from.setDate(from.getDate() - 7);
      return {
        from: toLocalDate(from),
        to: toLocalDate(to)
      };
    }
  },
  { 
    label: 'Últimos 30 días', 
    getRange: () => {
      const to = new Date();
      const from = new Date();
      from.setDate(from.getDate() - 30);
      return {
        from: toLocalDate(from),
        to: toLocalDate(to)
      };
    }
  },
  { 
    label: 'Este mes', 
    getRange: () => {
      const now = new Date();
      const from = getFirstDayOfMonth(now);
      const to = getLastDayOfMonth(now);
      return {
        from: toLocalDate(from),
        to: toLocalDate(to)
      };
    }
  },
  { 
    label: 'Mes anterior', 
    getRange: () => {
      const now = new Date();
      const from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const to = new Date(now.getFullYear(), now.getMonth(), 0);
      return {
        from: toLocalDate(from),
        to: toLocalDate(to)
      };
    }
  },
];

export function PeriodSelector({ from, to, onChange }) {
  const [custom, setCustom] = useState(false);

  const handleQuickSelect = (range) => {
    const newRange = range.getRange();
    onChange(newRange);
    setCustom(false);
  };

  const handleCustomChange = (type, value) => {
    if (type === 'from') {
      onChange({ from: value, to });
    } else {
      onChange({ from, to: value });
    }
  };

  // Calcular días de diferencia para mostrar información
  const daysDiff = getDaysDifference(from, to);

  return (
    <div className="space-y-2 min-w-[300px]">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-[#527558] uppercase tracking-wider">
          Período
        </label>
        <span className="text-xs text-[#90B096]">
          {daysDiff === 0 ? '1 día' : `${daysDiff + 1} días`}
        </span>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {quickRanges.map((range) => (
          <button
            key={range.label}
            onClick={() => handleQuickSelect(range)}
            className="px-3 py-1 text-xs rounded-full border border-[#DDE8DE] hover:bg-[#F4FAF5] transition-colors"
          >
            {range.label}
          </button>
        ))}
        <button
          onClick={() => setCustom(!custom)}
          className={`px-3 py-1 text-xs rounded-full border ${
            custom 
              ? 'bg-[#027A42] text-white border-[#027A42]' 
              : 'border-[#DDE8DE] hover:bg-[#F4FAF5]'
          }`}
        >
          Personalizado
        </button>
      </div>

      {custom && (
        <div className="flex gap-3 mt-3 p-3 bg-[#F4FAF5] rounded-lg">
          <div className="flex-1">
            <label className="block text-xs text-[#527558] mb-1">Desde</label>
            <input
              type="date"
              value={from}
              max={to}
              onChange={(e) => handleCustomChange('from', e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#DDE8DE] rounded-md text-sm"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-[#527558] mb-1">Hasta</label>
            <input
              type="date"
              value={to}
              min={from}
              max={toLocalDate(new Date())}
              onChange={(e) => handleCustomChange('to', e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#DDE8DE] rounded-md text-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
}