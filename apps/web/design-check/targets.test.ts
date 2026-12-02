import { PNG } from "pngjs";
import { describe, expect, it } from "vitest";

import { baselineRegion, diffImages, overBackdrop } from "./pixels";
import {
  deriveBox,
  interactionFor,
  parseTargetArgs,
  selectTargets,
  viewsFor,
  type LoadedTarget,
} from "./targets";
import { galleryEnabled, galleryRoute } from "../src/gallery/enabled";

function loaded(id: string): LoadedTarget {
  const view = {
    node: "1:1",
    box: [0, 0, 1920, 100] as [number, number, number, number],
    rows: [
      { name: "a", type: "F", box: [360, 0, 1200, 10] as never },
      { name: "b", type: "F", box: [40, 0, 10, 10] as never },
    ],
  };
  return {
    dir: "/packs/x",
    pack: { textSpecs: [], targets: [] },
    target: { id, widths: { "390": view, "1920": view } },
  };
}

describe("targets", () => {
  it("reads ids after --targets, split by space or comma", () => {
    expect(
      parseTargetArgs(["--", "--targets", "a/b,c", "d/", "--no-build"]),
    ).toEqual(["a/b", "c", "d"]);
  });

  it("selects by id or prefix and reports unknown ids", () => {
    const all = [loaded("c/button/one"), loaded("c/button-icon/one")];
    const { selected, unknown } = selectTargets(all, ["c/button", "nope"]);
    expect(selected.map(({ target }) => target.id)).toEqual(["c/button/one"]);
    expect(unknown).toEqual(["nope"]);
  });

  it("derives 1512 boxes only for full-bleed and content-column boxes", () => {
    expect(deriveBox([0, 5, 1920, 10])).toEqual([0, 5, 1512, 10]);
    expect(deriveBox([360, 5, 1200, 10])).toEqual([156, 5, 1200, 10]);
    expect(deriveBox([40, 5, 10, 10])).toBeNull();
    const views = viewsFor(loaded("p/v/s"));
    expect(views.map((view) => view.width)).toEqual([390, 1512, 1920]);
    expect(views[1]!.rows.map((row) => row.box)).toEqual([
      [156, 0, 1200, 10],
      null,
    ]);
    expect(views[1]!.baseline).toBeNull();
  });

  it("derives only full-bleed navbar boxes at 1512", () => {
    const views = viewsFor(loaded("shell/navbar/white"));
    expect(views[1]!.rows.map((row) => row.box)).toEqual([null, null]);
    const full = loaded("shell/navbar/white");
    full.target.widths["1920"]!.rows.push({
      name: "bar",
      type: "F",
      box: [0, 0, 1920, 10] as never,
    });
    const derived = viewsFor(full)[1]!.rows.map((row) => row.box);
    expect(derived).toEqual([null, null, [0, 0, 1512, 10]]);
  });

  it("infers hover and focus from the id", () => {
    expect(interactionFor("c/button/default-hover")).toBe("hover");
    expect(interactionFor("c/input/focus")).toBe("focus");
    expect(interactionFor("c/button/default-default")).toBeNull();
  });
});

describe("pixels", () => {
  it("crops export rounding and keeps shadow bleed", () => {
    expect(baselineRegion({ width: 10, height: 12 }, [0, 0, 10, 10])).toEqual({
      margin: 0,
      marginTop: 0,
      width: 10,
      height: 10,
    });
    expect(baselineRegion({ width: 34, height: 34 }, [0, 0, 10, 10])).toEqual({
      margin: 12,
      marginTop: 12,
      width: 34,
      height: 34,
    });
    expect(
      baselineRegion({ width: 34, height: 34 }, [0, 0, 10, 10], true),
    ).toEqual({ margin: 12, marginTop: 10, width: 34, height: 34 });
    expect(baselineRegion({ width: 8, height: 10 }, [0, 0, 10, 10])).toBeNull();
  });

  it("puts a see-through capture on the baseline backdrop", () => {
    const baseline = new PNG({ width: 2, height: 1 });
    baseline.data.set([68, 68, 68, 255, 68, 68, 68, 255]);
    const capture = new PNG({ width: 2, height: 1 });
    capture.data.set([0, 0, 0, 0, 255, 0, 0, 255]);
    expect([...overBackdrop(capture, baseline).data]).toEqual([
      68, 68, 68, 255, 255, 0, 0, 255,
    ]);
  });

  it("ignores differences inside text boxes", () => {
    const blank = new PNG({ width: 10, height: 10 });
    const changed = new PNG({ width: 10, height: 10 });
    changed.data.fill(255, 0, 40);
    expect(diffImages(blank, changed, []).differing).toBe(10);
    expect(diffImages(blank, changed, [[0, 0, 10, 1]]).differing).toBe(0);
  });
});

describe("gallery route", () => {
  it("serves /_ui from the gallery folder", () => {
    expect(galleryRoute("/_ui/a/b")).toBe("/ui-gallery/a/b");
  });

  it("is on in development or check mode only, never in production", () => {
    expect(galleryEnabled({ NODE_ENV: "development" })).toBe(true);
    expect(galleryEnabled({ NODE_ENV: "production" })).toBe(false);
    expect(galleryEnabled({ DILM_UI_GALLERY: "1" })).toBe(true);
    expect(
      galleryEnabled({ NODE_ENV: "development", SITE_STAGE: "production" }),
    ).toBe(false);
    expect(
      galleryEnabled({ DILM_UI_GALLERY: "1", SITE_STAGE: "production" }),
    ).toBe(false);
  });
});
