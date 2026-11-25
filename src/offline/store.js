// The one door to the on-phone database. Everything offline goes through these functions, so
// tests (and a phone whose database cannot be opened) can swap the implementation with `setStore`.
import { createSqliteStore } from './sqliteStore';

let impl = null;
export const setStore = next => {
  impl = next;
};
const current = () => {
  if (!impl) impl = createSqliteStore();
  return impl;
};

export const kvGet = key => current().kvGet(key);
export const kvSet = (key, value) => current().kvSet(key, value);
export const kvDelete = key => current().kvDelete(key);
export const kvKeys = prefix => current().kvKeys(prefix);
export const outboxAll = owner => current().outboxAll(owner);
export const outboxAdd = row => current().outboxAdd(row);
export const outboxUpdate = (id, patch) => current().outboxUpdate(id, patch);
export const outboxRemove = id => current().outboxRemove(id);
