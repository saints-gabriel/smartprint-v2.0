// URL do backend (comandas). Se vazia, o app usa o adaptador local (localStorage).
export const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

// URL do ESP32 (ponte WiFi -> Bluetooth -> impressora).
export const ESP32_URL = (import.meta.env.VITE_ESP32_URL ?? "http://smartprint.local").replace(/\/$/, "");

// Taxa de serviço aplicada no fechamento da conta (10%).
export const TAXA_SERVICO = 0.1;

// Intervalo de verificação do status da impressora (ms).
export const INTERVALO_STATUS_IMPRESSORA = 10000;
