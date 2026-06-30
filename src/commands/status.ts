import type { Command } from 'commander';
import { updateTaskStatus } from '../db/tasks.js';
import {
  validateStatus,
  validateTransition,
} from '../utils/validation.js';
import { cliError, cliSuccess } from '../utils/errors.js';

export function registerStatusCommand(program: Command): void {
  program
    .command('status <id> <nuevo-estado>')
    .description('Cambiar el estado de una tarea')
    .action((idRaw: string, newStatusRaw: string) => {
      const id = Number(idRaw);
      if (!Number.isInteger(id) || id <= 0) {
        cliError('El ID debe ser un número entero positivo');
      }

      const statusResult = validateStatus(newStatusRaw);
      if (!statusResult.ok) cliError(statusResult.reason);
      const newStatus = statusResult.value;

      try {
        const result = updateTaskStatus(id, newStatus, (from, to) => validateTransition(from, to));

        if (!result.ok) {
          cliError(result.message);
        }

        cliSuccess(`Tarea #${result.task.id} actualizada: ${result.previousStatus} → ${result.task.status}`);
      } catch (err) {
        cliError(err instanceof Error ? err.message : 'Error desconocido');
      }
    });
}
