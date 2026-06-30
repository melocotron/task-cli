# Feature Specification: Task CLI

**Feature Branch**: `001-task-cli`

**Created**: 2026-06-29

**Status**: Draft

**Input**: User description: "CLI de gestión de tareas personales desde la terminal con TypeScript y SQLite"

## Clarifications

### Session 2026-06-29

- Q: Idioma de salida del CLI → A: Español (todos los mensajes de usuario: help, errores, tabla y prompts)
- Q: Concurrencia entre múltiples terminales → A: Modo WAL en SQLite; múltiples lecturas simultáneas y escrituras serializadas con espera corta
- Q: Títulos duplicados → A: Permitir duplicados; el ID numérico es la identidad única (dos tareas con el mismo título coexisten sin error)
- Q: Límites de longitud en campos → A: Título máx 200 caracteres, descripción máx 2000 caracteres; el CLI rechaza inputs excedentes con mensaje de error claro
- Q: UX cuando un filtro no devuelve resultados → A: Tabla con encabezado seguido del mensaje "No se encontraron tareas con el filtro aplicado." debajo

## User Scenarios & Testing

### User Story 1 - Crear tareas (Priority: P1)

Como usuario quiero crear tareas con título, prioridad y descripción opcional para registrar mis pendientes.

**Why this priority**: Sin tareas no hay nada que gestionar. Es la funcionalidad fundacional del CLI.

**Independent Test**: Se puede ejecutar `task add "Mi tarea"` y verificar que la tarea se crea con ID y estado "todo".

**Acceptance Scenarios**:

1. **Given** el CLI instalado, **When** ejecuto `task add "Comprar pan"`, **Then** la tarea se crea con título "Comprar pan", prioridad "medium", estado "todo" y un ID numérico autoincremental
2. **Given** el CLI instalado, **When** ejecuto `task add "Estudiar" --priority high --desc "Leer el capítulo 5"`, **Then** la tarea se crea con prioridad "high" y descripción "Leer el capítulo 5"
3. **Given** el CLI instalado, **When** ejecuto `task add ""`, **Then** el comando falla con mensaje de error indicando que el título es obligatorio
4. **Given** el CLI instalado, **When** ejecuto `task add "Tarea" --priority invalid`, **Then** el comando falla indicando que la prioridad debe ser high, medium o low

---

### User Story 2 - Listar tareas (Priority: P1)

Como usuario quiero ver mis tareas en formato tabla con filtros para organizar mi trabajo.

**Why this priority**: Sin listado no hay forma de ver lo creado. Es la segunda funcionalidad esencial del MVP.

**Independent Test**: Crear 3 tareas, ejecutar `task list` y verificar que se muestran en tabla con ID, título, estado, prioridad y fecha.

**Acceptance Scenarios**:

1. **Given** hay tareas creadas, **When** ejecuto `task list`, **Then** se muestran todas las tareas en formato tabla con columnas ID, título, estado, prioridad y fecha de creación, ordenadas por fecha descendente
2. **Given** hay tareas con diferentes estados, **When** ejecuto `task list --status done`, **Then** solo se muestran las tareas con estado "done"
3. **Given** hay tareas con diferentes prioridades, **When** ejecuto `task list --priority high`, **Then** solo se muestran las tareas con prioridad "high"
4. **Given** no hay tareas, **When** ejecuto `task list`, **Then** se muestra mensaje "No hay tareas registradas"
5. **Given** hay tareas, **When** ejecuto `task list --status invalid`, **Then** el comando falla con mensaje indicando estados válidos

---

### User Story 3 - Cambiar estado de tarea (Priority: P2)

Como usuario quiero cambiar el estado de mis tareas para reflejar su progreso.

**Why this priority**: Depende de tener tareas creadas (P1). El flujo de trabajo completo requiere avanzar tareas de todo → in-progress → done.

**Independent Test**: Crear una tarea, ejecutar `task status 1 in-progress`, luego `task status 1 done`, y verificar el cambio de estado.

**Acceptance Scenarios**:

1. **Given** una tarea en estado "todo", **When** ejecuto `task status 1 in-progress`, **Then** la tarea cambia a estado "in-progress"
2. **Given** una tarea en estado "in-progress", **When** ejecuto `task status 1 done`, **Then** la tarea cambia a estado "done"
3. **Given** una tarea en estado "in-progress", **When** ejecuto `task status 1 todo`, **Then** la tarea se devuelve a "todo" (backlog)
4. **Given** una tarea en estado "done", **When** ejecuto `task status 1 todo`, **Then** la tarea se reabre a estado "todo"
5. **Given** una tarea en estado "todo", **When** ejecuto `task status 1 done`, **Then** el comando falla indicando que no se puede pasar de "todo" a "done" directamente
6. **Given** el ID de tarea no existe, **When** ejecuto `task status 99 in-progress`, **Then** el comando falla con mensaje "Tarea con ID 99 no encontrada"

---

### User Story 4 - Actualizar tarea (Priority: P3)

Como usuario quiero modificar el título, descripción o prioridad de una tarea existente.

**Why this priority**: Enhancement sobre funcionalidad existente. No bloquea el MVP.

**Independent Test**: Crear una tarea, ejecutar `task update 1 --title "Nuevo título" --priority low`, y verificar los cambios.

**Acceptance Scenarios**:

1. **Given** una tarea existente con ID 1, **When** ejecuto `task update 1 --title "Nuevo título"`, **Then** el título de la tarea cambia a "Nuevo título"
2. **Given** una tarea existente, **When** ejecuto `task update 1 --priority high`, **Then** la prioridad cambia a "high"
3. **Given** una tarea existente, **When** ejecuto `task update 1 --desc "Nueva descripción"`, **Then** la descripción cambia a "Nueva descripción"
4. **Given** una tarea existente, **When** ejecuto `task update 1 --title ""`, **Then** el comando falla indicando que el título no puede estar vacío
5. **Given** el ID de tarea no existe, **When** ejecuto `task update 99 --title "X"`, **Then** el comando falla con mensaje "Tarea con ID 99 no encontrada"

---

### Edge Cases

- ¿Qué pasa cuando el directorio `~/.task-cli/` no existe? Se debe crear automáticamente al primer uso
- ¿Qué pasa cuando la base de datos `tasks.db` no existe? Se debe crear e inicializar con el schema automáticamente
- ¿Qué pasa si el archivo de base de datos está corrupto? Mostrar mensaje claro y salir con código 1
- ¿Qué pasa si se ejecuta un comando sin argumentos? Mostrar help con los comandos disponibles
- ¿Qué pasa al filtrar por estado/prioridad sin tareas que coincidan? Mostrar tabla vacía o mensaje "No se encontraron tareas"
- ¿Qué pasa si el usuario interrumpe (Ctrl+C) durante una operación de escritura? La transacción SQLite debe garantizar consistencia

## Requirements

### Functional Requirements

- **FR-001**: El sistema DEBE permitir crear una tarea con título obligatorio
- **FR-002**: El sistema DEBE asignar un ID numérico autoincremental a cada tarea
- **FR-003**: El sistema DEBE asignar prioridad "medium" por defecto si no se especifica
- **FR-004**: El sistema DEBE soportar prioridades: high, medium, low
- **FR-005**: El sistema DEBE crear tareas con estado "todo" por defecto
- **FR-006**: El sistema DEBE listar todas las tareas en formato tabla
- **FR-007**: El sistema DEBE mostrar en la tabla: ID, título, estado, prioridad, fecha de creación
- **FR-008**: El sistema DEBE filtrar tareas por estado (`--status todo|in-progress|done`)
- **FR-009**: El sistema DEBE filtrar tareas por prioridad (`--priority high|medium|low`)
- **FR-010**: El sistema DEBE ordenar tareas por fecha de creación descendente por defecto
- **FR-011**: El sistema DEBE permitir cambiar el estado de una tarea por su ID
- **FR-012**: El sistema DEBE validar transiciones de estado según las reglas definidas
- **FR-013**: El sistema DEBE rechazar la transición `todo → done` con mensaje de error
- **FR-014**: El sistema DEBE mostrar mensajes de error claros sin stack traces
- **FR-015**: El sistema DEBE usar códigos de salida 0 para éxito y 1 para error
- **FR-016**: El sistema DEBE persistir los datos en SQLite en `~/.task-cli/tasks.db`
- **FR-017**: El sistema DEBE crear el directorio `~/.task-cli/` y la base de datos automáticamente al primer uso
- **FR-018**: El sistema DEBE mostrar todos los mensajes de usuario (help, errores, tabla, prompts) en idioma español
- **FR-019**: El sistema DEBE habilitar el modo WAL en SQLite (`PRAGMA journal_mode=WAL`) para permitir lecturas concurrentes
- **FR-020**: El sistema DEBE permitir múltiples tareas con el mismo título sin restricción (la identidad es el ID)
- **FR-021**: El sistema DEBE rechazar títulos con más de 200 caracteres con mensaje de error indicando el límite
- **FR-022**: El sistema DEBE rechazar descripciones con más de 2000 caracteres con mensaje de error indicando el límite
- **FR-023**: El sistema DEBE mostrar el encabezado de la tabla seguido del mensaje "No se encontraron tareas con el filtro aplicado." cuando un filtro de `list` no devuelve resultados
- **FR-024**: El sistema DEBE almacenar descripciones vacías como NULL en la base de datos (al crear o actualizar con `--desc ""` el campo queda NULL)

### Key Entities

- **Tarea**: Representa un pendiente individual. Atributos: id (numérico autoincremental), título (string), descripción (string opcional), prioridad (enum: high, medium, low), estado (enum: todo, in-progress, done), fecha_creación (datetime)

## Success Criteria

### Measurable Outcomes

- **SC-001**: Crear una tarea debe tomar menos de 1 segundo en cualquier máquina
- **SC-002**: Listar 1000 tareas debe tomar menos de 500ms
- **SC-003**: Filtrar por estado/prioridad entre 1000 tareas debe tomar menos de 300ms
- **SC-004**: Todos los comandos deben devolver exit code 0 en éxito y 1 en error
- **SC-005**: El sistema nunca debe mostrar un stack trace al usuario

## Assumptions

- El usuario es único y local (no hay sistema de autenticación ni multi-usuario)
- La base de datos SQLite se almacena localmente en `~/.task-cli/tasks.db`
- No hay sincronización con servicios externos ni API REST
- No hay fechas de vencimiento (due dates) en esta versión
- No hay subtareas, dependencias, tags ni categorías
- No hay interfaz web

## Out of Scope

- Sistema de usuarios y autenticación
- Sincronización con servicios externos
- Fechas de vencimiento (due dates)
- Subtareas y dependencias entre tareas
- Tags y categorías
- Interfaz web y API REST
