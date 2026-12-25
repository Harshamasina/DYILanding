import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

/* eslint-config-next 16 ships flat configs, so they are imported directly.
   The old FlatCompat wrapper (compat.extends('next/core-web-vitals')) crashes
   on them with "Converting circular structure to JSON". */
const eslintConfig = defineConfig([
    ...nextVitals,
    ...nextTs,
    globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'public/**', 'docs/**']),
]);

export default eslintConfig;
