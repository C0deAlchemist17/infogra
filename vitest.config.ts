import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './vitest.setup.ts',
    include: ['**/*.{test,spec}.{ts,tsx,mjs}'],
  },
  resolve: {
    alias: {
      '@/': path.resolve(__dirname, './') + '/',
    },
  },
  esbuild: {
    jsx: 'automatic',
  },
})
