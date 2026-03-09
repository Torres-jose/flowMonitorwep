// src/pages/AnalysisPage/components/controls/ColorPalettePicker.jsx

// Definición de las paletas de colores disponibles
const PALETTES = {
  verde: {
    name: 'Verde',
    colors: ['#E8F5E9', '#C8E6C9', '#A5D6A7', '#81C784', '#66BB6A', '#4CAF50', '#43A047', '#388E3C', '#2E7D32', '#1B5E20'],
    description: 'Verde monocromático - ideal para flujo'
  },
  calida: {
    name: 'Cálida',
    colors: ['#FFF3E0', '#FFE0B2', '#FFCC80', '#FFB74D', '#FFA726', '#FF9800', '#FB8C00', '#F57C00', '#EF6C00', '#E65100'],
    description: 'Tonos naranja/ámbar - ideal para temperatura'
  },
  multicolor: {
    name: 'Multicolor',
    colors: ['#440154', '#482878', '#3E4A89', '#31688E', '#26828E', '#1F9E89', '#35B779', '#6DCD59', '#B0DD43', '#FDE725'],
    description: 'Espectro violeta-verde-amarillo - máxima diferenciación'
  },
  teal: {
    name: 'Teal',
    colors: ['#E0F2F1', '#B2DFDB', '#80CBC4', '#4DB6AC', '#26A69A', '#009688', '#00897B', '#00796B', '#00695C', '#004D40'],
    description: 'Verde azulado - ideal para velocidad'
  },
  purpura: {
    name: 'Púrpura',
    colors: ['#F3E5F5', '#E1BEE7', '#CE93D8', '#BA68C8', '#AB47BC', '#9C27B0', '#8E24AA', '#7B1FA2', '#6A1B9A', '#4A148C'],
    description: 'Tonos púrpura - buena diferenciación'
  }
};

// Componente para previsualizar una paleta
function PalettePreview({ colors, isSelected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center p-3 rounded-lg border-2 transition-all ${
        isSelected 
          ? 'border-[#027A42] bg-[#F4FAF5] shadow-md' 
          : 'border-[#DDE8DE] hover:border-[#90B096] hover:bg-[#F4FAF5]'
      }`}
    >
      {/* Barra de colores */}
      <div className="flex mb-2">
        {colors.map((color, index) => (
          <div
            key={index}
            className="w-6 h-8 first:rounded-l-md last:rounded-r-md"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
      
      {/* Información de la paleta */}
      <span className="text-sm font-medium text-[#0C1E11]">
        {PALETTES[Object.keys(PALETTES).find(key => PALETTES[key].colors === colors)]?.name || 'Personalizado'}
      </span>
    </button>
  );
}

// Componente principal
export function ColorPalettePicker({ value = 'verde', onChange }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-[#527558] uppercase tracking-wider">
          Paleta de colores
        </label>
        <span className="text-xs text-[#90B096]">
          {PALETTES[value]?.description}
        </span>
      </div>

      {/* Grid de paletas */}

<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 max-w-full overflow-x-auto pb-2">
  {Object.entries(PALETTES).map(([key, palette]) => (
    <PalettePreview
      key={key}
      colors={palette.colors}
      isSelected={value === key}
      onClick={() => onChange(key)}
    />
  ))}
</div>

      {/* Leyenda de intensidad */}
      <div className="flex items-center gap-4 mt-4 pt-3 border-t border-[#DDE8DE]">
        <span className="text-xs text-[#527558]">Intensidad:</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#90B096]">Baja</span>
          <div className="flex">
            {[0, 0.25, 0.5, 0.75, 1].map((_, i) => (
              <div
                key={i}
                className="w-8 h-4"
                style={{ 
                  backgroundColor: PALETTES[value]?.colors[
                    Math.floor(i * (PALETTES[value]?.colors.length - 1) / 4)
                  ] || '#cccccc'
                }}
              />
            ))}
          </div>
          <span className="text-xs text-[#90B096]">Alta</span>
        </div>
      </div>
    </div>
  );
}

// Versión compacta para espacios reducidos
export function CompactColorPalettePicker({ value = 'verde', onChange }) {
  return (
    <div className="flex items-center gap-2">
      <label className="text-xs text-[#527558]">Paleta:</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-2 py-1 text-sm bg-white border border-[#DDE8DE] rounded-md focus:outline-none focus:ring-2 focus:ring-[#027A42]"
      >
        {Object.entries(PALETTES).map(([key, palette]) => (
          <option key={key} value={key}>
            {palette.name}
          </option>
        ))}
      </select>
    </div>
  );
}