import * as remote from '../api/remote';
import { getCase, setCase, getList, markSynced } from './cache';
import { listItems, updateItem, removeItem } from './outbox';
import { threeWay } from './merge';

// Sends the outbox to the server, oldest first, and refreshes the cases the doctor will need offline.

let running = null;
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

const sendItem = async item => {
  if (item.kind === 'patient.save') return sendPatient(item);
  if (item.kind === 'appointment.save') {
    await remote.saveAppointment(item.payload);
    return {};
  }
  if (item.kind === 'todo.add') {
    await remote.addTodo(item.payload.taskText || item.payload.todo || '');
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
  }
  await removeItem(item.seq);
};

/** Sends everything that can be sent. `retryFailed` also retries changes the server refused earlier. */
export function runSync({ retryFailed = false } = {}) {
  if (running) return running;
  running = (async () => {
    const out = { sent: 0, failed: 0, conflicts: 0, offline: false, expired: false };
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
      } catch (e) {
        if (e.network) {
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
    return out;
  })().finally(() => {
    running = null;
  });
  return running;
}

/** Applies the doctor's "keep mine / use server's" choices to a conflict and sends it. */
export async function resolveConflict(seq, choices) {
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

/** Puts every open case on the phone, so a whole shift can be worked without a network. */
export async function prefetchOpenCases({ force = false } = {}) {
  const list = (await getList('patients')) || [];
  const wanted = list.filter(p => p && p.ID && !p.procedureCompleted).slice(0, PREFETCH_LIMIT);
  let stored = 0;
  let stop = false;
  const queue = [...wanted];
  const worker = async () => {
    while (queue.length && !stop) {
      const patient = queue.shift();
      const id = String(patient.ID);
      const entry = await getCase(id);
      if (entry && entry.dirty) continue;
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
