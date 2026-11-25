import { open } from '@op-engineering/op-sqlite';

const DB_NAME = 'neogenana.db';

/**
 * The on-phone database (SQLite through op-sqlite): a key / value table for cached lists and cases,
 * and the outbox table for changes that wait for the network. Encryption can be added later by
 * switching to the SQLCipher build of the library and passing an encryption key to `open`.
 */
export function createSqliteStore() {
  let ready = null;
  const db = () => {
    if (!ready) {
      ready = (async () => {
        const conn = open({ name: DB_NAME });
        await conn.execute(
          'CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)',
        );
        await conn.execute(
          `CREATE TABLE IF NOT EXISTS outbox (
            seq INTEGER PRIMARY KEY AUTOINCREMENT,
            owner TEXT NOT NULL,
            kind TEXT NOT NULL,
            entity_id TEXT NOT NULL,
            status TEXT NOT NULL,
            attempts INTEGER NOT NULL DEFAULT 0,
            created_at INTEGER NOT NULL,
            body TEXT NOT NULL
          )`,
        );
        await conn.execute(
          'CREATE INDEX IF NOT EXISTS outbox_owner ON outbox (owner, seq)',
        );
        return conn;
      })();
    }
    return ready;
  };
  const rowOf = r => ({
    seq: r.seq,
    owner: r.owner,
    kind: r.kind,
    entityId: r.entity_id,
    status: r.status,
    attempts: r.attempts,
    createdAt: r.created_at,
    body: r.body,
  });
  return {
    async kvGet(key) {
      const res = await (await db()).execute('SELECT value FROM kv WHERE key = ?', [key]);
      return res.rows.length ? res.rows[0].value : null;
    },
    async kvSet(key, value) {
      await (await db()).execute(
        'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
        [key, value],
      );
    },
    async kvDelete(key) {
      await (await db()).execute('DELETE FROM kv WHERE key = ?', [key]);
    },
    async kvKeys(prefix) {
      const res = await (await db()).execute(
        "SELECT key FROM kv WHERE substr(key, 1, ?) = ?",
        [prefix.length, prefix],
      );
      return res.rows.map(r => r.key);
    },
    async outboxAll(owner) {
      const res = await (await db()).execute(
        'SELECT * FROM outbox WHERE owner = ? ORDER BY seq',
        [owner],
      );
      return res.rows.map(rowOf);
    },
    async outboxAdd(row) {
      const res = await (await db()).execute(
        'INSERT INTO outbox (owner, kind, entity_id, status, attempts, created_at, body) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [row.owner, row.kind, row.entityId, row.status, row.attempts, row.createdAt, row.body],
      );
      return res.insertId;
    },
    async outboxUpdate(id, patch) {
      const sets = [];
      const params = [];
      if (patch.status !== undefined) {
        sets.push('status = ?');
        params.push(patch.status);
      }
      if (patch.attempts !== undefined) {
        sets.push('attempts = ?');
        params.push(patch.attempts);
      }
      if (patch.body !== undefined) {
        sets.push('body = ?');
        params.push(patch.body);
      }
      if (!sets.length) return;
      params.push(id);
      await (await db()).execute(
        `UPDATE outbox SET ${sets.join(', ')} WHERE seq = ?`,
        params,
      );
    },
    async outboxRemove(id) {
      await (await db()).execute('DELETE FROM outbox WHERE seq = ?', [id]);
    },
  };
}
