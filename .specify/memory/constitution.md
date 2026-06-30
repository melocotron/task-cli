# Task CLI Constitution

## Core Principles

### I. TypeScript + Node.js LTS

TypeScript con Node.js (versión LTS). Compilar con `tsx` o similar para ejecución directa.

### II. SQLite como almacenamiento

Base de datos SQLite usando `better-sqlite3`. La base de datos se almacena en un archivo local en el directorio del usuario (`~/.task-cli/tasks.db`).

### III. Estructura plana del proyecto

Mantener la estructura simple y plana. No usar clean architecture ni capas excesivas para un CLI de este tamaño. Organizar por funcionalidad: `commands/`, `db/`, `utils/`.

### IV. Estilo funcional sobre clases

Usar funciones puras siempre que sea posible. `camelCase` para variables y funciones. `PascalCase` solo para tipos e interfaces.

### V. Commander.js para CLI

Usar Commander.js para el parseo de argumentos y comandos.

### VI. Manejo de errores claro

Nunca mostrar stack traces al usuario. Mostrar mensajes claros y accionables. Usar códigos de salida apropiados (0 para éxito, 1 para error).

## Tecnologías y dependencias

- **Runtime:** Node.js LTS
- **Lenguaje:** TypeScript
- **Base de datos:** SQLite via `better-sqlite3`
- **CLI framework:** Commander.js
- **Ejecución:** `tsx` para desarrollo

## Flujo de desarrollo

1. Las especificaciones se escriben antes que el código
2. Los cambios se realizan mediante el flujo de SpecKit: specify → plan → tasks → implement
3. Cada funcionalidad sigue el ciclo completo antes de pasar a la siguiente
4. Los commits se realizan al completar cada fase

## Governance

Esta constitución es la fuente de autoridad del proyecto. Cualquier enmienda requiere documentación, aprobación y plan de migración. Todas las implementaciones deben verificar cumplimiento con estos principios.

**Version**: 1.0.0 | **Ratified**: 2026-06-29 | **Last Amended**: 2026-06-29
