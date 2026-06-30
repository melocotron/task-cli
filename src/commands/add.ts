import type { Command } from 'commander';
import { createTask } from '../db/tasks.js';
import { validateTitle, validateDescription, validatePriority } from '../utils/validation.js';
import { cliError, cliSuccess } from '../utils/errors.js';

export function registerAddCommand(program: Command): void {
  program
    .command('add <title>')
    .description('Crear una nueva tarea')
    .option('-p, --priority <priority>', 'Prioridad: high | medium | low', 'medium')
    .option('-d, --desc <description>', 'Descripción opcional de la tarea')
    .action((title: string, options: { priority: string; desc?: string }) => {
      const titleResult = validateTitle(title);
      if (!titleResult.ok) cliError(titleResult.reason);

      const descResult = validateDescription(options.desc ?? '');
      if (!descResult.ok) cliError(descResult.reason);

      const prioResult = validatePriority(options.priority);
      if (!prioResult.ok) cliError(prioResult.reason);

      try {
        const task = createTask(titleResult.value, descResult.value, prioResult.value);
        cliSuccess(`Tarea #${task.id} creada: "${task.title}" [${task.priority}]`);
      } catch (err) {
        cliError(err instanceof Error ? err.message : 'Error desconocido al crear la tarea');
      }
    });
}
