# Feature Specification: Delete Task (status guard)

**Feature Branch**: `002-delete-task`

**Created**: 2026-07-01

**Status**: Draft

**Input**: User description: "Eliminar una tarea solo si está en estado 'todo'"

## Clarifications

### Session 2026-07-01

- Q: ¿Hard delete vs soft delete? → A: Hard delete (la fila desaparece de SQLite)
- Q: ¿Confirmación con `--force`? → A: No requiere — el guard de estado="todo" ES la confirmación implícita
- Q: ¿Por id o por batch/filtros? → A: Solo por id (`task delete <id>`); batch se deja fuera de scope
- Q: ¿Mensajes en español, exit 0/1, sin stack traces? → A: Igual que resto del proyecto (FR-014/015/018)

## User Scenarios & Testing

### User Story 1 - Eliminar tarea en estado "todo" (Priority: P1)

Como usuario quiero eliminar permanentemente una tarea que aún no he empezado (estado `todo`) para mantener mi lista limpia.

**Why this priority**: Es la única forma de quitar tareas de la lista una vez creadas. Sin esto, la lista crece indefinidamente con residuos.

**Independent Test**: Crear una tarea, ejecutar `task delete <id>` y verificar que desaparece de `task list` y que la fila ya no existe en la DB.

**Acceptance Scenarios**:

1. **Given** una tarea existente en estado "todo" con ID 1, **When** ejecuto `task delete 1`, **Then** la tarea se elimina permanentemente y deja de aparecer en `task list`
2. **Given** una tarea en estado "todo", **When** ejecuto `task delete 1`, **Then** el comando imprime `✓ Tarea #1 eliminada.` y termina con exit code 0
3. **Given** una tarea recién creada (estado "todo" por defecto), **When** ejecuto `task delete <id>`, **Then** la operación tiene éxito sin confirmación

---

### User Story 2 - Rechazo por estado no permitido (Priority: P1)

Como usuario, si intento eliminar una tarea que ya está en `in-progress` o `done`, el sistema debe rechazarlo con un mensaje accionable que me indique cómo proceder (revertir primero a `todo`).

**Why this priority**: Es el guard de seguridad principal. Sin este rechazo, el usuario podría borrar accidentalmente trabajo en curso o ya completado.

**Independent Test**: Crear tarea, mover a `in-progress`, intentar `task delete` y verificar el mensaje de rechazo con exit code 1.

**Acceptance Scenarios**:

1. **Given** una tarea en estado "in-progress" con ID 1, **When** ejecuto `task delete 1`, **Then** el comando falla con el mensaje: `✗ Error: No se puede eliminar la tarea #1 porque está en estado "in-progress". Cámbiala a "todo" primero con: task status 1 todo` y sale con exit code 1
2. **Given** una tarea en estado "done", **When** ejecuto `task delete 1`, **Then** el comando falla con el mismo formato de mensaje adaptado a estado "done"
3. **Given** una tarea en estado "todo" actual, **When** la elimino, **Then** si tenía previamente estados `in-progress`/`done`, no importa — solo el estado actual al momento de eliminar es el que se valida

---

### User Story 3 - Rechazo por ID no existente (Priority: P1)

Como usuario, si paso un ID que no existe, el sistema debe rechazarlo con un mensaje claro sin causar efectos colaterales.

**Why this priority**: Manejo de errores esperado en cualquier CLI. Sin esto, errores de tipeo serían opacos.

**Independent Test**: Ejecutar `task delete 9999` y verificar mensaje de "no encontrada" con exit code 1.

**Acceptance Scenarios**:

1. **Given** no existe la tarea con ID 9999, **When** ejecuto `task delete 9999`, **Then** el comando falla con el mensaje `✗ Error: Tarea con ID 9999 no encontrada.` y sale con exit code 1
2. **Given** una lista con tareas [1,2,3], **When** ejecuto `task delete 5`, **Then** las tareas 1,2,3 no se modifican (atomicidad)

---

### Edge Cases

- ¿Qué pasa si ID no es numérico (`task delete abc`)? El sistema debe rechazarlo con mensaje de validación antes de tocar la DB
- ¿Qué pasa si ID es 0 o negativo? Se trata como ID inválido (mismo mensaje)
- ¿Qué pasa si la DB está bloqueada (otra instancia)? Se respeta el `busy_timeout=5000ms` ya configurado, luego error claro
- ¿Qué pasa si la tarea no existe pero la DB existe? Solo el mensaje de "no encontrada"
- ¿Se hace rollback si algo falla mid-transaction? better-sqlite3 gestiona la transacción implícitamente; sin transacción manual es atómico por sentencia

## Requirements

### Functional Requirements

- **FR-001**: El sistema DEBE permitir eliminar una tarea por su ID numérico
- **FR-002**: El sistema DEBE rechazar la eliminación si la tarea está en estado distinto a "todo" con mensaje accionable
- **FR-003**: El sistema DEBE rechazar la eliminación si el ID no existe con mensaje claro
- **FR-004**: El sistema DEBE validar que el ID es un número entero positivo (rechazar 0, negativos, no-numéricos)
- **FR-005**: El sistema DEBE eliminar la fila físicamente (hard delete) sin soft delete
- **FR-006**: El sistema DEBE mostrar mensajes en español
- **FR-007**: El sistema DEBE usar exit codes 0 (éxito) y 1 (error), coherente con el resto del CLI
- **FR-008**: El sistema DEBE mostrar la confirmación con el formato `✓ Tarea #<id> eliminada.`
- **FR-009**: El sistema DEBE usar el mismo connection, errores y validación que el resto del CLI

### Non-Functional Requirements

- **NFR-001**: La eliminación debe ser atómica (todo o nada, sin estados intermedios visibles)
- **NFR-002**: Sin stack traces (igual que FR-014 del MVP)
- **NFR-003**: Rendimiento sub-segundo (igual que SC-001 del MVP)

### Key Entities

- **Tarea** (existente): la fila a eliminar. Atributos relevantes para esta feature: `id` (PK), `status` (validado contra `'todo'`)

No se introducen nuevas entidades.

### Out of Scope (heredado + específico)

- **Heredado del MVP**: autenticación, sync externa, due dates, subtareas, tags, web UI, REST API
- **Específico de esta feature**:
  - Batch delete (`task delete --status done`)
  - Soft delete / papelera de reciclaje
  - Confirmación interactiva (`y/n` por stdin)
  - Flag `--force` para saltar el guard (no se necesita porque el guard de estado lo sustituye)

## Success Criteria

### Measurable Outcomes

- **SC-001**: Eliminar una tarea debe tomar menos de 1 segundo
- **SC-002**: Exit code 0 cuando la tarea está en "todo" y se elimina; 1 en cualquier error
- **SC-003**: El usuario puede recuperarse del rechazo sin perder contexto (mensaje accionable)
- **SC-004**: No se introduce regresión en `task add/list/status/update` (tests de humo siguen pasando)

## Assumptions

- La DB mantiene su esquema y ubicación definidos en la feature 001 (`~/.task-cli/tasks.db`)
- El connection singleton de `src/db/connection.ts` está disponible y compartido
- Las funciones de `src/utils/errors.ts` (`cliError`, `cliSuccess`) y `src/utils/validation.ts` (`validateStatus`) ya existen y se reutilizan
- El usuario entiende que "todo" es el único estado eliminable; no se requiere UX explanation adicional
