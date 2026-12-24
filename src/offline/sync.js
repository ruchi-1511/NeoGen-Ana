import * as remote from '../api/remote';
import { checkCredits } from '../api/endpoints';
import { getCase, setCase, getList, keepInList, markSynced } from './cache';
import { mapPatient } from '../utils/apiMappers';
import { newestFirst } from '../screens/dashboard/dashboardHelpers';
import { listItems, updateItem, removeItem } from './outbox';
import { threeWay } from './merge';

// Sends the outbox to the server, oldest first, and refreshes the cases the doctor will need offline.

let running = null;
// Sending the outbox and sending a conflict decision never run at the same time (both could send
// the same change). Each waits for the one before it.
let lock = Promise.resolve();
const exclusive = fn => {
  const next = lock.then(fn, fn);
  lock = next.catch(() => {});
  return next;
};
const FRESH_MS = 5 * 60 * 1000;
const PREFETCH_LIMIT = 40;
const PREFETCH_PARALLEL = 3;

/**
 * Sends one waiting patient save. A case created on the phone goes up whole; an existing case is
 * compared with the server's copy first and only the keys this phone changed are sent.
 * Returns `{ record, base }` when sent, or `{ conflicts, server }` when the doctor must decide.
 */
const sendPatient = async (item, choices) => {
  const id = item.entityId;
  const entry = await getCase(id);
  const mine = item.payload || {};
  if (item.isNew || !entry || !entry.base) {
    await remote.savePatient({ ...mine, ID: id });
    return { record: mine, base: mine };
  }
  const server = (await remote.openPatient(id)) || {};
  const { send, local, conflicts } = threeWay(entry.base, mine, server, choices);
  if (conflicts.length) return { conflicts, server };
  if (Object.keys(send).length) await remote.savePatient({ ID: id, ...send });
  return { record: { ...server, ...local, ...send }, base: { ...server, ...send } };
};

const sameText = (a, b) =>
  String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
const todoOnServer = async text =>
  ((await remote.getTodos()) || []).some(t => t && sameText(t.taskText || t.todo, text));

const sendItem = async item => {
  if (item.kind === 'patient.save') return sendPatient(item);
  if (item.kind === 'appointment.save') {
    await remote.saveAppointment(item.payload);
    // It leaves the outbox now, so it has to be in the saved list itself.
    await keepInList('appointments', item.payload);
    return {};
  }
  if (item.kind === 'todo.add') {
    const text = item.payload.taskText || item.payload.todo || '';
    // The server has no ID for a to-do, so a send whose reply was lost could add it twice. When an
    // earlier try may have arrived, look first: the same text already on the server means it did.
    if (item.payload.mayBeSent && (await todoOnServer(text))) return {};
    await remote.addTodo(text);
    return {};
  }
  throw new Error(`Unknown change type: ${item.kind}`);
};

// A sent item leaves the outbox. If the doctor edited the same record while it was being sent
// (its revision changed), the newer copy stays waiting and only the base moves forward.
const finish = async (item, result) => {
  if (item.kind === 'patient.save') {
    const fresh = (await listItems()).find(i => i.seq === item.seq);
    const entry = await getCase(item.entityId);
    if (fresh && fresh.rev !== item.rev) {
      await updateItem(fresh, { isNew: false });
      await setCase(item.entityId, {
        record: (entry && entry.record) || fresh.payload,
        base: result.base,
        dirty: true,
      });
      return;
    }
    await setCase(item.entityId, { record: result.record, base: result.base, dirty: false });
    // No longer "dirty", so no longer laid over the saved list: it has to be in the list itself.
    await keepInList('patients', { ...result.record, ID: item.entityId });
  }
  await removeItem(item.seq);
};

/** Sends everything that can be sent. `retryFailed` also retries changes the server refused earlier. */
export function runSync({ retryFailed = false } = {}) {
  if (running) return running;
  running = exclusive(async () => {
    const out = { sent: 0, failed: 0, conflicts: 0, offline: false, expired: false };
    let newCases = 0;
    for (const item of await listItems()) {
      if (item.status === 'conflict') {
        out.conflicts += 1;
        continue;
      }
      if (item.status === 'failed' && !retryFailed) {
        out.failed += 1;
        continue;
      }
      try {
        const result = await sendItem(item);
        if (result.conflicts) {
          await updateItem(item, {
            status: 'conflict',
            conflicts: result.conflicts,
            serverRecord: result.server,
            error: '',
          });
          out.conflicts += 1;
          continue;
        }
        await finish(item, result);
        out.sent += 1;
        if (item.kind === 'patient.save' && item.isNew) newCases += 1;
      } catch (e) {
        if (e.network) {
          // A to-do whose send died on the way may be on the server already: check before resending.
          if (item.kind === 'todo.add' && !item.payload.mayBeSent) {
            await updateItem(item, { payload: { ...item.payload, mayBeSent: true } }).catch(() => {});
          }
          out.offline = true;
          break;
        }
        if (e.code === 401) {
          out.expired = true;
          break;
        }
        await updateItem(item, {
          status: 'failed',
          attempts: item.attempts + 1,
          error: e.message || 'The server refused this change.',
        });
        out.failed += 1;
      }
    }
    if (out.sent > 0) await markSynced();
    // A new case uses a credit: keep the new count on the phone, in case it goes offline next.
    if (newCases > 0) await checkCredits().catch(() => {});
    return out;
  }).finally(() => {
    running = null;
  });
  return running;
}

/** Applies the doctor's "keep mine / use server's" choices to a conflict and sends it. */
export function resolveConflict(seq, choices) {
  return exclusive(() => resolveNow(seq, choices));
}

async function resolveNow(seq, choices) {
  const item = (await listItems()).find(i => i.seq === seq);
  if (!item) return { ok: false, error: new Error('This change is no longer waiting.') };
  try {
    const result = await sendPatient(item, choices);
    if (result.conflicts) {
      await updateItem(item, { conflicts: result.conflicts, serverRecord: result.server });
      return { ok: false, conflicts: result.conflicts };
    }
    await finish(item, result);
    await markSynced();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e };
  }
}

// The open cases of the saved list, newest first (the order of the Dashboard).
const openCases = async () => {
  const list = (await getList('patients')) || [];
  const open = list.filter(p => p && p.ID && !p.procedureCompleted);
  return newestFirst(open.map(p => ({ ...mapPatient(p), source: p }))).map(row => row.source);
};

export const countOpenCases = async () => (await openCases()).length;

/**
 * Puts the newest open cases (up to PREFETCH_LIMIT) on the phone, so a shift can be worked without
 * a network. Resolves with how many of them were put there now or hold unsent changes.
 */
export async function prefetchOpenCases({ force = false } = {}) {
  const wanted = (await openCases()).slice(0, PREFETCH_LIMIT);
  let stored = 0;
  let stop = false;
  const queue = [...wanted];
  const worker = async () => {
    while (queue.length && !stop) {
      const patient = queue.shift();
      const id = String(patient.ID);
      const entry = await getCase(id);
      if (entry && entry.dirty) {
        stored += 1; // already on the phone, and not to be overwritten
        continue;
      }
      if (entry && !force && Date.now() - (entry.fetchedAt || 0) < FRESH_MS) continue;
      try {
        const record = (await remote.openPatient(id)) || {};
        await setCase(id, { record, base: record, dirty: false });
        stored += 1;
      } catch (e) {
        if (e.network || e.code === 401) stop = true;
      }
    }
  };
  await Promise.all(Array.from({ length: PREFETCH_PARALLEL }, worker));
  return stored;
}
