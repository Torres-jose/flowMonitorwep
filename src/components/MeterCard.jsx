
import { useState, useEffect, useRef } from "react";
import Sparkline from "./Sparkline"; // ← IMPORTANTE: crear este componente
import { OFFLINE_THRESHOLD_MS } from "../constants/theme";
import "../styles/layout.css";

// ── Iconos SVG pequeños ───────────────────────────────────────────────────────
const IcoFlow = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M2 12c2-5 4-7 6-7s4 5 6 5 4-5 6-5"/>
  </svg>
);
const IcoTemp = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>
  </svg>
);
const IcoTotal = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <ellipse cx="12" cy="5" rx="9" ry="3"/>
    <path d="M3 5v6c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/>
    <path d="M3 11v6c0 1.66 4.03 3 9 3s9-1.34 9-3v-6"/>
  </svg>
);
const IcoVelo = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M5 12h14M12 5l7 7-7 7"/>
  </svg>
);
const IcoClock = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
  </svg>
);

// ── Stat pill ─────────────────────────────────────────────────────────────────
function Stat({ icon, label, value }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span style={{ color: "var(--text-4)", display: "flex" }}>{icon}</span>
        <span style={{
          fontSize: 9, fontWeight: 700, color: "var(--text-4)",
          textTransform: "uppercase", letterSpacing: "0.06em",
        }}>
          {label}
        </span>
      </div>
      <span style={{
        fontFamily: "JetBrains Mono, monospace", fontSize: 11.5,
        fontWeight: 600, color: "var(--text-2)", fontVariantNumeric: "tabular-nums",
      }}>
        {value}
      </span>
    </div>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────
export default function MeterCard({ meter, color, sparkData = [] }) {
  const [online, setOnline] = useState(true);
  const cardRef  = useRef(null);
  const prevFlow = useRef(meter.FlowRate);

  // Detecta online/offline cada segundo
  useEffect(() => {
    const check = () =>
      setOnline(Date.now() - new Date(meter.RegisterDate).getTime() < OFFLINE_THRESHOLD_MS);
    check();
    const iv = setInterval(check, 1000);
    return () => clearInterval(iv);
  }, [meter.RegisterDate]);

  // Flash sutil al recibir dato nuevo
  useEffect(() => {
    if (prevFlow.current !== meter.FlowRate && cardRef.current) {
      cardRef.current.style.animation = "none";
      void cardRef.current.offsetHeight;
      cardRef.current.style.animation = "flash-update 0.6s ease-out";
    }
    prevFlow.current = meter.FlowRate;
  }, [meter.FlowRate]);

  const status = !online ? "offline" : Number(meter.FlowRate) === 0 ? "warning" : "online";
  const stMap = {
    online:  { label: "EN LÍNEA", bg: "var(--success-dim)", text: "var(--brand)"   },
    warning: { label: "ALERTA",   bg: "var(--warning-dim)", text: "var(--warning)" },
    offline: { label: "OFFLINE",  bg: "var(--danger-dim)",  text: "var(--danger)"  },
  };
  const st = stMap[status];
  const displayColor = status === "online" ? color : st.text;

  // 🔥 FIX: Preparar datos para Sparkline (extraer valores numéricos)
  const sparkValues = sparkData.map(d => Number(d.v) || 0).filter(v => !isNaN(v));

  return (
    <div
      ref={cardRef}
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        borderRadius: "var(--r-xl)",
        overflow: "hidden",
        boxShadow: "var(--shadow-sm)",
      }}
    >

      <div style={{ height: 4, background: displayColor }} />

      <div style={{ padding: "13px 15px 14px" }}>

        {/* — Fila 1: ID + estado — */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: "var(--text-1)", letterSpacing: "-0.01em" }}>
            {meter.SerialNumber}
          </span>
          <span style={{
            fontSize: 9, fontWeight: 700, padding: "2px 8px",
            borderRadius: 20, background: st.bg, color: st.text,
          }}>
            {status === "online" ? "● EN LÍNEA" : status === "warning" ? "⚠ ALERTA" : "✕ OFFLINE"}
          </span>
        </div>

        {/* — Fila 2: Flujo grande + sparkline ────● — */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>

          {/* Flujo */}
          <div style={{ flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 2 }}>
              <span style={{ color: displayColor, display: "flex" }}><IcoFlow /></span>
              <span style={{ fontSize: 9, fontWeight: 700, color: "var(--text-4)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Caudal
              </span>
            </div>
            <div style={{
              fontFamily: "JetBrains Mono, monospace", fontSize: 26,
              fontWeight: 700, lineHeight: 1, color: displayColor,
              fontVariantNumeric: "tabular-nums",
            }}>
              {Number(meter.FlowRate).toFixed(2)}
            </div>
            <div style={{ fontSize: 9.5, color: "var(--text-4)", fontWeight: 600, marginTop: 1 }}>SCMH</div>
          </div>

          {

          }
          {sparkValues.length > 2 && (
            <div style={{ flex: 1, display: "flex", justifyContent: "flex-end" }}>
              <Sparkline 
                data={sparkValues} 
                color={displayColor} 
                width={120} 
                height={50} 
                dot={true}
              />
            </div>
          )}
        </div>

        {/* — Fila 3: Stats secundarios — */}
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
          gap: 10, paddingTop: 10,
          borderTop: "1px solid var(--border)",
        }}>
          <Stat icon={<IcoTemp />}  label="Temp."     value={`${Number(meter.Temperature).toFixed(1)}°C`} />
          <Stat icon={<IcoVelo />}  label="Veloc."    value={`${Number(meter.Velocity ?? 0).toFixed(2)} m/s`} />
          <Stat icon={<IcoTotal />} label="Acumulado" value={`${(Number(meter.TotalFlow) / 1000).toFixed(1)}k`} />
        </div>

        {

        }
        <div style={{
          marginTop: 8, display: "flex", alignItems: "center", gap: 5,
          fontSize: 10, color: "var(--text-4)", fontFamily: "JetBrains Mono, monospace",
        }}>
          <span style={{ display: "flex" }}><IcoClock /></span>
          {new Date(meter.RegisterDate).toLocaleTimeString("es-PA")}
        </div>

      </div>
    </div>
  );
}