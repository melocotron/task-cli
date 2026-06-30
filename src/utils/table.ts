export function formatDate(iso: string): string {
  const date = new Date(iso.replace(' ', 'T') + (iso.endsWith('Z') ? '' : 'Z'));
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
}

export function formatTable(headers: string[], rows: string[][]): string {
  if (rows.length === 0) return '';
  const widths = headers.map((h, i) => {
    const cellWidths = rows.map((r) => (r[i] ?? '').length);
    return Math.max(h.length, ...cellWidths);
  });

  const pad = (s: string, n: number): string => s + ' '.repeat(Math.max(0, n - s.length));

  const headerLine = headers.map((h, i) => pad(h, widths[i] ?? 0)).join('  ');
  const sepLine = widths.map((w) => '-'.repeat(w)).join('  ');
  const bodyLines = rows.map((r) => r.map((c, i) => pad(c ?? '', widths[i] ?? 0)).join('  '));

  return [headerLine, sepLine, ...bodyLines].join('\n');
}
