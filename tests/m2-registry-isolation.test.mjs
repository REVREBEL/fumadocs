import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function sha256(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

test("canonical registry has no urban-cowboy runtime or metadata dependency", () => {
  const reg = readFileSync("lib/component-registry.ts", "utf8");
  const data = readFileSync("lib/component-registry.data.ts", "utf8");
  assert.doesNotMatch(
    reg,
    /urban-cowboy|BookingButtonPreview|bookingButtonMetadata/,
  );
  assert.doesNotMatch(
    data,
    /urban-cowboy|bookingButtonMetadata|BookingButtonProps/,
  );
});

test("canonical source files do not import moved downstream components", () => {
  const roots = ["components", "lib", "app", "content"].filter((p) =>
    existsSync(p),
  );
  const files = roots
    .flatMap((r) => walk(r))
    .filter((f) => /\.(ts|tsx|mdx)$/.test(f));
  const offenders = [];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    if (
      text.includes("components/urban-cowboy") ||
      text.includes("@/components/PricingCard") ||
      text.includes("@/components/AdminNav") ||
      text.includes("@/components/AdminResourcePanel") ||
      text.includes("@/components/DashboardPanelHost") ||
      text.includes("@/components/SignOutButton")
    ) {
      offenders.push(path.relative(ROOT, file));
    }
  }
  assert.deepEqual(offenders, []);
});

test("M2 manifest records relocated files with verified hashes and destinations", () => {
  const manifest = JSON.parse(
    readFileSync("MIGRATION-PRESERVATION-MANIFEST.json", "utf8"),
  );
  assert.equal(
    manifest.downstream_relocation.status,
    "completed_for_listed_files",
  );
  assert.ok(Array.isArray(manifest.downstream_relocation.files));
  assert.ok(manifest.downstream_relocation.files.length >= 9);
  for (const entry of manifest.downstream_relocation.files) {
    assert.ok(entry.sourcePath, "sourcePath missing");
    assert.ok(entry.destinationPath, "destinationPath missing");
    assert.ok(entry.sha256, "sha256 missing");
    assert.equal(typeof entry.byteForByteCopy, 'boolean');
    assert.equal(
      existsSync(entry.destinationPath),
      true,
      `${entry.destinationPath} missing`,
    );
    assert.equal(
      sha256(entry.destinationPath),
      entry.sha256,
      `${entry.destinationPath} hash mismatch`,
    );
    assert.equal(
      existsSync(entry.sourcePath),
      false,
      `${entry.sourcePath} should be relocated out of canonical tree`,
    );
  }
});
