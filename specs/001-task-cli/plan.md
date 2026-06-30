# Implementation Plan: Task CLI

**Branch**: `001-task-cli` | **Date**: 2026-06-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-task-cli/spec.md`

## Summary

Construir un CLI local de gestión de tareas personales que persiste en SQLite vía `better-sqlite3`, parsea argumentos con `Commander.js`, y se distribuye como binario ejecutable desde terminal. Estructura plana (`commands/`, `db/`, `utils/`) sin clean architecture. Estilo funcional sobre clases. Mensajes en español.

## Technical Context

**Language/Version**: TypeScript 5.x sobre Node.js LTS (≥20.x)
**Primary Dependencies**: `commander` (CLI parsing), `better-sqlite3` (almacenamiento local)
**Storage**: SQLite local en `~/.task-cli/tasks.db` (modo WAL habilitado)
**Testing**: vitest (unit + integration de comandos CRUD contra DB temporal)
**Target Platform**: Windows, macOS, Linux (binarios por SO)
**Project Type**: cli (single project, distribución npm con binario)
**Performance Goals**: <1s crear tarea; <500ms listar 1000; <300ms filtrar 1000 (SC-001..003)
**Constraints**: Sin stack traces al usuario; exit codes 0/1; mensajes en español
**Scale/Scope**: Single-user local, hasta miles de tareas, sin concurrencia humana

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principio | Cumplimiento | Notas |
|---|---|---|---|
| I | TypeScript + Node.js LTS | ✅ Cumple | tsx para ejecución directa en dev |
| II | SQLite + better-sqlite3 | ✅ Cumple | DB en `~/.task-cli/tasks.db`, WAL habilitado |
| III | Estructura plana `commands/`, `db/`, `utils/` | ✅ Cumple | Ver sección Project Structure |
| IV | Funcional sobre clases | ✅ Cumple | Funciones puras, camelCase variables, PascalCase tipos |
| V | Commander.js | ✅ Cumple | Para parseo de argumentos y subcomandos |
| VI | Manejo de errores sin stack traces | ✅ Cumple | Try/catch con mensajes accionables, exit 1 |

**Veredicto**: ✅ Pasa sin violaciones. No requiere Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/001-task-cli/
├── plan.md              # Este archivo
├── research.md          # Phase 0: research de patrones Commander + better-sqlite3
├── data-model.md        # Phase 1: schema SQLite + tipos TypeScript
├── contracts/
│   └── cli.md           # Phase 1: contratos de comandos del CLI
├── quickstart.md        # Phase 1: escenarios de validación E2E
└── tasks.md             # Phase 2: tasks breakdown (lo genera /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── commands/
│   ├── add.ts           # Subcomando `task add`
│   ├── list.ts          # Subcomando `task list`
│   ├── status.ts        # Subcomando `task status`
│   └── update.ts        # Subcomando `task update`
├── db/
│   ├── connection.ts    # Apertura/e inicialización de SQLite (PRAGMA WAL, schema)
│   ├── tasks.ts         # Funciones puras de acceso a datos (getById, list, update, etc.)
│   └── schema.sql       # DDL: CREATE TABLE tasks
└── utils/
    ├── errors.ts        # Helper para errores accionables (sin stack trace)
    ├── validation.ts    # Validación de título, descripción, transiciones
    └── table.ts         # Formateo de tabla ASCII para `list`

bin/
└── task                 # Symlink/entry point: `#!/usr/bin/env tsx src/cli.ts`

src/cli.ts               # Entry point: configura Commander.js y registra subcomandos

package.json             # { "bin": { "task": "./bin/task" } }
tsconfig.json
vitest.config.ts

tests/
├── unit/
│   ├── validation.test.ts
│   ├── errors.test.ts
│   └── table.test.ts
└── integration/
    ├── db.test.ts             # CRUD contra DB SQLite temporal
    └── commands/
        ├── add.test.ts
        ├── list.test.ts
        ├── status.test.ts
        └── update.test.ts
```

**Structure Decision**: Opción 1 (Single project) — CLI simple, todo en `src/`. Estructura plana por funcionalidad como exige la constitución. Sin layers ni clean architecture.

## Complexity Tracking

> No aplica — ninguna violación constitucional que justifique complejidad adicional.
