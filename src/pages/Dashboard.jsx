// src/pages/Dashboard.jsx
import { useEffect, useState } from "react";
import Layout from "../layout/Layout";
import socket from "../services/socket";
import { getMeterColor } from "../constants/theme";
import RealTimeChart from "../components/RealTimeChart";
import SummaryStrip  from "../components/SummaryStrip";
import MeterCard     from "../components/MeterCard";
import "../styles/layout.css";

export default function Dashboard({ activePage, onNavigate }) {
  const [meters, setMeters] = useState({});   // { SerialNumber: meterData }
  const [sparks, setSparks] = useState({});   // { SerialNumber: [{v}] }

  useEffect(() => {
    console.log("📡 Dashboard: Escuchando socket...");

    const handler = (data) => {
      console.log("📊 Dashboard recibió:", data);
      
      // Soporta objeto único y array
      const list = Array.isArray(data) ? data : [data];
      
      list.forEach((item) => {
        if (!item?.SerialNumber) return;
        
        setMeters((prev) => ({ 
          ...prev, 
          [item.SerialNumber]: item 
        }));
        
        setSparks((prev) => {
          const arr = [...(prev[item.SerialNumber] || []), { v: Number(item.FlowRate) }].slice(-30);
          return { ...prev, [item.SerialNumber]: arr };
        });
      });
    };

    socket.on("realtime", handler);
    
    return () => {
      console.log("🔌 Dashboard desconectando");
      socket.off("realtime", handler);
    };
  }, []);

  const meterList = Object.values(meters);
  console.log("🏠 Dashboard state:", { meterCount: meterList.length });

  return (

    
    <Layout
      title="Dashboard"
      breadcrumb="Monitoreo principal"
      activePage={activePage}
      onNavigate={onNavigate}
    >

      {/* Summary Strip */}
      <SummaryStrip meters={meters} />

      {/* Gráfica + cards */}
      <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>

        {/* Columna izquierda: gráfica */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <RealTimeChart />
        </div>

        {/* Columna derecha: cards */}
        <div style={{
          width: 270, 
          minWidth: 270,
          display: "flex", 
          flexDirection: "column", 
          gap: 14,
        }}>
          {meterList.length === 0 ? (
            <div style={{
              background: "var(--bg-card)", 
              border: "1px solid var(--border)",
              borderRadius: "var(--r-xl)", 
              padding: "36px 18px",
              textAlign: "center", 
              boxShadow: "var(--shadow-sm)",
            }}>
              <div style={{ fontSize: 24, marginBottom: 8, opacity: 0.2 }}>📡</div>
              <p style={{ fontSize: 12, color: "var(--text-4)", fontWeight: 500 }}>
                Conectando con los medidores...
              </p>
            </div>
          ) : (
            meterList.map((meter, i) => (
              <MeterCard
                key={meter.SerialNumber}
                meter={meter}
                color={getMeterColor(i)}
                sparkData={sparks[meter.SerialNumber] || []}
              />
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}