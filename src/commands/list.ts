import type { Command } from 'commander';
import { listTasks } from '../db/tasks.js';
import { validateStatus, validatePriority } from '../utils/validation.js';
import { formatTable, formatTableHeader, formatDate } from '../utils/table.js';
import { cliError } from '../utils/errors.js';
import type { Status, Priority } from '../db/types.js';

const HEADERS = ['ID', 'Título', 'Estado', 'Prioridad', 'Creada'];

export function registerListCommand(program: Command): void {
  program
    .command('list')
    .description('Listar tareas con filtros opcionales')
    .option('-s, --status <status>', 'Filtrar por estado: todo | in-progress | done')
    .option('-p, --priority <priority>', 'Filtrar por prioridad: high | medium | low')
    .action((options: { status?: string; priority?: string }) => {
      let status: Status | undefined;
      let priority: Priority | undefined;

      if (options.status !== undefined) {
        const r = validateStatus(options.status);
        if (!r.ok) cliError(r.reason);
        status = r.value;
      }
      if (options.priority !== undefined) {
        const r = validatePriority(options.priority);
        if (!r.ok) cliError(r.reason);
        priority = r.value;
      }

      const tasks = listTasks({ status, priority });

      if (tasks.length === 0) {
        const filtered = status !== undefined || priority !== undefined;
        if (filtered) {
          process.stdout.write(formatTableHeader(HEADERS) + '\nNo se encontraron tareas con el filtro aplicado.\n');
        } else {
          process.stdout.write('No hay tareas registradas.\n');
        }
        return;
      }

      const rows = tasks.map((t) => [
        String(t.id),
        t.title,
        t.status,
        t.priority,
        formatDate(t.created_at),
      ]);

      process.stdout.write(formatTable(HEADERS, rows) + '\n');
    });
}
