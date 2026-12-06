// Les feuilles de style sont publiées telles quelles, à compiler par le
// Tailwind 4 du consommateur (voir README).
import { cpSync, readdirSync } from 'node:fs';

for (const name of readdirSync('src/css')) {
  if (name.endsWith('.css') || name.endsWith('.cjs')) cpSync(`src/css/${name}`, `dist/css/${name}`);
}
