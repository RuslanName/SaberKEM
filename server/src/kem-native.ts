import path from 'path';
import type { KemMode } from './kem-modes';
import { modeToSabreLevel } from './kem-modes';
import type { SaberNativeAddon, SaberSecurityLevel } from './types/native';

const cache = new Map<SaberSecurityLevel, SaberNativeAddon>();

function releaseDir(): string {
  return path.join(__dirname, '..', 'native', 'build', 'Release');
}

export function loadSaberAddon(level: SaberSecurityLevel): SaberNativeAddon {
  const existing = cache.get(level);
  if (existing)
    return existing;

  const addonPath = path.join(releaseDir(), `saber_kem_l${level}.node`);
  const addon = require(addonPath) as SaberNativeAddon;

  cache.set(level, addon);
  return addon;
}

export function loadForMode(mode: KemMode): SaberNativeAddon {
  const level = modeToSabreLevel(mode);
  return loadSaberAddon(level);
}
