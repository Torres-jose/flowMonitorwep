
import { useConnection } from "../hooks/useConnection";

// ── Iconos SVG (se mantienen igual) 
const Ico = {
  dashboard: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/>
      <rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>
    </svg>
  ),
  meters: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9"/>
      <path d="M12 8v4l2.5 2.5"/>
      <path d="M7.2 4.8l.8.8M16.8 4.8l-.8.8"/>
    </svg>
  ),
  analysis: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
  ),
  consumption: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3"/>
      <path d="M3 5v6c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/>
      <path d="M3 11v6c0 1.66 4.03 3 9 3s9-1.34 9-3v-6"/>
    </svg>
  ),
  records: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  ),
  reports: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  ),
  settings: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  ),
};

const LogoWave = () => (
  <div className="w-9 h-9 flex-shrink-0 rounded-[10px] flex items-center justify-center shadow-[0_2px_8px_rgba(2,122,66,0.3)]"
       style={{ background: "linear-gradient(135deg, #027A42, #1CB87E)" }}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M2 10c2-4 4-6 6-6s4 4 6 4 4-4 6-4" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M2 16c2-4 4-6 6-6s4 4 6 4 4-4 6-4" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  </div>
);

const NAV = [
  {
    label: "Principal",
    items: [
      { id: "dashboard",   icon: Ico.dashboard,   label: "Dashboard"  },
      { id: "meters",      icon: Ico.meters,      label: "Medidores"  },
    ],
  },
  {
    label: "Análisis",
    items: [
      { id: "analysis",    icon: Ico.analysis,    label: "Análisis"   },
      { id: "consumption", icon: Ico.consumption, label: "Consumo"    },
    ],
  },
  {
    label: "Gestión",
    items: [
      { id: "records",     icon: Ico.records,     label: "Registros"  },
      { id: "reports",     icon: Ico.reports,     label: "Reportes"   },
      { id: "settings",    icon: Ico.settings,    label: "Configuración" },
    ],
  },
];

export default function Sidebar({ activePage, onNavigate, alertCount = 0 }) {
  const { isOnline } = useConnection();

  // 🛡️ Manejo seguro: si onNavigate no es función, no hace nada
  const handleNavigate = (pageId) => {
    if (typeof onNavigate === 'function') {
      onNavigate(pageId);
    } else {
      console.warn('⚠️ onNavigate no es una función', { onNavigate });
    }
  };

  return (
    <aside className="w-[224px] min-w-[224px] bg-white border-r border-[#DDE8DE] flex flex-col shadow-sm z-10">
      
      {/* Logo */}
      <div className="flex items-center gap-[11px] p-[18px_16px_14px] border-b border-[#DDE8DE]">
        <LogoWave />
        <div>
          <span className="block text-[13.5px] font-extrabold text-[#0C1E11] tracking-tight">
            Flow Monitor
          </span>
          <span className="block text-[9.5px] text-[#90B096] mt-[1px] font-medium">
            AOSA · Flujometría
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-[8px_10px] overflow-y-auto flex flex-col">
        {NAV.map((section) => (
          <div key={section.label}>
            <div className="text-[9.5px] font-bold text-[#90B096] uppercase tracking-[0.11em] p-[12px_8px_4px]">
              {section.label}
            </div>
            {section.items.map((item) => (
              <button
                key={item.id}
                className={`flex items-center gap-[9px] w-full p-[8px_10px] rounded-[10px] border-none text-[13.5px] font-medium cursor-pointer text-left transition-all relative ${
                  activePage === item.id 
                    ? 'bg-[rgba(2,122,66,0.09)] text-[#027A42] font-bold' 
                    : 'bg-transparent text-[#527558] hover:bg-[#F4FAF5] hover:text-[#2A4830]'
                }`}
                onClick={() => handleNavigate(item.id)}
              >
                {activePage === item.id && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[#027A42] rounded-r-[3px]" />
                )}
                <span className={`w-5 h-5 flex items-center justify-center flex-shrink-0 ${
                  activePage === item.id ? 'opacity-100' : 'opacity-65'
                }`}>
                  {item.icon}
                </span>
                {item.label}
                {item.id === "reports" && alertCount > 0 && (
                  <span className="ml-auto bg-[#D93025] text-white text-[9px] font-bold px-[6px] py-[1px] rounded-full">
                    {alertCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-[12px_16px] border-t border-[#DDE8DE] flex justify-between items-center">
        <div className="flex items-center gap-[6px] text-[11.5px] text-[#527558] font-medium">
          <span className={`w-2 h-2 rounded-full ${
            isOnline ? 'bg-[#1CB87E] animate-pulse-online' : 'bg-[#D93025]'
          }`} />
          {isOnline ? "Conectado" : "Sin conexión"}
        </div>
        <span className="font-mono text-[10px] text-[#90B096]">v2.1</span>
      </div>
    </aside>
  );
}