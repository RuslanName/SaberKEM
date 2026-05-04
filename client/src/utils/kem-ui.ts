import type { KemMode } from '../api';

export const modeOrder: KemMode[] = ['lightsaber', 'saber', 'firesaber'];

export function truncateLongValue(s: string, showLong: boolean): string {
  if (!s)
    return '';
  if (showLong || s.length <= 100)
    return s;
  return `${s.slice(0, 32)} … ${s.slice(-22)} (${s.length} символов)`;
}

export function expectedBase64Length(bytes: number): number {
  return 4 * Math.ceil(bytes / 3);
}

export function modeMathParams(mode: KemMode) {
  if (mode === 'lightsaber') {
    return { l: 2, eq: 10, ep: 3, et: 3, label: 'LightSaber' };
  }
  if (mode === 'firesaber') {
    return { l: 4, eq: 10, ep: 6, et: 6, label: 'FireSaber' };
  }
  return { l: 3, eq: 10, ep: 4, et: 4, label: 'Saber' };
}

export function bufferFromBase64Length(base64: string): number {
  if (!base64)
    return 0;
  const clean = base64.trim();
  const pad = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  return Math.floor((clean.length * 3) / 4) - pad;
}

export function matchingBytesFromBase64(a: string, b: string): number {
  const aa = Uint8Array.from(atob(a), (c) => c.charCodeAt(0));
  const bb = Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
  const len = Math.min(aa.length, bb.length);
  let equal = 0;
  for (let i = 0; i < len; i += 1) {
    if (aa[i] === bb[i])
      equal += 1;
  }
  return equal;
}
