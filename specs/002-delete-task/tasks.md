---
description: "Task list for Delete Task (status guard) feature"
---

# Tasks: Delete Task (status guard)

**Input**: Design documents from `/specs/002-delete-task/`

**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/cli.md ✅, quickstart.md ✅

**Tests**: NOT explicitly requested. Sin tests automatizados en esta iteración (validación manual vía `quickstart.md`).

**Organization**: Tasks grouped by user story (US1, US2, US3 — las 3 son P1). Foundational es mínima porque reutiliza infraestructura del MVP 001.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story (US1..US3) — solo en user story phases
- Incluye ruta de archivo exacta en la descripción

## Path Conventions

- **Single project**: `src/`, `tests/` en raíz del repo
- Reutiliza estructura del MVP: `src/commands/`, `src/db/`, `src/utils/`

---

## Phase 1: Foundational (Mínima — reuso masivo del MVP)

**Purpose**: Verificar que la infraestructura del MVP 001 sigue accesible sin cambios.

**⚠️ CRITICAL**: No user story work puede empezar hasta confirmar que la importación de módulos heredados funciona.

- [ ] T001 Verify imports from MVP 001 work: `getTaskById` exportado de `src/db/tasks.ts` y `cliError`/`cliSuccess` de `src/utils/errors.ts` siguen disponibles (sin acción si compila: `npx tsc --noEmit`)

**Checkpoint**: Foundation ready — extensiones pueden comenzar.

---

## Phase 2: User Story 1 - Eliminar tarea en estado "todo" (Priority: P1)

**Goal**: Usuario puede ejecutar `task delete <id>` y la fila desaparece cuando está en `todo`.

**Independent Test**: Crear tarea (US1 del MVP), ejecutar `task delete <id>`, verificar mensaje `✓ Tarea #<id> eliminada.` y que `task list` no la muestre.

### Implementation for User Story 1

- [ ] T002 [US1] Ampliar `src/db/tasks.ts`: añadir función `deleteTask(id: number): DeleteResult` (excluyendo la rama de validación de estado — se maneja en otra US) retornando `{ ok: true } | { ok: false; reason: 'not-found' | 'invalid-status'; message: string }`; primeramente solo maneja `not-found` (luego se ampliará)
- [ ] T003 [US1] Crear `src/commands/delete.ts`: exporta `registerDeleteCommand(program: Command)` con argumento posicional `<id>`; valida que sea entero positivo (CLIError si no); llama a `deleteTask`; en éxito imprime `✓ Tarea #<id> eliminada.`; en error llama a `cliError(message)`

**Checkpoint**: US1 parcialmente funcional. Las fallas por estado no se manejan todavía (vienen en US2).

---

## Phase 3: User Story 2 - Rechazo por estado no permitido (Priority: P1)

**Goal**: Si la tarea está en `in-progress` o `done`, `task delete` falla con mensaje accionable citando el comando para revertir.

**Independent Test**: Crear tarea, llevar a `in-progress`, ejecutar `task delete` y verificar mensaje con formato completo (incluyendo `task status <id> todo`).

### Implementation for User Story 2

- [ ] T004 [US2] Ampliar `deleteTask` en `src/db/tasks.ts`: añadir validación de status; si `current.status !== 'todo'` retornar `{ ok: false, reason: 'invalid-status', message: \`No se puede eliminar la tarea #${id} porque está en estado "${current.status}". Cámbiala a "todo" primero con: task status ${id} todo\` }`
- [ ] T005 [P] [US2] Validar manualmente: con DB pre-poblada de `tests/perf-smoke.mjs`, ejecutar `delete` sobre tarea en `in-progress` y observar mensaje completo

**Checkpoint**: US2 funcional. La tarea no se elimina cuando está en estado distinto a `todo`.

---

## Phase 4: User Story 3 - Rechazo por ID no existente (Priority: P1)

**Goal**: `task delete 9999` falla con mensaje claro sin afectar otras filas.

**Independent Test**: Ejecutar `task delete 9999` y verificar mensaje `✗ Error: Tarea con ID 9999 no encontrada.` con exit code 1.

### Implementation for User Story 3

- [ ] T006 [US3] US3 ya implementada en T002 (la rama `not-found` cubre este scenario); sin acción adicional

**Checkpoint**: Las 3 US funcionales (US1, US2, US3).

---

## Phase 5: Polish & Cross-Cutting

- [ ] T007 [P] Validar acceptance scenarios completos ejecutando los pasos de `specs/002-delete-task/quickstart.md` (US1, US2, US3, edge cases); capturar discrepancias
- [ ] T008 [P] Verificar exit codes 0/1 (heredado del MVP; SC-002)
- [ ] T009 [P] Verificar mensajes en español, sin stack traces (heredado del MVP)
- [ ] T010 [P] Smoke test de regresión MVP: ejecutar `add`, `list`, `status`, `update` — todos deben seguir funcionando
- [ ] T011 [P] Performance smoke (SC-001): poblar DB con `tests/perf-smoke.mjs`; ejecutar `task delete 1` y medir <1s
- [ ] T012 Actualizar `README.md`: añadir sección "Eliminar tareas" con tabla de flags del comando nuevo
- [ ] T013 Final commit en `002-delete-task` con mensaje `feat: implement delete command with status guard`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Foundational)**: Sin dependencias — start immediately
- **Phase 2 (US1)**: Depends on Phase 1 (T001)
- **Phase 3 (US2)**: Depends on Phase 2 (T002 → T004 modifica la misma función)
- **Phase 4 (US3)**: Sin acción nueva; depende de T002
- **Phase 5 (Polish)**: Depends on Phase 2, 3, 4 (todos los US completos)

### User Story Dependencies

- **US1 (P1)**: Funciona después de T001 y T003 (delete sin guard de estado)
- **US2 (P1)**: Ampliación de US1 (T004 modifica T002); depende de T002
- **US3 (P1)**: Implementada en T002 misma; sin acción nueva

### Within Each User Story

- Función DB pura antes que módulo de comando
- Módulo de comando antes que registro en `cli.ts`

### Parallel Opportunities

- **Phase 5**: T007-T011 son todas [P] — pueden correr en secuencia (no archivos diferentes)
- **Phase 1**: solo T001 — sin paralelismo

---

## Implementation Strategy

### MVP First

1. Complete Phase 1: Foundational (T001)
2. Complete Phase 2: US1 (T002, T003)
3. Complete Phase 3: US2 (T004-T005)
4. Complete Phase 4: US3 (T006 — sin acción)
5. **STOP and VALIDATE**: Tests manuales — confirmar `task delete` funciona en todas las ramas
6. Polish (T007-T013)

### Incremental Delivery

1. Foundational → extension ready
2. Add US1 (delete sin guard) → test manually → commit
3. Add US2 (guard estado) → test manually → commit
4. US3 simultáneo con US2 (ya implementada) → commit
5. Polish + README + commit final → merge a main

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label mapea a specific user story para trazabilidad
- Cada user story es independientemente completable y testeable (US1 sin guard → US2 añade guard → US3 ya estaba)
- Sin tests automatizados (decisión del curso): validación manual vía quickstart.md
- Commit after each task or logical group (e.g., after each US complete)
- Stop at any checkpoint to validate story independently
- Reusa imports del MVP 001: `getTaskById`, `cliError`, `cliSuccess`
- NO se añaden dependencias ni se cambia schema — extensión pura
