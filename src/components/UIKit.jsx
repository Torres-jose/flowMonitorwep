
/** Encabezado de sección con título, descripción y slot de acciones */
export function PageHeader({ title, description, children }) {
  return (
    <div style={{
      display: "flex", alignItems: "flex-start",
      justifyContent: "space-between", marginBottom: 20, gap: 16,
    }}>
      <div>
        <div style={{ fontSize: 15, fontWeight: 700, color: "#f1f5f9" }}>{title}</div>
        {description && (
          <div style={{ fontSize: 12, color: "#475569", marginTop: 3 }}>{description}</div>
        )}
      </div>
      {children && <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{children}</div>}
    </div>
  );
}

/** Spinner de carga centrado */
export function LoadingState({ message = "Cargando datos..." }) {
  return (
    <div style={{ textAlign: "center", padding: "60px 20px", color: "#475569" }}>
      <div style={{
        width: 32, height: 32, border: "3px solid #1f2f47",
        borderTop: "3px solid #2563eb", borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
        margin: "0 auto 16px",
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <p style={{ fontSize: 13 }}>{message}</p>
    </div>
  );
}

/** Estado de error */
export function ErrorState({ error, onRetry }) {
  return (
    <div style={{ textAlign: "center", padding: "60px 20px" }}>
      <div style={{ fontSize: 32, marginBottom: 12 }}>⚠️</div>
      <div style={{ fontSize: 14, color: "#ef4444", marginBottom: 8 }}>{error}</div>
      {onRetry && (
        <button onClick={onRetry} style={{
          background: "#1f2f47", border: "1px solid #2a3f60",
          color: "#94a3b8", padding: "7px 16px", borderRadius: 6,
          cursor: "pointer", fontSize: 13, fontFamily: "inherit",
        }}>
          Reintentar
        </button>
      )}
    </div>
  );
}

/** Estado vacío */
export function EmptyState({ icon = "📭", message = "Sin datos" }) {
  return (
    <div style={{ textAlign: "center", padding: "60px 20px", color: "#334155" }}>
      <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.4 }}>{icon}</div>
      <p style={{ fontSize: 13, color: "#475569" }}>{message}</p>
    </div>
  );
}

/** Select estilizado */
export function Select({ label, value, onChange, options, placeholder = "Seleccionar..." }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {label && (
        <label style={{ fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>
          {label}
        </label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          background: "#0b1220", border: "1px solid #1f2f47", borderRadius: 6,
          color: value ? "#f1f5f9" : "#475569", padding: "7px 12px",
          fontSize: 13, cursor: "pointer", fontFamily: "inherit",
          outline: "none", minWidth: 160,
        }}
      >
        <option value="" disabled>{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

/** Input de fecha estilizado */
export function DateInput({ label, value, onChange, min, max }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {label && (
        <label style={{ fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>
          {label}
        </label>
      )}
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        max={max}
        style={{
          background: "#0b1220", border: "1px solid #1f2f47", borderRadius: 6,
          color: "#f1f5f9", padding: "7px 12px", fontSize: 13,
          fontFamily: "inherit", outline: "none",
          colorScheme: "dark",
        }}
      />
    </div>
  );
}

/** Botón genérico */
export function Button({ children, onClick, variant = "secondary", disabled = false, icon }) {
  const variants = {
    primary:   { bg: "#2563eb", border: "#2563eb",     color: "#fff" },
    secondary: { bg: "#1a2540", border: "#1f2f47",     color: "#94a3b8" },
    danger:    { bg: "rgba(239,68,68,0.1)", border: "#dc2626", color: "#ef4444" },
    success:   { bg: "rgba(34,197,94,0.1)", border: "#16a34a", color: "#22c55e" },
  };
  const v = variants[variant] || variants.secondary;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: v.bg, border: `1px solid ${v.border}`, color: v.color,
        padding: "7px 16px", borderRadius: 6, cursor: disabled ? "not-allowed" : "pointer",
        fontSize: 13, fontWeight: 500, fontFamily: "inherit",
        display: "flex", alignItems: "center", gap: 7,
        opacity: disabled ? 0.5 : 1, transition: "opacity 0.15s",
        whiteSpace: "nowrap",
      }}
    >
      {icon && <span>{icon}</span>}
      {children}
    </button>
  );
}

/** Chip de estadística inline */
export function StatChip({ label, value, color = "#94a3b8" }) {
  return (
    <div style={{
      background: "#0b1220", border: "1px solid #1f2f47",
      borderRadius: 6, padding: "8px 14px", textAlign: "center",
    }}>
      <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontSize: 20, fontWeight: 800, color, fontVariantNumeric: "tabular-nums" }}>
        {value}
      </div>
    </div>
  );
}