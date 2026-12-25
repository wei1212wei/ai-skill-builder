// Agent SKILL.md, Cursor .mdc & Claude Command Studio — Core Engine (100% browser-local, zero deps, MIT)

export const SKILL_TEMPLATES = {
  'pr-security-reviewer': {
    name: 'pr-security-reviewer',
    title: 'PR Security & Regression Reviewer',
    description: 'Review staged diffs or pull requests for security vulnerabilities, injection risks, auth bypasses, leaked secrets, and missing edge-case tests. Use when the user asks for a PR review, security check, or pre-merge audit. Do not use for trivial typo fixes or formatting-only diffs.',
    globs: '**/*.{ts,tsx,js,jsx,py,go,sql}',
    alwaysApply: false,
    allowedTools: 'Read, Grep, Glob, Bash(git diff:*), Bash(git status:*)',
    model: 'inherit',
    workflowSteps: [
      'Inspect the full diff first (`git diff --staged` or branch diff) before commenting on individual lines.',
      'Check OWASP Top 10 vectors: SQL/command injection, unescaped HTML/XSS, broken authz checks, SSRF, and hardcoded credentials.',
      'Verify error handling, null/boundary inputs, concurrency/race conditions, and backward compatibility.',
      'Check whether every changed behavior has a corresponding automated test.',
    ],
    guardrails: [
      'Never modify files during a read-only security review unless explicitly asked to apply fixes.',
      'Cite exact file paths and line numbers for every finding.',
      'Distinguish blocking P0/P1 issues from optional nitpicks.',
    ],
    outputFormat: 'Return a markdown table grouped by severity (CRITICAL / HIGH / MEDIUM / NIT) with File:Line, Risk, and Concrete Fix, followed by a clear Approve or Request Changes verdict.',
  },
  'strict-tdd-feature': {
    name: 'strict-tdd-feature',
    title: 'Strict TDD Feature Builder',
    description: 'Implement new application features using strict Red-Green-Refactor test-driven development. Use when adding non-trivial business logic, API endpoints, parsers, or pricing/tax engines. Do not use for static copy edits or CSS-only styling tweaks.',
    globs: 'src/**/*.{ts,tsx,js,py}',
    alwaysApply: false,
    allowedTools: 'Read, Edit, Write, Grep, Glob, Bash(npm test:*), Bash(pytest:*), Bash(node --test:*)',
    model: 'inherit',
    workflowSteps: [
      'Restate acceptance criteria and edge cases in 3–5 concise bullet points before writing production code.',
      'Write minimal failing unit tests first and run the test runner to confirm the RED failure.',
      'Implement the smallest clean production code required to turn all tests GREEN.',
      'Refactor duplication without changing behavior, then re-run the full relevant test suite and linter.',
    ],
    guardrails: [
      'Never skip running tests or claim tests pass without reading actual command output.',
      'Do not weaken assertions or delete existing tests to force a green build.',
      'Keep functions small, pure where possible, and free of hidden global state.',
    ],
    outputFormat: 'Summarize files changed, exact test commands run with pass counts, and any remaining edge cases or follow-ups.',
  },
  'bug-root-cause-hunter': {
    name: 'bug-root-cause-hunter',
    title: 'Repro-First Bug Root-Cause Hunter',
    description: 'Diagnose and fix software bugs by creating a minimal reproduction first, isolating the true root cause, and adding a permanent regression test. Use when debugging stack traces, flaky tests, HTTP 500 errors, or unexpected UI state. Do not use for greenfield feature design.',
    globs: '**/*',
    alwaysApply: false,
    allowedTools: 'Read, Edit, Grep, Glob, Bash(npm test:*), Bash(pytest:*), Bash(git log:*)',
    model: 'inherit',
    workflowSteps: [
      'Read the exact error message, stack trace, and recent relevant git history (`git log -n 5`).',
      'Create or run a minimal failing reproduction before editing any production file.',
      'Trace upstream to the true root cause rather than papering over symptoms with silent catch blocks.',
      'Apply the minimal targeted fix and confirm the new regression test fails before the fix and passes after.',
    ],
    guardrails: [
      'Never swallow exceptions with empty `catch {}` blocks.',
      'Never paste or print `.env` secrets or raw tokens when sharing diagnostics.',
      'Avoid unrelated refactors inside a bug-fix commit.',
    ],
    outputFormat: 'Provide: (1) Root Cause (2 sentences max), (2) Minimal Fix Applied (file paths), (3) Regression Test Proof (command + output).',
  },
  'zero-downtime-migration': {
    name: 'zero-downtime-migration',
    title: 'Zero-Downtime DB Migration Guard',
    description: 'Author and review relational database schema migrations using expand-and-contract patterns so production reads and writes stay online during deploys. Use when editing SQL migrations, Prisma/Drizzle schemas, or Alembic revisions. Do not use for in-memory mock data.',
    globs: '**/{migrations,prisma,drizzle,alembic}/**/*',
    alwaysApply: false,
    allowedTools: 'Read, Edit, Write, Grep, Glob',
    model: 'inherit',
    workflowSteps: [
      'Verify whether the change locks tables (e.g., `ALTER TABLE ... ADD COLUMN ... NOT NULL` without default, non-concurrent index builds).',
      'Use expand-and-contract: add nullable column -> backfill in small batches -> deploy dual-write app code -> enforce constraint later.',
      'Use `CREATE INDEX CONCURRENTLY` (PostgreSQL) or online DDL equivalents for large tables.',
      'Include an explicit rollback / down-migration strategy and verify idempotency.',
    ],
    guardrails: [
      'Never drop columns or tables in the same release that removes application references.',
      'Never run destructive DDL against production connection strings from local agent tools.',
      'Flag any migration touching >1M-row tables for explicit batching review.',
    ],
    outputFormat: 'Output the migration SQL/schema diff, lock-risk assessment (LOW/MED/HIGH), deploy sequence steps, and rollback notes.',
  },
  'release-changelog-notes': {
    name: 'release-changelog-notes',
    title: 'Release Notes & SemVer Changelog Writer',
    description: 'Generate clean user-facing release notes and Keep-a-Changelog entries from git commit history and merged PRs. Use when preparing a version bump, GitHub Release, or changelog update. Do not use for writing marketing blog posts.',
    globs: 'CHANGELOG.md',
    alwaysApply: false,
    allowedTools: 'Read, Edit, Bash(git log:*), Bash(git tag:*)',
    model: 'inherit',
    workflowSteps: [
      'Inspect commits since the last git tag (`git log <last-tag>..HEAD --oneline`).',
      'Group changes into Breaking Changes, Added, Changed, Fixed, and Security — omitting internal chore/noise commits.',
      'Recommend the next SemVer version (major/minor/patch) based strictly on breaking changes and new features.',
      'Rewrite commit messages into clear user-benefit language.',
    ],
    guardrails: [
      'Never invent features or fixes not evidenced in git commits.',
      'Highlight every breaking change and required migration step at the very top.',
    ],
    outputFormat: 'Output ready-to-paste Markdown for `CHANGELOG.md` and GitHub Release notes, plus the recommended SemVer tag.',
  },
  'nextjs-perf-auditor': {
    name: 'nextjs-perf-auditor',
    title: 'Next.js & React Performance Auditor',
    description: 'Audit Next.js App Router and React components for unnecessary `"use client"` boundaries, bundle bloat, N+1 waterfalls, hydration mismatches, and missing image/font optimizations. Use when optimizing Core Web Vitals, LCP, or client JS size. Do not use for backend-only CLI tools.',
    globs: '**/*.{tsx,jsx,ts}',
    alwaysApply: false,
    allowedTools: 'Read, Grep, Glob, Bash(npm run build:*)',
    model: 'inherit',
    workflowSteps: [
      'Scan for top-level `"use client"` directives that pull heavy libraries into client bundles unnecessarily.',
      'Check for sequential `await` waterfalls that can be parallelized with `Promise.all` or Suspense streaming.',
      'Inspect heavy third-party imports (lodash, moment, icon packs) and unoptimized `<img>` tags.',
      'Verify server/client deterministic rendering to prevent React hydration warnings.',
    ],
    guardrails: [
      'Measure or cite concrete bundle/waterfall causes — never recommend premature micro-optimizations (`useMemo` everywhere).',
      'Keep changes minimal and verify `npm run build` succeeds cleanly.',
    ],
    outputFormat: 'List Top 5 highest-impact bottlenecks ranked by LCP/JS-bundle savings with exact file paths and concrete refactors.',
  },
};

export function sanitizeSlug(raw) {
  return String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'custom-agent-skill';
}

function splitNonEmptyLines(arrOrStr) {
  if (Array.isArray(arrOrStr)) {
    return arrOrStr.map((s) => String(s || '').trim()).filter(Boolean);
  }
  return String(arrOrStr || '')
    .split(/\r?\n/)
    .map((s) => s.replace(/^\s*(?:[-*•]+|\d+[.)])\s*/, '').trim())
    .filter(Boolean);
}

function quoteYaml(str) {
  const s = String(str || '').replace(/\r?\n/g, ' ').trim();
  return `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

export function buildSkillMarkdown(state) {
  const slug = sanitizeSlug(state.name);
  const title = String(state.title || slug).trim();
  const description = String(state.description || '').replace(/\r?\n/g, ' ').trim();
  const allowedTools = String(state.allowedTools || '').trim();
  const model = String(state.model || 'inherit').trim();
  const steps = splitNonEmptyLines(state.workflowSteps);
  const guardrails = splitNonEmptyLines(state.guardrails);
  const outputFormat = String(state.outputFormat || '').trim();

  const fm = [
    '---',
    `name: ${slug}`,
    `description: ${quoteYaml(description)}`,
  ];
  if (allowedTools) fm.push(`allowed-tools: ${allowedTools}`);
  if (model && model !== 'inherit') fm.push(`model: ${model}`);
  fm.push('---');

  const body = [
    '',
    `# ${title}`,
    '',
    '## Workflow',
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    '',
    '## Guardrails & Constraints',
    ...guardrails.map((g) => `- ${g}`),
  ];

  if (outputFormat) {
    body.push('', '## Expected Output & Verification', outputFormat);
  }

  return fm.join('\n') + body.join('\n') + '\n';
}

export function buildCursorMdc(state) {
  const title = String(state.title || sanitizeSlug(state.name)).trim();
  const description = String(state.description || '').replace(/\r?\n/g, ' ').trim();
  const globs = String(state.globs || '**/*').trim() || '**/*';
  const alwaysApply = Boolean(state.alwaysApply);
  const steps = splitNonEmptyLines(state.workflowSteps);
  const guardrails = splitNonEmptyLines(state.guardrails);
  const outputFormat = String(state.outputFormat || '').trim();

  const lines = [
    '---',
    `description: ${quoteYaml(description)}`,
    `globs: ${quoteYaml(globs)}`,
    `alwaysApply: ${alwaysApply ? 'true' : 'false'}`,
    '---',
    '',
    `# ${title}`,
    '',
    '## Workflow',
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    '',
    '## Guardrails',
    ...guardrails.map((g) => `- ${g}`),
  ];
  if (outputFormat) {
    lines.push('', '## Verification', outputFormat);
  }
  return lines.join('\n') + '\n';
}

export function buildClaudeCommand(state) {
  const title = String(state.title || sanitizeSlug(state.name)).trim();
  const description = String(state.description || '').replace(/\r?\n/g, ' ').trim();
  const allowedTools = String(state.allowedTools || '').trim();
  const steps = splitNonEmptyLines(state.workflowSteps);
  const guardrails = splitNonEmptyLines(state.guardrails);
  const outputFormat = String(state.outputFormat || '').trim();

  const lines = [
    '---',
    `description: ${quoteYaml(description)}`,
  ];
  if (allowedTools) lines.push(`allowed-tools: ${allowedTools}`);
  lines.push(
    '---',
    '',
    `# ${title}`,
    '',
    'Target scope / user arguments: `$ARGUMENTS`',
    '',
    '## Steps',
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    '',
    '## Guardrails',
    ...guardrails.map((g) => `- ${g}`),
  );
  if (outputFormat) {
    lines.push('', '## Output Format', outputFormat);
  }
  return lines.join('\n') + '\n';
}

/**
 * 10-Rule Quality, Token-Budget & Trigger Linter for SKILL.md / Cursor .mdc
 */
export function lintSkillMarkdown(rawText) {
  const text = String(rawText || '');
  const trimmed = text.trim();
  const findings = [];
  let score = 100;

  const penalize = (pts, severity, code, title, detail) => {
    score = Math.max(0, score - pts);
    findings.push({ severity, code, title, detail });
  };

  if (!trimmed) {
    return {
      score: 0,
      grade: 'F',
      lineCount: 0,
      approxTokens: 0,
      findings: [{ severity: 'CRITICAL', code: 'EMPTY', title: 'Empty input', detail: 'Paste a SKILL.md or .cursor/rules/*.mdc file to audit.' }],
    };
  }

  const lines = trimmed.split(/\r?\n/);
  const lineCount = lines.length;
  const approxTokens = Math.ceil(trimmed.length / 4);

  // 1. YAML frontmatter delimiters
  const fmMatch = trimmed.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!fmMatch) {
    penalize(35, 'CRITICAL', 'MISSING_FRONTMATTER', 'Missing YAML frontmatter (--- ... ---)', 'Both Claude Code SKILL.md and Cursor .mdc require a YAML frontmatter block at the top of the file so the agent router can discover when to activate it.');
  } else {
    const fm = fmMatch[1];
    const nameMatch = fm.match(/^name\s*:\s*(.+)$/m);
    const descMatch = fm.match(/^description\s*:\s*(.+)$/m);
    const toolsMatch = fm.match(/^allowed-tools\s*:\s*(.+)$/m);
    const alwaysApplyMatch = fm.match(/^alwaysApply\s*:\s*true\b/m);

    // 2. Name slug check (for SKILL.md; optional in Cursor .mdc if globs present)
    const hasGlobs = /^globs\s*:/m.test(fm);
    if (!nameMatch && !hasGlobs) {
      penalize(15, 'HIGH', 'MISSING_NAME', 'Missing "name:" field in SKILL.md frontmatter', 'Add a lowercase hyphenated identifier (e.g. name: pr-security-reviewer).');
    } else if (nameMatch) {
      const cleanName = nameMatch[1].trim().replace(/^["']|["']$/g, '');
      if (!/^[a-z0-9][a-z0-9-]{1,63}$/.test(cleanName)) {
        penalize(10, 'MEDIUM', 'INVALID_NAME_SLUG', `Non-standard skill name "${cleanName}"`, 'Use lowercase letters, digits, and hyphens only (2–64 chars, e.g. bug-root-cause-hunter).');
      }
    }

    // 3. Description presence & length
    if (!descMatch) {
      penalize(25, 'CRITICAL', 'MISSING_DESCRIPTION', 'Missing "description:" field', 'The agent router decides whether to load your skill almost entirely from its frontmatter description.');
    } else {
      const descVal = descMatch[1].trim().replace(/^["']|["']$/g, '');
      if (descVal.length < 40) {
        penalize(15, 'HIGH', 'VAGUE_DESCRIPTION', 'Description is too short (<40 chars)', 'Short descriptions cause missed triggers or false activations. State WHAT the skill does, WHEN to use it, and WHEN NOT to use it.');
      }
      if (descVal.length > 500) {
        penalize(8, 'LOW', 'LONG_DESCRIPTION', `Frontmatter description is bloated (${descVal.length} chars)`, 'Keep frontmatter descriptions concise (80–300 chars) because descriptions are always loaded into the system prompt.');
      }
      // 4. Positive trigger condition
      if (!/\b(use when|activate when|trigger when|for\b|when the user)\b/i.test(descVal)) {
        penalize(10, 'MEDIUM', 'MISSING_TRIGGER_CUE', 'Missing explicit "Use when..." trigger cue', 'Add an explicit activation cue (e.g. "Use when reviewing PR diffs or auditing auth...") so the router triggers reliably.');
      }
      // 5. Negative boundary ("Do not use / Don't use / Skip")
      if (!/\b(do not use|don't use|skip\b|not for\b|avoid when)\b/i.test(descVal)) {
        penalize(8, 'LOW', 'MISSING_NEGATIVE_BOUNDARY', 'No negative boundary ("Do not use when...")', 'Adding a 1-clause negative boundary prevents the agent from loading this skill on unrelated tasks.');
      }
    }

    // 6. Overly permissive allowed-tools
    if (toolsMatch && /\bBash\s*(?:\(\*\)|$)/i.test(toolsMatch[1])) {
      penalize(15, 'HIGH', 'WILDCARD_BASH_TOOLS', 'Unrestricted Bash(*) inside allowed-tools', 'Scope allowed-tools to safe prefixes like Bash(npm test:*), Bash(git diff:*) instead of blanket Bash(*).');
    }

    // 7. Cursor alwaysApply: true warning on long rules
    if (alwaysApplyMatch && lineCount > 80) {
      penalize(12, 'MEDIUM', 'ALWAYS_APPLY_BLOAT', `alwaysApply: true on a ${lineCount}-line rule burns tokens every turn`, 'Set alwaysApply: false with specific globs or a strong description so the rule only loads when relevant.');
    }
  }

  // 8. Progressive disclosure / token budget check
  if (lineCount > 300) {
    penalize(15, 'HIGH', 'CONTEXT_BLOAT', `Skill body is ${lineCount} lines (~${approxTokens} tokens)`, 'Skills over 300 lines crowd the context window. Move bulky reference tables into separate files under references/ and link them.');
  } else if (lineCount > 180) {
    penalize(6, 'LOW', 'MEDIUM_LENGTH', `Skill body is ${lineCount} lines (~${approxTokens} tokens)`, 'Consider trimming verbose examples so the skill stays fast and focused.');
  }

  // 9. Actionable steps / structure
  const bodyOnly = fmMatch ? trimmed.slice(fmMatch[0].length) : trimmed;
  if (!/^##\s+/m.test(bodyOnly)) {
    penalize(10, 'MEDIUM', 'NO_SECTIONS', 'No clear ## Markdown sections in skill body', 'Structure instructions into concise sections (e.g. ## Workflow, ## Guardrails, ## Expected Output).');
  }

  // 10. Verification / output contract check
  if (!/\b(verify|verification|test|output|return|format|checklist|pass)\b/i.test(bodyOnly)) {
    penalize(8, 'LOW', 'MISSING_VERIFICATION', 'No explicit verification or output checklist', 'Tell the agent how to verify its own work (e.g. run tests, cite file paths, output a structured table).');
  }

  const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 40 ? 'D' : 'F';
  return { score, grade, lineCount, approxTokens, findings };
}

// Pure-JS zero-dependency binary ZIP builder (STORE method, IEEE 802.3 CRC32)
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export function buildStoreZip(entries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data instanceof Uint8Array ? entry.data : encoder.encode(String(entry.data));
    const crc = crc32(data);
    const size = data.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5999, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5999, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    localParts.push(localHeader, data);
    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  let centralSize = 0;
  for (const c of centralParts) centralSize += c.length;

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + eocd.length;
  const result = new Uint8Array(totalLen);
  let pos = 0;
  for (const p of localParts) { result.set(p, pos); pos += p.length; }
  for (const p of centralParts) { result.set(p, pos); pos += p.length; }
  result.set(eocd, pos);
  return result;
}
