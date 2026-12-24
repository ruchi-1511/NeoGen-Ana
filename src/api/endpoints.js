// What the screens call. Same function names as before, now offline-aware:
//  - reads go to the server first and fall back to the copy kept on the phone;
//  - saves go to the server, and when it cannot be reached they are kept in the outbox and sent later;
//  - changes still waiting in the outbox are shown on top of the lists, so nothing seems to vanish.
// The raw server calls are in `remote.js`; the offline machinery is in `src/offline`.
import * as remote from './remote';
import { ApiError } from './client';
import { isOnline } from '../offline/network';
import {
  getList,
  setList,
  getCase,
  setCase,
  getDirtyCases,
  keepInList,
  markSynced,
} from '../offline/cache';
import { enqueue, findItem, listItems } from '../offline/outbox';
import { makeId } from '../offline/ids';
import { appointmentSaved } from '../offline/appointmentEvents';

export {
  flattenList,
  login,
  forgotPassword,
  getLiveSession,
  changePassword,
  NO_CREDITS_CODE,
} from './remote';

const offlineError = () =>
  new ApiError(
    'You are offline and this is not saved on the phone yet.',
    0,
    { network: true },
  );

/** Server first; when it cannot be reached, the last copy kept on the phone. */
async function readList(name, fetcher) {
  if (isOnline()) {
    try {
      const data = await fetcher();
      await setList(name, data);
      await markSynced();
      return data;
    } catch (e) {
      if (!e.network) throw e;
    }
  }
  const cached = await getList(name);
  if (cached) return cached;
  throw offlineError();
}

const byKind = async kind => (await listItems()).filter(item => item.kind === kind);

// Replace entries that have a newer local copy, and add records that exist only on this phone.
function overlay(list, extra, idOf) {
  const out = list.slice();
  extra.forEach(entry => {
    const at = out.findIndex(row => String(idOf(row)) === String(idOf(entry)));
    if (at >= 0) out[at] = entry;
    else out.push(entry);
  });
  return out;
}

// --- Lists ---
export async function getPatients() {
  const list = await readList('patients', remote.getPatients);
  const dirty = await getDirtyCases();
  return overlay(
    list,
    dirty.map(c => ({ ...c.record, ID: c.id })),
    r => r.ID,
  );
}

export async function getAppointments() {
  const list = await readList('appointments', remote.getAppointments);
  const waiting = await byKind('appointment.save');
  return overlay(
    list,
    waiting.map(item => item.payload),
    r => r.ID,
  );
}

export async function getTodos() {
  const list = await readList('todos', remote.getTodos);
  const waiting = await byKind('todo.add');
  return [
    ...list,
    ...waiting.map(item => ({
      id: `local-${item.entityId}`,
      taskText: item.payload.taskText,
      todo: item.payload.todo,
      completed: false,
    })),
  ];
}

export const getUsers = () => readList('users', remote.getUsers);
export const getCreditHistory = () => readList('credits', remote.getCreditHistory);
/** `{ sufficient, totalCredits, usedCredits, remainingCredits }`; offline, the last answer kept on the phone. */
export const checkCredits = () => readList('creditCheck', remote.checkCredits);

// --- Appointments and to-dos ---
/** Create, or update when `appointment.ID` is set. A new appointment gets its ID here, so it works offline. */
export async function saveAppointment(appointment) {
  const ID = appointment.ID ? String(appointment.ID) : makeId();
  const body = { ...appointment, ID };
  const waiting = await findItem('appointment.save', ID);
  if (isOnline() && !waiting) {
    try {
      await remote.saveAppointment(body);
      await keepInList('appointments', body);
      appointmentSaved();
      return { ID };
    } catch (e) {
      if (!e.network) throw e;
    }
  }
  await enqueue('appointment.save', ID, body, { isNew: !appointment.ID });
  appointmentSaved();
  return { ID, queued: true };
}

export async function addTodo(todo, completed = false) {
  // A send that dies on the way (timeout, dropped signal) may still have reached the server.
  let mayBeSent = false;
  if (isOnline()) {
    try {
      return await remote.addTodo(todo, completed);
    } catch (e) {
      if (!e.network) throw e;
      mayBeSent = true;
    }
  }
  await enqueue('todo.add', makeId(), { todo, taskText: todo, completed, mayBeSent });
  return { queued: true };
}

// --- Procedure record (one record per patient, all stages) ---
/** The case: the phone's copy when it holds unsynced changes, else the server's (kept for offline use). */
export async function openPatient(id) {
  const key = String(id);
  const entry = await getCase(key);
  if (entry && entry.dirty) return entry.record;
  if (isOnline()) {
    try {
      const record = (await remote.openPatient(key)) || {};
      await setCase(key, { record, base: record, dirty: false });
      return record;
    } catch (e) {
      if (!e.network) throw e;
    }
  }
  if (entry) return entry.record;
  throw offlineError();
}

/**
 * Create (no ID) or update (ID set). Resolves with `{ ID }`. A new patient gets its ID here.
 * When the server cannot be reached the record is kept on the phone and queued; it shows as
 * "not synced" until it is sent.
 */
export async function savePatient(record) {
  const ID = record.ID ? String(record.ID) : makeId();
  const body = { ...record, ID };
  const entry = await getCase(ID);
  const waiting = await findItem('patient.save', ID);
  if (isOnline() && !waiting) {
    try {
      await remote.savePatient(body);
      // The server now holds its old copy plus what was just sent.
      await setCase(ID, {
        record: body,
        base: { ...((entry && entry.base) || {}), ...body },
        dirty: false,
      });
      await keepInList('patients', body);
      // A new case uses a credit: refresh the saved count, without holding up the save.
      if (!record.ID) checkCredits().catch(() => {});
      return { ID };
    } catch (e) {
      if (!e.network) throw e;
    }
  }
  await setCase(ID, {
    record: body,
    base: (entry && entry.base) || null,
    dirty: true,
  });
  await enqueue('patient.save', ID, body, {
    isNew: waiting ? waiting.isNew : !(entry && entry.base),
  });
  return { ID, queued: true };
}

/**
 * Cancels a procedure (the server refunds 1 credit). Never queued: it changes the credit balance,
 * so it needs the server now, and a case with changes still waiting must be uploaded first.
 */
export async function cancelPatient(id, reason = '') {
  const ID = String(id);
  if (!isOnline()) {
    throw new ApiError('You need to be online to cancel a procedure.', 0, { network: true });
  }
  if (await findItem('patient.save', ID)) {
    throw new ApiError('Upload this case\'s changes first, then cancel it.', 0);
  }
  try {
    await remote.cancelPatient(ID, reason.trim());
  } catch (e) {
    if (e.status === 404) {
      throw new ApiError('Cancelling is not available on this server yet.', 0, { status: 404 });
    }
    throw e;
  }
  const changed = { procedureCompleted: 'cancelled' };
  await keepInList('patients', { ID, ...changed });
  const entry = await getCase(ID);
  if (entry) {
    await setCase(ID, {
      ...entry,
      record: { ...entry.record, ...changed },
      base: { ...entry.base, ...changed },
    });
  }
  // The refunded credit: refresh the saved count.
  checkCredits().catch(() => {});
}

export {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  registerPushToken,
  unregisterPushToken,
} from './remote';
