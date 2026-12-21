import { parseDocument } from 'yaml';
import { z } from 'zod';

export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const referencePathPattern = /^references\/[a-z0-9][a-z0-9-]*\.md$/;
export const scriptPathPattern = /^scripts\/[a-z0-9][a-z0-9._-]*\.(?:sh|bash|py|js|mjs|cjs)$/;
export const sha256Pattern = /^[a-f0-9]{64}$/;
export const commitShaPattern = /^[a-f0-9]{40}$/;

export const MAX_SKILL_MD_BYTES = 65_536;
export const MAX_SKILL_MD_LINES = 500;
export const MAX_SKILL_BODY_CHARS = 32_000;
export const MAX_REFERENCE_BYTES = 1_048_576;
export const MAX_SCRIPT_BYTES = 262_144;

const forbiddenMetadataKeys = new Set(['title', 'tools']);

export const skillMetadataSchema = z.object({
  name: z.string().min(1).max(64).regex(slugPattern),
  description: z
    .string()
    .transform(value => value.trim())
    .pipe(z.string().min(1).max(1024)),
  license: z.string().max(4096).optional(),
  compatibility: z.string().max(500).optional(),
  metadata: z.record(z.string().max(120), z.string().max(4096)).optional(),
  'allowed-tools': z.string().max(4096).optional(),
});

export type SkillMetadata = z.infer<typeof skillMetadataSchema>;

export const bundleFileSchema = z.strictObject({
  text: z.string(),
  sha256: z.string().regex(sha256Pattern),
  bytes: z.number().int().min(0),
});

export const bundleReferenceSchema = z.strictObject({
  path: z.string().regex(referencePathPattern),
  text: z.string(),
  sha256: z.string().regex(sha256Pattern),
  bytes: z.number().int().min(0),
});

export const bundleScriptSchema = z.strictObject({
  path: z.string().regex(scriptPathPattern),
  text: z.string(),
  sha256: z.string().regex(sha256Pattern),
  bytes: z.number().int().min(0),
});

export const bundleSkillSchema = z.strictObject({
  id: z.string().min(1).max(64).regex(slugPattern),
  category: z.string().min(1).max(64).regex(slugPattern),
  digest: z.string().regex(sha256Pattern),
  metadata: skillMetadataSchema,
  skillMd: bundleFileSchema,
  references: z.array(bundleReferenceSchema),
  scripts: z.array(bundleScriptSchema).default([]),
});

export const skillsBundleSchema = z.strictObject({
  schemaVersion: z.literal(1),
  commitSha: z.string().regex(commitShaPattern),
  skills: z.array(bundleSkillSchema),
});

export const manifestSkillSummarySchema = z.strictObject({
  id: z.string().min(1).max(64).regex(slugPattern),
  category: z.string().min(1).max(64).regex(slugPattern),
  description: z.string().min(1).max(1024),
  digest: z.string().regex(sha256Pattern),
  fileCount: z.number().int().min(1),
});

export const skillsManifestSchema = z.strictObject({
  schemaVersion: z.literal(1),
  publishedAt: z.iso.datetime(),
  commitSha: z.string().regex(commitShaPattern),
  bundleUrl: z.string().regex(/^\/bundles\/[a-f0-9]{64}\.json$/),
  bundleSha256: z.string().regex(sha256Pattern),
  bundleBytes: z.number().int().min(1),
  skillCount: z.number().int().min(0),
  skills: z.array(manifestSkillSummarySchema),
});

export type BundleSkill = z.infer<typeof bundleSkillSchema>;
export type SkillsBundle = z.infer<typeof skillsBundleSchema>;
export type SkillsManifest = z.infer<typeof skillsManifestSchema>;

const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/;

export function parseSkillDocument(
  rawBytes: Buffer,
  expectedSlug: string,
): { metadata: SkillMetadata; body: string; text: string } {
  if (rawBytes.byteLength > MAX_SKILL_MD_BYTES) {
    throw new Error(`${expectedSlug}/SKILL.md exceeds ${MAX_SKILL_MD_BYTES} bytes (${rawBytes.byteLength})`);
  }

  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(rawBytes);
  } catch {
    throw new Error(`${expectedSlug}/SKILL.md is not valid UTF-8`);
  }

  if (text.includes('\0')) {
    throw new Error(`${expectedSlug}/SKILL.md contains a NUL byte`);
  }

  const lineCount = text.split(/\r?\n/).length;
  if (lineCount > MAX_SKILL_MD_LINES) {
    throw new Error(`${expectedSlug}/SKILL.md exceeds ${MAX_SKILL_MD_LINES} lines (${lineCount})`);
  }

  const match = frontmatterRegex.exec(text);
  if (!match) {
    throw new Error(`${expectedSlug}/SKILL.md must begin with YAML frontmatter delimited by ---`);
  }

  const [, yamlSource = '', rawBody = ''] = match;
  const doc = parseDocument(yamlSource, {
    uniqueKeys: true,
    version: '1.2',
    schema: 'core',
    strict: true,
  });

  if (doc.errors.length > 0) {
    throw new Error(`${expectedSlug}/SKILL.md YAML error: ${doc.errors.map(error => error.message).join('; ')}`);
  }
  if (doc.warnings.length > 0) {
    throw new Error(
      `${expectedSlug}/SKILL.md YAML warning: ${doc.warnings.map(warning => warning.message).join('; ')}`,
    );
  }

  const parsedValue: unknown = doc.toJS({ maxAliasCount: 0 });
  if (parsedValue === null || typeof parsedValue !== 'object' || Array.isArray(parsedValue)) {
    throw new Error(`${expectedSlug}/SKILL.md frontmatter must be a YAML mapping`);
  }

  const record = parsedValue as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (forbiddenMetadataKeys.has(key)) {
      throw new Error(`${expectedSlug}/SKILL.md forbids frontmatter key "${key}"`);
    }
  }

  const metadata = skillMetadataSchema.parse(record);
  if (metadata.name !== expectedSlug) {
    throw new Error(
      `${expectedSlug}/SKILL.md frontmatter name "${metadata.name}" does not match folder "${expectedSlug}"`,
    );
  }

  const body = rawBody.trim();
  if (body.length < 1 || body.length > MAX_SKILL_BODY_CHARS) {
    throw new Error(`${expectedSlug}/SKILL.md body must be 1..${MAX_SKILL_BODY_CHARS} characters (got ${body.length})`);
  }

  return { metadata, body, text };
}
