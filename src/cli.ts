import { Command } from 'commander';
import { registerAddCommand } from './commands/add.js';
import { registerListCommand } from './commands/list.js';
import { registerStatusCommand } from './commands/status.js';
import { registerUpdateCommand } from './commands/update.js';
import { registerDeleteCommand } from './commands/delete.js';

const program = new Command();
program
  .name('task')
  .description('CLI para gestión de tareas personales')
  .version('0.1.0');

registerAddCommand(program);
registerListCommand(program);
registerStatusCommand(program);
registerUpdateCommand(program);
registerDeleteCommand(program);

program.parseAsync(process.argv).catch((err: unknown) => {
  const message = err instanceof Error ? err.message : 'Error desconocido';
  process.stderr.write(`✗ Error: ${message}\n`);
  process.exit(1);
});
