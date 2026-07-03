/**
 * SQLite local database — offline-first cache layer.
 * Data saved here is synced to Supabase when connectivity is restored.
 */
import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

export async function getDB() {
  if (!_db) {
    _db = await SQLite.openDatabaseAsync('xbusiness.db');
    await initSchema(_db);
  }
  return _db;
}

async function initSchema(db: SQLite.SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS produtos (
      id          TEXT PRIMARY KEY,
      nome        TEXT NOT NULL,
      preco       REAL NOT NULL,
      custo       REAL NOT NULL DEFAULT 0,
      stock       INTEGER NOT NULL DEFAULT 0,
      stock_minimo INTEGER NOT NULL DEFAULT 5,
      categoria   TEXT,
      codigo_barras TEXT,
      empresa_id  TEXT NOT NULL,
      ativo       INTEGER DEFAULT 1,
      synced      INTEGER DEFAULT 1,
      updated_at  TEXT
    );

    CREATE TABLE IF NOT EXISTS clientes (
      id            TEXT PRIMARY KEY,
      nome          TEXT NOT NULL,
      email         TEXT,
      telefone      TEXT,
      nif           TEXT,
      saldo_devedor REAL DEFAULT 0,
      empresa_id    TEXT NOT NULL,
      synced        INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS vendas_offline (
      id              TEXT PRIMARY KEY,
      payload         TEXT NOT NULL,
      synced          INTEGER DEFAULT 0,
      criado_em       TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transacoes_offline (
      id        TEXT PRIMARY KEY,
      payload   TEXT NOT NULL,
      synced    INTEGER DEFAULT 0,
      criado_em TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_vendas_synced ON vendas_offline(synced);
    CREATE INDEX IF NOT EXISTS idx_transacoes_synced ON transacoes_offline(synced);
  `);
}

// ─── Offline Venda Queue ──────────────────────────────────────────────────────
export async function enqueueVenda(id: string, payload: object) {
  const db = await getDB();
  await db.runAsync(
    `INSERT OR REPLACE INTO vendas_offline (id, payload, synced, criado_em) VALUES (?, ?, 0, datetime('now'))`,
    [id, JSON.stringify(payload)]
  );
}

export async function getPendingVendas() {
  const db = await getDB();
  return db.getAllAsync<{ id: string; payload: string }>(
    `SELECT id, payload FROM vendas_offline WHERE synced = 0 ORDER BY criado_em ASC`
  );
}

export async function markVendaSynced(id: string) {
  const db = await getDB();
  await db.runAsync(`UPDATE vendas_offline SET synced = 1 WHERE id = ?`, [id]);
}

// ─── Produtos Cache ───────────────────────────────────────────────────────────
export async function cacheProdutos(produtos: any[]) {
  const db = await getDB();
  await db.withTransactionAsync(async () => {
    for (const p of produtos) {
      await db.runAsync(
        `INSERT OR REPLACE INTO produtos (id, nome, preco, custo, stock, stock_minimo, categoria, empresa_id, ativo)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.id, p.nome, p.preco, p.custo, p.stock, p.stock_minimo, p.categoria, p.empresa_id, p.ativo ? 1 : 0]
      );
    }
  });
}

export async function getProdutosLocal(empresa_id: string) {
  const db = await getDB();
  return db.getAllAsync(`SELECT * FROM produtos WHERE empresa_id = ? AND ativo = 1 ORDER BY nome`, [empresa_id]);
}
