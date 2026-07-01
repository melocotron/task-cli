# Implementation Plan: Delete Task (status guard)

**Branch**: `002-delete-task` | **Date**: 2026-07-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-delete-task/spec.md`

## Summary

Añadir el subcomando `task delete <id>` al CLI existente. La eliminación solo procede si la tarea está en estado `'todo'` (FR-002); cualquier otro estado se rechaza con un mensaje accionable que indica cómo revertir primero. Hard delete a nivel SQLite, sin confirmación explícita porque el guard de estado funciona como confirmación implícita.

Toda la infraestructura (DB, conexión, validación, errores) ya existe del MVP 001; esta feature **no añade dependencias ni cambia schema**. Es una adición pura de un subcomando y una función de DB.

## Technical Context

**Language/Version**: TypeScript 5.x sobre Node.js 20+ LTS (heredado del MVP)
**Primary Dependencies**: `commander`, `better-sqlite3`, `tsx`, `vitest` (sin nuevas; heredado del MVP)
**Storage**: SQLite local en `~/.task-cli/tasks.db` (heredado, sin cambios)
**Testing**: Validación manual vía `quickstart.md` + smoke tests (consistente con MVP; sin tests automatizados nuevos — pragmático para curso)
**Target Platform**: Windows, macOS, Linux (binario `task`)
**Project Type**: cli (extensión del MVP existente — single project)
**Performance Goals**: <1s para eliminar (SC-001)
**Constraints**: Sin stack traces (FR-014 heredado); exit codes 0/1 (FR-015 heredado); español (FR-018 heredado); hard delete sin soft delete
**Scale/Scope**: Single-user local; miles de tareas; sin concurrencia humana esperada

## Constitution Check

*GATE: Must pass before implementation.*

| # | Principio | Cumplimiento | Notas |
|---|---|---|---|
| I | TypeScript + Node.js LTS | ✅ Heredado | Reutiliza `tsconfig.json` |
| II | SQLite + better-sqlite3 | ✅ Heredado | Misma DB, mismo singleton `getDb()` |
| III | Estructura plana `commands/`, `db/`, `utils/` | ✅ Cumple | Añade `src/commands/delete.ts`; reusa `src/db/tasks.ts` |
| IV | Funcional sobre clases | ✅ Cumple | `deleteTask()` retorna discriminated union; estilo puro |
| V | Commander.js | ✅ Cumple | Reutiliza el `Command` instance en `cli.ts` |
| VI | Manejo de errores sin stack traces | ✅ Cumple | Usa `cliError()` existente |

**Veredicto**: ✅ Pasa sin violaciones. No requiere Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/002-delete-task/
├── plan.md              # Este archivo
├── research.md          # Decisión: usar conexión heredada sin cambios
├── data-model.md        # Sin cambios en schema (solo DELETE statement)
├── contracts/
│   └── cli.md           # Sección "delete" añadida al contrato CLI
└── quickstart.md        # Escenario de validación E2E para delete
```

### Source Code changes (repository)

```text
src/
├── commands/
│   └── delete.ts        # NUEVO: registerDeleteCommand(program)
└── db/
    └── tasks.ts         # AMPLIADO: añadir deleteTask(id)

# src/cli.ts               # AMPLIADO: registrar registerDeleteCommand
# Todos los demás archivos: SIN CAMBIOS
```

**Structure Decision**: Extensión mínima del MVP. Sin nuevos directorios ni nuevas dependencias.

## Complexity Tracking

> No aplica — sin violaciones constitucionales, sin complejidad extra justificada.
