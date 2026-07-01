# Research: Delete Task

**Date**: 2026-07-01

Esta feature hereda toda la infraestructura del MVP (`001-task-cli`). No hay decisiones técnicas nuevas porque el stack ya está validado. Solo se documenta brevemente la reutilización y la única decisión nueva: el formato del mensaje accionable.

## Decision 1: Reutilizar todo el stack del MVP

- **Decision**: No añadir dependencias nuevas; reusar `commander`, `better-sqlite3`, `tsx`, `vitest`
- **Rationale**: Constitución principio II/III fija el stack; añadir dependencias sería sobre-ingeniería para un solo comando
- **Alternatives considered**: añadir `inquirer` para confirmación — descartado porque el guard de estado sirve como confirmación implícita

## Decision 2: Reutilizar `getDb()` singleton

- **Decision**: La nueva función `deleteTask(id)` usa el mismo `getDb()` que las funciones existentes
- **Rationale**: Garantiza que la operación participa de la misma conexión WAL; evita conexiones múltiples
- **Alternatives considered**: nueva conexión — descartada por overhead y por romper transacciones atómicas implícitas

## Decision 3: Hard delete vs soft delete

- **Decision**: Hard delete (`DELETE FROM tasks WHERE id = ?`)
- **Rationale**: Decisión registrada en clarificación Q1 del spec. Sin necesidad de histórico/auditoría, la simplicidad gana
- **Alternatives considered**:
  - Soft delete con `deleted_at`: añade columna, modifica schema, complica `listTasks` con filtros en todas las queries
  - Tabla `task_archive`: usa más espacio; complica queries

## Decision 4: Validación de estado en la capa de DB o en el comando

- **Decision**: La validación se hace dentro de `deleteTask()` (capaz de retornar `'invalid-status'`), pero el comando aplica el guard de ID-positivo y delega al DB layer el resto
- **Rationale**: Mantiene la lógica de negocio cerca de la persistencia (single source of truth del comportamiento)
- **Alternatives considered**: validación en el comando — descartada por duplicar la lógica con futuros lugares donde se llame `deleteTask`

## Decision 5: Mensaje accionable con comando concreto

- **Decision**: Cuando se rechaza por estado, incluir el comando exacto que el usuario debería correr:
  ```
  Cámbiala a "todo" primero con: task status 1 todo
  ```
- **Rationale**: Reduce fricción. El usuario copia y pega. Demuestra aplicación práctica del principio VI ("mensajes claros y accionables")
- **Alternatives considered**: mensaje genérico ("Cambie el estado primero") — descartado por ser menos actionable

## Decision 6: Sin flag `--force`

- **Decision**: No existe `--force`; el guard de estado ya es suficiente
- **Rationale**: Confirma en clarificación Q2 del spec. Añadir `--force` abriría la puerta a borrar accidental; el guard es la red de seguridad
- **Alternatives considered**: `--force` opcional — descartado por la misma razón

## Decision 7: Mensaje de éxito pre-cambio (no post-cambio)

- **Decision**: Mensaje incluye el ID eliminado (no muestra qué tenía la tarea)
- **Rationale**: Tras hard delete, la fila ya no existe; el mensaje refleja lo único que sobrevive a la operación (el ID)
- **Alternatives considered**: incluir resumen de la tarea — descartado por requerir SELECT previo y por no añadir valor útil

## Resumen

7 decisiones, 0 nuevas dependencias, 0 cambios de schema. Feature ~80% reuso de infraestructura existente.
