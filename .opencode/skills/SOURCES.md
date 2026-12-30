# Installed skills — provenance

Installed 2026-12-30 at the owner's request. Two identical copies live in
`.claude/skills/` (Claude Code) and `.opencode/skills/` (OpenCode). Keep
both in sync when adding/removing skills.

## From mrgoonie/claudekit-skills

- Repo: https://github.com/mrgoonie/claudekit-skills
- Skills: web-frameworks, frontend-development, ui-styling, backend-development,
  databases, devops, web-testing, code-review, debugging, frontend-design,
  context-engineering
- License: no LICENSE file in the upstream repo at install time (public
  collection); keep attribution to upstream when redistributing.
- Note: `ui-styling/canvas-fonts/*.ttf` binaries were excluded (~5.5 MB).

## From Jeffallan/claude-skills

- Repo: https://github.com/Jeffallan/claude-skills
- Skills: nextjs-developer, react-expert, typescript-pro, javascript-pro,
  postgres-pro, sql-pro, database-optimizer, api-designer, test-master,
  playwright-expert, debugging-wizard, code-reviewer, secure-code-guardian,
  security-reviewer, fullstack-guardian, devops-engineer, websocket-engineer
- License: MIT (see upstream LICENSE).

## Selection rationale

Curated for this stack (Next.js 16 App Router, React 19, TypeScript,
Tailwind CSS v4, Neon Postgres, Cloudflare/OpenNext): framework, frontend,
API, database, testing, security and DevOps skills. Framework-specific
packs for other ecosystems (Angular, Vue, Django, Rails, Flutter, etc.)
and unrelated domains (Shopify, payments, Three.js, media, documents)
were intentionally not copied.
