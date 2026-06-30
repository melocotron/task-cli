import Database from 'better-sqlite3';
import { homedir } from 'node:os';
import { join } from 'node:path';

const db = new Database(join(homedir(), '.task-cli', 'tasks.db'));
const rows = db.prepare("SELECT id, title, description FROM tasks WHERE id IN (1, 2)").all();
for (const r of rows) {
  console.log(`#${r.id}: title="${r.title}" description=${r.description === null ? 'NULL' : `"${r.description}"`}`);
}
db.close();
