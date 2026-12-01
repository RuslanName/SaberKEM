import { performance } from 'node:perf_hooks';

import { kemModeSchema, type KemMode } from './kem-modes';
import { loadForMode } from './kem-native';

const iterations = 1000;
const warmupIterations = 100;

function summarize(samples: number[]) {
  samples.sort((a, b) => a - b);
  const middle = Math.floor(samples.length / 2);
  const medianUs = samples.length % 2 === 0
    ? (samples[middle - 1] + samples[middle]) / 2
    : samples[middle];
  const p95Us = samples[Math.ceil(samples.length * 0.95) - 1];
  return { medianUs, p95Us };
}

function benchmarkMode(mode: KemMode) {
  const addon = loadForMode(mode);
  const keygen: number[] = [];
  const encapsulate: number[] = [];
  const decapsulate: number[] = [];

  for (let i = -warmupIterations; i < iterations; i += 1) {
    const keygenStart = performance.now();
    const keys = addon.keypair();
    const keygenUs = (performance.now() - keygenStart) * 1000;

    const encStart = performance.now();
    const encapsulated = addon.encapsulate(keys.publicKey);
    const encUs = (performance.now() - encStart) * 1000;

    const decStart = performance.now();
    const decapsulated = addon.decapsulate(encapsulated.ciphertext, keys.secretKey);
    const decUs = (performance.now() - decStart) * 1000;

    if (!encapsulated.sharedSecret.equals(decapsulated.sharedSecret))
      throw new Error('Benchmark shared secrets do not match for ' + mode);

    if (i >= 0) {
      keygen.push(keygenUs);
      encapsulate.push(encUs);
      decapsulate.push(decUs);
    }
  }

  return {
    mode,
    sizes: addon.sizes(),
    timings: {
      keygen: summarize(keygen),
      encapsulate: summarize(encapsulate),
      decapsulate: summarize(decapsulate),
    },
  };
}

export function runKemBenchmark() {
  return {
    iterations,
    warmupIterations,
    modes: kemModeSchema.options.map(benchmarkMode),
  };
}
