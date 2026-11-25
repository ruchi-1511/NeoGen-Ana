import NetInfo from '@react-native-community/netinfo';

import { BASE_URL, PROBE_TIMEOUT_MS } from '../api/config';

// "Online" means two things at once: the phone reports a connection, and the server answered the
// last time we asked. Wifi can be up while the server is not (hospital network down, server
// restarting); one failed request marks the server unreachable so the next calls skip the long
// wait and use the phone's copy at once, until `probeServer` sees it answer again.
// It starts as "online" so the first request is always tried.
let connected = true;
let serverReachable = true;
const listeners = new Set();
let stop = null;

const effective = () => connected && serverReachable;

const emitIfChanged = before => {
  const after = effective();
  if (after !== before) listeners.forEach(fn => fn(after));
};

const apply = state => {
  const before = effective();
  connected = state.isConnected !== false && state.isInternetReachable !== false;
  emitIfChanged(before);
};

/** The API client calls this: false after a request could not reach the server, true after any answer. */
export const setServerReachable = value => {
  if (value === serverReachable) return;
  const before = effective();
  serverReachable = value;
  emitIfChanged(before);
};

/** A quick check that the server answers (any HTTP answer counts). Marks it reachable when it does. */
export const probeServer = async () => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  try {
    await fetch(BASE_URL, { method: 'GET', signal: controller.signal });
    setServerReachable(true);
    return true;
  } catch (e) {
    return false;
  } finally {
    clearTimeout(timer);
  }
};

/** Starts watching the connection (once). */
export const startNetworkWatch = () => {
  if (stop) return;
  stop = NetInfo.addEventListener(apply);
  NetInfo.fetch().then(apply).catch(() => {});
};

export const isOnline = () => effective();

/** Calls `fn(isOnline)` whenever the connection changes; returns the unsubscribe function. */
export const onNetworkChange = fn => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** Used by tests. */
export const setOnlineForTest = value => {
  connected = value;
  serverReachable = true;
  listeners.forEach(fn => fn(effective()));
};
