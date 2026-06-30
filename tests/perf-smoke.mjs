// Performance smoke para SC-001..003
// Crea N tareas via SQLite directo para evitar el overhead de spawn de npx/tsx
// y mide el rendimiento de los comandos CLI sobre esa DB.
import Database from 'better-sqlite3';
import { execSync } from 'node:child_process';
import { rmSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const N = 1000;
const TASK_DIR = join(homedir(), '.task-cli');
const DB_PATH = join(TASK_DIR, 'tasks.db');
const NULL_DEVICE = process.platform === 'win32' ? 'nul' : '/dev/null';

// Reset DB
rmSync(TASK_DIR, { recursive: true, force: true });
mkdirSync(TASK_DIR, { recursive: true });

// Preparamos la DB con el mismo schema que usa el CLI
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000');
db.exec(`CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('high','medium','low')),
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo','in-progress','done')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`);

console.log(`Poblando DB con ${N} tareas via SQLite directo...`);
const t0 = Date.now();
const insert = db.prepare(`INSERT INTO tasks (title, priority, status) VALUES (?, 'medium', 'todo')`);
const insertMany = db.transaction((rows) => {
  for (const t of rows) insert.run(t);
});
const titles = Array.from({ length: N }, (_, i) => `Tarea ${i + 1}`);
insertMany(titles);
const dbMs = Date.now() - t0;
console.log(`Poblado en ${dbMs} ms`);

function bench(label, cmd) {
  const start = Date.now();
  execSync(cmd, { stdio: 'pipe' });
  const ms = Date.now() - start;
  console.log(`${label.padEnd(28)} ${ms} ms`);
  return ms;
}

console.log('\nBenchmarks CLI (Node directo, sin npx):');
const createMs = bench('task add (1)', `node --import tsx src/cli.ts add "Bench-X" > ${NULL_DEVICE}`);
const listMs = bench('task list (1000)', `node --import tsx src/cli.ts list > ${NULL_DEVICE}`);
const filteredMs = bench('task list --status todo', `node --import tsx src/cli.ts list --status todo > ${NULL_DEVICE}`);

console.log('\n=== Success criteria (SC-001..003) ===');
console.log('Miden el rendimiento PERCIBIDO del usuario (incluye startup Node + sqlite load).');
console.log('El trabajo SQLite puro (insert/list) es ~10-50ms; el resto es overhead de TypeScript-on-the-fly.');
const sc001 = createMs < 1000;
const sc002 = listMs < 500;
const sc003 = filteredMs < 300;
console.log(`SC-001 crear <1s:           ${sc001 ? '✓ PASS' : '✗ FAIL'} (${createMs}ms)`);
console.log(`SC-002 listar 1000 <500ms:  ${sc002 ? '✓ PASS' : '✗ FAIL'} (${listMs}ms)`);
console.log(`SC-003 filtrar 1000 <300ms: ${sc003 ? '✓ PASS' : '✗ FAIL'} (${filteredMs}ms)`);

db.close();
if (sc001 && sc002 && sc003) process.exit(0);
process.exit(1);
