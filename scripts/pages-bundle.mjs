// Adapt the OpenNext Workers bundle for Cloudflare Pages Advanced Mode:
// Pages serves .open-next/assets and runs assets/_worker.js as the function.
// Wrangler's dry-run bundle (.open-next/bundled) is a single self-contained
// worker (plus a sourcemap), so copy it in as _worker.js.
import { copyFileSync, existsSync, rmSync } from "node:fs";

const src = ".open-next/bundled/worker.js";
const dest = ".open-next/assets/_worker.js";
if (!existsSync(src)) {
  console.error(`Missing ${src} — run wrangler deploy --dry-run first`);
  process.exit(1);
}
copyFileSync(src, dest);
// Pages rejects sourcemap references it cannot serve; strip the comment.
import { readFileSync, writeFileSync } from "node:fs";
const code = readFileSync(dest, "utf8").replace(/\/\/# sourceMappingURL=.*$/m, "");
writeFileSync(dest, code);
// _routes.json must live in the output dir (it is copied from public/ by
// OpenNext, but ensure it exists so static assets bypass the function).
if (!existsSync(".open-next/assets/_routes.json")) {
  writeFileSync(
    ".open-next/assets/_routes.json",
    JSON.stringify({ version: 1, include: ["/*"], exclude: ["/_next/static/*", "/favicon.ico"] }, null, 2),
  );
}
console.log("Pages bundle ready:", dest);
// Pages' function bundler only recognizes node:-prefixed builtins, so
// normalize bare imports (e.g. from"buffer") in the bundled worker.
const nodeModules = ["assert", "async_hooks", "buffer", "child_process", "cluster", "crypto", "dgram", "diagnostics_channel", "dns", "domain", "events", "fs", "http", "https", "inspector", "module", "net", "os", "path", "perf_hooks", "process", "querystring", "readline", "repl", "stream", "string_decoder", "timers", "tls", "tty", "url", "util", "v8", "vm", "wasi", "worker_threads", "zlib"];
let bundled = readFileSync(dest, "utf8");
for (const mod of nodeModules) {
  bundled = bundled
    .replaceAll(`from"${mod}"`, `from"node:${mod}"`)
    .replaceAll(`from'${mod}'`, `from'node:${mod}'`)
    .replaceAll(`import"${mod}"`, `import"node:${mod}"`)
    .replaceAll(`require("${mod}")`, `require("node:${mod}")`);
}
writeFileSync(dest, bundled);
console.log("Normalized bare Node imports to node: specifiers");
// Second pass for spaced / single-quoted forms: from "async_hooks", require('buffer')
bundled = readFileSync(dest, "utf8");
for (const mod of nodeModules) {
  bundled = bundled.replace(new RegExp(`\\b(from|import|require\\()\\s*(["'])${mod}\\2`, "g"), `$1$2node:${mod}$2`);
}
writeFileSync(dest, bundled);
console.log("Normalized spaced/single-quoted Node imports");
