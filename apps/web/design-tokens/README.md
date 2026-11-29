# Design tokens

`figma-variables.json` is the export of the Figma variable collections
Primitive, Brand, Theme and Platform (Desktop and Mobile).
`src/styles/figmaDrift.test.ts` runs in `pnpm test` and fails when
`src/styles/theme.css` has a missing, extra or different token.

## Re-export

`export-variables.js` is Figma Plugin API code with a top-level `await` and
`return`, not a Node script. Run its contents with the Figma MCP `use_figma`
tool against the design system file; the file link is kept out of this public
repository.

`use_figma` truncates large results, so export in slices by editing the three
constants at the top:

| Constant    | Meaning                                                                       |
| ----------- | ----------------------------------------------------------------------------- |
| `ONLY`      | One collection name, for example `'Brand'`. `null` exports all four.          |
| `START`     | Index of the first variable of the slice. Used only with `ONLY`.              |
| `MAX_BYTES` | Stop the slice before it grows past this size. Lower it if output is cut off. |

Start each collection at `START = 0`. A slice reports `next` and `total`; while
`next` is below `total`, run again with `START` set to `next`. Save each result
to a file outside the repository, then merge them, slices of one collection in
`START` order:

```bash
node apps/web/design-tokens/merge-variables.mjs <slice.json>...
scripts/verify.sh apps/web/src/styles/figmaDrift.test.ts
```

The merge refuses a missing, cut or out-of-order slice. Compare the printed
counts with Figma, then update `theme.css` until the test passes.

The script has so far been run in modified, sliced form only, not verbatim in
full.

## How tokens are compared

- Colour aliases must be `var(--…)` references to the same target; an alias with
  opacity must be a `color-mix` with that percentage.
- `px` and `rem` (16 px) are equal. Numbers are rounded to three decimals,
  which absorbs the float noise in Figma line heights.
- Platform typography: Mobile is `:root`, Desktop is the layout media query,
  falling back to `:root`. Platform spacing, radius, stroke and shadows have one
  CSS variable, so both modes must match it.
- `Primitive/size/*`, `Brand/typography/*` (except `family`) and
  `Brand/effects/{x,y,blur}` have no CSS variable. Their values are checked only
  where another variable aliases them.
- CSS tokens with no Figma variable are listed by name in `codeOnly` in
  `figmaDrift.ts`; their values are not checked. Tenant overrides count as extra
  tokens until the check learns about them.
- Text style utilities (`@utility text-*`) are not variables and are not
  compared.

## Known differences

The exact list is `knownDifferences` in the test. An entry stops applying as
soon as either value changes, and the test fails if an entry is no longer needed.

| Token                                             | Mode    | Figma | `theme.css` |
| ------------------------------------------------- | ------- | ----- | ----------- |
| `--typography-body-body-1-paragraph-spacing`      | Desktop | 18 px | 16 px       |
| `--typography-body-body-2-paragraph-spacing`      | Desktop | 16 px | 14 px       |
| `--typography-body-body-3-paragraph-spacing`      | Desktop | 14 px | 12 px       |
| `--typography-body-body-3-bold-paragraph-spacing` | Both    | none  | 14 px       |
