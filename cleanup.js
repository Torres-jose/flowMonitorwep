// cleanup.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filesToDelete = [
  'src/pages/AnalysisPage.jsx',
  'src/pages/ConsumptionPage.jsx',
  'src/pages/RecordsPage.jsx',
  'src/pages/ ReportsPage.jsx',
  'src/pages/ReportsPage.jsx.bak',
  'src/components/ChartErrorBoundary.jsx',
  'src/components/CompactTable.jsx',
  'src/components/LiveMeterStack.jsx',
  'src/components/MeterStatusStack.jsx',
  'src/components/SafeChart.jsx',
];

console.log('🧹 Limpiando archivos no necesarios...');

filesToDelete.forEach(file => {
  const fullPath = path.join(__dirname, file);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
    console.log(`✅ Eliminado: ${file}`);
  } else {
    console.log(`⚠️ No encontrado: ${file}`);
  }
});

console.log('✨ Limpieza completada');