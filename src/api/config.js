// Single place for the server address (LAN server).
export const BASE_URL = 'http://192.168.1.35:3001';
// export const BASE_URL = 'https://app.neogenana.com/api';

// How long one request may take before the server counts as unreachable. After a failure the app
// stops waiting for it (see `offline/network.js`) and checks again with a short probe.
export const REQUEST_TIMEOUT_MS = 12000;
export const PROBE_TIMEOUT_MS = 4000;
