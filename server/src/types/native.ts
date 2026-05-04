export type SaberSecurityLevel = 2 | 3 | 4;

export type NativeSizes = {
  algorithm: string;
  publicKeyBytes: number;
  secretKeyBytes: number;
  ciphertextBytes: number;
  sharedSecretBytes: number;
};

export interface SaberNativeAddon {
  sizes(): NativeSizes;
  keypair(): { publicKey: Buffer; secretKey: Buffer };
  encapsulate(pk: Buffer): {
    ciphertext: Buffer;
    sharedSecret: Buffer;
  };
  decapsulate(ct: Buffer, sk: Buffer): {
    sharedSecret: Buffer;
  };
}
