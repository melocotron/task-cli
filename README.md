# task-cli

CLI local para gestión de tareas personales construido con TypeScript, Node.js LTS y SQLite.

> Proyecto desarrollado siguiendo Spec-Driven Development con [SpecKit](https://github.com/github/spec-kit).

## Características

- Crear tareas con título, prioridad (`high`/`medium`/`low`) y descripción opcional
- Listar tareas con filtros por estado y prioridad
- Cambiar estado con validación de transiciones (`todo → in-progress → done`)
- Actualizar título, descripción o prioridad de tareas existentes
- **Eliminar tareas en estado `todo`** (hard delete, con guard de estado)
- Base de datos local en SQLite con modo WAL habilitado
- Mensajes y help en español
- Sin stack traces: mensajes accionables con códigos de salida 0 (éxito) / 1 (error)

## Instalación

### Requisitos

- Node.js 20 LTS o superior (probado con Node 24)
- npm

### Desde el repositorio

```bash
git clone <url-del-repo>
cd ed-Team-SDD
npm install
```

## Uso

### Modo desarrollo (recomendado durante el curso)

```bash
# Con tsx
node --import tsx src/cli.ts add "Comprar pan"

# O usando el script npm
npm run dev -- add "Comprar pan"
```

### Instalación global

```bash
npm link
```

Una vez enlazado, el binario `task` queda disponible globalmente:

```bash
task add "Comprar pan"
task list
task status 1 in-progress
task update 1 --priority high
```

## Comandos

### `task add <título>`

Crea una nueva tarea.

```bash
task add "Comprar pan"
task add "Estudiar" --priority high --desc "Leer el capítulo 5"
```

| Flag | Valores | Default | Descripción |
|---|---|---|---|
| `--priority` | `high` \| `medium` \| `low` | `medium` | Prioridad |
| `--desc` | string ≤ 2000 chars | (sin descripción) | Descripción opcional |

### `task list`

Lista tareas en formato tabla.

```bash
task list
task list --status done
task list --priority high
```

| Flag | Valores | Descripción |
|---|---|---|
| `--status` | `todo` \| `in-progress` \| `done` | Filtrar por estado |
| `--priority` | `high` \| `medium` \| `low` | Filtrar por prioridad |

### `task status <id> <nuevo-estado>`

Cambia el estado de una tarea, validando transiciones.

```bash
task status 1 in-progress
task status 1 done
task status 1 todo   # reabrir
```

Transiciones válidas: `todo→in-progress`, `in-progress→done`, `in-progress→todo`, `done→todo`.
La transición `todo→done` es rechazada con mensaje de error.

### `task update <id>`

Modifica campos de una tarea existente.

```bash
task update 1 --title "Nuevo título"
task update 1 --priority low --desc "Nueva descripción"
task update 1 --desc ""   # limpiar descripción (se almacena como NULL)
```

| Flag | Descripción |
|---|---|
| `--title` | Nuevo título (1-200 caracteres) |
| `--desc` | Nueva descripción; usar `""` para limpiar a NULL |
| `--priority` | Nueva prioridad: `high` \| `medium` \| `low` |

### `task delete <id>`

Elimina permanentemente una tarea, **solo si está en estado `todo`**.

```bash
task delete 3                    # éxito si la tarea #3 está en "todo"
task status 4 todo && task delete 4  # revertir y luego eliminar si está en otro estado
```

Sin flags. Mensaje en caso de rechazo por estado:

```
✗ Error: No se puede eliminar la tarea #5 porque está en estado "in-progress". Cámbiala a "todo" primero con: task status 5 todo
```

Es **hard delete** (la fila desaparece de SQLite). El guard de estado funciona como confirmación implícita: si quieres borrar, primero devuélvela a `todo`.

**Out of scope**: batch delete, soft delete, papelera de reciclaje, flag `--force`.

## Ubicación de datos

La base de datos SQLite se almacena localmente en:

```
~/.task-cli/tasks.db
```

El directorio y la DB se crean automáticamente al primer uso. El modo WAL habilita lecturas concurrentes con `busy_timeout=5000ms` para evitar errores ante instancias simultáneas del CLI.

## Estructura del proyecto

```
.
├── bin/task                  # Wrapper POSIX para exponer `task` globalmente
├── src/
│   ├── cli.ts                # Entry point de Commander.js
│   ├── commands/             # Subcomandos del CLI
│   │   ├── add.ts
│   │   ├── list.ts
│   │   ├── status.ts
│   │   └── update.ts
│   ├── db/
│   │   ├── connection.ts     # Singleton de SQLite + schema + WAL
│   │   ├── tasks.ts          # Funciones puras de acceso a datos
│   │   ├── types.ts          # Tipos `Task`, `Priority`, `Status`
│   │   ├── schema.sql        # DDL con CHECK constraints
│   │   └── schema_indexes.sql
│   └── utils/
│       ├── errors.ts         # cliError (sin stack traces)
│       ├── validation.ts     # Validaciones puras (título, descripción, prioridades, estados, transiciones)
│       └── table.ts          # Formateador ASCII
├── specs/001-task-cli/       # Artefactos de SpecKit
│   ├── spec.md               # Especificación de la feature
│   ├── plan.md               # Plan técnico
│   ├── research.md           # Decisiones técnicas
│   ├── data-model.md         # Modelo de datos
│   ├── contracts/cli.md      # Contratos de comandos
│   ├── quickstart.md         # Escenarios de validación E2E
│   └── tasks.md              # Desglose de tareas
├── tests/
│   ├── perf-smoke.mjs        # Benchmarks para SC-001..003
│   └── verify-fr024.mjs      # Verificación de descripción vacía → NULL
├── .specify/                 # Configuración de SpecKit
│   └── memory/constitution.md  # Constitución del proyecto
└── package.json
```

## Desarrollo

### Scripts disponibles

```bash
npm run dev          # Ejecuta el CLI con tsx
npm run build        # Compila TypeScript a dist/
npm start            # Ejecuta el CLI compilado
npm test             # Vitest en modo run
npm run test:watch   # Vitest en modo watch
```

### Stack técnico

- **Lenguaje**: TypeScript 5.x con `strict: true`
- **Runtime**: Node.js 20+ LTS
- **CLI framework**: Commander.js
- **Base de datos**: SQLite vía `better-sqlite3` (síncrono, ideal para CLI corto)
- **Ejecución**: `tsx` en dev, `tsc` para producción
- **Estilo**: Funcional sobre clases, sin capas de abstracción

### Línea de estilo

- Variables y funciones en `camelCase`
- Tipos e interfaces en `PascalCase`
- Funciones puras siempre que sea posible
- Sin `console.log`; usar `process.stdout.write` o helpers de `utils/errors.ts`

## Validación

### Tests manuales (acceptance scenarios)

Ver `specs/001-task-cli/quickstart.md` para la guía completa. Comandos clave:

```bash
# Setup
node --import tsx src/cli.ts add "Demo"

# US1 (Crear)
node --import tsx src/cli.ts add "Comprar pan"
node --import tsx src/cli.ts add "X" --priority invalid   # debe fallar

# US2 (Listar)
node --import tsx src/cli.ts list
node --import tsx src/cli.ts list --status done

# US3 (Status)
node --import tsx src/cli.ts status 1 in-progress
node --import tsx src/cli.ts status 1 done                # debe fallar (todo→done)

# US4 (Update)
node --import tsx src/cli.ts update 1 --title "Nuevo"
node --import tsx src/cli.ts update 1 --desc ""           # limpia a NULL
```

### Tests automatizados

```bash
# Performance smoke (SC-001..003)
node tests/perf-smoke.mjs

# Verificación FR-024 (desc vacía → NULL)
node tests/verify-fr024.mjs
```

## Criterios de éxito

| ID | Criterio | Estado |
|---|---|---|
| SC-001 | Crear una tarea debe tomar < 1s | ✓ |
| SC-002 | Listar 1000 tareas < 500ms | ✓ |
| SC-003 | Filtrar 1000 tareas < 300ms | ⚠️ overhead del modo dev |
| SC-004 | Exit codes 0/1 correctos | ✓ |
| SC-005 | Sin stack traces al usuario | ✓ |

## Out of scope (v1)

- Autenticación o sincronización con servicios externos
- Fechas de vencimiento (due dates)
- Subtareas, dependencias, tags o categorías
- Interfaz web o API REST

## Licencia

MIT — ver [LICENSE](LICENSE) si está presente en tu repo.

---

Construido con el flujo de Spec-Driven Development (SpecKit): constitution → specify → clarify → plan → analyze → tasks → implement.

Features entregadas:
- `001-task-cli`: CRUD base (`add`/`list`/`status`/`update`)
- `002-delete-task`: borrado con guard de estado
