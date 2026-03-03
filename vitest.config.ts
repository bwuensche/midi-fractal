import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: [
      'packages/shared/src/**/*.test.ts',
      'packages/mcp-server/src/**/*.test.ts',
      'packages/web-frontend/src/**/*.test.ts',
      'packages/api-server/src/**/*.test.ts',
    ],
  },
});
