export function formatDate(iso: string): string {
  const date = new Date(iso.replace(' ', 'T') + (iso.endsWith('Z') ? '' : 'Z'));
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
}

function pad(s: string, n: number): string {
  return s + ' '.repeat(Math.max(0, n - s.length));
}

function computeWidths(headers: string[], rows: string[][]): number[] {
  return headers.map((h, i) => {
    const cellWidths = rows.map((r) => (r[i] ?? '').length);
    return Math.max(h.length, ...cellWidths);
  });
}

export function formatTable(headers: string[], rows: string[][]): string {
  const widths = computeWidths(headers, rows);
  const headerLine = headers.map((h, i) => pad(h, widths[i] ?? 0)).join('  ');
  const sepLine = widths.map((w) => '-'.repeat(w)).join('  ');
  const bodyLines = rows.map((r) => r.map((c, i) => pad(c ?? '', widths[i] ?? 0)).join('  '));
  return [headerLine, sepLine, ...bodyLines].join('\n');
}

export function formatTableHeader(headers: string[]): string {
  const rows: string[][] = headers.map((h) => [h]);
  const widths = computeWidths(headers, rows);
  const headerLine = headers.map((h, i) => pad(h, widths[i] ?? 0)).join('  ');
  const sepLine = widths.map((w) => '-'.repeat(w)).join('  ');
  return [headerLine, sepLine].join('\n');
}
