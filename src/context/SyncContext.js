import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { isOnline, onNetworkChange, probeServer, startNetworkWatch } from '../offline/network';
import { listItems, subscribeOutbox } from '../offline/outbox';
import { getLastSync } from '../offline/cache';
import { runSync, resolveConflict, prefetchOpenCases } from '../offline/sync';
import { countLabel } from '../utils/names';

const RETRY_MS = 45 * 1000;
const PROBE_MS = 10 * 1000;
const QUEUED_TOAST_GAP_MS = 8000;

const SyncContext = createContext({
  online: true,
  syncing: false,
  items: [],
  pending: 0,
  failed: 0,
  conflicts: 0,
  lastSync: 0,
  syncNow: async () => {},
  retryFailed: async () => {},
  resolve: async () => ({ ok: true }),
  prefetch: async () => {},
});

/**
 * Offline state for the whole app: is the phone online, what waits in the outbox, when it last synced.
 * It also decides when to send: at sign-in, when the connection returns, when the app comes back to
 * the front, after a change that could not be sent, and every 45 seconds while something waits.
 */
export function SyncProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [online, setOnline] = useState(isOnline());
  const [syncing, setSyncing] = useState(false);
  const [items, setItems] = useState([]);
  const [lastSync, setLastSync] = useState(0);
  const toastRef = useRef(toast);
  toastRef.current = toast;
  const lastQueuedToast = useRef(0);

  const refresh = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }
    try {
      setItems(await listItems());
      setLastSync(await getLastSync());
    } catch (e) {
      // The database is optional for display: keep what is shown.
    }
  }, [user]);

  const sync = useCallback(
    async ({ retryFailed = false, quiet = false, prefetch = true } = {}) => {
      if (!user) return null;
      setSyncing(true);
      try {
        const res = await runSync({ retryFailed });
        if (!res.offline && !res.expired && prefetch) {
          await prefetchOpenCases().catch(() => {});
        }
        if (!quiet) {
          if (res.sent > 0) {
            toastRef.current.success(`${countLabel(res.sent, 'change')} synced.`);
          }
          if (res.conflicts > 0) {
            toastRef.current.error(
              `${countLabel(res.conflicts, 'change')} need your decision. Open the sync screen.`,
            );
          } else if (res.failed > 0) {
            toastRef.current.error(
              `${countLabel(res.failed, 'change')} could not be sent. Open the sync screen.`,
            );
          }
        }
        return res;
      } finally {
        setSyncing(false);
        refresh();
      }
    },
    [user, refresh],
  );

  useEffect(() => {
    startNetworkWatch();
  }, []);

  // Signing in (or restoring a session): show the outbox and send whatever waits.
  useEffect(() => {
    refresh();
    if (user) sync({ quiet: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(
    () =>
      onNetworkChange(next => {
        setOnline(next);
        if (next) sync({ quiet: false });
      }),
    [sync],
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') sync({ quiet: true });
    });
    return () => sub.remove();
  }, [sync]);

  useEffect(
    () =>
      subscribeOutbox(type => {
        refresh();
        if (type === 'enqueued' && Date.now() - lastQueuedToast.current > QUEUED_TOAST_GAP_MS) {
          lastQueuedToast.current = Date.now();
          toastRef.current.info('Saved on this phone. It will sync when the connection is back.');
        }
      }),
    [refresh],
  );

  // Stable identity: the Dashboard's reload depends on it.
  const prefetch = useCallback(
    () => (isOnline() ? prefetchOpenCases().catch(() => 0) : Promise.resolve(0)),
    [],
  );

  const pending = items.filter(i => i.status === 'pending').length;
  const failed = items.filter(i => i.status === 'failed').length;
  const conflicts = items.filter(i => i.status === 'conflict').length;

  // While something waits, try again now and then (the server may be reachable although the phone reported no signal).
  useEffect(() => {
    if (!user || pending === 0) return undefined;
    const timer = setInterval(() => sync({ quiet: true, prefetch: false }), RETRY_MS);
    return () => clearInterval(timer);
  }, [user, pending, sync]);

  // Offline: the phone may have a connection while the server does not answer. Ask it every few
  // seconds; the first answer flips the app back online (which starts a sync).
  useEffect(() => {
    if (!user || online) return undefined;
    probeServer();
    const timer = setInterval(probeServer, PROBE_MS);
    return () => clearInterval(timer);
  }, [user, online]);

  const resolve = useCallback(
    async (seq, choices) => {
      const res = await resolveConflict(seq, choices);
      await refresh();
      if (res.ok) toastRef.current.success('Change sent.');
      else if (res.error) toastRef.current.error(res.error.message || 'Could not send the change.');
      return res;
    },
    [refresh],
  );

  const value = useMemo(
    () => ({
      online,
      syncing,
      items,
      pending,
      failed,
      conflicts,
      lastSync,
      syncNow: () => sync({ quiet: false }),
      retryFailed: () => sync({ retryFailed: true, quiet: false }),
      resolve,
      prefetch,
    }),
    [online, syncing, items, pending, failed, conflicts, lastSync, sync, resolve, prefetch],
  );
  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}

export const useSync = () => useContext(SyncContext);
