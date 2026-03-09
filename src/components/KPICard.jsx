/**
 * KPICard.jsx  ·  src/components/KPICard.jsx
 *
 * FIX CRASH: eliminado ResponsiveContainer + AreaChart del sparkline.
 * Reemplazado por <Sparkline> SVG puro con dimensiones fijas.
 */
import { useEffect, useState } from "react";
import Sparkline from "./Sparkline";
import { OFFLINE_THRESHOLD_MS } from "../constants/theme";
import "../styles/layout.css";

export default function KPICard({ meter, color = "#027A42", sparkData = [] }) {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const check = () => setIsOnline(
      Date.now() - new Date(meter.RegisterDate).getTime() < OFFLINE_THRESHOLD_MS
    );
    check();
    const iv = setInterval(check, 1000);
    return () => clearInterval(iv);
  }, [meter.RegisterDate]);

  const status = !isOnline ? "offline" : Number(meter.FlowRate) === 0 ? "warning" : "online";
  const STATUS_MAP = {
    online:  { label: "EN LÍNEA", bg: "rgba(2,115,62,0.09)",  text: "#02733E" },
    warning: { label: "ALERTA",   bg: "rgba(217,142,4,0.10)", text: "#D98E04" },
    offline: { label: "OFFLINE",  bg: "rgba(220,38,38,0.08)", text: "#DC2626" },
  };
  const st           = STATUS_MAP[status];
  const displayColor = status === "online" ? color : st.text;

  return (
    <div className="kpi-card">
      <div className="kpi-card-accent" style={{ background: displayColor }} />

      <div className="kpi-card-header">
        <span className="kpi-card-id">{meter.SerialNumber}</span>
        <span className="kpi-status-badge" style={{ background: st.bg, color: st.text }}>
          {st.label}
        </span>
      </div>

      <div className="kpi-value" style={{ color: displayColor }}>
        {Number(meter.FlowRate).toFixed(2)}
      </div>
      <div className="kpi-unit">SCMH — Flujo actual</div>

      {/*
        .kpi-sparkline tiene height:50px en el CSS.
        Sparkline recibe width y height como números fijos en px.
        Nunca puede recibir -1.
      */}
      <div className="kpi-sparkline">
        {sparkData.length > 2 && (
          <Sparkline data={sparkData} color={displayColor} width={220} height={48} dot />
        )}
      </div>

      <div className="kpi-meta">
        <div>
          <div className="kpi-meta-item-label">Total acum.</div>
          <div className="kpi-meta-item-value">{Number(meter.TotalFlow).toFixed(0)} SCM</div>
        </div>
        <div>
          <div className="kpi-meta-item-label">Temperatura</div>
          <div className="kpi-meta-item-value">{Number(meter.Temperature).toFixed(1)} °C</div>
        </div>
        <div>
          <div className="kpi-meta-item-label">Últ. update</div>
          <div className="kpi-meta-item-value">
            {new Date(meter.RegisterDate).toLocaleTimeString("es-PA")}
          </div>
        </div>
      </div>
    </div>
  );
}