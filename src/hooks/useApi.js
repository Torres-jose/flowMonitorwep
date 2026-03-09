
import { useState, useEffect, useCallback, useRef } from "react";

export function useApi(apiFn, deps = [], { poll = 0, skip = false } = {}) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(!skip);
  const [error,   setError]   = useState(null);

  const pollRef    = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // refresh manual — activa loading y muestra error si falla
  const refresh = useCallback(async () => {
    if (skip || !mountedRef.current) return;
    setLoading(true);
    setError(null);
    try {
      const result = await apiFn();
      if (mountedRef.current) setData(result);
    } catch (err) {
      if (mountedRef.current) setError(err.message || "Error desconocido");
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  // poll silencioso — no toca loading ni error
  const silentPoll = useCallback(async () => {
    if (skip || !mountedRef.current) return;
    try {
      const result = await apiFn();
      if (mountedRef.current) setData(result);
    } catch (_) { /* silencioso */ }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    refresh(); // carga inicial con loading

    if (poll > 0) {
      pollRef.current = setInterval(silentPoll, poll);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [refresh, silentPoll, poll]);

  return { data, loading, error, refresh };
}