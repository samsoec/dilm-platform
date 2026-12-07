# Component gallery and design check

```bash
pnpm --filter @dilm/web exec playwright install chromium   # first run
pnpm --filter @dilm/web design:check -- --targets components/button shell/chat-cta
```

`--help` lists the options. The command builds the web app with the gallery and
fixture content (no AWS, no CMS), starts it, checks the targets and writes
`apps/web/design-report/design-report.json`. Exit 0 means nothing failed, 1 a
failed check, 2 that it could not run.

## The `/_ui` gallery

`/_ui` lists every gallery entry and page route; `/_ui/<target id>` renders one
entry alone, for the tenant named by the host
(`http://duniakimia.localhost:3001/_ui`). It answers only under `next dev`, or
when the server runs with `DILM_UI_GALLERY=1`, as `design:check` does. Every
other production server answers 404, and so does any server with
`SITE_STAGE=production`. The pages live in `src/app/ui-gallery`; the proxy
rewrites `/_ui` to them and refuses the folder's own path.

Every component state and section task adds its entry to
`src/gallery/registry.tsx`, with fixture content and the pack target id:

| Field               | Meaning                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------- |
| `id`                | Exactly the pack target id                                                                  |
| `frame`             | `fit`: the component hugs its content, with room for a shadow. `full`: spans the viewport   |
| `interactionTarget` | Optional CSS selector inside the entry to hover or focus, when the default element is wrong |
| `render`            | Returns one root element; its box is the target's box                                       |

A whole page is registered in `src/gallery/pages.ts` as
`"<pack>/<view>": { tenant, path }`, and each of its sections carries
`data-section="<section>"`. A gallery entry with the same id wins over the page.
`[data-slot="site-header"]` and `[data-shell-overlay]` elements are hidden while
a page section is checked.

## What is checked

An id ending in `hover` or `focus` is hovered or focused by Playwright before it
is measured. Animations and transitions are switched off, and reduced motion is
requested. With
`DILM_UI_GALLERY=1` the tenant pages also leave out the scroll reveal island.

| Check                 | Widths               | Rule                                                                       |
| --------------------- | -------------------- | -------------------------------------------------------------------------- |
| `box`                 | pack widths and 1512 | Every pack row has an element within 1 px                                  |
| `fill`, `stroke`      | pack widths          | Computed colour equals the theme token, for the tenant being rendered      |
| `radius`, `effect`    | pack widths          | Equal to the pack value or the shadow token                                |
| `text`                | pack widths          | Family, weight, size, line height, letter spacing and case                 |
| `pixels`              | pack widths          | At most 0.5 % of pixels outside the text boxes differ; writes a diff image |
| `overflow`, `overlap` | 768, 1024, 1280      | Nothing leaves the viewport or its box or is cut off; nothing collides     |

At 1512 only boxes are checked, and only for full-bleed boxes and boxes inside
the 1200 px content column; the rest are reported as not checkable.
The navbar is the exception: its row of links, search, flag and button does not
fit beside the logo at 1512 when the links keep their 1920 offset, so only its
full-bleed rows are derived there.

Rows are matched to elements by position, so the markup is free. Two aids:

- `data-figma="<row name>"` on an element restricts that row to it.
- `data-allow-overlap` excludes an intentional overlap and everything inside it.
- `data-allow-clip` excludes intentionally cut off content (a truncated line, a
  carousel) and everything inside it from the cut off report.

Text and controls that reach past an ancestor with `overflow: hidden` or `clip`
are reported as overflow. Content inside an `auto` or `scroll` container is not,
nor is content a 1 px visually hidden or collapsed box holds back.

A row with opacity 0, and every row inside it, is not looked for: Figma keeps
such layers to hold space and they paint nothing. They are reported as not
checkable.

A layout-only row (no paint, radius or effect) needs no element of its own when
the rows inside it add up to its box. Strokes may be a border, an outline, an
inset ring or an SVG stroke. A capture with see-through corners is laid over the
canvas colour found in the same corner of the baseline.

## The report

`design-report.json` holds `summary` (`result`, `targets`, `pass`, `fail`,
`notCheckable`), the checked `targets`, and `checks`, failures first. Each check
has `target`, `node` (Figma node id), `width`, `check`, `status` (`pass`,
`fail`, `not-checkable`) and, where they apply, `row`, `expected`, `measured`,
`image` (diff image; the capture sits beside it as `.actual.png`) and `note`.

## Reference-pack format

Packs are exported from Figma by the planner, one folder per page plus one for
components. They are client material: they stay in the gitignored
`docs/design/figma/` and are never committed. The command reads
`DESIGN_PACKS_DIR`, else that folder in this checkout, else in the main
worktree.

```
docs/design/figma/<pack>/pack.json
docs/design/figma/<pack>/baselines/<name>.png
```

```
{
  v, pack, figmaFile,
  widths: { pixel: [...], overflow: [...] },
  frames: { "<view>@<width>": { node, name, w, h } },
  textSpecFormat: [style, family, weight, size, lineHeight, letterSpacing, case],
  textSpecs: [[...]],
  targets: [{
    id: "<pack>/<view>/<section>" | "components/<component>/<variant>" | "shell/<name>",
    widths: {
      "1920" | "390" | "intrinsic": {
        node, frame,
        box: [x, y, w, h],
        baseline,
        rows: [{ name, type, box: [x, y, w, h], fill?, stroke?, radius?, text?, effect?, opacity? }]
      }
    }
  }],
  notes: [...]
}
```

For each section the planner exports one entry per Figma frame width (`1920` and
`390`); for each component state, one `intrinsic` entry. Each entry needs:

- `node`: the Figma node id of the section, variant or instance.
- `box`: its box in the frame; `[0, 0, w, h]` for components.
- `baseline`: a PNG at scale 1, path relative to the pack folder. It may be a
  little taller than the box (export rounding; compared from the top left), or
  larger by the same even amount in both directions (shadow bleed; compared with
  that margin; a target whose root row has a shadow effect sits 2 px higher than
  centred, the Shadow Level 1 y offset, so a 24 px bleed is 12 px left and right,
  10 px above and 14 below). A smaller one makes the pixel check not checkable. A named file
  that is absent, an uneven bleed, or a bleed that does not fit the gallery
  frame fails it.
- `rows`: the target itself first, then its descendants, boxes relative to the
  target's top-left corner. `type` is `F` frame, `T` text, `I` instance, `C`
  component, `R` rectangle, `V` vector, `G` group, `S` slot or `repeat` (box
  only).
- `fill`, `stroke`: Figma variable names (`surface/action` is
  `--color-surface-action`; a stroke adds `|<weight>`), `raw:#rrggbb`, `image`
  or `gradient_linear`.
- `radius`: pixels. `effect`: a shadow style ending in its level.
- `text`: index into `textSpecs`. A `null` style or `mixed` family is matched on
  the other values.

A hover or focus variant is its own target whose id ends in `hover` or `focus`.

## Brand images

The company marks and the membership image are raster artwork, so they are not
committed. In the product they are CMS media (`brand.logoOnLight`,
`brand.logoOnDark`). For the gallery, `design:check` crops them from
`<packs>/assets/brand` into `public/media` before it builds; under `next dev`
they appear after one `design:check` run. Without the source files the images
are missing and their pixel checks fail.

## Card images

The company logo and the management photo in the card entries are raster
images, so they are not committed. In the product they are CMS media. For the
gallery, `design:check` writes them from `<packs>/assets`
(`brand/logo-dunia-kimia-light-surface.png`, cropped, and
`images/management-profile.jpg`) into `public/media` before it builds; under
`next dev` they appear after one `design:check` run. Without a source file the
image is missing and its pixel check fails.

The report covers of the Investor Reports grid have no exported source, so
`design:check` crops them from that pack's own 1920 and 390 baselines. Its pixel
check therefore does not judge the artwork inside the covers.

## Saved page content

Fixture mode answers from `src/content/fixtures`, saved from a seeded CMS, so
builds, tests and the design check always see the same content. Rebuild it after
a seed or contract change with `scripts/export-site-fixtures.sh` and commit the
result. It holds the layout and the Publication, publication post, Career, job,
Contact Us, Terms, Investor, Management System and Our Journey pages for every
company and language, and the investor documents their blocks ask for.

The same run copies the images into `public/media` (gitignored), which only
fixture mode serves. They are the Figma exports when
`docs/design/figma/assets/images` has them, otherwise plain placeholders of the
same size; the saved content does not differ. Without a run the images are
missing, so pixel checks of sections with images need one first.

The CMS has no endpoint yet for site messages (the 404 text) or for the posts
listing, so neither is saved, and there are no search results or no results
states.
