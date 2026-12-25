import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SKILL_TEMPLATES,
  sanitizeSlug,
  buildSkillMarkdown,
  buildCursorMdc,
  buildClaudeCommand,
  lintSkillMarkdown,
  buildStoreZip,
} from './skill.js';

test('all 6 built-in templates generate valid SKILL.md, Cursor .mdc, and Claude command scoring 100/100 (A)', () => {
  for (const [key, tpl] of Object.entries(SKILL_TEMPLATES)) {
    const skillMd = buildSkillMarkdown(tpl);
    const cursorMdc = buildCursorMdc(tpl);
    const cmdMd = buildClaudeCommand(tpl);

    assert.ok(skillMd.startsWith('---\nname: ' + key));
    assert.ok(cursorMdc.includes('alwaysApply: false'));
    assert.ok(cmdMd.includes('$ARGUMENTS'));

    const report = lintSkillMarkdown(skillMd);
    assert.equal(report.score, 100, `Template ${key} scored ${report.score}: ${JSON.stringify(report.findings)}`);
    assert.equal(report.grade, 'A');
  }
});

test('lintSkillMarkdown flags missing frontmatter, vague description, wildcard Bash(*), and bloated body', () => {
  const noFm = '# Random skill\nDo something nice.';
  const r1 = lintSkillMarkdown(noFm);
  assert.ok(r1.findings.some((f) => f.code === 'MISSING_FRONTMATTER'));
  assert.ok(r1.score < 60);

  const badFm = [
    '---',
    'name: Bad Name!',
    'description: "Helps with code"',
    'allowed-tools: Bash(*)',
    'alwaysApply: true',
    '---',
    ...Array.from({ length: 310 }, (_, i) => `Line ${i}`),
  ].join('\n');
  const r2 = lintSkillMarkdown(badFm);
  const codes = new Set(r2.findings.map((f) => f.code));
  assert.ok(codes.has('INVALID_NAME_SLUG'));
  assert.ok(codes.has('VAGUE_DESCRIPTION'));
  assert.ok(codes.has('WILDCARD_BASH_TOOLS'));
  assert.ok(codes.has('ALWAYS_APPLY_BLOAT'));
  assert.ok(codes.has('CONTEXT_BLOAT'));
  assert.equal(r2.grade, 'F');
});

test('sanitizeSlug & buildStoreZip pack 3 cross-agent files cleanly', () => {
  assert.equal(sanitizeSlug('My Cool Skill!! 2027'), 'my-cool-skill-2027');
  const tpl = SKILL_TEMPLATES['pr-security-reviewer'];
  const zip = buildStoreZip([
    { name: `.claude/skills/${tpl.name}/SKILL.md`, data: buildSkillMarkdown(tpl) },
    { name: `.cursor/rules/${tpl.name}.mdc`, data: buildCursorMdc(tpl) },
    { name: `.claude/commands/${tpl.name}.md`, data: buildClaudeCommand(tpl) },
  ]);
  assert.equal(zip[0], 0x50);
  assert.equal(zip[1], 0x4b);
  assert.ok(zip.length > 500);
});
