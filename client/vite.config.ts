// @ts-ignore
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
// @ts-ignore
import dotenv from 'dotenv';
import { defineConfig } from 'vite';

// @ts-ignore
const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.resolve(__dirname, '.env') });

function parseCsv(s: string | undefined): string[] {
  return (s ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
}

export default defineConfig(() => {
  const allowedHosts = parseCsv(process.env.VITE_ALLOWED_HOSTS);

  return {
    plugins: [react()],
    server: {
      host: true,
      port: 5173,
      strictPort: true,
      ...(allowedHosts.length > 0 ? { allowedHosts } : {}),
    },
  };
});
