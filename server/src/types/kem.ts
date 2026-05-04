import type { KemMode } from '../kem-modes';

export type KeygenMeta = {
  algorithmRu: string;
  algorithmNative: string;
  publicKeyBytes: number;
  secretKeyBytes: number;
  ciphertextBytes: number;
  sharedSecretBytes: number;
};

export type EncapsulateMeta = {
  algorithmRu: string;
  ciphertextBytes: number;
  sharedSecretBytes: number;
};

export type DecapsulateMeta = {
  algorithmRu: string;
  sharedSecretBytes: number;
};

export type KeygenResult = {
  mode: KemMode;
  publicKey: string;
  secretKey: string;
  meta: KeygenMeta;
};

export type EncapsulateResult = {
  mode: KemMode;
  ciphertext: string;
  sharedSecret: string;
  meta: EncapsulateMeta;
};

export type DecapsulateResult = {
  mode: KemMode;
  sharedSecret: string;
  meta: DecapsulateMeta;
};
