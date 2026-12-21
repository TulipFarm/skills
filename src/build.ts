import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstat, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import {
  bundleSkillSchema,
  commitShaPattern,
  MAX_REFERENCE_BYTES,
  MAX_SCRIPT_BYTES,
  parseSkillDocument,
  referencePathPattern,
  scriptPathPattern,
  skillsBundleSchema,
  skillsManifestSchema,
  slugPattern,
  type BundleSkill,
  type SkillsBundle,
  type SkillsManifest,
} from './schema.ts';

export type BuildOptions = {
  rootDir: string;
  outDir?: string;
  commitSha?: string;
  publishedAt?: string;
  isPreview?: boolean;
};

export type BuildResult = {
  manifest: SkillsManifest;
  bundle: SkillsBundle;
  bundleBytes: Buffer;
  manifestBytes: Buffer;
  headersText: string;
};

function sha256Hex(input: Buffer | string): string {
  return createHash('sha256').update(input).digest('hex');
}

function compareStrings(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function resolveCommitSha(rootDir: string, override?: string): string {
  if (override) {
    if (!commitShaPattern.test(override)) {
      throw new Error(`Invalid commitSha "${override}"`);
    }
    return override;
  }

  const envSha = process.env.CF_PAGES_COMMIT_SHA ?? process.env.GITHUB_SHA;
  if (envSha && commitShaPattern.test(envSha)) {
    return envSha;
  }

  try {
    const gitSha = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (commitShaPattern.test(gitSha)) {
      return gitSha;
    }
  } catch {
    return '0'.repeat(40);
  }

  return '0'.repeat(40);
}

async function loadReservedBuiltinIds(rootDir: string): Promise<Set<string>> {
  const filePath = join(rootDir, 'reserved-builtin-ids.json');
  const raw = JSON.parse(await readFile(filePath, 'utf8')) as unknown;
  if (!Array.isArray(raw) || !raw.every(item => typeof item === 'string' && slugPattern.test(item))) {
    throw new Error('reserved-builtin-ids.json must be an array of valid slug strings');
  }
  return new Set(raw);
}

async function readReferences(skillDir: string, slug: string): Promise<BundleSkill['references']> {
  const refsDir = join(skillDir, 'references');
  let entries: string[];
  try {
    const stat = await lstat(refsDir);
    if (stat.isSymbolicLink() || !stat.isDirectory()) {
      throw new Error(`${slug}/references must be a regular directory`);
    }
    entries = (await readdir(refsDir)).sort(compareStrings);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }

  const references: BundleSkill['references'] = [];
  for (const name of entries) {
    const fullPath = join(refsDir, name);
    const stat = await lstat(fullPath);
    if (stat.isSymbolicLink() || !stat.isFile()) {
      throw new Error(`${slug}/references/${name} must be a regular file`);
    }

    const relativePath = `references/${name}`;
    if (!referencePathPattern.test(relativePath)) {
      throw new Error(`${slug}/${relativePath} does not match allowed reference path grammar`);
    }

    const bytes = await readFile(fullPath);
    if (bytes.byteLength > MAX_REFERENCE_BYTES) {
      throw new Error(`${slug}/${relativePath} exceeds ${MAX_REFERENCE_BYTES} bytes`);
    }

    let text: string;
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      throw new Error(`${slug}/${relativePath} is not valid UTF-8`);
    }

    if (text.includes('\0')) {
      throw new Error(`${slug}/${relativePath} contains a NUL byte`);
    }

    references.push({
      path: relativePath,
      text,
      sha256: sha256Hex(bytes),
      bytes: bytes.byteLength,
    });
  }

  references.sort((a, b) => compareStrings(a.path, b.path));
  return references;
}

async function readScripts(skillDir: string, slug: string): Promise<BundleSkill['scripts']> {
  const scriptsDir = join(skillDir, 'scripts');
  let entries: string[];
  try {
    const stat = await lstat(scriptsDir);
    if (stat.isSymbolicLink() || !stat.isDirectory()) {
      throw new Error(`${slug}/scripts must be a regular directory`);
    }
    entries = (await readdir(scriptsDir)).sort(compareStrings);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }

  const scripts: BundleSkill['scripts'] = [];
  for (const name of entries) {
    const fullPath = join(scriptsDir, name);
    const stat = await lstat(fullPath);
    if (stat.isSymbolicLink() || !stat.isFile()) {
      throw new Error(`${slug}/scripts/${name} must be a regular file`);
    }

    const relativePath = `scripts/${name}`;
    if (!scriptPathPattern.test(relativePath)) {
      throw new Error(`${slug}/${relativePath} does not match allowed script path grammar`);
    }

    const bytes = await readFile(fullPath);
    if (bytes.byteLength > MAX_SCRIPT_BYTES) {
      throw new Error(`${slug}/${relativePath} exceeds ${MAX_SCRIPT_BYTES} bytes`);
    }

    let text: string;
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      throw new Error(`${slug}/${relativePath} is not valid UTF-8`);
    }

    if (text.includes('\0')) {
      throw new Error(`${slug}/${relativePath} contains a NUL byte`);
    }

    scripts.push({
      path: relativePath,
      text,
      sha256: sha256Hex(bytes),
      bytes: bytes.byteLength,
    });
  }

  scripts.sort((a, b) => compareStrings(a.path, b.path));
  return scripts;
}

export async function collectAndValidateSkills(rootDir: string): Promise<BundleSkill[]> {
  const skillsRoot = join(rootDir, 'skills');
  const reservedIds = await loadReservedBuiltinIds(rootDir);
  const categories = (await readdir(skillsRoot)).sort(compareStrings);
  const seenSlugs = new Map<string, string>();
  const skills: BundleSkill[] = [];

  for (const category of categories) {
    const categoryDir = join(skillsRoot, category);
    const categoryStat = await lstat(categoryDir);
    if (categoryStat.isSymbolicLink() || !categoryStat.isDirectory()) {
      throw new Error(`skills/${category} must be a regular directory`);
    }
    if (!slugPattern.test(category)) {
      throw new Error(`Category folder "${category}" must be lowercase kebab-case`);
    }

    const slugs = (await readdir(categoryDir)).sort(compareStrings);
    for (const slug of slugs) {
      const skillDir = join(categoryDir, slug);
      const skillStat = await lstat(skillDir);
      if (skillStat.isSymbolicLink() || !skillStat.isDirectory()) {
        throw new Error(`skills/${category}/${slug} must be a regular directory`);
      }
      if (!slugPattern.test(slug)) {
        throw new Error(`Skill folder "${slug}" must be lowercase kebab-case`);
      }
      if (reservedIds.has(slug)) {
        throw new Error(`Skill slug "${slug}" collides with a reserved Built-in Skill ID`);
      }
      const existingCategory = seenSlugs.get(slug);
      if (existingCategory !== undefined) {
        throw new Error(`Duplicate skill slug "${slug}" found in "${existingCategory}" and "${category}"`);
      }
      seenSlugs.set(slug, category);

      const children = (await readdir(skillDir)).sort(compareStrings);
      for (const child of children) {
        if (child !== 'SKILL.md' && child !== 'references' && child !== 'scripts') {
          throw new Error(
            `skills/${category}/${slug}/${child} is not allowed (only SKILL.md, references/, and scripts/ are permitted)`,
          );
        }
      }

      const skillMdPath = join(skillDir, 'SKILL.md');
      const skillMdStat = await lstat(skillMdPath);
      if (skillMdStat.isSymbolicLink() || !skillMdStat.isFile()) {
        throw new Error(`skills/${category}/${slug}/SKILL.md must be a regular file`);
      }

      const skillMdBytes = await readFile(skillMdPath);
      const { metadata, text } = parseSkillDocument(skillMdBytes, slug);
      const skillMdSha256 = sha256Hex(skillMdBytes);
      const references = await readReferences(skillDir, slug);
      const scripts = await readScripts(skillDir, slug);

      const fileTable = [
        { path: 'SKILL.md', sha256: skillMdSha256, bytes: skillMdBytes.byteLength },
        ...references.map(ref => ({ path: ref.path, sha256: ref.sha256, bytes: ref.bytes })),
        ...scripts.map(script => ({ path: script.path, sha256: script.sha256, bytes: script.bytes })),
      ];
      const digest = sha256Hex(JSON.stringify(fileTable));

      skills.push(
        bundleSkillSchema.parse({
          id: slug,
          category,
          digest,
          metadata,
          skillMd: {
            text,
            sha256: skillMdSha256,
            bytes: skillMdBytes.byteLength,
          },
          references,
          scripts,
        }),
      );
    }
  }

  skills.sort((a, b) => compareStrings(a.id, b.id));
  return skills;
}

export async function buildSkillsArtifacts(options: BuildOptions): Promise<BuildResult> {
  const rootDir = resolve(options.rootDir);
  const skills = await collectAndValidateSkills(rootDir);
  const commitSha = resolveCommitSha(rootDir, options.commitSha);
  const publishedAt = options.publishedAt ?? new Date().toISOString();

  const bundle = skillsBundleSchema.parse({
    schemaVersion: 1,
    commitSha,
    skills,
  });

  const bundleBytes = Buffer.from(`${JSON.stringify(bundle, null, 2)}\n`, 'utf8');
  const bundleSha256 = sha256Hex(bundleBytes);
  const bundleUrl = `/bundles/${bundleSha256}.json`;

  const manifest = skillsManifestSchema.parse({
    schemaVersion: 1,
    publishedAt,
    commitSha,
    bundleUrl,
    bundleSha256,
    bundleBytes: bundleBytes.byteLength,
    skillCount: skills.length,
    skills: skills.map(skill => ({
      id: skill.id,
      category: skill.category,
      description: skill.metadata.description,
      digest: skill.digest,
      fileCount: 1 + skill.references.length + skill.scripts.length,
    })),
  });

  const manifestBytes = Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  const isPreview =
    options.isPreview ?? (process.env.CF_PAGES_BRANCH !== undefined && process.env.CF_PAGES_BRANCH !== 'main');

  const headersLines = [
    '/manifest.json',
    '  Access-Control-Allow-Origin: *',
    '  Cache-Control: public, max-age=60, must-revalidate',
    '  Content-Type: application/json; charset=utf-8',
    ...(isPreview ? ['  X-Robots-Tag: noindex'] : []),
    '',
    '/bundles/*',
    '  Access-Control-Allow-Origin: *',
    '  Cache-Control: public, max-age=31536000, immutable',
    '  Content-Type: application/json; charset=utf-8',
    ...(isPreview ? ['  X-Robots-Tag: noindex'] : []),
    '',
  ];
  const headersText = headersLines.join('\n');

  if (options.outDir) {
    const outDir = resolve(options.outDir);
    const bundlesDir = join(outDir, 'bundles');
    await rm(outDir, { recursive: true, force: true });
    await mkdir(bundlesDir, { recursive: true });
    await writeFile(join(bundlesDir, `${bundleSha256}.json`), bundleBytes);
    await writeFile(join(outDir, 'manifest.json'), manifestBytes);
    await writeFile(join(outDir, '_headers'), headersText, 'utf8');
  }

  return {
    manifest,
    bundle,
    bundleBytes,
    manifestBytes,
    headersText,
  };
}
