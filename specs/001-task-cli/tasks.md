---
description: "Task list for Task CLI feature"
---

# Tasks: Task CLI

**Input**: Design documents from `/specs/001-task-cli/`

**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/cli.md ✅, quickstart.md ✅

**Tests**: NOT explicitly requested in spec. Sin tests automatizados en esta iteración (se validará manualmente vía `quickstart.md`).

**Organization**: Tasks grouped by user story (US1-US4). Cada user story es un incremento independientemente testeable.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story (US1..US4) — solo en user story phases
- Incluye ruta de archivo exacta en la descripción

## Path Conventions

- **Single project**: `src/`, `tests/` en raíz del repo
- Ajustado a estructura de `plan.md`: `src/commands/`, `src/db/`, `src/utils/`, `bin/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization per implementation plan.

- [ ] T001 Create project directories `src/commands/`, `src/db/`, `src/utils/`, `bin/`, `tests/unit/`, `tests/integration/commands/`
- [ ] T002 Create `package.json` with name `task-cli`, version `0.1.0`, `bin: { "task": "./bin/task" }`, `type: "module"`, and scripts (`build`, `dev`, `test`, `start`)
- [ ] T003 [P] Create `tsconfig.json` with strict mode, target ES2022, module NodeNext, `outDir: dist`, `rootDir: src`
- [ ] T004 [P] Create `vitest.config.ts` configured for `tests/**/*.test.ts`
- [ ] T005 Install dependencies: `commander@^12`, `better-sqlite3@^11`, `tsx@^4`, `typescript@^5`, `vitest@^2`, `@types/better-sqlite3`, `@types/node`
- [ ] T006 [P] Create `.gitignore` additions: `node_modules/`, `dist/`, `*.log`, `.DS_Store` (mantener `.opencode/` ya ignorado)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T007 Create `src/db/schema.sql` with PRAGMA statements (`journal_mode=WAL`, `busy_timeout=5000`, `foreign_keys=ON`) and `CREATE TABLE tasks` with columns id, title, description, priority, status, created_at and CHECK constraints per `data-model.md`
- [ ] T008 Create `src/db/schema_indexes.sql` with `CREATE INDEX` for status, priority, created_at DESC
- [ ] T009 Implement `src/db/connection.ts`: function `getDb(): Database.Database` that auto-creates `~/.task-cli/` directory if missing, opens the DB file in WAL mode, applies `schema.sql` and `schema_indexes.sql` on first open (idempotente), and exports a module-level singleton
- [ ] T010 Implement `src/utils/errors.ts`: helper `cliError(message: string, exitCode: number = 1): never` that prints `✗ Error: <message>` to stderr and calls `process.exit(exitCode)`; never rethrows
- [ ] T011 Implement `src/utils/validation.ts`: pure functions — `validateTitle(s: string): { ok: true } | { ok: false; reason: string }` (1-200 chars), `validateDescription(s: string): { ok: true } | { ok: false; reason: string }` (≤2000 chars), `validatePriority(s: string): 'high'|'medium'|'low'|null`, `validateStatus(s: string): 'todo'|'in-progress'|'done'|null`, `validateTransition(from, to): { ok: true } | { ok: false; reason: string }` enforcing FR-012/013
- [ ] T012 Implement `src/utils/table.ts`: pure function `formatTable(headers: string[], rows: string[][]): string` that returns ASCII table with column alignment per contract `list` output; function `formatDate(iso: string): string` returning `YYYY-MM-DD HH:mm`
- [ ] T013 Define types in `src/db/types.ts`: `export type Priority = 'high'|'medium'|'low'; export type Status = 'todo'|'in-progress'|'done'; export interface Task { id: number; title: string; description: string | null; priority: Priority; status: Status; created_at: string }`

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 - Crear tareas (Priority: P1) 🎯 MVP

**Goal**: Usuario puede ejecutar `task add <title>` y persiste una nueva tarea con estado inicial `todo`, prioridad default `medium`, ID autoincremental.

**Independent Test**: Ejecutar `task add "Comprar pan"` y verificar exit code 0 + mensaje de éxito + que `task list` muestra la tarea recién creada.

### Implementation for User Story 1

- [ ] T014 [US1] Implement `createTask(title: string, description: string | null, priority: Priority): Task` in `src/db/tasks.ts` using prepared statement with `INSERT INTO tasks (title, description, priority) VALUES (?, ?, ?) RETURNING *`; throw on validation failure
- [ ] T015 [US1] Implement `src/commands/add.ts` exporting `registerAddCommand(program: Command): void`: define `add` command with positional `<title>`, options `--priority <p>`, `--desc <d>`; default priority `medium`; on success print `✓ Tarea #<id> creada: "<title>" [<priority>]`; on error call `cliError`
- [ ] T016 [US1] Create `src/cli.ts` that imports Commander, registers the `add` command from T015, parses `process.argv`, and calls `program.parseAsync()`; entry point binario

**Checkpoint**: US1 completamente funcional y testeable independientemente.

---

## Phase 4: User Story 2 - Listar tareas (Priority: P1) 🎯 MVP

**Goal**: Usuario puede ejecutar `task list [--status X] [--priority Y]` y ve tabla con todas las tareas (o filtradas), ordenadas por fecha desc.

**Independent Test**: Crear 3 tareas vía US1, ejecutar `task list` y verificar formato tabla; ejecutar `task list --status done` con filtro sin matches y verificar salida de opción A (encabezado + mensaje).

### Implementation for User Story 2

- [ ] T017 [P] [US2] Implement `listTasks(filters?: { status?: Status; priority?: Priority }): Task[]` in `src/db/tasks.ts` with prepared statement supporting optional WHERE clauses and `ORDER BY created_at DESC, id ASC` per `data-model.md`
- [ ] T018 [US2] Implement `src/commands/list.ts` exporting `registerListCommand(program: Command): void`: define `list` command with `--status <s>` and `--priority <p>` options; on empty list print `No hay tareas registradas.`; on no matches print header + `No se encontraron tareas con el filtro aplicado.` per FR-023; on results format with `formatTable` columns `ID`, `Título`, `Estado`, `Prioridad`, `Creada` per `contracts/cli.md`
- [ ] T019 [US2] Register `list` command in `src/cli.ts` from T016 — wire `registerListCommand`

**Checkpoint**: US1 + US2 (MVP base) ambos funcionan.

---

## Phase 5: User Story 3 - Cambiar estado de tarea (Priority: P2)

**Goal**: Usuario puede ejecutar `task status <id> <nuevo-estado>` y el sistema valida la transición y actualiza; rechaza `todo → done` con mensaje claro.

**Independent Test**: Crear tarea (US1), ejecutar `task status <id> done` y verificar mensaje de error de transición inválida; ejecutar `task status <id> in-progress` luego `done` y verificar cambio.

### Implementation for User Story 3

- [ ] T020 [P] [US3] Implement `getTaskById(id: number): Task | null` in `src/db/tasks.ts` with prepared statement `SELECT * FROM tasks WHERE id = ?`
- [ ] T021 [US3] Implement `updateTaskStatus(id: number, newStatus: Status): { ok: true; task: Task } | { ok: false; reason: 'not-found' | 'invalid-transition' }` in `src/db/tasks.ts`: reads current status, calls `validateTransition`, performs UPDATE if valid, returns discriminated union per `data-model.md`
- [ ] T022 [US3] Implement `src/commands/status.ts` exporting `registerStatusCommand(program: Command): void`: define `status` command with positional `<id>` and `<nuevo-estado>`; on success print `✓ Tarea #<id> actualizada: <from> → <to>`; on not-found call `cliError("Tarea con ID <id> no encontrada")`; on invalid-transition use `cliError` with the reason from `validateTransition`
- [ ] T023 [US3] Register `status` command in `src/cli.ts`

**Checkpoint**: US1, US2 y US3 funcionan independientemente.

---

## Phase 6: User Story 4 - Actualizar tarea (Priority: P3)

**Goal**: Usuario puede ejecutar `task update <id> [--title X] [--desc Y] [--priority Z]` para modificar campos de tarea existente.

**Independent Test**: Crear tarea (US1), ejecutar `task update 1 --title "nuevo" --priority low`, verificar cambios con `task list`.

### Implementation for User Story 4

- [ ] T024 [P] [US4] Implement `updateTask(id: number, patch: { title?: string; description?: string | null; priority?: Priority }): { ok: true; task: Task } | { ok: false; reason: 'not-found' | 'invalid-input' }` in `src/db/tasks.ts`: validates each provided field with `validation.ts`, builds dynamic UPDATE, returns discriminated union
- [ ] T025 [US4] Implement `src/commands/update.ts` exporting `registerUpdateCommand(program: Command): void`: define `update` command with positional `<id>` and options `--title <s>`, `--desc <s>`, `--priority <p>`; require at least one option (else `cliError`); empty `--title` invalid; on success print `✓ Tarea #<id> actualizada.`; on not-found call `cliError("Tarea con ID <id> no encontrada")`
- [ ] T026 [US4] Register `update` command in `src/cli.ts`

**Checkpoint**: Todas las 4 user stories funcionan independientemente.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Distribución del binario + validación manual E2E + commits finales.

- [ ] T027 [P] Create `bin/task` executable (POSIX shell wrapper: `#!/usr/bin/env bash` invoking `tsx src/cli.ts "$@"`); make executable con `chmod +x bin/task` (en Windows este paso lo omite npm al hacer link global)
- [ ] T028 Update `src/cli.ts` to use `process.chdir()` to project root, configure program version from `package.json`, and ensure `--help` shows help in Spanish (commander's `.description()` and `.name('task')`)
- [ ] T029 [P] Validate Phase 3 setup by running `npm install` — confirmar que no hay errores de instalación
- [ ] T030 [P] Validate DB initialization by running `node --import tsx src/cli.js add "test"` desde repo root; verify file `~/.task-cli/tasks.db` is created with WAL mode (`PRAGMA journal_mode` returns `wal`)
- [ ] T031 Run through `quickstart.md` US1 acceptance scenarios from project root (via `tsx src/cli.ts add ...`), verifying exit codes and message outputs match contracts
- [ ] T032 Run through `quickstart.md` US2, US3, US4 acceptance scenarios likewise, recording any discrepancies with `contracts/cli.md`
- [ ] T033 [P] Verify Spanish messages (FR-018): all error/help/success strings read in Spanish; no English leaked to user-facing output
- [ ] T034 [P] Verify exit codes (FR-015): every CLI invocation exits with 0 on success, 1 on error (run `echo $?` after each test)
- [ ] T036 [P] Run performance smoke test from `quickstart.md` (SC-001..003): `for i in $(seq 1 1000); do task add "Tarea $i" > /dev/null; done` y medir con `time task list` (<500ms) y `time task list --status todo` (<300ms)
- [ ] T037 [P] Verify FR-024: ejecutar `task add "X" --desc ""` y luego `task list` (description queda NULL/vacía), y `task update 1 --desc ""` (igual comportamiento); confirmar que DB almacena NULL, no string vacío
- [ ] T035 Final commit en `001-task-cli` con mensaje `feat: implement task CLI with all user stories`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 (T001-T006) — **BLOCKS** all user stories
- **Phase 3 (US1)**: Depends on Phase 2 (T007-T013)
- **Phase 4 (US2)**: Depends on Phase 2; can run in parallel con US3/US4
- **Phase 5 (US3)**: Depends on Phase 2; can run in parallel con US2/US4
- **Phase 6 (US4)**: Depends on Phase 2; can run in parallel con US2/US3
- **Phase 7 (Polish)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: Can start after Foundational — no dependency on other stories
- **US2 (P1)**: Can start after Foundational — independent (queries DB)
- **US3 (P2)**: Can start after Foundational — uses `getTaskById` defined en su propia fase
- **US4 (P3)**: Can start after Foundational — independent (queries DB)

### Within Each User Story

- DB function (pure) before command module
- Command module before `cli.ts` registration
- Validation before DB access
- Story complete (incl. `cli.ts` register) before moving to next priority

### Parallel Opportunities

- **Phase 2**: Tasks T010-T013 can run in parallel (different files, no inter-dependencies en utils/)
- **Phase 3-6**: US2, US3, US4 can be developed in parallel after Foundational — each owns different `src/db/tasks.ts` functions and different `src/commands/*.ts` files
- **Phase 7**: All `[P]` validation tasks can run in parallel

---

## Implementation Strategy

### MVP First (US1 + US2)

1. Complete Phase 1: Setup (T001-T006)
2. Complete Phase 2: Foundational (T007-T013) — critical block
3. Complete Phase 3: US1 — Crear tareas
4. Complete Phase 4: US2 — Listar tareas
5. **STOP and VALIDATE**: Run quickstart.md US1+US2; tasks #1 and #2 demo
6. Si listo, ya hay MVP demo: `task add` + `task list`

### Incremental Delivery

1. Setup + Foundational → foundation ready
2. Add US1 (Crear) → test independently → commit
3. Add US2 (Listar) → test independently → commit (MVP!)
4. Add US3 (Status) → test independently → commit
5. Add US4 (Update) → test independently → commit
6. Polish phase: binario, validación quickstart, commit final

### Parallel Team Strategy

With multiple devs:
1. Equipo completa Setup + Foundational juntos
2. Foundational done:
   - Dev A: US1 (add) + US2 (list)
   - Dev B: US3 (status)
   - Dev C: US4 (update)
3. Polish phase juntos

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label mapea a specific user story para trazabilidad
- Cada user story es independientemente completable y testeable
- Sin tests automatizados (decisión del curso): validación manual vía quickstart.md
- Commit after each task or logical group (e.g., after each US complete)
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
- Constitución: respetar principios I-VI en cada task (TS, SQLite, flat structure, funcional, Commander, no stack traces)
