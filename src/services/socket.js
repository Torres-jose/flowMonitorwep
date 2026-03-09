
import { io } from "socket.io-client";

// Creado UNA SOLA VEZ cuando se importa el módulo
const _raw = io("http://192.168.10.90:3000", {
  transports:           ["websocket"],
  reconnection:         true,
  reconnectionAttempts: Infinity,
  reconnectionDelay:    2000,
  autoConnect:          true,
});

// Bus de listeners propio (evita manipular _raw.listeners directamente)
const _bus = {};

function _emit(event, data) {
  (_bus[event] || []).forEach((fn) => { try { fn(data); } catch (_) {} });
}

// Normaliza ambos eventos del servidor → "realtime"
_raw.on("realtime",  (d) => _emit("realtime",  d));
_raw.on("flow-data", (d) => _emit("realtime",  d));

// Reenvía eventos de conexión al bus propio
_raw.on("connect",       () => _emit("connect",       null));
_raw.on("disconnect",    () => _emit("disconnect",    null));
_raw.on("connect_error", (e) => _emit("connect_error", e));

_raw.on("connect",    () => console.log("Socket conectado:", _raw.id));
_raw.on("disconnect", () => console.log("Socket desconectado"));

// API pública
const socket = {
  /** Registra listener. No duplica si ya existe. */
  on(event, fn) {
    if (!_bus[event]) _bus[event] = [];
    if (!_bus[event].includes(fn)) _bus[event].push(fn);
    return socket;
  },
  /** Elimina solo ESA función, no todos los listeners del evento. */
  off(event, fn) {
    if (_bus[event]) _bus[event] = _bus[event].filter((f) => f !== fn);
    return socket;
  },
  get connected() { return _raw.connected; },
  get id()        { return _raw.id;        },
};

export default socket;