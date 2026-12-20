import { resolve } from 'node:path';
import { buildSkillsArtifacts } from '../src/build.ts';

const rootDir = resolve(import.meta.dirname, '..');
const outDir = resolve(rootDir, 'dist');
const result = await buildSkillsArtifacts({ rootDir, outDir });
console.log(
  `Built ${result.manifest.skillCount} Official Skills -> ${result.manifest.bundleUrl} (${result.manifest.bundleBytes} bytes)`,
);
