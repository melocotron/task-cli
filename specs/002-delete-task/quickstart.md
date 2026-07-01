# Quickstart: Delete Task — Validación E2E

**Date**: 2026-07-01

Validación manual del subcomando `task delete`. Asume que el CLI del MVP 001 ya funciona.

> **Setup**: `cd <repo-root> && npm install` (si no se hizo antes).

---

## US1 — Eliminar tarea en estado `todo` (caso feliz)

```bash
# Setup
node --import tsx src/cli.ts add "Demo delete"

# Caso feliz: borrar la tarea recién creada
node --import tsx src/cli.ts delete 1
# Esperado: ✓ Tarea #1 eliminada.

# Verificar: ya no aparece en list
node --import tsx src/cli.ts list
# Esperado: "No hay tareas registradas." (si era la única)

# Verificar en DB
node -e "const db = require('better-sqlite3')(require('os').homedir() + '/.task-cli/tasks.db'); console.log(db.prepare('SELECT * FROM tasks WHERE id=1').get())"
# Esperado: undefined
```

---

## US2 — Rechazo por estado no permitido

```bash
# Setup: crear y avanzar a in-progress
node --import tsx src/cli.ts add "Trabajo en curso"
node --import tsx src/cli.ts status 1 in-progress

# Intentar eliminar estando en in-progress
node --import tsx src/cli.ts delete 1
# Esperado:
#   ✗ Error: No se puede eliminar la tarea #1 porque está en estado "in-progress". 
#   Cámbiala a "todo" primero con: task status 1 todo
# Exit code: 1

# Verificar: la tarea sigue existiendo
node --import tsx src/cli.ts list
# Esperado: la tarea aparece con estado "in-progress"

# Avanzar a done
node --import tsx src/cli.ts status 1 done

# Intentar eliminar estando en done
node --import tsx src/cli.ts delete 1
# Esperado: mensaje análogo con "done"
# Exit code: 1

# Workflow de recuperación: revertir a todo y luego eliminar
node --import tsx src/cli.ts status 1 todo
node --import tsx src/cli.ts delete 1
# Esperado: ✓ Tarea #1 eliminada.
```

---

## US3 — Rechazo por ID no existente

```bash
node --import tsx src/cli.ts delete 9999
# Esperado: ✗ Error: Tarea con ID 9999 no encontrada.
# Exit code: 1

# Verificar: otras tareas intactas (atomicidad)
node --import tsx src/cli.ts add "A"
node --import tsx src/cli.ts add "B"
node --import tsx src/cli.ts delete 5
# Esperado: ambas tareas A y B siguen existiendo
node --import tsx src/cli.ts list
```

---

## Edge cases

```bash
# ID no numérico
node --import tsx src/cli.ts delete abc
# Esperado: ✗ Error: El ID debe ser un número entero positivo
# Exit code: 1

# ID 0
node --import tsx src/cli.ts delete 0
# Esperado: ✗ Error: El ID debe ser un número entero positivo

# ID negativo
node --import tsx src/cli.ts delete -5
# Esperado: ✗ Error: El ID debe ser un número entero positivo
```

---

## Regresión: comandos del MVP siguen funcionando

```bash
# Smoke test rápido
node --import tsx src/cli.ts add "Regresion-1"
node --import tsx src/cli.ts list
node --import tsx src/cli.ts status <id> in-progress
node --import tsx src/cli.ts update <id> --priority high
node --import tsx src/cli.ts list
# Esperado: todos siguen funcionando idéntico al MVP
```

---

## Performance (SC-001)

```bash
# Crear 1000 tareas, luego borrar 100 (todas en estado todo)
node tests/perf-smoke.mjs    # pobla 1000 tareas
# Borrar la primera
time node --import tsx src/cli.ts delete 1
# Esperado: < 1s
```

---

## Cierre

Confirmar:
- [ ] `task delete` funciona en estado `todo`
- [ ] `task delete` rechaza en `in-progress` con mensaje accionable
- [ ] `task delete` rechaza en `done` con mensaje accionable
- [ ] `task delete` rechaza IDs inexistentes
- [ ] `task delete` rechaza IDs inválidos (no numéricos, ≤0)
- [ ] Exit codes correctos (0/1)
- [ ] Mensajes en español
- [ ] Sin stack traces
- [ ] Sin regresión en MVP
