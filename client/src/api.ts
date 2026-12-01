export type KemMode = 'lightsaber' | 'saber' | 'firesaber';

type KeygenMeta = {
  algorithmRu: string;
  algorithmNative: string;
  publicKeyBytes: number;
  secretKeyBytes: number;
  ciphertextBytes: number;
  sharedSecretBytes: number;
};

type EncMeta = {
  algorithmRu: string;
  ciphertextBytes: number;
  sharedSecretBytes: number;
};

type DecMeta = {
  algorithmRu: string;
  sharedSecretBytes: number;
};

type CourseworkParams = {
  l: number;
  n: number;
  epsilonQ: number;
  epsilonP: number;
  epsilonT: number;
  q: number;
  p: number;
  T: number;
  mu: number;
  h1: number;
  h2: number;
};

export type CourseworkResult = {
  mode: KemMode;
  params: CourseworkParams;
  formulas: {
    keygen: string;
    encapsulate: string;
    decapsulate: string;
    kemFo: string;
  };
  run: {
    keygen: {
      mode: KemMode;
      publicKey: string;
      secretKey: string;
      meta: KeygenMeta;
    };
    encapsulation: {
      mode: KemMode;
      ciphertext: string;
      sharedSecret: string;
      meta: EncMeta;
    };
    decapsulation: {
      mode: KemMode;
      sharedSecret: string;
      meta: DecMeta;
    };
    sharedSecretMatches: boolean;
  };
};

const apiRoot = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

const jsonHeaders = { 'Content-Type': 'application/json' };

function apiUrl(pathname: string): string {
  const p = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (!apiRoot) {
    throw new Error(
      'Не задан VITE_API_URL: укажите базовый URL API в client/.env (например http://127.0.0.1:3000)',
    );
  }
  return `${apiRoot}${p}`;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(apiUrl(path), {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export function postKeygen(mode: KemMode) {
  return postJson<{
    mode: KemMode;
    publicKey: string;
    secretKey: string;
    meta: KeygenMeta;
  }>('/api/kem/keygen', { mode });
}

export function postEncapsulate(mode: KemMode, publicKey: string) {
  return postJson<{
    mode: KemMode;
    ciphertext: string;
    sharedSecret: string;
    meta: EncMeta;
  }>('/api/kem/encapsulate', { mode, publicKey });
}

export function postDecapsulate(
  mode: KemMode,
  ciphertext: string,
  secretKey: string,
) {
  return postJson<{
    mode: KemMode;
    sharedSecret: string;
    meta: DecMeta;
  }>('/api/kem/decapsulate', { mode, ciphertext, secretKey });
}

export function postDemo(mode: KemMode, exposeSensitive: boolean) {
  return postJson<{
    mode: KemMode;
    exposeSensitive: boolean;
    sharedSecretMatches: boolean;
    steps: { name: string; title: string; description: string }[];
    preview: Record<string, string>;
  }>('/api/demo/run', { mode, exposeSensitive });
}

export function postCoursework(mode: KemMode) {
  return postJson<CourseworkResult>('/api/kem/coursework', { mode });
}

type BenchmarkTiming = { medianUs: number; p95Us: number };

export type BenchmarkResult = {
  iterations: number;
  warmupIterations: number;
  modes: {
    mode: KemMode;
    sizes: Pick<KeygenMeta, 'publicKeyBytes' | 'secretKeyBytes' | 'ciphertextBytes' | 'sharedSecretBytes'>;
    timings: Record<'keygen' | 'encapsulate' | 'decapsulate', BenchmarkTiming>;
  }[];
};

export function postBenchmark() {
  return postJson<BenchmarkResult>('/api/kem/benchmark', {});
}
