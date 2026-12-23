<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Update reporting rule (owner instruction)

In **every** update/status report to the owner, first mention the **overall
changes that are valuable for the user** (what students/users gain: faster,
clearer, new capability, fixed problem) in plain language. Technical detail
(files, commits, verification) comes after, briefly. Also keep user-facing
changes recorded in `CHANGELOG.md` under "For students" bullets.

**Versioning & GitHub Releases (same owner instruction):** every shipped
update gets a new version — features bump the minor (`1.1.0` → `1.2.0`),
fixes bump the patch (`1.1.0` → `1.1.1`). Bump `version` in `package.json`
and `versionCode`/`versionName` in `android/app/build.gradle`, add a
`## vX.Y.Z — title (date)` section at the top of `CHANGELOG.md` with the
user-valued changes, then push both tags `vX.Y.Z` and `android-vX.Y.Z`.
The `android-v*` tag triggers the Android APK workflow, which publishes a
GitHub Release whose notes are auto-extracted from the top CHANGELOG
section. Never reuse a version number.

**GitHub hygiene (same owner instruction):** upload only useful product
code/data/docs to GitHub. Never commit secrets (`.env*`, `.dev.vars`, keys),
temp files (`.tmp-*`, `*.log`, screenshots), build artifacts (`.next/`,
`.open-next/`, `.wrangler/`), backups, or local-only research/WIP — keep
those in `.gitignore`, local only. No faltu (empty/trivial) commits.

