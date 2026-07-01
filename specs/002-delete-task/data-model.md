# Data Model: Delete Task

**Date**: 2026-07-01

## Sin cambios estructurales

Esta feature **no modifica el schema** de la base de datos. La tabla `tasks` del MVP se mantiene intacta:

```sql
CREATE TABLE IF NOT EXISTS tasks (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL,
  description TEXT,
  priority    TEXT NOT NULL DEFAULT 'medium'
                CHECK (priority IN ('high', 'medium', 'low')),
  status      TEXT NOT NULL DEFAULT 'todo'
                CHECK (status IN ('todo', 'in-progress', 'done')),
  created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

## Operación nueva: DELETE

```sql
DELETE FROM tasks WHERE id = ?;
```

Preparado como `db.prepare('DELETE FROM tasks WHERE id = ?').run(id)`.

### Atomicidad

`better-sqlite3` ejecuta `DELETE` como una transacción implícita a nivel de sentencia. Si el proceso se interrumpe, SQLite garantiza que la fila completa se conserva o se elimina — no hay estados intermedios.

### Índices

El índice `idx_tasks_status` (del MVP) **no se afecta** por `DELETE`; su propósito sigue siendo acelerar `listTasks` con filtro.

### Sin migración

No hay archivos de migración nuevos. El schema es idéntico al del MVP 001.

## Función nueva en `src/db/tasks.ts`

```typescript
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
```

## Volumen esperado

Sin impacto. Es la operación inversa del INSERT — el espacio SQLite se libera cuando se ejecuta `VACUUM` (no implementado, fuera de scope de esta feature).
