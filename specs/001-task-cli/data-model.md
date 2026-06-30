# Data Model: Task CLI

**Date**: 2026-06-29

## Entidad: Tarea

Representa un pendiente individual del usuario. Identidad primaria: `id` numérico autoincremental (no uniqueness por título — ver clarificación Q3).

### Atributos

| Atributo | Tipo SQLite | Tipo TypeScript | Constraints | Notas |
|---|---|---|---|---|
| `id` | INTEGER | `number` | PRIMARY KEY, AUTOINCREMENT | Identidad única |
| `title` | TEXT | `string` | NOT NULL, length ≤ 200 | Validado en app layer (FR-021) |
| `description` | TEXT | `string \| null` | length ≤ 2000 | Opcional; `null` cuando vacío (FR-022) |
| `priority` | TEXT | `'high' \| 'medium' \| 'low'` | NOT NULL, CHECK enum | Default `'medium'` |
| `status` | TEXT | `'todo' \| 'in-progress' \| 'done'` | NOT NULL, CHECK enum | Default `'todo'` |
| `created_at` | TEXT | `string` (ISO 8601) | NOT NULL | Default `CURRENT_TIMESTAMP` |

### Schema DDL (`src/db/schema.sql`)

```sql
PRAGMA journal_mode = WAL;
PRAGMA busy_timeout = 5000;
PRAGMA foreign_keys = ON;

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

CREATE INDEX IF NOT EXISTS idx_tasks_status   ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_created  ON tasks(created_at DESC);
```

### State Machine: `status`

```
        todo ──→ in-progress ──→ done
         ↑                          │
         └──────── in-progress ◄────┤
         ↑                          │
         └────────────── done ──────┘
                    (reabrir)
```

**Transiciones válidas** (FR-012):
- `todo → in-progress`
- `in-progress → done`
- `in-progress → todo` (volver al backlog)
- `done → todo` (reabrir)

**Transición inválida** (FR-013):
- `todo → done` ❌ — mensaje: "No se puede pasar de 'todo' a 'done' directamente. Pasa primero por 'in-progress'."

### Funciones puras de acceso a datos (`src/db/tasks.ts`)

| Función | Firma | Retorno |
|---|---|---|
| `createTask` | `(title, description?, priority?) → Task` | `Task` con `id` y `created_at` |
| `getTaskById` | `(id: number) → Task \| null` | `null` si no existe |
| `listTasks` | `(filters: {status?, priority?}) → Task[]` | Ordenado `created_at DESC, id ASC` |
| `updateTaskStatus` | `(id, newStatus) → 'ok' \| 'not-found' \| 'invalid-transition'` | Resultado discriminated union |
| `updateTask` | `(id, {title?, description?, priority?}) → 'ok' \| 'not-found' \| 'invalid-input'` | Resultado discriminated union |

Todas funciones puras + un único módulo de `connection.ts` que expone `getDb(): Database.Database`.

## Sin entidades adicionales

- No hay `users`, `tags`, `categories`, `subtasks`, `dependencies` (ver spec §Out of Scope).
- DB single-table por ahora; schema migrations futuras ocurrirán vía archivos versionados `migrations/NNN_*.sql`.

## Volumen esperado

Single-user, miles de tareas como techo. Índices propuestos cubren los queries de filtro/orden sin necesidad de materialized views.
