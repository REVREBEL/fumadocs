import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { transformSync } from "esbuild";
import { listMetadata } from "../lib/component-registry.data.ts";
import { sourceFromState } from "../lib/component-registry.source.ts";
import {
  createPlaygroundState,
  selectExampleState,
} from "../lib/component-registry.state.ts";

const read = (path) => readFileSync(path, "utf8");
const hash = (path) =>
  createHash("sha256").update(readFileSync(path)).digest("hex");
const families = JSON.parse(read("M2-FAMILY-MAP.json"));
const manifest = JSON.parse(read("MIGRATION-PRESERVATION-MANIFEST.json"));
const publicBarrels = [
  "primitives",
  "presentation",
  "navbars",
  "fumadocs-shell",
  "playground",
];

test("all approved families and registered entries are accounted for", () => {
  const ids =
    "shell navigation search typography layout cards lists tables code banners callouts tabs accordion steps media files reference button data-table badge input forms textarea select checkbox radio switch segmented-control modal drawer".split(
      " ",
    );
  assert.deepEqual(families.families.map((f) => f.familyId).sort(), ids.sort());
  const keys = new Set(
    families.families.flatMap((f) => f.canonicalRegistryEntries),
  );
  assert.deepEqual(
    [...keys].sort(),
    listMetadata()
      .map((e) => e.id)
      .sort(),
  );
  for (const family of families.families) {
    for (const component of family.components.filter((c) => c.registryKey)) {
      const entry = listMetadata().find((e) => e.id === component.registryKey);
      assert.equal(component.sourcePath, entry.sourcePath);
      assert.equal(component.exportName, entry.exportName);
      assert.deepEqual(component.facets, entry.facets);
    }
  }
});

test("all 15 approved original hashes are preserved", () => {
  const approved = [
    ...read("plans/fumadocs-master-blueprint-implementation-plan.md").matchAll(
      /^\| `([^`]+)` \| \d+ \| `([a-f0-9]{16})` \|/gm,
    ),
  ];
  assert.equal(approved.length, 15);
  const records = manifest.original_preservation.records;
  assert.equal(records.length, approved.length);
  for (const [, path, prefix] of approved) {
    const record = records.find((r) => r.sourcePath === path);
    assert.ok(record, path);
    assert.ok(record.sourceSha256.startsWith(prefix), path);
    assert.equal(hash(record.destinationPath), record.sourceSha256);
    assert.equal(record.destinationSha256, record.sourceSha256);
  }
});

test("generated snippets import public barrels and parse as TSX", () => {
  for (const entry of listMetadata()) {
    const states = [
      createPlaygroundState(entry),
      ...entry.demo.examples.map((e) => selectExampleState(entry, e.id)),
    ];
    for (const state of states) {
      const { code } = sourceFromState(entry, state);
      const match = code.match(
        /import \{ ([^}]+) \} from "(@\/components\/([^"]+))";/,
      );
      assert.ok(match, entry.id);
      assert.ok(publicBarrels.includes(match[3]), match[2]);
      const barrel = read(`components/${match[3]}/index.ts`);
      const module = entry.sourcePath
        .split("/")
        .at(-1)
        .replace(/\.tsx?$/, "");
      assert.ok(barrel.includes(`"./${module}"`), entry.id);
      const source = read(entry.sourcePath);
      for (const name of match[1].split(", ")) {
        assert.match(
          source,
          new RegExp(
            `export\\s+(?:function|const|class|let|var)\\s+${name}\\b`,
          ),
          entry.id,
        );
      }
      assert.doesNotThrow(
        () => transformSync(code, { loader: "tsx" }),
        entry.id,
      );
      assert.doesNotMatch(code, /\[object Object\]/);
    }
  }
});

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const path = `${dir}/${item.name}`;
    return item.isDirectory() ? walk(path) : [path];
  });
}

test("canonical MDX playground keys and inventory links resolve", () => {
  const entries = listMetadata();
  for (const entry of entries) {
    const path = `content/docs/inventories/${entry.inventory}/${entry.id}.mdx`;
    assert.ok(existsSync(path), path);
    assert.ok(read(path).includes(`componentKey="${entry.id}"`), path);
  }
  for (const file of walk("content/docs").filter((p) => p.endsWith(".mdx"))) {
    for (const [, key] of read(file).matchAll(
      /componentKey=["']([^"']+)["']/g,
    )) {
      assert.ok(
        entries.some((e) => e.id === key),
        `${file}: ${key}`,
      );
    }
  }
});

test("public consumers use barrels, and canonical code cannot import downstream staging", () => {
  for (const dir of ["app", "components", "lib", "content"]) {
    for (const file of walk(dir).filter((p) => /\.(tsx?|mdx)$/.test(p))) {
      for (const [, specifier] of read(file).matchAll(
        /(?:from\s+|import\s*\(\s*)["']([^"']+)["']/g,
      )) {
        assert.doesNotMatch(specifier, /(?:^|\/)downstream(?:\/|$)/, file);
        if (dir === "app" || dir === "content") {
          assert.doesNotMatch(
            specifier,
            /^@\/components\/(?:fumadocs-shell|navbars|primitives|presentation|playground)\//,
            file,
          );
          assert.doesNotMatch(specifier, /^@\/lib\/component-registry\./, file);
        }
      }
    }
  }
});
