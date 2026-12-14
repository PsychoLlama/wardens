import type { UserConfig } from 'vite';
import { dts } from 'rolldown-plugin-dts';

const config: UserConfig = {
  plugins: [dts()],
  // Vite strips TypeScript from every `.ts` module, including the `.d.ts`
  // files rolldown-plugin-dts bundles, which leaves them empty.
  oxc: { exclude: [/\.d\.ts$/] },
  build: {
    lib: {
      entry: { wardens: './src/index.ts' },
      formats: ['es'],
    },
    rolldownOptions: {
      external: [/^node:/],
    },
  },
};

export default config;
