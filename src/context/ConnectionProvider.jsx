// src/context/ConnectionProvider.jsx - MEJORADO
import { useEffect, useState } from "react";
import socket from "../services/socket";
import { ConnectionContext } from "./ConnectionContext";
import { checkBackendConnection } from "../services/api";

export function ConnectionProvider({ children }) {
  const [socketOnline, setSocketOnline] = useState(socket.connected);
  const [backendOnline, setBackendOnline] = useState(true);
  const [checkingBackend, setCheckingBackend] = useState(false);

  // Verificar conexión al backend cada 30 segundos
  useEffect(() => {
    const checkBackend = async () => {
      setCheckingBackend(true);
      try {
        const isConnected = await checkBackendConnection();
        setBackendOnline(isConnected);
      } catch (error) {
        setBackendOnline(false);
      } finally {
        setCheckingBackend(false);
      }
    };

    checkBackend(); // Primera verificación
    const interval = setInterval(checkBackend, 30000); // Cada 30s
    
    return () => clearInterval(interval);
  }, []);

  // Estado del socket
  useEffect(() => {
    const onConnect = () => setSocketOnline(true);
    const onDisconnect = () => setSocketOnline(false);

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    
    setSocketOnline(socket.connected);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, []);

  // Estado combinado: online si ambos están conectados
  const isOnline = backendOnline && socketOnline;
  
  // Para debugging
  const connectionState = {
    backend: backendOnline ? "ONLINE" : "OFFLINE",
    socket: socketOnline ? "ONLINE" : "OFFLINE",
    overall: isOnline ? "ONLINE" : "OFFLINE"
  };
  
  console.log("🔌 Estado conexión:", connectionState);

  return (
    <ConnectionContext.Provider value={{ 
      isOnline,
      backendOnline,
      socketOnline,
      checkingBackend
    }}>
      {children}
    </ConnectionContext.Provider>
  );
}