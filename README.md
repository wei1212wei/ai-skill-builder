# Agent SKILL.md, Cursor .mdc & Claude Slash Command Studio + Linter

**Live Tool (100% Browser-Local, Zero Uploads):** https://wei1212wei.github.io/ai-skill-builder/

Write your coding agent workflow once visually and export spec-compliant `.claude/skills/<name>/SKILL.md`, Cursor `.cursor/rules/<name>.mdc`, and `.claude/commands/<name>.md` in a single `.zip` — or lint existing Agent Skills for missing trigger boundaries, token bloat, and wildcard `allowed-tools`.

## Features
- **6 Production Skill Templates**: PR Security Reviewer, Strict TDD Feature Builder, Repro-First Bug Hunter, Zero-Downtime DB Migration Guard, Release Changelog Writer, and Next.js Perf Auditor.
- **3-Format Cross-Agent Export + 1-Click `.zip`**: Simultaneously outputs Claude Code / Agent Skills `SKILL.md`, Cursor `.mdc`, and Claude `/slash` command files in browser RAM.
- **10-Rule Quality & Trigger Linter**: Scores `0–100` across YAML frontmatter, slug rules, positive & negative trigger boundaries (`Use when...` / `Do not use...`), `Bash(*)` scope leaks, `alwaysApply: true` token bloat, and line/token limits.

## Run Unit Tests
```bash
node --test skill.test.mjs
```

## License
MIT
