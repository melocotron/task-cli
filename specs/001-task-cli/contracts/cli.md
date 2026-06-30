# CLI Contracts: Task CLI

**Date**: 2026-06-29

## Binario

`task` (configurado en `package.json` → `"bin"`).

Invocación:
```bash
task [--help] [--version] <comando> [opciones]
```

## Comandos

### `task add <título>`

Crea una nueva tarea.

**Argumentos posicionales:**
| Nombre | Tipo | Requerido | Descripción |
|---|---|---|---|
| `título` | string | sí | Título de la tarea, 1-200 caracteres |

**Opciones:**
| Flag | Acepta | Default | Descripción |
|---|---|---|---|
| `--priority` | `high` \| `medium` \| `low` | `medium` | Prioridad de la tarea |
| `--desc` | string ≤ 2000 | `null` | Descripción opcional |

**Exit codes:**
- `0` éxito
- `1` título vacío, título > 200 chars, prioridad inválida, descripción > 2000, error de DB

**Salida éxito:**
```
✓ Tarea #42 creada: "Comprar pan" [high]
```

**Salida error:**
```
✗ Error: El título es obligatorio y debe tener entre 1 y 200 caracteres
```

---

### `task list`

Lista todas las tareas en formato tabla.

**Opciones:**
| Flag | Acepta | Default | Descripción |
|---|---|---|---|
| `--status` | `todo` \| `in-progress` \| `done` | sin filtro | Filtrar por estado |
| `--priority` | `high` \| `medium` \| `low` | sin filtro | Filtrar por prioridad |

**Salida éxito (con tareas):**
```
ID  Título              Estado       Prioridad  Creada
--  --------            --------     ---------  ----------------
1   Comprar pan         todo         high       2026-06-29 10:23
2   Estudiar TypeScript in-progress  medium     2026-06-29 09:15
3   Limpiar el escritorio done        low        2026-06-28 18:00
```

**Salida éxito (sin tareas):**
```
No hay tareas registradas.
```

**Salida éxito (filtro sin matches):**
```
ID  Título  Estado  Prioridad  Creada
--  ------- ------- ----------  -------
No se encontraron tareas con el filtro aplicado.
```

**Exit codes:**
- `0` éxito (incluyendo lista vacía)
- `1` valor de filtro inválido, error de DB

---

### `task status <id> <nuevo-estado>`

Cambia el estado de una tarea.

**Argumentos posicionales:**
| Nombre | Tipo | Descripción |
|---|---|---|
| `id` | número entero | ID de la tarea |
| `nuevo-estado` | `todo` \| `in-progress` \| `done` | Estado destino |

**Exit codes:**
- `0` éxito
- `1` ID inválido, estado inválido, tarea no encontrada, transición inválida (`todo → done`)

**Salida éxito:**
```
✓ Tarea #1 actualizada: todo → in-progress
```

**Salida error (transición inválida):**
```
✗ Error: No se puede pasar de "todo" a "done" directamente. Pasa primero por "in-progress".
```

---

### `task update <id>`

Actualiza título, descripción o prioridad de una tarea.

**Argumentos posicionales:**
| Nombre | Tipo | Requerido | Descripción |
|---|---|---|---|
| `id` | número entero | sí | ID de la tarea |

**Opciones (al menos una):**
| Flag | Acepta | Descripción |
|---|---|---|
| `--title` | string 1-200 | Nuevo título |
| `--desc` | string ≤ 2000 | Nueva descripción (string vacío `""` la limpia a `null`) |
| `--priority` | `high` \| `medium` \| `low` | Nueva prioridad |

**Exit codes:**
- `0` éxito
- `1` sin opciones, ID inválido, tarea no encontrada, título inválido, prioridad inválida

**Salida éxito:**
```
✓ Tarea #1 actualizada.
```

---

## Mensajes comunes

- Sin argumentos → `--help` automático (commander)
- `--version` → lee versión de `package.json`
- DB no inicializable → "Error: No se pudo inicializar la base de datos en `~/.task-cli/tasks.db`"
- DB lock permanente (timeout 5s) → "Error: La base de datos está ocupada. Cierra otras instancias de task y reintenta."

## Convención de output

- Español siempre (FR-018)
- Símbolos: `✓` para éxito, `✗` para error
- Sin colores en v1 (fácil de añadir después con `chalk`)
- Sin stack traces (FR-014, FR-005)
