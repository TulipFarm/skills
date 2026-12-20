import { resolve } from 'node:path';
import { collectAndValidateSkills } from '../src/build.ts';

const rootDir = resolve(import.meta.dirname, '..');
const skills = await collectAndValidateSkills(rootDir);
console.log(
  `Validated ${skills.length} Official Skills: ${skills.map(skill => `${skill.category}/${skill.id}`).join(', ')}`,
);
