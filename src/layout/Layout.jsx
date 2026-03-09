
import Sidebar from "./Sidebar";
import Header  from "./Header";
import "../styles/layout.css";

export default function Layout({ children, title, breadcrumb, activePage, onNavigate }) {
  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onNavigate={onNavigate} />

      {/*
        minWidth: 0  ← FIX ESENCIAL
        Sin esto, el flex child puede ser más ancho que su contenedor,
        Recharts recibe width negativo y la app se rompe.
          */}
    <div className="main" style={{ minWidth: 0, minHeight: 0 }}>
      <Header title={title} breadcrumb={breadcrumb} />
      <div className="content" style={{ minWidth: 0, minHeight: 0, overflow: 'auto' }}>
        {children}
      </div>
    </div>
        </div>
  );
}