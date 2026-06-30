export function cliError(message: string, exitCode: number = 1): never {
  process.stderr.write(`✗ Error: ${message}\n`);
  process.exit(exitCode);
}

export function cliSuccess(message: string): void {
  process.stdout.write(`✓ ${message}\n`);
}
