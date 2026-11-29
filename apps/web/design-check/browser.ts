import type { ElementSnapshot, Resolved, Rgba, Line, Box } from "./types";

export function snapshot(
  root: Element,
  wanted: { colors: string[]; shadows: string[] },
): { elements: ElementSnapshot[]; resolved: Resolved } {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  const rgba = (value: string): Rgba => {
    const match = /^rgba?\(([^)]+)\)$/.exec(value);
    if (match) {
      const parts = match[1]!.split(/[\s,/]+/).map(Number);
      return [parts[0]!, parts[1]!, parts[2]!, parts[3] ?? 1];
    }
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = "rgba(0, 0, 0, 0)";
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return [r!, g!, b!, a! / 255];
  };

  const probe = document.createElement("div");
  document.body.append(probe);
  const theme = getComputedStyle(document.documentElement);
  const resolved: Resolved = { colors: {}, shadows: {} };
  for (const name of wanted.colors) {
    probe.style.color = `var(${name})`;
    resolved.colors[name] = theme.getPropertyValue(name)
      ? rgba(getComputedStyle(probe).color)
      : null;
  }
  for (const name of wanted.shadows) {
    probe.style.boxShadow = `var(${name})`;
    resolved.shadows[name] = theme.getPropertyValue(name)
      ? getComputedStyle(probe).boxShadow
      : null;
  }
  probe.remove();

  const origin = root.getBoundingClientRect();
  const round = (value: number) => Math.round(value * 100) / 100;
  const opacityOf = (element: Element): number => {
    let product = 1;
    let current: Element | null = element;
    while (current) {
      product *= Number(getComputedStyle(current).opacity);
      if (current === root) break;
      current = current.parentElement;
    }
    return round(product);
  };
  const ownsText = (element: Element) =>
    [...element.childNodes].some(
      (node) => node.nodeType === 3 && node.textContent!.trim() !== "",
    );
  const placeholderOf = (element: Element) =>
    (element instanceof HTMLInputElement ||
      element instanceof HTMLTextAreaElement) &&
    element.value === "" &&
    element.placeholder !== "";
  const isField = (element: Element) =>
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLSelectElement;
  const textOf = (element: Element): ElementSnapshot["text"] => {
    const source = [element, ...element.querySelectorAll("*")].find(
      (candidate) =>
        (ownsText(candidate) || isField(candidate)) &&
        candidate.getBoundingClientRect().width > 0,
    );
    if (!source) return null;
    const pseudo = placeholderOf(source) ? "::placeholder" : null;
    const style = getComputedStyle(source, pseudo);
    const lineHeight =
      style.lineHeight === "normal"
        ? getComputedStyle(source).lineHeight
        : style.lineHeight;
    return {
      color: rgba(style.color),
      family: style.fontFamily,
      weight: Number(style.fontWeight),
      size: parseFloat(style.fontSize),
      lineHeight: lineHeight === "normal" ? null : parseFloat(lineHeight),
      letterSpacing: parseFloat(style.letterSpacing) || 0,
      transform: style.textTransform,
      opacity: round(opacityOf(source) * (pseudo ? Number(style.opacity) : 1)),
    };
  };

  const elements: ElementSnapshot[] = [];
  for (const element of [root, ...root.querySelectorAll("*")]) {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    if (style.visibility === "hidden" || (!rect.width && !rect.height)) {
      continue;
    }
    const svg = element instanceof SVGElement;
    const lines: Line[] = [];
    for (const side of ["top", "right", "bottom", "left"]) {
      const width = parseFloat(style.getPropertyValue(`border-${side}-width`));
      if (width > 0) {
        lines.push({
          width,
          color: rgba(style.getPropertyValue(`border-${side}-color`)),
        });
      }
    }
    if (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0) {
      lines.push({
        width: parseFloat(style.outlineWidth),
        color: rgba(style.outlineColor),
      });
    }
    const insets = style.boxShadow.matchAll(
      /((?:rgba?|oklab|oklch|color)\([^)]+\)) 0px 0px 0px ([\d.]+)px inset/g,
    );
    for (const [, color, width] of insets) {
      if (Number(width) > 0) {
        lines.push({ width: Number(width), color: rgba(color!) });
      }
    }
    if (svg && style.stroke !== "none") {
      lines.push({
        width: parseFloat(style.strokeWidth),
        color: rgba(style.stroke),
      });
    }
    const radius = style.borderTopLeftRadius;
    const box: Box = [
      round(rect.x - origin.x),
      round(rect.y - origin.y),
      round(rect.width),
      round(rect.height),
    ];
    elements.push({
      box,
      tag: element.tagName.toLowerCase(),
      figma: element.getAttribute("data-figma"),
      svg,
      background: rgba(style.backgroundColor),
      backgroundImage: style.backgroundImage,
      color: rgba(style.color),
      svgFill: svg && style.fill !== "none" ? rgba(style.fill) : null,
      lines,
      radius: radius.endsWith("%")
        ? (parseFloat(radius) / 100) * Math.min(rect.width, rect.height)
        : parseFloat(radius),
      shadow: style.boxShadow,
      opacity: opacityOf(element),
      text: textOf(element),
    });
  }
  return { elements, resolved };
}

export function layoutProblems(root: Element): {
  overflow: string[];
  overlap: string[];
} {
  const viewport = document.documentElement.clientWidth;
  const label = (element: Element) => {
    const text = element.textContent?.trim().slice(0, 30);
    const classes = element.getAttribute("class")?.slice(0, 40);
    return `<${element.tagName.toLowerCase()}${classes ? ` class="${classes}"` : ""}>${text ? ` "${text}"` : ""}`;
  };
  const clippedByAncestor = (element: Element) => {
    let current = element.parentElement;
    while (current && current !== document.body) {
      if (getComputedStyle(current).overflowX !== "visible") return true;
      current = current.parentElement;
    }
    return false;
  };
  const cutOffBy = (element: Element, rects: DOMRect[], self: boolean) => {
    let escaping = !self && getComputedStyle(element).position === "absolute";
    let sideways = true;
    let downwards = true;
    let current = self ? element : element.parentElement;
    while (current && current !== document.body) {
      const style = getComputedStyle(current);
      const contains = !escaping || style.position !== "static";
      if (contains) {
        escaping = style.position === "absolute";
        const box = current.getBoundingClientRect();
        const clipsX = ["hidden", "clip"].includes(style.overflowX);
        const clipsY = ["hidden", "clip"].includes(style.overflowY);
        if ((clipsX || clipsY) && (box.width <= 1 || box.height <= 1)) {
          return null;
        }
        const cut = rects.some(
          (rect) =>
            (sideways &&
              clipsX &&
              (rect.left < box.left - 1 || rect.right > box.right + 1)) ||
            (downwards &&
              clipsY &&
              (rect.top < box.top - Math.max(2, rect.height * 0.15) ||
                rect.bottom > box.bottom + Math.max(2, rect.height * 0.15))),
        );
        if (cut) return current;
        if (["auto", "scroll"].includes(style.overflowX)) sideways = false;
        if (["auto", "scroll"].includes(style.overflowY)) downwards = false;
      }
      current = current.parentElement;
    }
    return null;
  };
  const textRects = (element: Element) =>
    [...element.childNodes]
      .filter((node) => node.nodeType === 3 && node.textContent!.trim() !== "")
      .flatMap((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return [...range.getClientRects()];
      });
  const overflow: string[] = [];
  const scrollWidth = document.documentElement.scrollWidth;
  if (scrollWidth > viewport) {
    overflow.push(`page is ${scrollWidth}px wide in a ${viewport}px viewport`);
  }
  const contents: { element: Element; rects: DOMRect[] }[] = [];
  for (const element of [root, ...root.querySelectorAll("*")]) {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    if (style.visibility === "hidden" || rect.width <= 1 || rect.height <= 1) {
      continue;
    }
    if (element.closest("svg") && element.tagName.toLowerCase() !== "svg") {
      continue;
    }
    if (
      !clippedByAncestor(element) &&
      (rect.right > viewport + 1 || rect.left < -1)
    ) {
      overflow.push(
        `${label(element)} spans ${Math.round(rect.left)} to ${Math.round(rect.right)}`,
      );
    }
    if (
      element instanceof HTMLElement &&
      style.overflowX === "visible" &&
      !element.closest("[data-allow-clip]") &&
      element.clientWidth > 0 &&
      element.scrollWidth > element.clientWidth + 1
    ) {
      overflow.push(
        `${label(element)} content is ${element.scrollWidth}px in ${element.clientWidth}px`,
      );
    }
    const text = textRects(element);
    if (!element.closest("[data-allow-clip]")) {
      const control = element.matches(
        "input, textarea, select, button, a[href]",
      );
      const clipper =
        (text.length > 0 ? cutOffBy(element, text, true) : null) ??
        (control && style.position !== "fixed"
          ? cutOffBy(element, [rect], false)
          : null);
      if (clipper) {
        overflow.push(`${label(element)} is cut off by ${label(clipper)}`);
      }
    }
    if (element.closest("[data-allow-overlap]")) continue;
    const media = /^(img|svg|video|input|textarea|select|button)$/i.test(
      element.tagName,
    );
    const positioned = ["absolute", "fixed"].includes(style.position);
    if (media && !positioned) {
      contents.push({ element, rects: [rect] });
      continue;
    }
    if (text.length > 0) contents.push({ element, rects: text });
  }
  const overlap: string[] = [];
  contents.forEach((first, index) => {
    for (const second of contents.slice(index + 1)) {
      if (
        first.element.contains(second.element) ||
        second.element.contains(first.element)
      ) {
        continue;
      }
      const collides = first.rects.some((a) =>
        second.rects.some(
          (b) =>
            Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
            Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2,
        ),
      );
      if (collides) {
        overlap.push(`${label(first.element)} and ${label(second.element)}`);
      }
    }
  });
  return {
    overflow: overflow.slice(0, 10),
    overlap: overlap.slice(0, 10),
  };
}
