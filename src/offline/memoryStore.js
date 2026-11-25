/**
 * In-memory store with the same interface as the SQLite one (tests, and the fallback when
 * the native database cannot be opened). Nothing here survives an app restart.
 */
export function createMemoryStore() {
  const kv = new Map();
  let outbox = [];
  let seq = 0;
  return {
    async kvGet(key) {
      return kv.has(key) ? kv.get(key) : null;
    },
    async kvSet(key, value) {
      kv.set(key, value);
    },
    async kvDelete(key) {
      kv.delete(key);
    },
    async kvKeys(prefix) {
      return [...kv.keys()].filter(k => k.startsWith(prefix));
    },
    async outboxAll(owner) {
      return outbox
        .filter(row => row.owner === owner)
        .sort((a, b) => a.seq - b.seq)
        .map(row => ({ ...row }));
    },
    async outboxAdd(row) {
      seq += 1;
      outbox.push({ ...row, seq });
      return seq;
    },
    async outboxUpdate(id, patch) {
      outbox = outbox.map(row => (row.seq === id ? { ...row, ...patch } : row));
    },
    async outboxRemove(id) {
      outbox = outbox.filter(row => row.seq !== id);
    },
  };
}
