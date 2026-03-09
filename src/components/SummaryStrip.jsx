/**
 * SummaryStrip.jsx  ·  src/components/SummaryStrip.jsx
 * 4 tarjetas globales con icono SVG, valor y unidad.
 */
import { OFFLINE_THRESHOLD_MS } from "../constants/theme";
import "../styles/layout.css";

const icons = {
  flow: (c) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round">
      <path d="M2 12c2-5 4-7 6-7s4 5 6 5 4-5 6-5"/>
      <path d="M2 17c2-5 4-7 6-7s4 5 6 5 4-5 6-5" strokeOpacity=".4"/>
    </svg>
  ),
  meters: (c) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="9"/>
      <path d="M12 8v4l2.5 2.5"/>
    </svg>
  ),
  total: (c) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round">
      <ellipse cx="12" cy="5" rx="9" ry="3"/>
      <path d="M3 5v6c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/>
      <path d="M3 11v6c0 1.66 4.03 3 9 3s9-1.34 9-3v-6"/>
    </svg>
  ),
  alert: (c) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
      <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  ),
};

export default function SummaryStrip({ meters }) {
  const values      = Object.values(meters);
  const onlineCount = values.filter(
    (m) => Date.now() - new Date(m.RegisterDate).getTime() < OFFLINE_THRESHOLD_MS
  ).length;
  const alertCount  = values.filter((m) => Number(m.FlowRate) === 0).length;
  const totalFlow   = values.reduce((s, m) => s + Number(m.FlowRate), 0);
  const totalAcum   = values.reduce((s, m) => s + Number(m.TotalFlow), 0);

  const items = [
    {
      key: "flow",
      label:  "Flujo Total Sistema",
      value:  totalFlow > 0 ? totalFlow.toFixed(1) : "—",
      unit:   "SCMH",
      color:  "var(--brand)",
      border: "var(--brand)",
    },
    {
      key: "meters",
      label:  "Medidores Activos",
      value:  `${onlineCount}`,
      unit:   `de ${values.length} en línea`,
      color:  "#0891B2",
      border: "#0891B2",
    },
    {
      key: "total",
      label:  "Total Acumulado",
      value:  totalAcum > 0 ? (totalAcum / 1000).toFixed(2) : "—",
      unit:   "kSCM",
      color:  "var(--text-2)",
      border: "var(--border-med)",
    },
    {
      key: "alert",
      label:  "Alertas Activas",
      value:  `${alertCount}`,
      unit:   alertCount === 0 ? "Sin alertas" : "flujo en cero",
      color:  alertCount > 0 ? "var(--danger)" : "var(--text-4)",
      border: alertCount > 0 ? "var(--danger)" : "var(--border)",
    },
  ];

  return (
    <div className="summary-strip">
      {items.map((item) => (
        <div
          key={item.key}
          className="summary-card"
          style={{ borderTop: `3px solid ${item.border}` }}
        >
          {/* Icono + label en la misma fila */}
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 9 }}>
            {icons[item.key](item.color)}
            <span style={{
              fontSize: 10.5, fontWeight: 700, color: "var(--text-4)",
              textTransform: "uppercase", letterSpacing: "0.06em",
            }}>
              {item.label}
            </span>
          </div>
          <div className="summary-card-value" style={{ color: item.color }}>{item.value}</div>
          <div className="summary-card-sub">{item.unit}</div>
        </div>
      ))}
    </div>
  );
}