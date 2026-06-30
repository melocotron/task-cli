import type { Command } from 'commander';
import { updateTask } from '../db/tasks.js';
import {
  validateTitle,
  validateDescription,
  validatePriority,
} from '../utils/validation.js';
import { cliError, cliSuccess } from '../utils/errors.js';

interface UpdateOptions {
  title?: string;
  desc?: string;
  priority?: string;
}

export function registerUpdateCommand(program: Command): void {
  program
    .command('update <id>')
    .description('Actualizar una tarea existente (título, descripción o prioridad)')
    .option('-t, --title <title>', 'Nuevo título (1-200 caracteres)')
    .option('-d, --desc <description>', 'Nueva descripción; usar "" para limpiar a NULL')
    .option('-p, --priority <priority>', 'Nueva prioridad: high | medium | low')
    .action((idRaw: string, options: UpdateOptions) => {
      const id = Number(idRaw);
      if (!Number.isInteger(id) || id <= 0) {
        cliError('El ID debe ser un número entero positivo');
      }

      const hasTitle = options.title !== undefined;
      const hasDesc = options.desc !== undefined;
      const hasPrio = options.priority !== undefined;

      if (!hasTitle && !hasDesc && !hasPrio) {
        cliError('Debes especificar al menos --title, --desc o --priority');
      }

      const patch: { title?: string; description?: string | null; priority?: 'high' | 'medium' | 'low' } = {};

      if (hasTitle) {
        const r = validateTitle(options.title!);
        if (!r.ok) cliError(r.reason);
        patch.title = r.value;
      }
      if (hasDesc) {
        const r = validateDescription(options.desc!);
        if (!r.ok) cliError(r.reason);
        patch.description = r.value;
      }
      if (hasPrio) {
        const r = validatePriority(options.priority);
        if (!r.ok) cliError(r.reason);
        patch.priority = r.value;
      }

      try {
        const result = updateTask(id, patch);

        if (!result.ok) {
          cliError(result.message);
        }

        cliSuccess(`Tarea #${result.task.id} actualizada.`);
      } catch (err) {
        cliError(err instanceof Error ? err.message : 'Error desconocido');
      }
    });
}
