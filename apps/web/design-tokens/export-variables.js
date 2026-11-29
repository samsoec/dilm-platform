const ONLY = null;
const START = 0;
const MAX_BYTES = Infinity;

const NAMES = ["Primitive", "Brand", "Theme", "Platform"];

const variableCache = new Map();
const collectionCache = new Map();

async function variableById(id) {
  if (!variableCache.has(id))
    variableCache.set(id, await figma.variables.getVariableByIdAsync(id));
  return variableCache.get(id);
}

async function collectionById(id) {
  if (!collectionCache.has(id)) {
    collectionCache.set(
      id,
      await figma.variables.getVariableCollectionByIdAsync(id),
    );
  }
  return collectionCache.get(id);
}

function hex(colour) {
  const channel = (n) =>
    Math.round(n * 255)
      .toString(16)
      .padStart(2, "0");
  const alpha = colour.a === undefined ? "ff" : channel(colour.a);
  return (
    "#" +
    channel(colour.r) +
    channel(colour.g) +
    channel(colour.b) +
    (alpha === "ff" ? "" : alpha)
  );
}

async function convert(value, type) {
  if (value && typeof value === "object" && value.type === "VARIABLE_ALIAS") {
    const target = await variableById(value.id);
    if (!target) return { alias: null, missingId: value.id };
    const collection = await collectionById(target.variableCollectionId);
    return { alias: collection.name + "/" + target.name };
  }
  if (
    value &&
    typeof value === "object" &&
    value.color &&
    value.opacity !== undefined
  ) {
    const colour = await convert(value.color, type);
    const base = typeof colour === "string" ? { color: colour } : colour;
    return { ...base, opacity: value.opacity };
  }
  if (type === "COLOR") {
    if (!value || typeof value.r !== "number") {
      throw new Error("Unsupported colour value: " + JSON.stringify(value));
    }
    return hex(value);
  }
  return value;
}

const local = await figma.variables.getLocalVariableCollectionsAsync();
const collections = [];
let bytes = 0;

for (const name of NAMES) {
  if (ONLY && name !== ONLY) continue;
  const matches = local.filter((c) => c.name === name);
  if (matches.length !== 1)
    throw new Error(name + ": found " + matches.length + " local collections");
  const collection = matches[0];
  const ids = collection.variableIds;
  const variables = [];
  let index = ONLY ? START : 0;
  for (; index < ids.length; index++) {
    const variable = await variableById(ids[index]);
    const values = {};
    for (const mode of collection.modes) {
      values[mode.name] = await convert(
        variable.valuesByMode[mode.modeId],
        variable.resolvedType,
      );
    }
    const entry = { name: variable.name, type: variable.resolvedType, values };
    const size = JSON.stringify(entry).length + 1;
    if (variables.length && bytes + size > MAX_BYTES) break;
    bytes += size;
    variables.push(entry);
  }
  const result = {
    name,
    modes: collection.modes.map((m) => m.name),
    variables,
  };
  if (ONLY)
    Object.assign(result, { total: ids.length, start: START, next: index });
  collections.push(result);
}

const output = { collections };
if (ONLY)
  output.localCollections = local.map(
    (c) => c.name + ":" + c.variableIds.length,
  );
return output;
