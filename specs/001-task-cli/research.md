# Research: Task CLI

**Date**: 2026-06-29

Toda la stack técnica está definida por la constitución (v1.0.0). Este documento solo valida patrones de uso y librerías auxiliaras cuando hay elección.

## Decision 1: Runtime TypeScript execution

- **Decision**: Usar `tsx` para ejecución directa en desarrollo y `tsc` para compilar el binario distribuible
- **Rationale**: Constitución principio V (Commander.js) ya fija el comportamiento; `tsx` permite ejecutar `.ts` directamente sin etapa de build en dev. Producción compila a JS.
- **Alternatives considered**:
  - `ts-node`: deprecado en favor de `tsx`
  - `Bun`: runtime alternativo, pero constitución fija Node.js LTS

## Decision 2: SQLite driver ya fijado

- **Decision**: `better-sqlite3` (sync, sin callbacks, ideal para CLI corto)
- **Rationale**: Constitución principio II. Driver síncrono = CLI más simple y predecible.
- **Alternatives considered**:
  - `node-sqlite3` (async): añade complejidad sin beneficio para CLI local
  - Archivo JSON: no escalaría para filtros complejos

## Decision 3: Modo WAL y locking

- **Decision**: `PRAGMA journal_mode=WAL` + `PRAGMA busy_timeout=5000`
- **Rationale**: Resolución de clarificación Q2. WAL permite lecturas concurrentes; `busy_timeout` evita fallo inmediato cuando otra instancia está escribiendo.
- **Alternatives considered**:
  - Sin WAL (default journal): bloquea lectores durante escritura
  - Pessimistic locking global: descarta paralelismo innecesario

## Decision 4: CLI parsing

- **Decision**: `commander` ^12
- **Rationale**: Constitución principio V. Commander es estándar de facto, subcommands nativos, auto-help y version built-in.
- **Alternatives considered**:
  - `yargs`: API más verbosa para CLI simple
  - `meow`: mínimo, pero menos features para subcommands

## Decision 5: Test framework

- **Decision**: `vitest`
- **Rationale**: ESM+TS nativo, sin config babel, watch rápido. Compatible con `better-sqlite3` síncrono.
- **Alternatives considered**:
  - `jest`: requiere preset TypeScript, más config
  - `node:test`: integrado pero menos ergonómico

## Decision 6: Validación de límites (FR-021, FR-022)

- **Decision**: Validar `title.length <= 200` y `description.length <= 2000` antes de INSERT
- **Rationale**: Resolución de clarificación Q4. Aplicar en `utils/validation.ts` antes de la DB.
- **Alternatives considered**:
  - DB-side CHECK constraints: rechaza sin mensaje claro
  - Truncar silenciosamente: pierde datos

## Decision 7: Binario

- **Decision**: Campo `"bin": { "task": "./bin/task" }` en `package.json`
- **Rationale**: El usuario quiere invocar como `task` desde terminal. El archivo `bin/task` es un ejecutable POSIX (`#!/usr/bin/env tsx src/cli.ts`); Windows requiere wrapper `.cmd` que npm genera automáticamente.
- **Alternatives considered**:
  - `pkg`/`bun build`: complica la distribución
  - Compilar a binario nativo: añade toolchain native

## Decision 8: Helpers de UI (tabla, errores)

- **Decision**: Implementar tabla ASCII manualmente con `string.padEnd` en `utils/table.ts` (sin dependencia externa)
- **Rationale**: Constitución principio VI (cero stack traces). Tabla simple con columnas: ID, Título, Estado, Prioridad, Fecha.
- **Alternatives considered**:
  - `cli-table3`: añade dependencia, sobre-ingeniería
  - `chalk`/colors: out of scope para v1

## Decision 9: Manejo de errores sin stack traces

- **Decision**: Wrapper `cliError(message: string, exitCode = 1)` que imprime mensaje + `process.exit(exitCode)`
- **Rationale**: Constitución principio VI + FR-014. Capturar errores async, nunca propagar stack.
- **Alternatives considered**:
  - Custom Error class: innecesario para CLI plano
