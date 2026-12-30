import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // As páginas usam o JSX automático do Next, sem importar o React.
  esbuild: { jsx: 'automatic' },
  test: {
    environment: 'jsdom',
    environmentOptions: { jsdom: { url: 'http://localhost:3000' } },
    env: { NEXT_PUBLIC_API_URL: 'http://localhost:3000' },
    setupFiles: ['./tests/support/setup.ts'],
  },
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
});
