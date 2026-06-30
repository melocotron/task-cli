# Quickstart: Task CLI — Validación E2E

**Date**: 2026-06-29

Esta guía permite validar manualmente cada User Story implementada. Asume que `task` está instalado globalmente (o accesible vía `npm link` desde este repo).

> **Setup inicial** (solo la primera vez):
> ```bash
> cd <repo-root>
> npm install        # instala dependencies
> npm run build      # compila TS → JS
> npm link           # expone `task` globalmente
> ```

---

## US1 (P1) — Crear tareas

**Objetivo**: validar FR-001 a FR-005 + FR-018 + FR-021/022.

```bash
# Caso feliz
task add "Comprar pan"
# Esperado: ✓ Tarea #1 creada: "Comprar pan" [medium]

task add "Estudiar" --priority high --desc "Leer capítulo 5"
# Esperado: ✓ Tarea #2 creada: "Estudiar" [high]

# Validar título vacío (debe fallar)
task add ""
# Esperado: ✗ Error: El título es obligatorio y debe tener entre 1 y 200 caracteres
# Exit code: 1

# Validar prioridad inválida
task add "X" --priority urgent
# Esperado: ✗ Error: Prioridad inválida. Usa: high | medium | low
# Exit code: 1

# Validar límite de título
task add "$(printf 'a%.0s' {1..201})"
# Esperado: ✗ Error: El título excede el límite de 200 caracteres
# Exit code: 1
```

---

## US2 (P1) — Listar tareas

**Objetivo**: validar FR-006 a FR-010 + salida en español.

```bash
# Listar todas (ordenadas por fecha desc)
task list
# Esperado: tabla con ID, Título, Estado, Prioridad, Creada

# Filtrar por estado
task list --status done
# Esperado: solo tareas con estado "done"

# Filtrar por prioridad
task list --priority high
# Esperado: solo tareas con prioridad "high"

# Sin tareas registradas
rm ~/.task-cli/tasks.db   # reset DB para prueba
task list
# Esperado: "No hay tareas registradas." (exit code 0)

# Validar filtro inválido
task add "Demo" && task list --status invalid
# Esperado: ✗ Error: Estado inválido. Usa: todo | in-progress | done
# Exit code: 1
```

---

## US3 (P2) — Cambiar estado

**Objetivo**: validar FR-011 a FR-015 + transiciones.

```bash
# Setup: crear tarea de prueba
task add "Demo status"
# Esperado: Tarea #N creada en estado "todo"

# Transición válida: todo → in-progress
task status N in-progress
# Esperado: ✓ Tarea #N actualizada: todo → in-progress

# Transición válida: in-progress → done
task status N done
# Esperado: ✓ Tarea #N actualizada: in-progress → done

# Reabrir: done → todo
task status N todo
# Esperado: ✓ Tarea #N actualizada: done → todo

# Transición inválida: todo → done
task status N done
# Esperado: ✗ Error: No se puede pasar de "todo" a "done" directamente.
#         Pasa primero por "in-progress".
# Exit code: 1

# Tarea inexistente
task status 9999 in-progress
# Esperado: ✗ Error: Tarea con ID 9999 no encontrada
# Exit code: 1
```

---

## US4 (P3) — Actualizar tarea

**Objetivo**: validar FR-001/005/020.

```bash
# Setup: crear tarea
task add "Tarea original"

# Cambiar título
task update 1 --title "Título nuevo"
# Esperado: ✓ Tarea #1 actualizada.

# Cambiar múltiples campos
task update 1 --priority low --desc "Nueva descripción"
# Esperado: ✓ Tarea #1 actualizada.

# Sin opciones (debe fallar)
task update 1
# Esperado: ✗ Error: Debes especificar al menos --title, --desc o --priority
# Exit code: 1

# Título vacío
task update 1 --title ""
# Esperado: ✗ Error: El título no puede estar vacío
# Exit code: 1

# ID inexistente
task update 9999 --title "x"
# Esperado: ✗ Error: Tarea con ID 9999 no encontrada
# Exit code: 1
```

---

## Performance Smoke Test (SC-001..003)

```bash
# Crear 1000 tareas (silencia output con > /dev/null)
for i in $(seq 1 1000); do task add "Tarea $i" > /dev/null; done

# Medir listado simple
time task list > /dev/null
# Esperado: < 500ms (SC-002)

# Medir listado filtrado
time task list --status todo > /dev/null
# Esperado: < 300ms (SC-003)
```

---

## Validación de entorno

```bash
# Verificar WAL habilitado
sqlite3 ~/.task-cli/tasks.db "PRAGMA journal_mode;"
# Esperado: wal

# Verificar ubicación de la DB
ls -la ~/.task-cli/
# Esperado: tasks.db, tasks.db-shm, tasks.db-wal
```

---

## Setup de tests automatizados (vitest)

```bash
npm run test
# Esperado:
#   unit/validation.test.ts    — pasa
#   integration/db.test.ts     — pasa (CRUD + WAL)
#   integration/commands/*.test.ts — pasa (4 archivos)
```
