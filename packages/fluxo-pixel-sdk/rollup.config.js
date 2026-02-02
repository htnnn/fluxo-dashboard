import typescript from '@rollup/plugin-typescript';
import terser from '@rollup/plugin-terser';

export default [
  // UMD build (for script tag)
  {
    input: 'src/index.ts',
    output: {
      file: 'dist/fp.js',
      format: 'umd',
      name: 'FluxoPixelSDK',
      sourcemap: true,
    },
    plugins: [
      typescript({ tsconfig: './tsconfig.json' }),
      terser({
        compress: {
          drop_console: false,
          passes: 2,
        },
        mangle: true,
        format: {
          comments: false,
        },
      }),
    ],
  },
  // ESM build (for npm imports)
  {
    input: 'src/index.ts',
    output: {
      file: 'dist/fp.esm.js',
      format: 'esm',
      sourcemap: true,
    },
    plugins: [
      typescript({ tsconfig: './tsconfig.json' }),
    ],
  },
];
