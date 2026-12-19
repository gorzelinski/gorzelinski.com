import react from '@vitejs/plugin-react'
import path from 'path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    alias: {
      'server-only': path.resolve(
        import.meta.dirname,
        'scripts/__tests__/__mocks__/server-only.ts'
      )
    }
  },
  test: {
    clearMocks: false,
    environment: 'jsdom',
    setupFiles: ['vitest.setup.ts'],
    deps: {
      optimizer: {
        client: {
          include: ['server-only']
        }
      }
    },
    include: [
      'design-system/**/*.{test,spec}.?(c|m)[jt]s?(x)',
      'hooks/**/*.{test,spec}.?(c|m)[jt]s?(x)',
      'lib/**/*.{test,spec}.?(c|m)[jt]s?(x)',
      'providers/**/*.{test,spec}.?(c|m)[jt]s?(x)',
      'scripts/**/*.{test,spec}.?(c|m)[jt]s?(x)'
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: [
        'design-system/**/*.{js,jsx,ts,tsx}',
        'hooks/**/*.{js,jsx,ts,tsx}',
        'lib/**/*.{js,jsx,ts,tsx}',
        'providers/**/*.{js,jsx,ts,tsx}',
        'scripts/**/*.{js,jsx,ts,tsx}'
      ],
      exclude: [
        'design-system/elements/**',
        'design-system/icons/**',
        '**/*.styles.{js,jsx,ts,tsx}',
        '**/*.types.{js,jsx,ts,tsx}',
        '**/index.{js,jsx,ts,tsx}',
        '**/__mocks__/**'
      ],
      thresholds: {
        branches: 80,
        functions: 80,
        lines: 80,
        statements: 80
      }
    }
  }
})
