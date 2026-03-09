// src/utils/reportExport.js
// Utilidades de exportación aisladas del componente (SRP).
// No importa React — solo lógica pura de generación de archivos.

// ─── CSV ──────────────────────────────────────────────────────────────────────
/**
 * Descarga los datos como archivo .csv
 * @param {Object[]} rows    Array de objetos (filas)
 * @param {string}   from    Fecha inicio (para nombre de archivo)
 * @param {string}   to      Fecha fin
 */
export function exportToCSV(rows, from, to) {
  if (!rows.length) return;

  const cols   = Object.keys(rows[0]);
  const header = cols.join(",");
  const body   = rows
    .map((r) =>
      cols.map((k) => {
        const v = r[k] ?? "";
        // Escapar comas y comillas
        const s = String(v);
        return s.includes(",") || s.includes('"') || s.includes("\n")
          ? `"${s.replace(/"/g, '""')}"`
          : s;
      }).join(",")
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + header + "\n" + body], {
    type: "text/csv;charset=utf-8;",
  });
  const url  = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href     = url;
  link.download = `reporte_flujo_${from}_${to}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// ─── PDF ──────────────────────────────────────────────────────────────────────
const BRAND_RGB   = [2,  122, 66];
const BRAND_L_RGB = [28, 184, 126];
const SUBTLE_RGB  = [237, 247, 239];
const TEXT1_RGB   = [12,  30,  17];
const TEXT3_RGB   = [82,  117, 88];
const TEXT4_RGB   = [144, 176, 150];
const BORDER_RGB  = [221, 232, 222];

/**
 * Genera y descarga el informe en PDF.
 * @param {Object[]}  rows       Filas completas
 * @param {Object}    stats      Estadísticas del hook useReportData
 * @param {Object}    lastQuery  { from, to, serials }
 */
export async function exportToPDF(rows, stats, lastQuery) {
  if (!rows.length) return;

  const { default: jsPDF }     = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");

  const { from, to, serials } = lastQuery;
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const W = 297; // ancho A4 landscape

  // ── 1. Portada ──────────────────────────────────────────────────────────
  // Fondo verde degradado (simulado con dos rectángulos)
  doc.setFillColor(...BRAND_RGB);
  doc.rect(0, 0, W, 45, "F");
  doc.setFillColor(...BRAND_L_RGB);
  doc.rect(W - 80, 0, 80, 45, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("Flow Monitor — Informe de Flujo", 14, 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Período:  ${from}  →  ${to}`, 14, 29);
  doc.text(`Medidores: ${serials.join(", ")}`, 14, 36);
  doc.text(
    `Generado: ${new Date().toLocaleString("es-PA")}   ·   ${rows.length.toLocaleString()} registros`,
    14, 42
  );

  // ── 2. KPIs ─────────────────────────────────────────────────────────────
  doc.setTextColor(...TEXT1_RGB);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Resumen estadístico", 14, 58);

  const kpiData = [
    ["Flujo promedio",       `${stats.avgFlow} SCMH`],
    ["Flujo máximo",         `${stats.maxFlow} SCMH`],
    ["Flujo mínimo",         `${stats.minFlow} SCMH`],
    ["Temperatura promedio", `${stats.avgTemp} °C`],
    ...(stats.consumption != null
      ? [["Consumo neto del período", `${stats.consumption} SCM`]]
      : []),
    ["Total de lecturas",    stats.totalRows.toLocaleString()],
  ];

  kpiData.forEach(([label, value], i) => {
    const y = 66 + i * 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...TEXT3_RGB);
    doc.text(label + ":", 14, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...TEXT1_RGB);
    doc.text(value, 72, y);
  });

  // ── 3. Distribución por medidor ──────────────────────────────────────────
  if (stats.donutData?.length) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...TEXT1_RGB);
    doc.text("Distribución por medidor", 150, 58);

    stats.donutData.forEach((d, i) => {
      const y = 66 + i * 7;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...TEXT3_RGB);
      doc.text(d.name + ":", 150, y);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...TEXT1_RGB);
      doc.text(
        `Avg: ${d.avgFlow} SCMH   (${d.pct}%)   ${d.count.toLocaleString()} lecturas`,
        185, y
      );
    });
  }

  // ── 4. Línea separadora ──────────────────────────────────────────────────
  doc.setDrawColor(...BORDER_RGB);
  doc.setLineWidth(0.3);
  const separatorY = 58 + kpiData.length * 7 + 6;
  doc.line(14, separatorY, W - 14, separatorY);

  // ── 5. Tabla de datos ────────────────────────────────────────────────────
  // Columnas visibles (excluye _serial ya que es artificial)
  const allCols  = Object.keys(rows[0]).filter((k) => k !== "_serial");
  // En landscape A4 caben cómodamente ~8 columnas con font 7
  const visCols  = allCols.slice(0, 8);
  const tableRows = rows.slice(0, 3000).map((r) =>
    visCols.map((k) => {
      const v = r[k];
      if (v == null) return "—";
      if (typeof v === "number") return v.toLocaleString("es-PA", { maximumFractionDigits: 4 });
      // Fecha: recorta a "YYYY-MM-DD HH:MM"
      if (typeof v === "string" && v.match(/^\d{4}-\d{2}-\d{2}T/))
        return v.slice(0, 16).replace("T", " ");
      return String(v);
    })
  );

  autoTable(doc, {
    startY:      separatorY + 4,
    head:        [visCols],
    body:        tableRows,
    styles:      { fontSize: 7, cellPadding: [2, 3], font: "helvetica" },
    headStyles:  {
      fillColor:  BRAND_RGB,
      textColor:  [255, 255, 255],
      fontStyle:  "bold",
      fontSize:   7.5,
    },
    alternateRowStyles: { fillColor: SUBTLE_RGB },
    rowStyles:   { textColor: TEXT1_RGB },
    columnStyles: visCols.reduce((acc, k, i) => {
      // Columnas numéricas alineadas a la derecha
      if (["FlowRate","Velocity","Temperature","TotalFlowDecimal"].includes(k))
        acc[i] = { halign: "right", font: "courier" };
      return acc;
    }, {}),
    margin: { left: 14, right: 14 },
    didDrawPage: (data) => {
      // Pie de página
      const pageCount = doc.internal.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(...TEXT4_RGB);
      doc.text(
        `Flow Monitor · ${from} – ${to} · Página ${data.pageNumber} de ${pageCount}`,
        14,
        doc.internal.pageSize.height - 8
      );
    },
  });

  doc.save(`reporte_flujo_${from}_${to}.pdf`);
}