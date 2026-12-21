import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { buildSkillsArtifacts, collectAndValidateSkills } from '../src/build.ts';
import { skillsBundleSchema, skillsManifestSchema } from '../src/schema.ts';

const repoRoot = resolve(import.meta.dirname, '..');

async function createTempRepo(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'tulipfarm-skills-test-'));
  await mkdir(join(dir, 'skills', 'engineering', 'demo-skill'), { recursive: true });
  await writeFile(join(dir, 'reserved-builtin-ids.json'), JSON.stringify(['agent-authoring', 'word-document']), 'utf8');
  return dir;
}

test('builds deterministic manifest, content-addressed bundle, and Cloudflare headers for the repository skills', async () => {
  const outDir = await mkdtemp(join(tmpdir(), 'tulipfarm-skills-dist-'));
  try {
    const fixedCommit = 'a'.repeat(40);
    const fixedPublishedAt = '2026-12-20T00:00:00.000Z';

    const first = await buildSkillsArtifacts({
      rootDir: repoRoot,
      outDir,
      commitSha: fixedCommit,
      publishedAt: fixedPublishedAt,
      isPreview: false,
    });
    const second = await buildSkillsArtifacts({
      rootDir: repoRoot,
      commitSha: fixedCommit,
      publishedAt: fixedPublishedAt,
      isPreview: false,
    });

    assert.equal(first.manifest.skillCount, 8);
    assert.deepEqual(
      first.manifest.skills.map(skill => skill.id),
      [
        'code-review',
        'coding',
        'frontend',
        'integration-forge',
        'lint',
        'reliability',
        'security-review',
        'skill-creator',
      ],
    );
    assert.equal(first.manifest.bundleSha256, second.manifest.bundleSha256);
    assert.equal(Buffer.compare(first.bundleBytes, second.bundleBytes), 0);

    const writtenManifest = skillsManifestSchema.parse(
      JSON.parse(await readFile(join(outDir, 'manifest.json'), 'utf8')),
    );
    const writtenBundleBytes = await readFile(join(outDir, writtenManifest.bundleUrl.slice(1)));
    assert.equal(createHash('sha256').update(writtenBundleBytes).digest('hex'), writtenManifest.bundleSha256);
    assert.equal(writtenBundleBytes.byteLength, writtenManifest.bundleBytes);

    const writtenBundle = skillsBundleSchema.parse(JSON.parse(writtenBundleBytes.toString('utf8')));
    for (const skill of writtenBundle.skills) {
      assert.equal(
        createHash('sha256').update(Buffer.from(skill.skillMd.text, 'utf8')).digest('hex'),
        skill.skillMd.sha256,
      );
      for (const ref of skill.references) {
        assert.equal(createHash('sha256').update(Buffer.from(ref.text, 'utf8')).digest('hex'), ref.sha256);
      }
    }

    const headers = await readFile(join(outDir, '_headers'), 'utf8');
    assert.match(headers, /Access-Control-Allow-Origin: \*/);
    assert.match(headers, /Cache-Control: public, max-age=31536000, immutable/);
  } finally {
    await rm(outDir, { recursive: true, force: true });
  }
});

test('rejects forbidden tools and title frontmatter keys', async () => {
  const dir = await createTempRepo();
  try {
    await writeFile(
      join(dir, 'skills', 'engineering', 'demo-skill', 'SKILL.md'),
      ['---', 'name: demo-skill', 'title: Demo', 'description: Demo skill.', '---', '', '# Demo', ''].join('\n'),
      'utf8',
    );
    await assert.rejects(() => collectAndValidateSkills(dir), /forbids frontmatter key "title"/);

    await writeFile(
      join(dir, 'skills', 'engineering', 'demo-skill', 'SKILL.md'),
      ['---', 'name: demo-skill', 'description: Demo skill.', 'tools: files.read', '---', '', '# Demo', ''].join('\n'),
      'utf8',
    );
    await assert.rejects(() => collectAndValidateSkills(dir), /forbids frontmatter key "tools"/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('rejects Built-in Skill ID collisions and duplicate slugs across categories', async () => {
  const dir = await createTempRepo();
  try {
    await mkdir(join(dir, 'skills', 'engineering', 'word-document'), { recursive: true });
    await writeFile(
      join(dir, 'skills', 'engineering', 'word-document', 'SKILL.md'),
      ['---', 'name: word-document', 'description: Colliding skill.', '---', '', '# Collide', ''].join('\n'),
      'utf8',
    );
    await writeFile(
      join(dir, 'skills', 'engineering', 'demo-skill', 'SKILL.md'),
      ['---', 'name: demo-skill', 'description: Valid skill.', '---', '', '# Valid', ''].join('\n'),
      'utf8',
    );
    await assert.rejects(() => collectAndValidateSkills(dir), /collides with a reserved Built-in Skill ID/);

    await rm(join(dir, 'skills', 'engineering', 'word-document'), { recursive: true, force: true });
    await mkdir(join(dir, 'skills', 'other', 'demo-skill'), { recursive: true });
    await writeFile(
      join(dir, 'skills', 'other', 'demo-skill', 'SKILL.md'),
      ['---', 'name: demo-skill', 'description: Duplicate slug.', '---', '', '# Dup', ''].join('\n'),
      'utf8',
    );
    await assert.rejects(() => collectAndValidateSkills(dir), /Duplicate skill slug "demo-skill"/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('rejects disallowed directories, unsupported script extensions, and SKILL.md files over 500 lines', async () => {
  const dir = await createTempRepo();
  try {
    await writeFile(
      join(dir, 'skills', 'engineering', 'demo-skill', 'SKILL.md'),
      ['---', 'name: demo-skill', 'description: Valid skill.', '---', '', '# Valid', ''].join('\n'),
      'utf8',
    );
    await mkdir(join(dir, 'skills', 'engineering', 'demo-skill', 'assets'), { recursive: true });
    await assert.rejects(() => collectAndValidateSkills(dir), /is not allowed/);

    await rm(join(dir, 'skills', 'engineering', 'demo-skill', 'assets'), { recursive: true, force: true });
    await mkdir(join(dir, 'skills', 'engineering', 'demo-skill', 'scripts'), { recursive: true });
    await writeFile(join(dir, 'skills', 'engineering', 'demo-skill', 'scripts', 'run.exe'), 'nope', 'utf8');
    await assert.rejects(() => collectAndValidateSkills(dir), /does not match allowed script path grammar/);

    await rm(join(dir, 'skills', 'engineering', 'demo-skill', 'scripts'), { recursive: true, force: true });
    const tooLong = ['---', 'name: demo-skill', 'description: Too long.', '---', '', ...Array(500).fill('line')].join(
      '\n',
    );
    await writeFile(join(dir, 'skills', 'engineering', 'demo-skill', 'SKILL.md'), tooLong, 'utf8');
    await assert.rejects(() => collectAndValidateSkills(dir), /exceeds 500 lines/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
