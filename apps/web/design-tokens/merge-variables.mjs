import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const NAMES = ["Primitive", "Brand", "Theme", "Platform"];
const files = process.argv.slice(2);

if (!files.length) {
  process.stderr.write(
    "usage: node merge-variables.mjs <export output or slice.json>...\n" +
      "Merges what export-variables.js returned into figma-variables.json.\n" +
      "Pass the slices of one collection in START order.\n",
  );
  process.exit(1);
}

const merged = new Map();
for (const file of files) {
  for (const slice of JSON.parse(readFileSync(file, "utf8")).collections) {
    const { name, modes, variables, total, start = 0, next } = slice;
    const entry = merged.get(name) ?? { name, modes, variables: [] };
    if (start !== entry.variables.length) {
      throw new Error(
        `${file}: ${name} starts at ${start}, expected ${entry.variables.length}`,
      );
    }
    entry.variables.push(...variables);
    entry.total = total ?? variables.length;
    if (next !== undefined && next !== entry.variables.length) {
      throw new Error(`${file}: ${name} slice is cut short`);
    }
    merged.set(name, entry);
  }
}

const collections = NAMES.map((name) => {
  const entry = merged.get(name);
  if (!entry) throw new Error(`${name}: no slice given`);
  const { total, ...collection } = entry;
  if (collection.variables.length !== total) {
    throw new Error(
      `${name}: ${collection.variables.length} of ${total} variables`,
    );
  }
  return collection;
});

writeFileSync(
  path.join(import.meta.dirname, "figma-variables.json"),
  JSON.stringify({ collections }, null, 2) + "\n",
);
for (const { name, variables } of collections) {
  process.stdout.write(`${name} ${variables.length}\n`);
}
