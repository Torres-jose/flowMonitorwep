// src/hooks/useChartSize.js
import { useRef, useState, useEffect } from "react";

export function useChartSize() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!ref.current) return;

    // Usar requestAnimationFrame para asegurar layout completo
    let rafId;
    const measure = () => {
      if (!ref.current) return;
      const w = ref.current.getBoundingClientRect().width;
      // Solo actualizar si cambia significativamente
      if (Math.abs(w - width) > 1) {
        setWidth(Math.floor(w));
      }
    };

    // Medir después de layout
    rafId = requestAnimationFrame(measure);

    const observer = new ResizeObserver(() => {
      rafId = requestAnimationFrame(measure);
    });
    
    observer.observe(ref.current);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [width]); // Dependencia en width para evitar loops

  return [ref, width];
}