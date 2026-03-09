// src/layout/Header.jsx - Versión Tailwind
import { useState, useEffect } from "react";
import { useConnection } from "../hooks/useConnection";

export default function Header({ title, breadcrumb }) {
  const { isOnline, backendOnline, socketOnline } = useConnection();
  const [clock, setClock] = useState(new Date());
  
  useEffect(() => { 
    const iv = setInterval(() => setClock(new Date()), 1000); 
    return () => clearInterval(iv); 
  }, []);
  
  const timeStr = clock.toLocaleTimeString("es-PA", { hour:"2-digit", minute:"2-digit", second:"2-digit" });
  const dateStr = clock.toLocaleDateString("es-PA", { weekday:"short", day:"numeric", month:"short", year:"numeric" });

  let statusClass = "online";
  let statusText = "Conectado";
  
  if (!backendOnline) {
    statusClass = "offline";
    statusText = "Backend desconectado";
  } else if (!socketOnline) {
    statusClass = "warning";
    statusText = "Socket desconectado";
  }

  return (
    <header className="flex items-center justify-between px-[26px] h-14 min-h-14 bg-white border-b border-[#DDE8DE] shadow-[0_1px_2px_rgba(0,20,8,0.05)] gap-4">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-[15px] font-extrabold text-[#0C1E11] tracking-tight whitespace-nowrap">
          {title}
        </span>
        {breadcrumb && (
          <span className="text-xs text-[#90B096] whitespace-nowrap font-normal before:content-['/'] before:mx-2 before:text-[#BDD4BF]">
            {breadcrumb}
          </span>
        )}
      </div>
      
      <div className="flex items-center gap-3 flex-shrink-0">
        <span className="font-mono text-xs text-[#90B096] whitespace-nowrap bg-[#EDF7EF] px-[10px] py-1 rounded-full border border-[#DDE8DE]">
          {dateStr} · {timeStr}
        </span>
        
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
          statusClass === 'online' ? 'bg-[rgba(2,122,66,0.09)] text-[#027A42] border-[#BDD4BF]' :
          statusClass === 'warning' ? 'bg-[rgba(217,142,4,0.11)] text-[#D98E04] border-[#D98E04]' :
          'bg-[rgba(217,48,37,0.08)] text-[#D93025] border-[rgba(217,48,37,0.2)]'
        }`}>
          <span className={`w-2 h-2 rounded-full inline-block ${
            statusClass === 'online' ? 'bg-[#1CB87E] animate-pulse' :
            statusClass === 'warning' ? 'bg-[#D98E04]' :
            'bg-[#D93025]'
          }`} />
          {statusText}
        </div>
      </div>
    </header>
  );
}