export type Box = [number, number, number, number];

export type Row = {
  name: string;
  type: string;
  box: Box;
  fill?: string;
  stroke?: string;
  radius?: number;
  effect?: string;
  opacity?: number;
  sibling?: boolean;
  text?: number;
};

export type TargetView = {
  node: string;
  frame?: string;
  box: Box;
  baseline?: string;
  rows: Row[];
};

export type PackTarget = {
  id: string;
  widths: Record<string, TargetView>;
};

export type TextSpec = [
  string | null,
  string,
  string,
  number,
  string,
  string,
  string,
];

export type Pack = {
  textSpecs: TextSpec[];
  targets: PackTarget[];
};

export type Status = "pass" | "fail" | "not-checkable";

export type Check = {
  target: string;
  node: string | null;
  width: number | null;
  check: string;
  status: Status;
  row?: string;
  expected?: unknown;
  measured?: unknown;
  image?: string;
  note?: string;
};

export type Rgba = [number, number, number, number];

export type TextStyle = {
  color: Rgba;
  family: string;
  weight: number;
  size: number;
  lineHeight: number | null;
  letterSpacing: number;
  transform: string;
};

export type Line = { width: number; color: Rgba };

export type ElementSnapshot = {
  box: Box;
  tag: string;
  figma: string | null;
  svg: boolean;
  background: Rgba;
  backgroundImage: string;
  color: Rgba;
  svgFill: Rgba | null;
  lines: Line[];
  radius: number;
  shadow: string;
  opacity: number;
  text: (TextStyle & { opacity: number }) | null;
};

export type Resolved = {
  colors: Record<string, Rgba | null>;
  shadows: Record<string, string | null>;
};
