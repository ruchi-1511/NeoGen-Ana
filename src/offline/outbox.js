import { outboxAll, outboxAdd, outboxUpdate, outboxRemove } from './store';
import { ownerOf } from './cache';

// The outbox: changes made on the phone that the server has not received yet, oldest first.
// kind: 'patient.save' | 'appointment.save' | 'todo.add'
// status: 'pending' (waits to be sent) | 'failed' (the server refused it) | 'conflict' (needs the doctor)

const listeners = new Set();
/** `fn(type)` is called with 'enqueued' when something new waits and 'changed' after any change. */
export const subscribeOutbox = fn => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const emit = type => listeners.forEach(fn => fn(type));

const toItem = row => {
  let body = {};
  try {
    body = JSON.parse(row.body) || {};
  } catch (e) {
    body = {};
  }
  return {
    seq: row.seq,
    owner: row.owner,
    kind: row.kind,
    entityId: row.entityId,
    status: row.status,
    attempts: row.attempts,
    createdAt: row.createdAt,
    payload: body.payload,
    isNew: Boolean(body.isNew),
    rev: body.rev || 1,
    error: body.error || '',
    conflicts: body.conflicts || null,
    serverRecord: body.serverRecord || null,
  };
};
const bodyOf = item =>
  JSON.stringify({
    payload: item.payload,
    isNew: item.isNew,
    rev: item.rev,
    error: item.error,
    conflicts: item.conflicts,
    serverRecord: item.serverRecord,
  });

export const listItems = async () => {
  const owner = ownerOf();
  if (!owner) return [];
  return (await outboxAll(owner)).map(toItem);
};

export const findItem = async (kind, entityId) =>
  (await listItems()).find(
    item => item.kind === kind && item.entityId === String(entityId),
  ) || null;

/**
 * Adds a change. A patient or appointment already waiting for the same record is replaced by the
 * newer copy (the server merges top-level keys, so the latest full record says it all).
 */
export const enqueue = async (kind, entityId, payload, { isNew = false } = {}) => {
  const owner = ownerOf();
  if (!owner) throw new Error('Not signed in.');
  const id = String(entityId);
  const existing = kind === 'todo.add' ? null : await findItem(kind, id);
  if (existing) {
    const next = {
      ...existing,
      payload,
      rev: existing.rev + 1,
      status: 'pending',
      error: '',
      conflicts: null,
      serverRecord: null,
    };
    await outboxUpdate(existing.seq, {
      status: 'pending',
      attempts: 0,
      body: bodyOf(next),
    });
    emit('enqueued');
    emit('changed');
    return existing.seq;
  }
  const item = { payload, isNew, rev: 1, error: '', conflicts: null, serverRecord: null };
  const seq = await outboxAdd({
    owner,
    kind,
    entityId: id,
    status: 'pending',
    attempts: 0,
    createdAt: Date.now(),
    body: bodyOf(item),
  });
  emit('enqueued');
  emit('changed');
  return seq;
};

/** Changes fields of an item (status, attempts, error, conflicts, isNew...). */
export const updateItem = async (item, patch) => {
  const next = { ...item, ...patch };
  await outboxUpdate(item.seq, {
    status: next.status,
    attempts: next.attempts,
    body: bodyOf(next),
  });
  emit('changed');
  return next;
};

export const removeItem = async seq => {
  await outboxRemove(seq);
  emit('changed');
};
