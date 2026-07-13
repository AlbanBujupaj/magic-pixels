import { RenderParams } from "./types";

export const DEFAULT_PARAMS: RenderParams = {
  mode: "halftone",

  shape: "circle",

  cellSize: 10,

  baseScale: 0.9,

  gap: 1,

  bgColor: "#111111",

  useColor: true,

  monoColor: "#ffffff",

  contrast: 0,

  intensity: 1,
};

export const DEFAULT_VIEWBOX = {
  x: 0,
  y: 0,
  w: 100,
  h: 100,
};

export const MAX_CANVAS_SIZE = 1600;