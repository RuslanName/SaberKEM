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
