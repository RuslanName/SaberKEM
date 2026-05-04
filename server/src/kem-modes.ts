import { z } from 'zod';

export const kemModeSchema = z.enum(['lightsaber', 'saber', 'firesaber']);

export type KemMode = z.infer<typeof kemModeSchema>;

const modeToLevel: Record<KemMode, 2 | 3 | 4> = {
  lightsaber: 2,
  saber: 3,
  firesaber: 4,
};

export function modeToSabreLevel(mode: KemMode): 2 | 3 | 4 {
  return modeToLevel[mode];
}

export function modeAlgNameRu(mode: KemMode): string {
  switch (mode) {
    case 'lightsaber':
      return 'LightSaber';
    case 'saber':
      return 'Saber';
    case 'firesaber':
      return 'FireSaber';
  }
}
