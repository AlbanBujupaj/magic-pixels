export type RenderMode =
  | "flat"
  | "stretch_v"
  | "stretch_h"
  | "checker"
  | "glitch"
  | "melt"
  | "crosshatch"
  | "rotation"
  | "halftone"
  | "inv_halftone"
  | "random_size"
  | "random_rot"
  | "opacity"
  | "inv_opacity"
  | "threshold"
  | "flow"
  | "edges"
  | "jitter"
  | "posterize"
  | "interference"
  | "crt_scan"
  | "bio"
  | "eraser";

export type ShapeType =
  | "custom"
  | "circle"
  | "rect"
  | "triangle"
  | "octagon"
  | "star"
  | "cross"
  | "rect_v"
  | "rect_h"
  | "hex_v"
  | "line_diag_r"
  | "line_diag_l"
  | "chevron"
  | "trapezoid"
  | "semi_top"
  | "semi_bottom"
  | "rect_hollow"
  | "spiral"
  | "concentric"
  | "gear"
  | "flower"
  | "shuriken"
  | "lightning"
  | "diamond_hollow"
  | "windmill"
  | "leaf"
  | "ghost";

export interface RenderParams {
  mode: RenderMode;
  shape: ShapeType;

  cellSize: number;
  baseScale: number;
  gap: number;

  bgColor: string;

  useColor: boolean;
  monoColor: string;

  contrast: number;
  intensity: number;
}

export interface SVGViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SVGShape {
  path: Path2D | null;
  viewBox: SVGViewBox;
}

export interface RenderOptions {
  canvas: HTMLCanvasElement;
  image: HTMLImageElement;

  params: RenderParams;

  customShape?: SVGShape;
}