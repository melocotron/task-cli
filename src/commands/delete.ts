import type { Command } from 'commander';
import { deleteTask } from '../db/tasks.js';
import { cliError, cliSuccess } from '../utils/errors.js';

export function registerDeleteCommand(program: Command): void {
  program
    .command('delete <id>')
    .description('Eliminar una tarea (solo si está en estado "todo")')
    .action((idRaw: string) => {
      const id = Number(idRaw);
      if (!Number.isInteger(id) || id <= 0) {
        cliError('El ID debe ser un número entero positivo');
      }

      try {
        const result = deleteTask(id);
        if (!result.ok) {
          cliError(result.message);
        }
        cliSuccess(`Tarea #${id} eliminada.`);
      } catch (err) {
        cliError(err instanceof Error ? err.message : 'Error desconocido');
      }
    });
}
