import type { ViteUserConfig } from 'vitest/config';

const config: ViteUserConfig = {
  test: {
    globals: true,
    exclude: ['.direnv', 'node_modules', 'dist', '.git', '.cache'],
    coverage: {
      include: ['src'],
    },
  },
};

export default config;
