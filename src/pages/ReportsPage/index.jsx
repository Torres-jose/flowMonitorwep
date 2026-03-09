import { useEffect, useState, lazy, Suspense } from "react";
import { useReportData }            from "../../hooks/useReportData";
import { exportToCSV, exportToPDF } from "../../utils/reportExport";

const ChartsPanel = lazy(() => import("./ChartsPanel"));

const PAGE_SIZE = 25;

const fmt = (n, d = 3) =>
  n == null ? "—" : Number(n).toLocaleString("es-PA", {
    minimumFractionDigits: d, maximumFractionDigits: d,
  });

const fmtDate = (v) =>
  v ? String(v).slice(0, 16).replace("T", " ") : "—";


function LoadingButton({ onClick, disabled, loading, children, className }) {
  return (
    <button onClick={onClick} disabled={disabled} className={className}>
 
      <svg
        viewBox="0 0 24 24"
        width="14" height="14"
        fill="none"
        style={{
          opacity: loading ? 1 : 0,
          position: loading ? "static" : "absolute",
          flexShrink: 0,
          animation: loading ? "rp-spin 0.7s linear infinite" : "none",
        }}
      >
        <circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.3)" strokeWidth="2.5" />
        <path d="M12 3a9 9 0 0 1 9 9" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      {/* Icono / contenido — siempre presente, oculto cuando loading */}
      <span style={{
        display: "contents",
        opacity: loading ? 0 : 1,
        position: loading ? "absolute" : "static",
      }}>
        {children}
      </span>
    </button>
  );
}

// Íconos SVG 
const IcoSearch = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/>
    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const IcoCSV = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);
const IcoPDF = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
  </svg>
);
const IcoBarChart = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10"/>
    <line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6"  y1="20" x2="6"  y2="14"/>
  </svg>
);


export default function ReportsPage() {
  const {
    rows, meters, loading, error, queried, lastQuery, stats,
    fetchMeters, fetchReport,
    COLS: { FLOW_KEY, DATE_KEY, SERIAL_KEY },
  } = useReportData();

  const [fromDate,   setFromDate]   = useState("2026-01-01");
  const [toDate,     setToDate]     = useState("2026-02-01");
  const [selSerial,  setSelSerial]  = useState("all");
  const [showCharts, setShowCharts] = useState(false);
  const [page,       setPage]       = useState(1);
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => { fetchMeters(); }, [fetchMeters]);
  useEffect(() => { setPage(1); setShowCharts(false); }, [rows]);

  const handleQuery = () => {
    const serials =
      selSerial === "all"
        ? (meters.length ? meters.map((m) => m.SerialNumber) : ["MD24451A", "MD24450A"])
        : [selSerial];
    fetchReport(fromDate, toDate, serials);
  };

  const handleCSV = () => exportToCSV(rows, lastQuery.from, lastQuery.to);
  const handlePDF = async () => {
    setPdfLoading(true);
    try { await exportToPDF(rows, stats, lastQuery); }
    finally { setPdfLoading(false); }
  };

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pageRows   = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const colKeys    = rows.length
    ? Object.keys(rows[0]).filter((k) => k !== "_serial")
    : [];

  const preferredOrder = [SERIAL_KEY, DATE_KEY, FLOW_KEY, "Velocity", "Temperature", "TotalFlowDecimal"];
  const orderedCols = [
    ...preferredOrder.filter((k) => colKeys.includes(k)),
    ...colKeys.filter((k) => !preferredOrder.includes(k)),
  ];

  return (
    <>
      <style>{`
        @keyframes rp-spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="flex flex-col gap-5 min-w-0">

        {/* ══ FILTROS */}
        <div className="bg-white border border-[#DDE8DE] rounded-2xl shadow-[0_1px_4px_rgba(0,20,8,0.07)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#DDE8DE] bg-[#EDF7EF]">
            <div>
              <p className="text-[13.5px] font-bold text-[#0C1E11]">Generador de reportes</p>
              <p className="text-[11px] text-[#90B096] mt-0.5">
                Selecciona rango de fechas y medidor para consultar
              </p>
            </div>
            {queried && (
              <div className="font-mono text-[11px] bg-[rgba(2,122,66,0.09)] text-[#027A42]
                border border-[#BDD4BF] px-3 py-1 rounded-full font-semibold">
                {rows.length.toLocaleString()} registros
              </div>
            )}
          </div>

          <div className="px-5 py-4 flex flex-wrap gap-4 items-end">
            <label className="flex flex-col gap-1.5">
              <p className="text-[10px] font-bold text-[#527558] uppercase tracking-wider">Desde</p>
              <input type="date" value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="h-9 px-3 rounded-[8px] border border-[#DDE8DE] bg-white text-[13px]
                  text-[#0C1E11] font-medium focus:outline-none focus:ring-2
                  focus:ring-[#027A42]/20 focus:border-[#027A42] transition-all"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <p className="text-[10px] font-bold text-[#527558] uppercase tracking-wider">Hasta</p>
              <input type="date" value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="h-9 px-3 rounded-[8px] border border-[#DDE8DE] bg-white text-[13px]
                  text-[#0C1E11] font-medium focus:outline-none focus:ring-2
                  focus:ring-[#027A42]/20 focus:border-[#027A42] transition-all"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <p className="text-[10px] font-bold text-[#527558] uppercase tracking-wider">Medidor</p>
              <select value={selSerial} onChange={(e) => setSelSerial(e.target.value)}
                className="h-9 px-3 rounded-[8px] border border-[#DDE8DE] bg-white text-[13px]
                  text-[#0C1E11] font-medium focus:outline-none focus:ring-2
                  focus:ring-[#027A42]/20 focus:border-[#027A42] transition-all min-w-[170px]">
                <option value="all">Todos los medidores</option>
                {meters.map((m) => (
                  <option key={m.SerialNumber} value={m.SerialNumber}>
                    {m.SerialNumber}{m.Sitio ? ` · ${m.Sitio}` : ""}
                  </option>
                ))}
                {!meters.length && (
                  <>
                    <option value="MD24451A">MD24451A</option>
                    <option value="MD24450A">MD24450A</option>
                  </>
                )}
              </select>
            </label>

            {/* Botón Consultar — estructura fija, no cambia tipo de hijo */}
            <LoadingButton
              onClick={handleQuery}
              disabled={loading}
              loading={loading}
              className="h-9 flex items-center gap-2 px-5 bg-[#027A42] text-white text-[13px]
                font-bold rounded-[8px] hover:bg-[#015C30] active:scale-95 transition-all
                shadow-[0_2px_6px_rgba(2,122,66,0.3)] disabled:opacity-60 disabled:cursor-not-allowed
                relative overflow-hidden"
            >
              <IcoSearch />
              {loading ? "Consultando…" : "Consultar"}
            </LoadingButton>
          </div>
        </div>

        {/* ══ ERROR */}
        {error && (
          <div className="bg-[rgba(217,48,37,0.08)] border border-[rgba(217,48,37,0.2)]
            rounded-xl px-5 py-3.5 text-[13px] text-[#D93025] font-medium">
            ⚠️ {error}
          </div>
        )}

        {/* ══ RESULTADOS */}
        {!loading && queried && rows.length > 0 && stats && (
          <>
            {/* KPI strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {[
                { label: "Flujo promedio", value: fmt(stats.avgFlow),    unit: "SCMH", color: "#027A42" },
                { label: "Flujo máximo",   value: fmt(stats.maxFlow),    unit: "SCMH", color: "#1CB87E" },
                { label: "Flujo mínimo",   value: fmt(stats.minFlow),    unit: "SCMH", color: "#F2B90F" },
                { label: "Temp. promedio", value: fmt(stats.avgTemp, 1), unit: "°C",   color: "#3B82F6" },
                {
                  label: "Consumo neto",
                  value: stats.consumption != null ? fmt(stats.consumption, 2) : "—",
                  unit: "SCM", color: "#8B5CF6",
                },
              ].map(({ label, value, unit, color }) => (
                <div key={label}
                  className="bg-white border border-[#DDE8DE] rounded-2xl p-4 relative overflow-hidden
                    shadow-[0_1px_4px_rgba(0,20,8,0.07)] hover:shadow-[0_4px_14px_rgba(0,20,8,0.09)]
                    hover:-translate-y-px transition-all">
                  <div className="absolute top-0 left-0 right-0 h-[3px] rounded-t-2xl"
                    style={{ background: color }} />
                  <p className="text-[10px] text-[#90B096] font-bold uppercase tracking-wide mt-1 mb-2">
                    {label}
                  </p>
                  <p className="font-mono text-[22px] font-bold leading-none text-[#0C1E11]">{value}</p>
                  <p className="text-[11px] text-[#90B096] mt-1 font-medium">{unit}</p>
                </div>
              ))}
            </div>

            {/* Barra acciones */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <p className="text-[11px] text-[#90B096] font-medium font-mono">
                {lastQuery.serials.join(" · ")} &nbsp;·&nbsp; {lastQuery.from} → {lastQuery.to}
              </p>
              <div className="flex items-center gap-2 flex-wrap">

                {/* Botón Ver análisis — tipo de hijo siempre igual */}
                <button
                  onClick={() => setShowCharts((v) => !v)}
                  className={`flex items-center gap-1.5 h-8 px-3.5 rounded-[8px] text-[12.5px]
                    font-semibold border transition-all ${showCharts
                      ? "bg-[rgba(2,122,66,0.09)] text-[#027A42] border-[#BDD4BF]"
                      : "bg-white text-[#527558] border-[#DDE8DE] hover:bg-[#F4FAF5]"}`}
                >
                  <IcoBarChart />
                  <span>{showCharts ? "Ocultar análisis" : "Ver análisis"}</span>
                </button>

                {/* Botón CSV — tipo de hijo siempre igual */}
                <button
                  onClick={handleCSV}
                  className="flex items-center gap-1.5 h-8 px-3.5 bg-white text-[#527558]
                    text-[12.5px] font-semibold border border-[#DDE8DE] rounded-[8px]
                    hover:bg-[#F4FAF5] hover:text-[#027A42] transition-all"
                >
                  <IcoCSV />
                  <span>Exportar CSV</span>
                </button>

                {/* Botón PDF — estructura fija */}
                <LoadingButton
                  onClick={handlePDF}
                  disabled={pdfLoading}
                  loading={pdfLoading}
                  className="flex items-center gap-1.5 h-8 px-3.5 bg-[#027A42] text-white
                    text-[12.5px] font-bold rounded-[8px] hover:bg-[#015C30] transition-all
                    shadow-[0_1px_4px_rgba(2,122,66,0.3)] disabled:opacity-60 disabled:cursor-not-allowed
                    relative overflow-hidden"
                >
                  <IcoPDF />
                  <span>{pdfLoading ? "Generando…" : "Generar PDF"}</span>
                </LoadingButton>
              </div>
            </div>

            {/* GRÁFICAS — lazy para aislar Recharts del árbol principal */}
            {showCharts && (
              <Suspense fallback={
                <div className="bg-white border border-[#DDE8DE] rounded-2xl p-10
                  flex items-center justify-center gap-3 shadow-sm text-[13px] text-[#90B096]">
                  Cargando gráficas…
                </div>
              }>
                <ChartsPanel
                  key={`${lastQuery.from}-${lastQuery.to}-${lastQuery.serials.join()}`}
                  stats={stats}
                />
              </Suspense>
            )}

            {/* TABLA */}
            <div className="bg-white border border-[#DDE8DE] rounded-2xl
              shadow-[0_1px_4px_rgba(0,20,8,0.07)] overflow-hidden">

              <div className="flex items-center justify-between px-5 py-3.5 border-b
                border-[#DDE8DE] bg-[#EDF7EF] flex-wrap gap-2">
                <div>
                  <p className="text-[13px] font-bold text-[#0C1E11]">Registros del período</p>
                  <p className="text-[11px] text-[#90B096] mt-0.5">
                    {((page - 1) * PAGE_SIZE + 1).toLocaleString()}–
                    {Math.min(page * PAGE_SIZE, rows.length).toLocaleString()} de{" "}
                    {rows.length.toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="w-7 h-7 rounded-[6px] flex items-center justify-center font-bold
                      border border-[#DDE8DE] bg-white text-[#527558] hover:bg-[#F4FAF5]
                      disabled:opacity-35 disabled:cursor-not-allowed transition-all">‹</button>

                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const start = Math.min(totalPages - 4, Math.max(1, page - 2));
                    const p = start + i;
                    return (
                      <button key={p} onClick={() => setPage(p)}
                        className={`w-7 h-7 rounded-[6px] text-[12px] font-semibold border transition-all
                          ${p === page
                            ? "bg-[#027A42] text-white border-[#027A42] shadow-sm"
                            : "bg-white text-[#527558] border-[#DDE8DE] hover:bg-[#F4FAF5]"}`}>
                        {p}
                      </button>
                    );
                  })}

                  <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="w-7 h-7 rounded-[6px] flex items-center justify-center font-bold
                      border border-[#DDE8DE] bg-white text-[#527558] hover:bg-[#F4FAF5]
                      disabled:opacity-35 disabled:cursor-not-allowed transition-all">›</button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-[12.5px]">
                  <thead>
                    <tr className="bg-[#EDF7EF] border-b border-[#DDE8DE]">
                      {orderedCols.map((k) => (
                        <th key={k}
                          className="px-4 py-2.5 text-left text-[10px] font-bold text-[#527558]
                            uppercase tracking-[0.07em] whitespace-nowrap">
                          {k}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pageRows.map((row, ri) => (
                      <tr key={ri}
                        className="border-b border-[#DDE8DE] hover:bg-[#F4FAF5] transition-colors">
                        {orderedCols.map((k) => {
                          const v    = row[k];
                          const isSN = k === SERIAL_KEY;
                          const isDt = k === DATE_KEY;
                          const isN  = typeof v === "number";
                          return (
                            <td key={k}
                              className={`px-4 py-2 ${
                                isSN ? "font-bold text-[#027A42]" :
                                isDt ? "font-mono text-[11px] text-[#527558]" :
                                isN  ? "font-mono font-semibold tabular-nums text-[#2A4830]" :
                                       "text-[#2A4830]"
                              }`}>
                              {v == null
                                ? <p className="text-[#BDD4BF]">—</p>
                                : isDt ? fmtDate(v) : String(v)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* EMPTY */}
        {!loading && queried && rows.length === 0 && !error && (
          <div className="bg-white border border-[#DDE8DE] rounded-2xl p-14
            flex flex-col items-center gap-3 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-[#EDF7EF] flex items-center
              justify-center text-[#027A42]">
              <IcoBarChart />
            </div>
            <p className="text-[14px] font-semibold text-[#527558]">Sin datos en ese rango</p>
            <p className="text-[12px] text-[#90B096] text-center max-w-xs">
              No se encontraron registros entre {lastQuery.from} y {lastQuery.to}.
            </p>
          </div>
        )}

        {/*PLACEHOLDER */}
        {!loading && !queried && (
          <div className="bg-white border border-[#DDE8DE] rounded-2xl p-16
            flex flex-col items-center gap-4 shadow-sm">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center
              shadow-[0_4px_16px_rgba(2,122,66,0.2)]"
              style={{ background: "linear-gradient(135deg, #027A42, #1CB87E)" }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path d="M2 10c2-4 4-6 6-6s4 4 6 4 4-4 6-4"
                  stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
                <path d="M2 16c2-4 4-6 6-6s4 4 6 4 4-4 6-4"
                  stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <div className="text-center">
              <p className="text-[16px] font-bold text-[#0C1E11] mb-1">Reportes de flujo</p>
              <p className="text-[13px] text-[#90B096] max-w-sm">
                Selecciona un rango de fechas y presiona{" "}
                <b className="text-[#027A42]">Consultar</b>{" "}
                para visualizar, analizar y exportar los datos del flujómetro.
              </p>
            </div>
          </div>
        )}

      </div>
    </>
  );
}