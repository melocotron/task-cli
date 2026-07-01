import { getDb } from './connection.js';
import type { Task, Priority, Status } from './types.js';

export function createTask(
  title: string,
  description: string | null,
  priority: Priority
): Task {
  const db = getDb();
  const stmt = db.prepare(
    `INSERT INTO tasks (title, description, priority) VALUES (?, ?, ?) RETURNING *`
  );
  const row = stmt.get(title, description, priority) as Task;
  return row;
}

export function listTasks(filters?: { status?: Status; priority?: Priority }): Task[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (filters?.status) {
    conditions.push('status = ?');
    params.push(filters.status);
  }
  if (filters?.priority) {
    conditions.push('priority = ?');
    params.push(filters.priority);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const stmt = db.prepare(
    `SELECT * FROM tasks ${where} ORDER BY created_at DESC, id ASC`
  );
  return stmt.all(...params) as Task[];
}

export function getTaskById(id: number): Task | null {
  const db = getDb();
  const stmt = db.prepare(`SELECT * FROM tasks WHERE id = ?`);
  const row = stmt.get(id) as Task | undefined;
  return row ?? null;
}

export type StatusUpdateResult =
  | { ok: true; task: Task; previousStatus: Status }
  | { ok: false; reason: 'not-found' | 'invalid-transition'; message: string };

export function updateTaskStatus(
  id: number,
  newStatus: Status,
  isValidTransition: (from: Status, to: Status) => { ok: true } | { ok: false; reason: string }
): StatusUpdateResult {
  const current = getTaskById(id);
  if (current === null) {
    return { ok: false, reason: 'not-found', message: `Tarea con ID ${id} no encontrada` };
  }

  const validation = isValidTransition(current.status, newStatus);
  if (!validation.ok) {
    return {
      ok: false,
      reason: 'invalid-transition',
      message: validation.reason,
    };
  }

  const db = getDb();
  const stmt = db.prepare(`UPDATE tasks SET status = ? WHERE id = ? RETURNING *`);
  const updated = stmt.get(newStatus, id) as Task;
  return { ok: true, task: updated, previousStatus: current.status };
}

export type UpdateResult =
  | { ok: true; task: Task }
  | { ok: false; reason: 'not-found' | 'invalid-input'; message: string };

export function updateTask(
  id: number,
  patch: {
    title?: string;
    description?: string | null;
    priority?: Priority;
  }
): UpdateResult {
  const current = getTaskById(id);
  if (current === null) {
    return { ok: false, reason: 'not-found', message: `Tarea con ID ${id} no encontrada` };
  }

  const sets: string[] = [];
  const params: (string | number | null)[] = [];

  if (patch.title !== undefined) {
    sets.push('title = ?');
    params.push(patch.title);
  }
  if (patch.description !== undefined) {
    sets.push('description = ?');
    params.push(patch.description);
  }
  if (patch.priority !== undefined) {
    sets.push('priority = ?');
    params.push(patch.priority);
  }

  if (sets.length === 0) {
    return { ok: false, reason: 'invalid-input', message: 'No hay campos para actualizar' };
  }

  params.push(id);
  const db = getDb();
  const stmt = db.prepare(`UPDATE tasks SET ${sets.join(', ')} WHERE id = ? RETURNING *`);
  const updated = stmt.get(...params) as Task;
  return { ok: true, task: updated };
}

export type DeleteResult =
  | { ok: true }
  | { ok: false; reason: 'not-found' | 'invalid-status'; message: string };

export function deleteTask(id: number): DeleteResult {
  const current = getTaskById(id);
  if (current === null) {
    return { ok: false, reason: 'not-found', message: `Tarea con ID ${id} no encontrada.` };
  }
  if (current.status !== 'todo') {
    return {
      ok: false,
      reason: 'invalid-status',
      message: `No se puede eliminar la tarea #${id} porque está en estado "${current.status}". Cámbiala a "todo" primero con: task status ${id} todo`,
    };
  }
  const db = getDb();
  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  return { ok: true };
}
