import {
  PieChart, Pie, Cell, Tooltip as RTooltip,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Legend,
} from "recharts";

const PALETTE = ["#027A42", "#1CB87E", "#F2B90F", "#3B82F6", "#8B5CF6", "#D93025"];

const fmt = (n, d = 3) =>
  n == null ? "—" : Number(n).toLocaleString("es-PA", {
    minimumFractionDigits: d, maximumFractionDigits: d,
  });

// ─── Tooltips como funciones que devuelven divs HTML puros ───────────────────
function DonutTooltip({ active, payload }) {
  if (!active || !payload || !payload[0]) return null;
  const d = payload[0].payload;
  return (
    <div style={{
      background: "#fff", border: "1px solid #DDE8DE",
      borderRadius: 12, padding: "10px 14px", fontSize: 12,
      boxShadow: "0 4px 14px rgba(0,20,8,0.09)", lineHeight: 1.5,
    }}>
      <div style={{ fontWeight: 700, color: "#0C1E11", marginBottom: 4 }}>{d.name}</div>
      <div style={{ fontFamily: "monospace", color: "#027A42", fontWeight: 600 }}>
        {fmt(d.avgFlow)} SCMH avg
      </div>
      <div style={{ color: "#90B096", marginTop: 2 }}>
        {d.pct}% · {(d.count || 0).toLocaleString()} lecturas
      </div>
    </div>
  );
}

function AreaTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={{
      background: "#fff", border: "1px solid #DDE8DE",
      borderRadius: 10, padding: "8px 12px", fontSize: 11,
      boxShadow: "0 2px 8px rgba(0,20,8,0.08)", lineHeight: 1.6,
    }}>
      <div style={{ color: "#527558", fontSize: 10, marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{
            width: 7, height: 7, borderRadius: "50%",
            background: p.color, flexShrink: 0,
          }} />
          <span style={{ color: "#0C1E11", fontWeight: 600 }}>{p.name}:</span>
          <span style={{ fontFamily: "monospace", color: "#027A42" }}>
            {fmt(p.value)} SCMH
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Componente principal de gráficas ────────────────────────────────────────
export default function ChartsPanel({ stats }) {
  if (!stats) return null;

  const donutAvg = stats.donutData.length
    ? stats.donutData.reduce((s, d) => s + d.avgFlow, 0) / stats.donutData.length
    : 0;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 20 }}>

      {/* ── Donut ─────────────────────────────────────────────────────────── */}
      <div className="bg-white border border-[#DDE8DE] rounded-2xl
        shadow-[0_1px_4px_rgba(0,20,8,0.07)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#DDE8DE] bg-[#EDF7EF]">
          <div className="text-[13px] font-bold text-[#0C1E11]">Distribución por medidor</div>
          <div className="text-[11px] text-[#90B096] mt-0.5">FlowRate promedio (SCMH)</div>
        </div>
        <div className="p-4">
          {/* Contenedor con posición relativa para el label central */}
          <div style={{ position: "relative", width: "100%", height: 200 }}>
            <PieChart width={268} height={200}>
              <Pie
                data={stats.donutData}
                cx={134} cy={100}
                innerRadius={62} outerRadius={88}
                paddingAngle={3}
                dataKey="avgFlow"
                isAnimationActive={false}
              >
                {stats.donutData.map((_, i) => (
                  <Cell
                    key={`donut-cell-${i}`}
                    fill={PALETTE[i % PALETTE.length]}
                    stroke="none"
                  />
                ))}
              </Pie>
              <RTooltip content={DonutTooltip} />
            </PieChart>

            {/* Label central via CSS — NO via SVG <text> */}
            <div style={{
              position: "absolute",
              top: 0, left: 0, right: 0, bottom: 0,
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              pointerEvents: "none",
            }}>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 18, fontWeight: 700,
                color: "#0C1E11", lineHeight: 1,
              }}>
                {fmt(donutAvg, 1)}
              </div>
              <div style={{
                fontSize: 9, fontWeight: 700, color: "#90B096",
                textTransform: "uppercase", letterSpacing: 1, marginTop: 4,
              }}>
                SCMH prom
              </div>
            </div>
          </div>

          {/* Leyenda manual */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
            {stats.donutData.map((d, i) => (
              <div key={d.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: "50%",
                    background: PALETTE[i % PALETTE.length], flexShrink: 0,
                  }} />
                  <div style={{ fontSize: 12, color: "#527558", fontWeight: 500 }}>{d.name}</div>
                </div>
                <div style={{ fontFamily: "monospace", fontSize: 11.5, color: "#0C1E11", fontWeight: 600 }}>
                  {fmt(d.avgFlow)}{" "}
                  <span style={{ color: "#90B096", fontWeight: 400, fontSize: 10 }}>({d.pct}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Area chart ────────────────────────────────────────────────────── */}
      <div className="bg-white border border-[#DDE8DE] rounded-2xl
        shadow-[0_1px_4px_rgba(0,20,8,0.07)] overflow-hidden min-w-0">
        <div className="px-5 py-3.5 border-b border-[#DDE8DE] bg-[#EDF7EF]">
          <div className="text-[13px] font-bold text-[#0C1E11]">Tendencia de flujo — período completo</div>
          <div className="text-[11px] text-[#90B096] mt-0.5">FlowRate (SCMH) · muestra reducida</div>
        </div>
        <div className="p-4" style={{ minWidth: 0 }}>
          {/* Usamos un div medido para pasar width fijo al AreaChart */}
          <AreaChartFixed stats={stats} />
        </div>
      </div>

    </div>
  );
}

// ─── AreaChart con ancho calculado via ResizeObserver (no ResponsiveContainer) ─
import { useRef, useEffect, useState } from "react";

function AreaChartFixed({ stats }) {
  const containerRef = useRef(null);
  const [width, setWidth] = useState(500);

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width;
      if (w > 0) setWidth(Math.floor(w));
    });
    ro.observe(containerRef.current);
    // Leer tamaño inicial
    setWidth(Math.floor(containerRef.current.offsetWidth) || 500);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={containerRef} style={{ width: "100%", height: 200 }}>
      <AreaChart
        width={width}
        height={200}
        data={stats.timeSeries}
        margin={{ top: 4, right: 4, left: -18, bottom: 0 }}
      >
        <defs>
          {stats.serials.map((s, i) => (
            <linearGradient key={`lg-${s}`} id={`agrad-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={PALETTE[i % PALETTE.length]} stopOpacity={0.2} />
              <stop offset="95%" stopColor={PALETTE[i % PALETTE.length]} stopOpacity={0}   />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#DDE8DE" vertical={false} />
        <XAxis dataKey="t" hide />
        <YAxis tick={{ fontSize: 10, fill: "#90B096" }} />
        <RTooltip content={AreaTooltip} />
        <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} iconType="circle" iconSize={7} />
        {stats.serials.map((s, i) => (
          <Area
            key={`area-${s}`}
            type="monotone"
            dataKey={s}
            name={s}
            stroke={PALETTE[i % PALETTE.length]}
            strokeWidth={1.8}
            fill={`url(#agrad-${i})`}
            dot={false}
            activeDot={{ r: 3, strokeWidth: 0 }}
            isAnimationActive={false}
          />
        ))}
      </AreaChart>
    </div>
  );
}