# CLI Contracts: Delete Task

**Date**: 2026-07-01

Esta es una **extensión** del contrato existente en `specs/001-task-cli/contracts/cli.md`. Se añade una nueva sección para el subcomando `delete` manteniendo coherencia con el resto.

---

## `task delete <id>`

Elimina permanentemente una tarea solo si está en estado `"todo"`.

**Argumentos posicionales:**
| Nombre | Tipo | Requerido | Descripción |
|---|---|---|---|
| `id` | número entero positivo | sí | ID de la tarea a eliminar |

**Opciones:** ninguna.

**Validaciones (en orden):**
1. `id` debe ser un entero positivo (>0) — si no, falla con `✗ Error: El ID debe ser un número entero positivo`
2. Tarea debe existir — si no, falla con `✗ Error: Tarea con ID <id> no encontrada.`
3. Tarea debe estar en status `todo` — si no, falla con `✗ Error: No se puede eliminar la tarea #<id> porque está en estado "<actual>". Cámbiala a "todo" primero con: task status <id> todo`

**Exit codes:**
- `0` éxito
- `1` ID inválido, ID no encontrado, o estado no permitido

**Salida éxito:**
```
✓ Tarea #<id> eliminada.
```

**Salida error (estado no permitido):**
```
✗ Error: No se puede eliminar la tarea #5 porque está en estado "in-progress". Cámbiala a "todo" primero con: task status 5 todo
```

**Salida error (no encontrada):**
```
✗ Error: Tarea con ID 9999 no encontrada.
```

---

## Mensajes comunes (heredados)

- DB no inicializable → `✗ Error: No se pudo inicializar la base de datos en ~/.task-cli/tasks.db`
- DB lock permanente → `✗ Error: La base de datos está ocupada. Cierra otras instancias de task y reintenta.`

## Convención de output (heredada)

- Español siempre
- `✓` para éxito, `✗` para error
- Sin colores en v1
- Sin stack traces

## Coherencia con el MVP

| Aspecto | MVP 001 | Feature 002 |
|---|---|---|
| Convención de output | ✓/✗, español | (idéntico) |
| Exit codes | 0/1 | (idéntico) |
| Stack traces | nunca | (idéntico) |
| Conexión DB | singleton | (mismo singleton) |
| Validación | en módulos `utils/` | reusa `utils/errors.ts` y `utils/validation.ts` |
