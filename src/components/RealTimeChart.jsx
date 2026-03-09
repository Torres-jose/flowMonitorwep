// src/components/RealTimeChart.jsx - VERSIÓN REPARADA
import { useState, useEffect, useRef } from "react";
import {
  AreaChart, Area,
  LineChart, Line,
  BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid,
  Legend,
} from "recharts";
import socket from "../services/socket";
import { getMeterColor } from "../constants/theme";
import "../styles/layout.css";

const MAX_POINTS = 40;
const CHART_H = 270;

// Hook personalizado para medir el contenedor
function useContainerWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!ref.current) return;

    const measure = () => {
      if (ref.current) {
        const w = ref.current.getBoundingClientRect().width;
        if (w > 0 && w !== width) {
          setWidth(w);
        }
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [width]);

  return [ref, width];
}

// Tooltip personalizado
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  
  return (
    <div style={{
      background: "#fff",
      border: "1px solid #DDE8DE",
      borderRadius: 10,
      padding: "9px 13px",
      fontSize: 12,
      boxShadow: "0 4px 14px rgba(0,20,8,0.10)"
    }}>
      <div style={{ 
        color: "#90B096", 
        marginBottom: 5, 
        fontSize: 10, 
        fontWeight: 700 
      }}>
        {label}
      </div>
      {payload.map(p => (
        <div key={p.name} style={{ 
          color: p.color, 
          fontFamily: "JetBrains Mono,monospace", 
          fontWeight: 700, 
          marginBottom: 2 
        }}>
          {p.name}: {Number(p.value).toFixed(2)} SCMH
        </div>
      ))}
    </div>
  );
}

export default function RealTimeChart() {
  const [chartData, setChartData] = useState([]);
  const [meterKeys, setMeterKeys] = useState([]);
  const [chartType, setChartType] = useState("area");
  const [ref, width] = useContainerWidth();

  // ✅ FIX: La función dot estaba fuera del componente, ahora está dentro
  // Escuchar datos del socket
  useEffect(() => {
    console.log("📡 RealTimeChart: Conectando al socket...");

    const handler = (payload) => {
      console.log("📊 Datos recibidos:", payload);
      
      const list = Array.isArray(payload) ? payload : [payload];
      
      list.forEach(item => {
        if (!item?.SerialNumber) return;

        const time = new Date(item.RegisterDate).toLocaleTimeString("es-PA", {
          hour: "2-digit", 
          minute: "2-digit", 
          second: "2-digit",
        });

        const flowValue = Number(item.FlowRate).toFixed(2);

        // Actualizar lista de medidores
        setMeterKeys(prev => {
          if (!prev.includes(item.SerialNumber)) {
            console.log("🆕 Nuevo medidor:", item.SerialNumber);
            return [...prev, item.SerialNumber];
          }
          return prev;
        });

        // Actualizar datos del chart
        setChartData(prev => {
          const last = prev[prev.length - 1];
          
          // Si es el mismo tiempo, actualizar el último registro
          if (last?.time === time) {
            const newLast = { ...last, [item.SerialNumber]: flowValue };
            return [...prev.slice(0, -1), newLast];
          }
          
          // Si es nuevo tiempo, agregar nuevo registro
          const newEntry = { time, [item.SerialNumber]: flowValue };
          const newData = [...prev, newEntry].slice(-MAX_POINTS);
          return newData;
        });
      });
    };

    socket.on("realtime", handler);
    
    return () => {
      socket.off("realtime", handler);
    };
  }, []);

  // Mostrar loading si no hay ancho
  if (!width || width <= 0) {
    return (
      <div className="panel">
        <div className="panel-header">
          <div>
            <div className="panel-title">Flujo en Tiempo Real</div>
            <div className="panel-sub">Conectando...</div>
          </div>
        </div>
        <div className="panel-body">
          <div 
            ref={ref} 
            style={{ 
              width: "100%", 
              height: CHART_H, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}
          >
            <span style={{ color: 'var(--text-4)' }}>Inicializando gráfica...</span>
          </div>
        </div>
      </div>
    );
  }

  // Mostrar mensaje si no hay datos
  if (chartData.length === 0) {
    return (
      <div className="panel">
        <div className="panel-header">
          <div>
            <div className="panel-title">Flujo en Tiempo Real</div>
            <div className="panel-sub">Esperando datos del servidor...</div>
          </div>
        </div>
        <div className="panel-body">
          <div 
            ref={ref} 
            style={{ 
              width: "100%", 
              height: CHART_H, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}
          >
            <span style={{ color: 'var(--text-4)' }}>Esperando datos...</span>
          </div>
        </div>
      </div>
    );
  }

  // Props comunes para los charts
  const commonProps = {
    width,
    height: CHART_H,
    data: chartData,
    margin: { top: 16, right: 18, bottom: 4, left: 0 },
  };

  const axisProps = {
    stroke: "transparent",
    tick: { 
      fill: "#90B096", 
      fontSize: 10.5, 
      fontFamily: "JetBrains Mono,monospace" 
    },
  };

  const gridProps = {
    strokeDasharray: "4 4",
    stroke: "#E8F0E9",
    vertical: false,
  };

  // Renderizar según el tipo seleccionado
  const renderChart = () => {
    switch (chartType) {
      case "bar":
        return (
          <BarChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis 
              dataKey="time" 
              {...axisProps} 
              interval="preserveStartEnd"
              padding={{ left: 20, right: 20 }}
            />
            <YAxis 
              {...axisProps} 
              domain={[0, "auto"]} 
              tickCount={5}
              padding={{ top: 20, bottom: 20 }}
            />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8, color: "#527558" }} />
            {meterKeys.map((key, i) => (
              <Bar 
                key={key} 
                dataKey={key} 
                fill={getMeterColor(i)} 
                radius={[6, 6, 0, 0]} 
                maxBarSize={32} 
              />
            ))}
          </BarChart>
        );

      case "line":
        return (
          <LineChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis 
              dataKey="time" 
              {...axisProps} 
              interval="preserveStartEnd"
              padding={{ left: 20, right: 20 }}
            />
            <YAxis 
              {...axisProps} 
              domain={[0, "auto"]} 
              tickCount={5}
              padding={{ top: 20, bottom: 20 }}
            />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8, color: "#527558" }} />
            {meterKeys.map((key, i) => {
              const color = getMeterColor(i);
              return (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={color}
                  strokeWidth={2.5}
                  dot={(props) => {
                    const { cx, cy, index } = props;
                    
                    // Mostrar bolitas solo al inicio y al final
                    if (index === 0 || index === chartData.length - 1) {
                      return (
                        <circle
                          key={`${key}-dot-${index}`}
                          cx={cx}
                          cy={cy}
                          r={6}
                          fill={color}
                          stroke="#fff"
                          strokeWidth={2.5}
                        />
                      );
                    }
                    return null;
                  }}
                  activeDot={{ r: 8, stroke: "#fff", strokeWidth: 2.5 }}
                  connectNulls
                />
              );
            })}
          </LineChart>
        );

      default: // area
        return (
          <AreaChart {...commonProps}>
            <defs>
              {meterKeys.map((key, i) => {
                const c = getMeterColor(i);
                return (
                  <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={c} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={c} stopOpacity={0} />
                  </linearGradient>
                );
              })}
            </defs>
            <CartesianGrid {...gridProps} />
            <XAxis 
              dataKey="time" 
              {...axisProps} 
              interval="preserveStartEnd"
              padding={{ left: 20, right: 20 }}
            />
            <YAxis 
              {...axisProps} 
              domain={[0, "auto"]} 
              tickCount={5}
              padding={{ top: 20, bottom: 20 }}
            />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8, color: "#527558" }} />
            {meterKeys.map((key, i) => {
              const color = getMeterColor(i);
              return (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={color}
                  strokeWidth={2.5}
                  fill={`url(#grad-${key})`}
                  dot={(props) => {
                    const { cx, cy, index } = props;
                    
                    // ✅ FIX: Agregada key única al círculo
                    if (index === 0 || index === chartData.length - 1) {
                      return (
                        <circle
                          key={`${key}-dot-${index}`} // ← KEY ÚNICA
                          cx={cx}
                          cy={cy}
                          r={6}
                          fill={color}
                          stroke="#fff"
                          strokeWidth={2.5}
                        />
                      );
                    }
                    return null;
                  }}
                  activeDot={{ r: 8, stroke: "#fff", strokeWidth: 2.5 }}
                  connectNulls
                />
              );
            })}
          </AreaChart>
        );
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <div className="panel-title">Flujo en Tiempo Real</div>
          <div className="panel-sub">
            {meterKeys.length} medidor{ meterKeys.length !== 1 ? 'es' : '' } · 
            Últimos {chartData.length} registros
          </div>
        </div>
        <div className="toggle-group">
          <button 
            className={`toggle-btn ${chartType === "area" ? "active" : ""}`} 
            onClick={() => setChartType("area")}
          >
            Área
          </button>
          <button 
            className={`toggle-btn ${chartType === "line" ? "active" : ""}`} 
            onClick={() => setChartType("line")}
          >
            Línea
          </button>
          <button 
            className={`toggle-btn ${chartType === "bar" ? "active" : ""}`} 
            onClick={() => setChartType("bar")}
          >
            Barra
          </button>
        </div>
      </div>

      <div className="panel-body" style={{ overflow: "hidden" }}>
        <div ref={ref} style={{ width: "100%", height: CHART_H }}>
          {renderChart()}
        </div>
      </div>
    </div>
  );
}