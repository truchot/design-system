import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import preserveDirectives from 'rollup-preserve-directives';
import { defineConfig } from 'vite';
import pkg from './package.json' with { type: 'json' };

const entry = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** Tout ce que le paquet déclare (dépendances, pairs) reste importé, jamais embarqué. */
const externals = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)];
const isExternal = (id: string) => externals.some((name) => id === name || id.startsWith(`${name}/`));

/**
 * Bibliothèque en modules ESM, un fichier par fichier source : les directives
 * `'use client'` restent en tête de chaque composant, pour les composants
 * serveur de Next, et un consommateur n'importe que ce qu'il utilise.
 */
export default defineConfig({
  plugins: [react(), preserveDirectives()],
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    sourcemap: true,
    minify: false,
    lib: {
      entry: {
        index: entry('./src/index.ts'),
        'icons/index': entry('./src/icons/index.ts'),
        'icons/catalog': entry('./src/icons/catalog.ts'),
        'email-editor/index': entry('./src/email-editor/index.ts'),
        'email-editor/content/index': entry('./src/email-editor/content/index.ts'),
        'document-editor/index': entry('./src/document-editor/index.ts'),
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: isExternal,
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
});
