export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function getContrastFactor(contrast: number) {
  return (259 * (contrast + 255)) /
    (255 * (259 - contrast));
}

export function applyContrast(
  value: number,
  factor: number
) {
  return clamp(
    factor * (value - 128) + 128,
    0,
    255
  );
}

export function luma(
  r: number,
  g: number,
  b: number
) {
  return (
    0.299 * r +
    0.587 * g +
    0.114 * b
  ) / 255;
}

export function hexToRGB(hex: string) {
  const value = hex.replace("#", "");

  return {
    r: parseInt(value.substring(0, 2), 16),
    g: parseInt(value.substring(2, 4), 16),
    b: parseInt(value.substring(4, 6), 16),
  };
}

export function downloadCanvas(
  canvas: HTMLCanvasElement
) {
  const a = document.createElement("a");

  a.download = `dither-${Date.now()}.png`;

  a.href = canvas.toDataURL();

  a.click();
}