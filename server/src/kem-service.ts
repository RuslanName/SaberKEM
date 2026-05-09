import type { KemMode } from './kem-modes';
import { modeAlgNameRu } from './kem-modes';
import { loadForMode } from './kem-native';
import type {
  DecapsulateResult,
  EncapsulateResult,
  KeygenResult,
} from './types/kem';

function toB64(buf: Buffer): string {
  return buf.toString('base64');
}

function fromB64(s: string, len: number, label: string): Buffer {
  let buf: Buffer;
  try {
    buf = Buffer.from(s, 'base64');
  } catch {
    throw new KemInputError(`${label}: invalid Base64`);
  }
  if (buf.length !== len)
    throw new KemInputError(`${label}: expected ${len} bytes, got ${buf.length}`);
  return buf;
}

export class KemInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'KemInputError';
  }
}

type ModeCourseworkParams = {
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

const modeCourseworkParams: Record<KemMode, ModeCourseworkParams> = {
  lightsaber: makeCourseworkParams(2, 3, 10),
  saber: makeCourseworkParams(3, 4, 8),
  firesaber: makeCourseworkParams(4, 6, 6),
};

function makeCourseworkParams(l: number, epsilonT: number, mu: number): ModeCourseworkParams {
  const n = 256;
  const epsilonQ = 13;
  const epsilonP = 10;
  const q = 2 ** epsilonQ;
  const p = 2 ** epsilonP;
  const T = 2 ** epsilonT;
  const h1 = 2 ** (epsilonQ - epsilonP - 1);
  const h2 = 2 ** (epsilonP - 2) - 2 ** (epsilonP - epsilonT - 1) + h1;
  return { l, n, epsilonQ, epsilonP, epsilonT, q, p, T, mu, h1, h2 };
}

export function kemKeygen(mode: KemMode): KeygenResult {
  const n = loadForMode(mode);
  const sz = n.sizes();
  const kp = n.keypair();
  return {
    mode,
    publicKey: toB64(kp.publicKey),
    secretKey: toB64(kp.secretKey),
    meta: {
      algorithmRu: modeAlgNameRu(mode),
      algorithmNative: sz.algorithm,
      publicKeyBytes: sz.publicKeyBytes,
      secretKeyBytes: sz.secretKeyBytes,
      ciphertextBytes: sz.ciphertextBytes,
      sharedSecretBytes: sz.sharedSecretBytes,
    },
  };
}

export function kemEncapsulate(
  mode: KemMode,
  publicKeyB64: string,
): EncapsulateResult {
  const n = loadForMode(mode);
  const sz = n.sizes();
  const pk = fromB64(publicKeyB64, sz.publicKeyBytes, 'publicKey');
  const out = n.encapsulate(pk);
  return {
    mode,
    ciphertext: toB64(out.ciphertext),
    sharedSecret: toB64(out.sharedSecret),
    meta: {
      algorithmRu: modeAlgNameRu(mode),
      ciphertextBytes: sz.ciphertextBytes,
      sharedSecretBytes: sz.sharedSecretBytes,
    },
  };
}

export function kemDecapsulate(
  mode: KemMode,
  ciphertextB64: string,
  secretKeyB64: string,
): DecapsulateResult {
  const n = loadForMode(mode);
  const sz = n.sizes();
  const ct = fromB64(ciphertextB64, sz.ciphertextBytes, 'ciphertext');
  const sk = fromB64(secretKeyB64, sz.secretKeyBytes, 'secretKey');
  const out = n.decapsulate(ct, sk);
  return {
    mode,
    sharedSecret: toB64(out.sharedSecret),
    meta: {
      algorithmRu: modeAlgNameRu(mode),
      sharedSecretBytes: sz.sharedSecretBytes,
    },
  };
}

export function kemCourseworkComputation(mode: KemMode) {
  const params = modeCourseworkParams[mode];
  const keygen = kemKeygen(mode);
  const encapsulation = kemEncapsulate(mode, keygen.publicKey);
  const decapsulation = kemDecapsulate(mode, encapsulation.ciphertext, keygen.secretKey);

  return {
    mode,
    params,
    formulas: {
      keygen:
        "A = gen(seed_A), s = beta_mu(r), b = (A^T * s + h) mod q >> (epsilon_q - epsilon_p), pk = (seed_A, b), sk = s",
      encapsulate:
        "A = gen(seed_A), s' = beta_mu(r), b' = (A * s' + h) mod q >> (epsilon_q - epsilon_p), v' = b^T * s' mod p, c_m = (v' + h1 - 2^(epsilon_p - 1)*m) mod p >> (epsilon_p - epsilon_T), c = (c_m, b')",
      decapsulate:
        "v = b'^T * s mod p, m' = (v - 2^(epsilon_p - epsilon_T)*c_m + h2) mod p >> (epsilon_p - 1)",
      kemFo:
        "pkh = F(pk), (r, K_hat) = G(pkh, m), K = H(H(c, K_hat))",
    },
    run: {
      keygen,
      encapsulation,
      decapsulation,
      sharedSecretMatches:
        encapsulation.sharedSecret === decapsulation.sharedSecret,
    },
  };
}
