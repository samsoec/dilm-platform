import postcss, { type Declaration, type Node } from "postcss";

export type FigmaValue =
  string | number | { alias: string | null; opacity?: number };

export type FigmaExport = {
  collections: {
    name: string;
    modes: string[];
    variables: {
      name: string;
      type: string;
      values: Record<string, FigmaValue>;
    }[];
  }[];
};

export type Drift = {
  token: string;
  where: string;
  figma?: string;
  code?: string;
};

const THEME = "@theme static";
const ROOT = ":root";
const DESKTOP = "@media (width >= theme(--breakpoint-layout)) :root";
const REDUCED_MOTION = "@media (prefers-reduced-motion: reduce) :root";

const motionTokens = [
  "--motion-hover-duration",
  "--motion-reveal-duration",
  "--motion-reveal-rise",
  "--motion-reveal-stagger",
  "--motion-crossfade-duration",
];

export const codeOnly: Record<string, string[]> = {
  [THEME]: [
    "--*",
    "--font-plex",
    "--font-inter",
    "--default-font-family",
    "--default-mono-font-family",
    "--color-transparent",
    "--color-current",
    "--breakpoint-layout",
    "--ease-standard",
    ...motionTokens,
  ],
  [REDUCED_MOTION]: motionTokens,
};

const sourceOnly: Record<string, RegExp> = {
  Primitive: /^size\//,
  Brand: /^(typography\/(?!family\/)|effects\/(x|y|blur)\/)/,
};

const collectionModes: Record<string, string[]> = {
  Primitive: ["Mode 1"],
  Brand: ["Value"],
  Theme: ["Value"],
  Platform: ["Desktop", "Mobile"],
};

const fontFallback = "ui-sans-serif, system-ui, sans-serif";

const dashed = (name: string) => name.replaceAll("/", "-");

const kebab = (name: string) => name.toLowerCase().replaceAll(" ", "-");

const px = (value: number) => {
  const rounded = Number(value.toFixed(3));
  return rounded === 0 ? "0" : `${rounded}px`;
};

function normalise(value: string) {
  return value
    .replace(/\s+/g, " ")
    .replace(/\( /g, "(")
    .replace(/ \)/g, ")")
    .replace(/#[0-9a-f]+/gi, (hex) => hex.toLowerCase())
    .replace(
      /(?<![\w-])(-?\d*\.?\d+)(rem|px)\b/g,
      (_, amount: string, unit: string) =>
        px(Number(amount) * (unit === "rem" ? 16 : 1)),
    )
    .trim();
}

function context(declaration: Declaration) {
  const chain: string[] = [];
  let node: Node | undefined = declaration.parent;
  while (node && node.type !== "root") {
    if (node.type === "atrule") {
      const { name, params } = node as postcss.AtRule;
      chain.unshift(`@${name} ${params}`);
    } else if (node.type === "rule") {
      chain.unshift((node as postcss.Rule).selector);
    }
    node = node.parent;
  }
  return chain.join(" ");
}

function readCss(css: string) {
  const declared = new Map<string, Map<string, string>>();
  const repeated: Drift[] = [];
  postcss.parse(css).walkDecls(/^--/, (declaration) => {
    const where = context(declaration);
    const block = declared.get(where) ?? new Map<string, string>();
    const value = normalise(declaration.value);
    if (block.has(declaration.prop)) {
      repeated.push({
        token: declaration.prop,
        where: `${where} (declared twice)`,
        code: value,
      });
    }
    block.set(declaration.prop, value);
    declared.set(where, block);
  });
  return { declared, repeated };
}

export function findDrift(css: string, figma: FigmaExport): Drift[] {
  const variables = new Map(
    figma.collections.flatMap((collection) =>
      collection.variables.map((variable) => [
        `${collection.name}/${variable.name}`,
        { ...variable, modes: collection.modes },
      ]),
    ),
  );

  const lookup = (path: string) => {
    const variable = variables.get(path);
    if (!variable) throw new Error(`Figma export has no variable ${path}`);
    return variable;
  };

  const resolve = (value: FigmaValue): string | number => {
    if (typeof value !== "object") return value;
    const target = lookup(String(value.alias));
    return resolve(target.values[target.modes[0]!]!);
  };

  const cssName = (path: string) => {
    const [collection, ...rest] = path.split("/");
    const name = rest.join("/");
    if (collection === "Theme") return `--color-${dashed(name)}`;
    if (name.startsWith("effects/color/")) return `--color-${dashed(name)}`;
    return `--${dashed(name.replace(/^spacing\/positive\//, "spacing/"))}`;
  };

  const colour = (value: FigmaValue) => {
    if (typeof value !== "object") return normalise(String(value));
    lookup(String(value.alias));
    const reference = `var(${cssName(String(value.alias))})`;
    return value.opacity === undefined
      ? reference
      : `color-mix(in srgb, ${reference} ${value.opacity}%, transparent)`;
  };

  const { declared, repeated } = readCss(css);
  const drift: Drift[] = [...repeated];
  const expected = new Map<string, Set<string>>();

  const expect = (
    where: string,
    token: string,
    value: string,
    mode?: string,
  ) => {
    const names = expected.get(where) ?? new Set<string>();
    expected.set(where, names.add(token));
    const code =
      declared.get(where)?.get(token) ??
      (where === DESKTOP ? declared.get(ROOT)?.get(token) : undefined);
    if (code !== value) {
      drift.push({ token, where: mode ?? where, figma: value, code });
    }
  };

  const shadows = new Set<string>();

  const actualModes = new Map(
    figma.collections.map(({ name, modes }) => [name, modes.join(", ")]),
  );
  for (const name of new Set([
    ...Object.keys(collectionModes),
    ...actualModes.keys(),
  ])) {
    const wanted = collectionModes[name]?.join(", ");
    const actual = actualModes.get(name);
    if (actual !== wanted) {
      drift.push({ token: name, where: "modes", figma: actual, code: wanted });
    }
  }

  for (const collection of figma.collections) {
    for (const { name, type, values } of collection.variables) {
      if (sourceOnly[collection.name]?.test(name)) continue;
      const path = `${collection.name}/${name}`;
      const first = values[collection.modes[0]!]!;

      if (collection.name !== "Platform") {
        if (name.startsWith("typography/family/")) {
          const role = name.split("/").at(-1);
          expect(
            THEME,
            `--font-${role}`,
            `var(--font-${kebab(String(resolve(first)))}), ${fontFallback}`,
          );
        } else if (type === "COLOR") {
          expect(THEME, cssName(path), colour(first));
        } else if (/^(spacing|radius|stroke)\//.test(name)) {
          expect(THEME, cssName(path), px(Number(resolve(first))));
        } else {
          drift.push({ token: path, where: "no CSS mapping" });
        }
        continue;
      }

      const shadow = name.match(
        /^effect\/drop-shadow\/(level-\d+)\/(x|y|blur)$/,
      );
      if (shadow) {
        shadows.add(shadow[1]!);
        continue;
      }

      for (const mode of ["Mobile", "Desktop"]) {
        const value = values[mode];
        if (value === undefined) {
          drift.push({ token: path, where: `no ${mode} value` });
        } else if (name.startsWith("typography/family/")) {
          const role = name.split("/").at(-1);
          const source = `Brand/typography/family/${role}`;
          const alias = typeof value === "object" ? value.alias : undefined;
          if (alias !== source) {
            drift.push({
              token: path,
              where: mode,
              figma: String(alias ?? value),
              code: source,
            });
          }
          expect(
            mode === "Desktop" ? DESKTOP : ROOT,
            `--${dashed(name)}`,
            `var(--font-${role})`,
            mode,
          );
        } else if (name.startsWith("typography/")) {
          const resolved = Number(resolve(value));
          expect(
            mode === "Desktop" ? DESKTOP : ROOT,
            `--${dashed(name)}`,
            name.includes("/weight") ? String(resolved) : px(resolved),
            mode,
          );
        } else if (/^(spacing|radius|stroke)\//.test(name)) {
          expect(THEME, cssName(path), px(Number(resolve(value))), mode);
        } else {
          drift.push({ token: path, where: "no CSS mapping" });
          break;
        }
      }
    }
  }

  for (const level of shadows) {
    const effect = `effect/drop-shadow/${level}`;
    for (const mode of ["Mobile", "Desktop"]) {
      const [x, y, blur] = ["x", "y", "blur"].map((part) =>
        px(Number(resolve(lookup(`Platform/${effect}/${part}`).values[mode]!))),
      );
      lookup(`Theme/${effect}`);
      expect(
        THEME,
        `--shadow-${level}`,
        `${x} ${y} ${blur} 0 var(${cssName(`Theme/${effect}`)})`,
        mode,
      );
    }
  }

  for (const [where, block] of declared) {
    for (const [token, code] of block) {
      if (
        !expected.get(where)?.has(token) &&
        !codeOnly[where]?.includes(token)
      ) {
        drift.push({ token, where, code });
      }
    }
  }

  return drift;
}
