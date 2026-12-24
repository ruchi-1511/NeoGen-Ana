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
import {
  isOnline,
  isWorkOffline,
  onNetworkChange,
  probeServer,
  setWorkOffline as setNetworkWorkOffline,
  startNetworkWatch,
} from '../offline/network';
import { listItems, subscribeOutbox } from '../offline/outbox';
import {
  getLastSync,
  setMeta,
  savedWorkOffline,
  WORK_OFFLINE_META,
} from '../offline/cache';
import { getPatients, getAppointments, getUsers, checkCredits } from '../api/endpoints';
import {
  runSync,
  resolveConflict,
  prefetchOpenCases,
  countOpenCases,
} from '../offline/sync';
import { countLabel } from '../utils/names';

const RETRY_MS = 45 * 1000;
const PROBE_MS = 10 * 1000;

// "40 of 1,285 open cases" when the newest ones only were saved, else "3 open cases".
export const savedCases = (stored, total) => {
  const grouped = String(total).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return total > stored
    ? `${stored} of ${grouped} open cases (newest first)`
    : countLabel(stored, 'open case');
};
const QUEUED_TOAST_GAP_MS = 8000;

const SyncContext = createContext({
  online: true,
  syncing: false,
  items: [],
  pending: 0,
  failed: 0,
  conflicts: 0,
  lastSync: 0,
  refresh: async () => {},
  syncNow: async () => {},
  retryFailed: async () => {},
  resolve: async () => ({ ok: true }),
  prefetch: async () => {},
  workOffline: false,
  preparing: false,
  setWorkOffline: async () => {},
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
  const [workOffline, setWorkOfflineState] = useState(isWorkOffline());
  const [preparing, setPreparing] = useState(false);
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
    async ({ retryFailed = false, quiet = false, prefetch = true, lists = false } = {}) => {
      if (!user) return null;
      setSyncing(true);
      try {
        const res = await runSync({ retryFailed });
        if (!res.offline && !res.expired && prefetch) {
          await prefetchOpenCases().catch(() => {});
        }
        // "Sync now" also reads the lists again, so it does something with nothing waiting to upload.
        if (lists && !res.offline && !res.expired) {
          await Promise.allSettled([getPatients(), getAppointments()]);
        }
        if (!quiet) {
          if (res.sent > 0) {
            toastRef.current.success(`${countLabel(res.sent, 'change')} synced.`);
          }
          if (res.conflicts > 0) {
            toastRef.current.error(
              `${countLabel(res.conflicts, 'change')} ${
                res.conflicts === 1 ? 'needs' : 'need'
              } your decision. Open the sync screen.`,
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

  // Signing in (or restoring a session): restore the doctor's "Work offline" choice first (so nothing
  // is sent when they left it on), then show the outbox and send whatever waits. Signed out: off.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const saved = user ? await savedWorkOffline() : false;
      if (cancelled) return;
      setNetworkWorkOffline(saved);
      setWorkOfflineState(saved);
      refresh();
      if (user && !saved) sync({ quiet: true });
    })();
    return () => {
      cancelled = true;
    };
    // Keyed on the login, so a live session update does not start another upload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user && user.token]);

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
          toastRef.current.info(
            isWorkOffline()
              ? 'Saved on this phone. It will upload when you go online.'
              : 'Saved on this phone. It will sync when the connection is back.',
          );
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
    if (!user || pending === 0 || workOffline) return undefined;
    const timer = setInterval(() => sync({ quiet: true, prefetch: false }), RETRY_MS);
    return () => clearInterval(timer);
  }, [user, pending, sync, workOffline]);

  // Offline: the phone may have a connection while the server does not answer. Ask it every few
  // seconds; the first answer flips the app back online (which starts a sync).
  useEffect(() => {
    if (!user || online || workOffline) return undefined;
    probeServer();
    const timer = setInterval(probeServer, PROBE_MS);
    return () => clearInterval(timer);
  }, [user, online, workOffline]);

  /**
   * The drawer's "Work offline" switch.
   * On: with a connection, first bring the lists up to date and copy every open case onto the phone
   * (`preparing`), then stop talking to the server. Off: talk to the server again; the connection
   * listener then uploads what waits (with its own toasts).
   */
  const setWorkOffline = useCallback(
    async on => {
      if (!user || preparing) return;
      if (on) {
        let stored = null;
        let total = 0;
        if (isOnline()) {
          setPreparing(true);
          try {
            await Promise.allSettled([getPatients(), getAppointments(), getUsers(), checkCredits()]);
            stored = await prefetchOpenCases({ force: true }).catch(() => null);
            total = await countOpenCases().catch(() => 0);
          } finally {
            setPreparing(false);
          }
        }
        setNetworkWorkOffline(true);
        setWorkOfflineState(true);
        await setMeta(WORK_OFFLINE_META, { on: true, since: Date.now() }).catch(() => {});
        toastRef.current.info(
          stored === null
            ? 'Working offline. Only cases opened before are on this phone.'
            : `Working offline. ${savedCases(stored, total)} saved on this phone.`,
        );
        refresh();
        return;
      }
      setNetworkWorkOffline(false);
      setWorkOfflineState(false);
      await setMeta(WORK_OFFLINE_META, { on: false }).catch(() => {});
      const waiting = items.length;
      if (!isOnline()) {
        toastRef.current.info('Online mode is on. Changes will upload when the connection is back.');
      } else if (waiting === 0) {
        toastRef.current.success('Back online. Everything is synced.');
      }
      refresh();
    },
    [user, preparing, items.length, refresh],
  );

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
      refresh,
      syncNow: () => sync({ quiet: false, lists: true }),
      retryFailed: () => sync({ retryFailed: true, quiet: false }),
      resolve,
      prefetch,
      workOffline,
      preparing,
      setWorkOffline,
    }),
    [
      online,
      syncing,
      items,
      pending,
      failed,
      conflicts,
      lastSync,
      refresh,
      sync,
      resolve,
      prefetch,
      workOffline,
      preparing,
      setWorkOffline,
    ],
  );
  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}

export const useSync = () => useContext(SyncContext);
