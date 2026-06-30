import Database, { type Database as DatabaseType } from 'better-sqlite3';
import { mkdirSync, existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const TASK_CLI_DIR = join(homedir(), '.task-cli');
const DB_PATH = join(TASK_CLI_DIR, 'tasks.db');

let _db: DatabaseType | null = null;

function readSqlFile(relativePath: string): string {
  const currentFile = fileURLToPath(import.meta.url);
  const currentDir = dirname(currentFile);
  return readFileSync(join(currentDir, relativePath), 'utf-8');
}

function applySchema(db: DatabaseType): void {
  const schema = readSqlFile('schema.sql');
  db.exec(schema);
  const indexes = readSqlFile('schema_indexes.sql');
  db.exec(indexes);
}

export function getDb(): DatabaseType {
  if (_db !== null) return _db;

  if (!existsSync(TASK_CLI_DIR)) {
    mkdirSync(TASK_CLI_DIR, { recursive: true });
  }

  const db = new Database(DB_PATH);
  applySchema(db);

  _db = db;
  return _db;
}

export function getDbPath(): string {
  return DB_PATH;
}

export function closeDb(): void {
  if (_db !== null) {
    _db.close();
    _db = null;
  }
}
