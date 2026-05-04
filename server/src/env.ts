import type { CorsOptions } from 'cors';

export function parseCommaSeparated(raw: string | undefined): string[] {
  return (raw ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function resolveCorsOrigin(
  raw: string | undefined,
): CorsOptions['origin'] {
  const list = parseCommaSeparated(raw);
  if (list.length === 0)
    return '*';
  if (list.length === 1 && list[0] === '*')
    return '*';
  if (list.length === 1)
    return list[0];
  return list;
}
