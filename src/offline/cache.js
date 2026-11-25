import { kvGet, kvSet, kvDelete, kvKeys } from './store';
import { getSession } from '../api/client';

// Everything cached on the phone belongs to the signed-in user, so two doctors sharing a phone never see each other's data.
export const ownerOf = session => {
  const s = session === undefined ? getSession() : session;
  return s ? `${s.email || ''}|${s.userName || ''}` : '';
};

const listKey = (owner, name) => `list:${owner}:${name}`;
const caseKey = (owner, id) => `case:${owner}:${id}`;
const metaKey = (owner, name) => `meta:${owner}:${name}`;

const parse = raw => {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
};

export const getList = async name => {
  const owner = ownerOf();
  if (!owner) return null;
  const entry = parse(await kvGet(listKey(owner, name)));
  return entry ? entry.items : null;
};
export const setList = async (name, items) => {
  const owner = ownerOf();
  if (!owner) return;
  await kvSet(listKey(owner, name), JSON.stringify({ items, at: Date.now() }));
};

/** A cached case: `{ record, base, dirty, fetchedAt }`. `base` is the last copy known to match the server. */
export const getCase = async id => {
  const owner = ownerOf();
  if (!owner) return null;
  return parse(await kvGet(caseKey(owner, String(id))));
};
export const setCase = async (id, entry) => {
  const owner = ownerOf();
  if (!owner) return;
  await kvSet(
    caseKey(owner, String(id)),
    JSON.stringify({ ...entry, fetchedAt: entry.fetchedAt || Date.now() }),
  );
};

/** Cases that hold changes the server does not have yet. */
export const getDirtyCases = async () => {
  const owner = ownerOf();
  if (!owner) return [];
  const prefix = caseKey(owner, '');
  const keys = await kvKeys(prefix);
  const out = [];
  for (const key of keys) {
    const entry = parse(await kvGet(key));
    if (entry && entry.dirty) out.push({ id: key.slice(prefix.length), ...entry });
  }
  return out;
};

export const getMeta = async name => {
  const owner = ownerOf();
  return owner ? parse(await kvGet(metaKey(owner, name))) : null;
};
export const setMeta = async (name, value) => {
  const owner = ownerOf();
  if (owner) await kvSet(metaKey(owner, name), JSON.stringify(value));
};

/** Remembers when the phone last talked to the server successfully ("Last updated 08:10"). */
export const markSynced = () => setMeta('lastSync', { at: Date.now() });
export const getLastSync = async () => {
  const meta = await getMeta('lastSync');
  return meta ? meta.at : 0;
};

/**
 * Signing out: removes everything cached for `owner`, except cases that still hold unsynced changes
 * (their data and their outbox rows stay, so the doctor can sign in again and sync them).
 */
export const purgeOwnerCache = async owner => {
  if (!owner) return;
  const keys = await kvKeys('');
  for (const key of keys) {
    if (!key.includes(`:${owner}:`)) continue;
    if (key.startsWith('case:')) {
      const entry = parse(await kvGet(key));
      if (entry && entry.dirty) continue;
    }
    await kvDelete(key);
  }
};
