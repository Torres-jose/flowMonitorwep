// src/App.jsx
import { useState } from "react";
import { ConnectionProvider } from "./context/ConnectionProvider";
import Dashboard from "./pages/Dashboard";
import AnalysisPage from "./pages/AnalysisPage";
import ReportsPage from "./pages/ReportsPage";
import Layout from "./layout/Layout"; //

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard activePage={activePage} onNavigate={setActivePage} />;

      case "analysis":
        return (
          <Layout
            title="Análisis"
            breadcrumb="Gráficas · Consumo · Calor"
            activePage={activePage}
            onNavigate={setActivePage}
          >
            <AnalysisPage /> {
              
            }
          </Layout>
        );

      case "reports":
        return (
          <Layout
            title="Reportes"
            breadcrumb="Análisis · Exportar"
            activePage={activePage}
            onNavigate={setActivePage}
          >
            <ReportsPage />
          </Layout>
        );

      default:
        return <Dashboard activePage={activePage} onNavigate={setActivePage} />;
    }
  };

  return <ConnectionProvider>{renderPage()}</ConnectionProvider>;
}
