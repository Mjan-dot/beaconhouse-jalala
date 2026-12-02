// src/lib/db.ts — SQLite database connection using better-sqlite3 with prepared statement caching
import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'
import crypto from 'crypto'

const DB_PATH = process.env.DATABASE_URL?.replace('file:', '') || './dev.db'
const SCHEMA_PATH = path.join(process.cwd(), 'schema.sql')

export function generateId(): string {
  return crypto.randomUUID().replace(/-/g, '')
}

const globalForDb = globalThis as unknown as {
  __bh_db?: Database.Database
  __bh_stmts?: Map<string, Database.Statement>
}

if (!globalForDb.__bh_stmts) {
  globalForDb.__bh_stmts = new Map()
}

export function getDb(): Database.Database {
  if (!globalForDb.__bh_db) {
    const db = new Database(DB_PATH)
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')
    db.pragma('synchronous = NORMAL')

    // Initialize schema
    if (fs.existsSync(SCHEMA_PATH)) {
      const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8')
      db.exec(schema)
    }
    globalForDb.__bh_db = db
  }
  return globalForDb.__bh_db
}

export function closeDb() {
  if (globalForDb.__bh_db) {
    globalForDb.__bh_stmts?.clear()
    globalForDb.__bh_db.close()
    globalForDb.__bh_db = undefined
  }
}

function getStatement(sql: string): Database.Statement {
  const database = getDb()
  let stmt = globalForDb.__bh_stmts!.get(sql)
  if (!stmt) {
    stmt = database.prepare(sql)
    globalForDb.__bh_stmts!.set(sql, stmt)
  }
  return stmt
}

// Generic query helpers
export function queryAll<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): T[] {
  const stmt = getStatement(sql)
  return stmt.all(...params) as T[]
}

export function queryOne<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): T | undefined {
  const stmt = getStatement(sql)
  return stmt.get(...params) as T | undefined
}

export function execute(
  sql: string,
  params: unknown[] = []
): Database.RunResult {
  const stmt = getStatement(sql)
  return stmt.run(...params)
}

export function transaction<T>(fn: () => T): T {
  const database = getDb()
  return database.transaction(fn)()
}
