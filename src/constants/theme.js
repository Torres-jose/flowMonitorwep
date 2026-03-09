// constants/theme.js  ─  Flow Monitor AOSA
export const METER_PALETTE = [
  "#027A42",
  "#F2B90F",
  "#1CB87E",
  "#D98E04",
  "#015C30",
  "#F2CC0F",
];

export function getMeterColor(index) {
  return METER_PALETTE[index % METER_PALETTE.length];
}

export const OFFLINE_THRESHOLD_MS = 15_000;  // 15s — ajustar según frecuencia real del MQTT