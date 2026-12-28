// Verifies public/art: every manifest entry exists, every .webp is listed, total ≤ 2 MB.
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const DIR = join(import.meta.dir, "..", "public", "art");
const LIMIT = 2 * 1024 * 1024;
const fail = (msg: string) => {
  console.error(`art check failed: ${msg}`);
  process.exit(1);
};

const manifestPath = join(DIR, "manifest.json");
if (!existsSync(manifestPath)) fail("public/art/manifest.json is missing");
const manifest: string[] = JSON.parse(readFileSync(manifestPath, "utf8"));
const files = readdirSync(DIR).filter((f) => f.endsWith(".webp"));
const listed = new Set(manifest);

for (const url of manifest) if (!existsSync(join(DIR, url.replace(/^\/art\//, "")))) fail(`missing file for ${url}`);
for (const f of files) if (!listed.has(`/art/${f}`)) fail(`${f} is not in the manifest`);
const total = files.reduce((n, f) => n + statSync(join(DIR, f)).size, 0);
if (total > LIMIT) fail(`total ${Math.round(total / 1024)} KB exceeds ${LIMIT / 1024} KB`);
console.log(`art ok: ${files.length} files, ${Math.round(total / 1024)} KB`);
