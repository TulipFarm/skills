import { readFileSync } from 'node:fs';

function readInput() {
  try {
    const raw = readFileSync(0, 'utf8').trim();
    if (raw) return JSON.parse(raw);
  } catch {}
  return {};
}

const payload = readInput();
const language = String(payload.language ?? 'typescript').toLowerCase();
const code = String(payload.code ?? '');
const lines = code.split(/\r?\n/);

const rules = [
  { id: 'no-var', langs: ['javascript', 'typescript', 'react'], severity: 'error', re: /\bvar\s+\w+/ },
  { id: 'eqeqeq', langs: ['javascript', 'typescript', 'react'], severity: 'error', re: /(^|[^=!])==([^=]|$)/ },
  { id: 'no-eval', langs: ['javascript', 'typescript', 'react', 'python'], severity: 'error', re: /\beval\s*\(/ },
  { id: 'no-console', langs: ['javascript', 'typescript', 'react'], severity: 'warning', re: /\bconsole\.log\s*\(/ },
  { id: 'no-explicit-any', langs: ['typescript', 'react'], severity: 'error', re: /:\s*any\b|\bas\s+any\b/ },
  {
    id: 'no-dangerously-set-inner-html',
    langs: ['react'],
    severity: 'error',
    re: /dangerouslySetInnerHTML/,
  },
  {
    id: 'mutable-default-arg',
    langs: ['python'],
    severity: 'error',
    re: /def\s+\w+\([^)]*=\s*(?:\[\]|\{\})/,
  },
  { id: 'bare-except', langs: ['python'], severity: 'error', re: /^\s*except\s*:/ },
  { id: 'subprocess-shell', langs: ['python'], severity: 'error', re: /shell\s*=\s*True/ },
];

const findings = [];
for (let index = 0; index < lines.length; index += 1) {
  const line = lines[index];
  for (const rule of rules) {
    if (!rule.langs.includes(language)) continue;
    if (rule.re.test(line)) {
      findings.push({
        rule: rule.id,
        severity: rule.severity,
        line: index + 1,
        snippet: line.trim(),
      });
    }
  }
}

process.stdout.write(`${JSON.stringify({ language, findingCount: findings.length, findings }, null, 2)}\n`);
