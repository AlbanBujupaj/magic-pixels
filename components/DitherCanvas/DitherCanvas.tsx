"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";

import "./DitherCanvas.css";

type Mode =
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

type Shape =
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
  | "diamond"
  | "rounded_rect"
  | "plus"
  | "heart"
  | "arrow"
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

interface Params {
  mode: Mode;

  shape: Shape;

  cellSize: number;

  baseScale: number;

  gap: number;

  bgColor: string;

  transparentBackground: boolean;

  useColor: boolean;

  monoColor: string;

  strokeEnabled: boolean;

  strokeColor: string;

  strokeWidth: number;

  renderMode: "fill" | "stroke" | "both";

  contrast: number;

  intensity: number;
}

type SVGShapeResult = string;

interface SVGState {
  path: Path2D | null;

  customPath: string | null;

  viewBox: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
}

const defaultParams: Params = {
  mode: "halftone",

  shape: "circle",

  cellSize: 10,

  baseScale: 0.9,

  gap: 1,

  bgColor: "#111111",

  transparentBackground: false,

  useColor: true,

  monoColor: "#ffffff",

  strokeEnabled: false,

  strokeColor: "#000000",

  strokeWidth: 2,

  renderMode: "fill",

  contrast: 0,

  intensity: 1,
};

const modeOptions: Record<string, Mode> = {
  Static: "flat",
  "Stretch Vertical": "stretch_v",
  "Stretch Horizontal": "stretch_h",
  Checker: "checker",
  Glitch: "glitch",
  Melt: "melt",
  Crosshatch: "crosshatch",
  Rotation: "rotation",
  Halftone: "halftone",
  "Inverse Halftone": "inv_halftone",
  "Random Size": "random_size",
  "Random Rotation": "random_rot",
  Opacity: "opacity",
  "Inverse Opacity": "inv_opacity",
  Threshold: "threshold",
  Flow: "flow",
  Edges: "edges",
  Jitter: "jitter",
  Posterize: "posterize",
  Interference: "interference",
  CRT: "crt_scan",
  Bio: "bio",
  Eraser: "eraser",
};

const shapeOptions: Record<string, Shape> = {
  "Custom SVG": "custom",
  Circle: "circle",
  Square: "rect",
  Triangle: "triangle",
  Octagon: "octagon",
  Star: "star",
  Cross: "cross",
  "Vertical Rect": "rect_v",
  "Horizontal Rect": "rect_h",
  Hexagon: "hex_v",
  "Diagonal /": "line_diag_r",
  "Diagonal \\\\": "line_diag_l",
  Chevron: "chevron",
  Trapezoid: "trapezoid",
  "Semi Top": "semi_top",
  "Semi Bottom": "semi_bottom",
  "Hollow Square": "rect_hollow",
  Spiral: "spiral",
  Concentric: "concentric",
  Gear: "gear",
  Flower: "flower",
  Shuriken: "shuriken",
  Lightning: "lightning",
  Diamond: "diamond_hollow",
  Windmill: "windmill",
  Leaf: "leaf",
  Ghost: "ghost",
};

// Add more friendly names mapping to new shapes
shapeOptions["Diamond Solid"] = "diamond" as Shape;
shapeOptions["Rounded Rect"] = "rounded_rect" as Shape;
shapeOptions["Plus"] = "plus" as Shape;
shapeOptions["Heart"] = "heart" as Shape;
shapeOptions["Arrow"] = "arrow" as Shape;

export default function DitherCanvas() {
  const svgOutput = useRef<string[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const imageRef = useRef<HTMLImageElement | null>(null);

  const fileRef = useRef<HTMLInputElement | null>(null);

  const svgRef = useRef<HTMLInputElement | null>(null);

  const svgState = useRef<SVGState>({
    path: null,
    customPath: null,
    viewBox: {
      x: 0,
      y: 0,
      w: 100,
      h: 100,
    },
  });

  const [params, setParams] = useState<Params>(defaultParams);

  const [notice, setNotice] = useState<string | null>(null);

  const setParam = <K extends keyof Params>(key: K, value: Params[K]) => {
    setParams((old) => ({
      ...old,

      [key]: value,
    }));
  };

  const render = useCallback(() => {
    if (!canvasRef.current || !imageRef.current) return;

    drawCanvas(canvasRef.current, imageRef.current, params, svgState.current);
  }, [params]);

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => setNotice(null), 2200);

    return () => window.clearTimeout(timer);
  }, [notice]);

  const showNotice = (message: string) => setNotice(message);

  function loadImageFromUrl(url: string) {
    const img = new Image();

    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageRef.current = img;
      render();
    };
    img.onerror = () => {
      console.error(`Failed to load image from URL: ${url}`);
    };

    img.src = url;
  }

  useEffect(() => {
    loadImageFromUrl(
      "https://assets.lummi.ai/assets/QmRpg5BjMY162H3WBSpQ5oQeuLfDNTTTxcZ6fvYK3NPqYy?auto=format&w=1500",
    );
  }, []);

  useEffect(() => {
    render();
  }, [render]);

  function uploadImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      const img = new Image();

      img.onload = () => {
        imageRef.current = img;

        render();
      };

      img.src = reader.result as string;
    };

    reader.readAsDataURL(file);
  }

  function uploadSVG(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      const parser = new DOMParser();

      const doc = parser.parseFromString(
        reader.result as string,
        "image/svg+xml",
      );

      const path = doc.querySelector("path");

      if (!path) return;

      svgState.current.path = new Path2D(path.getAttribute("d") || "");
      svgState.current.customPath = path.getAttribute("d") || null;

      const svg = doc.querySelector("svg");

      if (svg) {
        const box = svg.getAttribute("viewBox");

        if (box) {
          const [x, y, w, h] = box.split(/[\s,]+/).map(Number);

          svgState.current.viewBox = {
            x,
            y,
            w,
            h,
          };
        }
      }

      render();
    };

    reader.readAsText(file);
  }

  function drawCanvas(
    canvas: HTMLCanvasElement,
    image: HTMLImageElement,
    params: Params,
    svgData: SVGState,
  ) {
    const ctx = canvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!ctx) return;

    const maxSize = 1600;

    const ratio = image.width / image.height;

    let width = image.width;

    let height = image.height;

    if (width > maxSize) {
      width = maxSize;

      height = width / ratio;
    }

    canvas.width = width;

    canvas.height = height;

    if (params.transparentBackground) {
      ctx.clearRect(0, 0, width, height);
    } else {
      ctx.fillStyle = params.bgColor;
      ctx.fillRect(0, 0, width, height);
    }

    const temp = document.createElement("canvas");

    temp.width = width;

    temp.height = height;

    const tempCtx = temp.getContext("2d");

    if (!tempCtx) return;

    tempCtx.drawImage(image, 0, 0, width, height);

    const pixels = tempCtx.getImageData(0, 0, width, height).data;

    const step = params.cellSize;

    const mono = hexRGB(params.monoColor);

    const contrast =
      (259 * (params.contrast + 255)) / (255 * (259 - params.contrast));

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const index =
          ((y + Math.floor(step / 2)) * width + (x + Math.floor(step / 2))) * 4;

        if (index >= pixels.length) continue;

        let r = pixels[index];

        let g = pixels[index + 1];

        let b = pixels[index + 2];

        const alpha = pixels[index + 3];

        if (alpha < 20) continue;

        r = clamp(contrast * (r - 128) + 128);

        g = clamp(contrast * (g - 128) + 128);

        b = clamp(contrast * (b - 128) + 128);

        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        let scaleX = params.baseScale;

        let scaleY = params.baseScale;

        let randomFactor = 1;

        let rotation = 0;

        let offsetX = 0;

        let offsetY = 0;

        let opacity = 1;

        /*
                EFFECT ALGORITHMS
            */

        switch (params.mode) {
          case "flat":
            break;

          case "halftone":
            scaleX = scaleY = lum * params.baseScale * 1.5;

            break;

          case "inv_halftone":
            scaleX = scaleY = (1 - lum) * params.baseScale * 1.5;

            break;

          case "rotation":
            rotation = lum * Math.PI;

            break;

          case "random_size":
            randomFactor = Math.random();
            // avoid double-scaling: apply random to size instead of canvas scale
            scaleX = scaleY = 1;

            break;

          case "random_rot":
            rotation = Math.random() * Math.PI * 2;

            break;

          case "glitch":
            offsetX = (lum - 0.5) * step * 1.5 * params.intensity;

            break;

          case "opacity":
            opacity = lum;

            break;

          case "inv_opacity":
            opacity = 1 - lum;

            break;

          case "threshold":
            if (lum < 0.5) {
              scaleX = 0;
              scaleY = 0;
            }

            break;

          case "crosshatch":
            rotation = lum > 0.5 ? Math.PI / 4 : -Math.PI / 4;

            scaleX = params.baseScale * 0.2;

            scaleY = params.baseScale * 1.5;

            break;

          case "stretch_v":
            scaleX = params.baseScale * 0.5;

            scaleY = lum * params.baseScale * 3;

            break;

          case "stretch_h":
            scaleX = lum * params.baseScale * 3;

            scaleY = params.baseScale * 0.5;

            break;

          case "melt":
            offsetY = lum * step * 2 * params.intensity;

            scaleX = scaleY = lum * params.baseScale;

            break;

          case "jitter":
            const jitter = (Math.random() - 0.5) * step * 2;

            offsetX = jitter * params.intensity;

            offsetY = jitter * params.intensity;

            scaleX = scaleY = lum * params.baseScale;

            break;

          case "checker": {
            const gx = Math.floor(x / step);

            const gy = Math.floor(y / step);

            if ((gx + gy) % 2 === 0) {
              scaleX = scaleY = lum * params.baseScale * 1.5;
            } else {
              scaleX = scaleY = (1 - lum) * params.baseScale * 1.5;
            }

            break;
          }

          case "posterize": {
            let level = 0.2;

            if (lum > 0.3) level = 0.5;

            if (lum > 0.6) level = 0.8;

            if (lum > 0.8) level = 1;

            scaleX = scaleY = level * params.baseScale;

            break;
          }

          case "interference": {
            const pattern = Math.sin(x * y * 0.0001 * params.intensity);

            scaleX = scaleY = (lum + pattern) * 0.5 * params.baseScale * 1.5;

            break;
          }

          case "crt_scan": {
            const line = Math.floor(y / step);

            if (line % 2 === 0) {
              scaleX = params.baseScale * 1.2;

              scaleY = params.baseScale * 0.2;

              offsetX = 2 * params.intensity;
            } else {
              scaleX = lum * params.baseScale;

              scaleY = params.baseScale * 0.8;
            }

            break;
          }

          case "bio":
            rotation = Math.sin(lum * Math.PI * 2) + Math.random() * 0.5;

            scaleX = scaleY = (lum + 0.2) * params.baseScale;

            break;

          case "eraser":
            if (Math.random() > lum * params.intensity) {
              scaleX = 0;
              scaleY = 0;
            }

            break;
        }

        if (scaleX <= 0 || scaleY <= 0) continue;

        ctx.save();

        ctx.translate(x + step / 2 + offsetX, y + step / 2 + offsetY);

        ctx.rotate(rotation);

        ctx.scale(scaleX, scaleY);

        let size = Math.max(0, step - params.gap);

        if (params.mode === "random_size") {
          size = Math.max(0, size * randomFactor * params.baseScale);
        }

        if (params.useColor) {
          ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${opacity})`;
        } else {
          ctx.fillStyle = `rgba(${mono.r},${mono.g},${mono.b},${opacity})`;
        }
        // stroke settings
        ctx.lineWidth = params.strokeWidth || 1;
        ctx.strokeStyle = params.strokeColor || "#000";
        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        drawShape(ctx, 0, 0, size, params.shape, svgData, params);

        ctx.restore();
      }
    }
  }

  function drawShape(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    type: Shape,
    svgData: SVGState,
    paramsLocal: Params,
  ) {
    const r = size / 2;
    let fillRule: CanvasFillRule | undefined = undefined;
    if (type === "custom") {
      if (svgData.path) {
        const max = Math.max(svgData.viewBox.w, svgData.viewBox.h);

        const scale = size / max;

        ctx.save();

        ctx.scale(scale, scale);

        ctx.translate(-svgData.viewBox.w / 2, -svgData.viewBox.h / 2);

        ctx.translate(-svgData.viewBox.x, -svgData.viewBox.y);

        if (paramsLocal.renderMode !== "stroke") ctx.fill(svgData.path);
        if (paramsLocal.strokeEnabled && paramsLocal.renderMode !== "fill")
          ctx.stroke(svgData.path);

        ctx.restore();
      } else {
        if (paramsLocal.renderMode !== "stroke")
          ctx.fillRect(-r, -r, size, size);
        if (paramsLocal.strokeEnabled && paramsLocal.renderMode !== "fill")
          ctx.strokeRect(-r, -r, size, size);
      }

      return;
    }

    ctx.beginPath();

    switch (type) {
      case "circle":
        ctx.arc(x, y, r, 0, Math.PI * 2);

        break;

      case "rect":
        ctx.rect(x - r, y - r, size, size);

        break;

      case "triangle":
        ctx.moveTo(x, y - r);

        ctx.lineTo(x + r, y + r);

        ctx.lineTo(x - r, y + r);

        ctx.closePath();

        break;

      case "octagon":
        polygon(ctx, x, y, r, 8, Math.PI / 8);

        break;

      case "hex_v":
        polygon(ctx, x, y, r, 6, Math.PI / 6);

        break;

      case "star":
        star(ctx, x, y, 5, r, r * 0.4);

        break;

      case "cross": {
        const w = r / 3;

        ctx.rect(x - w, y - r, w * 2, size);

        ctx.rect(x - r, y - w, size, w * 2);

        break;

        break;
      }

      case "rect_v":
        ctx.rect(x - r * 0.3, y - r, size * 0.3, size);

        break;

      case "rect_h":
        ctx.rect(x - r, y - r * 0.3, size, size * 0.3);

        break;

      case "line_diag_r":
        ctx.moveTo(x - r, y + r);

        ctx.lineTo(x - r + size * 0.2, y + r);

        ctx.lineTo(x + r, y - r);

        ctx.lineTo(x + r - size * 0.2, y - r);

        ctx.closePath();

        break;

      case "line_diag_l":
        ctx.moveTo(x - r, y - r);

        ctx.lineTo(x - r + size * 0.2, y - r);

        ctx.lineTo(x + r, y + r);

        ctx.lineTo(x + r - size * 0.2, y + r);

        ctx.closePath();

        break;

      case "chevron": {
        const w = r * 0.4;

        ctx.moveTo(x - r, y + r * 0.5);

        ctx.lineTo(x, y - r * 0.5);

        ctx.lineTo(x + r, y + r * 0.5);

        ctx.lineTo(x + r, y + r * 0.5 - w);

        ctx.lineTo(x, y - r * 0.5 - w);

        ctx.lineTo(x - r, y + r * 0.5 - w);

        ctx.closePath();

        break;
      }

      case "trapezoid":
        ctx.moveTo(x - r * 0.6, y - r);

        ctx.lineTo(x + r * 0.6, y - r);

        ctx.lineTo(x + r, y + r);

        ctx.lineTo(x - r, y + r);

        ctx.closePath();

        break;

      case "semi_top":
        ctx.arc(x, y, r, Math.PI, 0);

        ctx.closePath();

        break;

      case "semi_bottom":
        ctx.arc(x, y, r, 0, Math.PI);

        ctx.closePath();

        break;

      case "rect_hollow":
        ctx.rect(x - r, y - r, size, size);

        ctx.rect(x - r * 0.5, y - r * 0.5, size * 0.5, size * 0.5);

        fillRule = "evenodd";

        break;

      case "concentric":
        ctx.arc(x, y, r, 0, Math.PI * 2);

        ctx.arc(x, y, r * 0.6, 0, Math.PI * 2, true);

        fillRule = "evenodd";

        break;

      case "gear":
        gear(ctx, x, y, r);

        break;

      case "flower":
        for (let i = 0; i < 5; i++) {
          const a = (Math.PI * 2 * i) / 5;

          ctx.moveTo(x, y);

          ctx.arc(
            x + Math.cos(a) * r * 0.6,
            y + Math.sin(a) * r * 0.6,
            r * 0.4,
            0,
            Math.PI * 2,
          );
        }

        break;

      case "lightning":
        ctx.moveTo(x + r * 0.6, y - r);

        ctx.lineTo(x - r * 0.2, y);

        ctx.lineTo(x + r * 0.5, y);

        ctx.lineTo(x - r * 0.6, y + r);

        ctx.closePath();

        break;

      case "leaf":
        ctx.moveTo(x, y - r);

        ctx.quadraticCurveTo(x + r, y, x, y + r);

        ctx.quadraticCurveTo(x - r, y, x, y - r);

        break;

      case "ghost":
        ctx.arc(x, y - r * 0.2, r * 0.8, Math.PI, 0);

        ctx.lineTo(x + r * 0.8, y + r);

        ctx.lineTo(x, y + r * 0.5);

        ctx.lineTo(x - r * 0.8, y + r);

        ctx.closePath();

        break;

      case "diamond": {
        ctx.moveTo(x, y - r);
        ctx.lineTo(x + r, y);
        ctx.lineTo(x, y + r);
        ctx.lineTo(x - r, y);
        ctx.closePath();
        break;
      }

      case "rounded_rect": {
        const radius = Math.min(r * 0.4, 12);
        ctx.beginPath();
        ctx.moveTo(x - r + radius, y - r);
        ctx.arcTo(x + r, y - r, x + r, y + r, radius);
        ctx.arcTo(x + r, y + r, x - r, y + r, radius);
        ctx.arcTo(x - r, y + r, x - r, y - r, radius);
        ctx.arcTo(x - r, y - r, x + r, y - r, radius);
        ctx.closePath();
        break;
      }

      case "plus": {
        const w = r * 0.5;
        const bw = r * 0.3;
        ctx.rect(x - bw, y - r, bw * 2, size);
        ctx.rect(x - r, y - bw, size, bw * 2);
        break;
      }

      case "heart": {
        ctx.beginPath();
        const topY = y - r * 0.2;
        ctx.moveTo(x, topY + r * 0.6);
        ctx.bezierCurveTo(x + r, topY - r * 0.4, x + r * 0.9, y + r, x, y + r);
        ctx.bezierCurveTo(
          x - r * 0.9,
          y + r,
          x - r,
          topY - r * 0.4,
          x,
          topY + r * 0.6,
        );
        ctx.closePath();
        break;
      }

      case "arrow": {
        ctx.beginPath();
        ctx.moveTo(x - r * 0.6, y - r * 0.4);
        ctx.lineTo(x + r * 0.2, y - r * 0.4);
        ctx.lineTo(x + r * 0.2, y - r);
        ctx.lineTo(x + r, y);
        ctx.lineTo(x + r * 0.2, y + r);
        ctx.lineTo(x + r * 0.2, y + r * 0.4);
        ctx.lineTo(x - r * 0.6, y + r * 0.4);
        ctx.closePath();
        break;
      }
    }

    // final fill / stroke according to paramsLocal
    if (paramsLocal.renderMode !== "stroke") {
      if (fillRule) ctx.fill(fillRule);
      else ctx.fill();
    }

    if (paramsLocal.strokeEnabled && paramsLocal.renderMode !== "fill")
      ctx.stroke();
  }

  function polygon(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    sides: number,
    offset: number,
  ) {
    for (let i = 0; i < sides; i++) {
      const angle = offset + i * ((Math.PI * 2) / sides);

      const px = x + Math.cos(angle) * radius;

      const py = y + Math.sin(angle) * radius;

      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }

    ctx.closePath();
  }

  function star(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    points: number,
    outer: number,
    inner: number,
  ) {
    let angle = (Math.PI / 2) * 3;

    ctx.moveTo(cx, cy - outer);

    for (let i = 0; i < points; i++) {
      ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);

      angle += Math.PI / points;

      ctx.lineTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);

      angle += Math.PI / points;
    }

    ctx.closePath();
  }

  function gear(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
  ) {
    const teeth = 8;

    const outer = r;

    const inner = r * 0.7;

    for (let i = 0; i < teeth * 2; i++) {
      const angle = (i * Math.PI) / teeth;

      const radius = i % 2 === 0 ? outer : inner;

      const px = x + Math.cos(angle) * radius;

      const py = y + Math.sin(angle) * radius;

      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }

    ctx.closePath();
  }

  function hexRGB(hex: string) {
    const value = hex.replace("#", "");

    return {
      r: parseInt(value.substring(0, 2), 16),

      g: parseInt(value.substring(2, 4), 16),

      b: parseInt(value.substring(4, 6), 16),
    };
  }

  function clamp(value: number) {
    return Math.max(0, Math.min(255, value));
  }

  function saveImage() {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const link = document.createElement("a");

    link.download = `dither-${Date.now()}.png`;

    link.href = canvas.toDataURL("image/png");

    link.click();
    showNotice("PNG exported");
  }

  function getSVGString(
    canvas: HTMLCanvasElement,
    options?: { includeBackground?: boolean },
  ) {
    const width = canvas.width;
    const height = canvas.height;
    const ctx = canvas.getContext("2d");

    if (!ctx) return "";

    const pixels = ctx.getImageData(0, 0, width, height).data;
    const step = params.cellSize;
    const mono = hexRGB(params.monoColor);
    const contrast =
      (259 * (params.contrast + 255)) / (255 * (259 - params.contrast));
    const elements: string[] = [];

    const includeBackground =
      options?.includeBackground !== false && !params.transparentBackground;
    if (includeBackground) {
      elements.push(
        `<rect width="${width}" height="${height}" fill="${params.bgColor}" />`,
      );
    }

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const index =
          ((y + Math.floor(step / 2)) * width + (x + Math.floor(step / 2))) * 4;

        if (index >= pixels.length) continue;

        let r = pixels[index];
        let g = pixels[index + 1];
        let b = pixels[index + 2];
        const alpha = pixels[index + 3];

        if (alpha < 20) continue;

        r = clamp(contrast * (r - 128) + 128);
        g = clamp(contrast * (g - 128) + 128);
        b = clamp(contrast * (b - 128) + 128);

        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        let scaleX = params.baseScale;
        let scaleY = params.baseScale;
        let randomFactor = 0.1;
        let rotation = 0;
        let offsetX = 0;
        let offsetY = 0;
        let opacity = 1;

        switch (params.mode) {
          case "flat":
            break;

          case "halftone":
            scaleX = scaleY = lum * params.baseScale * 1.5;
            break;

          case "inv_halftone":
            scaleX = scaleY = (1 - lum) * params.baseScale * 1.5;
            break;

          case "rotation":
            rotation = lum * Math.PI;
            break;

          case "random_size":
            randomFactor = Math.random();
            scaleX = scaleY = 1;
            break;

          case "random_rot":
            rotation = Math.random() * Math.PI * 2;
            break;

          case "glitch":
            offsetX = (lum - 0.5) * step * 1.5 * params.intensity;
            break;

          case "opacity":
            opacity = lum;
            break;

          case "inv_opacity":
            opacity = 1 - lum;
            break;

          case "threshold":
            if (lum < 0.5) {
              scaleX = 0;
              scaleY = 0;
            }
            break;

          case "crosshatch":
            rotation = lum > 0.5 ? Math.PI / 4 : -Math.PI / 4;
            scaleX = params.baseScale * 0.2;
            scaleY = params.baseScale * 1.5;
            break;

          case "stretch_v":
            scaleX = params.baseScale * 0.5;
            scaleY = lum * params.baseScale * 3;
            break;

          case "stretch_h":
            scaleX = lum * params.baseScale * 3;
            scaleY = params.baseScale * 0.5;
            break;

          case "melt":
            offsetY = lum * step * 2 * params.intensity;
            scaleX = scaleY = lum * params.baseScale;
            break;

          case "jitter": {
            const jitter = (Math.random() - 0.5) * step * 2;
            offsetX = jitter * params.intensity;
            offsetY = jitter * params.intensity;
            scaleX = scaleY = lum * params.baseScale;
            break;
          }

          case "checker": {
            const gx = Math.floor(x / step);
            const gy = Math.floor(y / step);
            if ((gx + gy) % 2 === 0) {
              scaleX = scaleY = lum * params.baseScale * 1.5;
            } else {
              scaleX = scaleY = (1 - lum) * params.baseScale * 1.5;
            }
            break;
          }

          case "posterize": {
            let level = 0.2;
            if (lum > 0.3) level = 0.5;
            if (lum > 0.6) level = 0.8;
            if (lum > 0.8) level = 1;
            scaleX = scaleY = level * params.baseScale;
            break;
          }

          case "interference": {
            const pattern = Math.sin(x * y * 0.0001 * params.intensity);
            scaleX = scaleY = (lum + pattern) * 0.5 * params.baseScale * 1.5;
            break;
          }

          case "crt_scan": {
            const line = Math.floor(y / step);
            if (line % 2 === 0) {
              scaleX = params.baseScale * 1.2;
              scaleY = params.baseScale * 0.2;
              offsetX = 2 * params.intensity;
            } else {
              scaleX = lum * params.baseScale;
              scaleY = params.baseScale * 0.8;
            }
            break;
          }

          case "bio":
            rotation = Math.sin(lum * Math.PI * 2) + Math.random() * 0.5;
            scaleX = scaleY = (lum + 0.2) * params.baseScale;
            break;

          case "eraser":
            if (Math.random() > lum * params.intensity) {
              scaleX = 0;
              scaleY = 0;
            }
            break;
        }

        if (scaleX <= 0 || scaleY <= 0) continue;

        const size = Math.max(0, step - params.gap);
        let sizeAdjusted = size;

        if (params.mode === "random_size") {
          sizeAdjusted = Math.max(0, size * randomFactor * params.baseScale);
        }

        const fill = params.useColor
          ? `rgba(${r | 0},${g | 0},${b | 0},${opacity})`
          : `rgba(${mono.r},${mono.g},${mono.b},${opacity})`;
        const isBlack =
          Math.round(r) === 0 &&
          Math.round(g) === 0 &&
          Math.round(b) === 0 &&
          opacity >= 0.98;

        if (isBlack) continue;

        const tx = x + step / 2 + offsetX;
        const ty = y + step / 2 + offsetY;
        const rotationDeg = (rotation * 180) / Math.PI;
        const transform = `translate(${tx} ${ty}) rotate(${rotationDeg}) scale(${scaleX} ${scaleY})`;

        elements.push(
          getSVGShape(
            params.shape,
            sizeAdjusted,
            fill,
            transform,
            svgState.current,
            params,
          ),
        );
      }
    }

    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${elements.join("\n")}\n</svg>`;
  }

  function getSVGShape(
    type: Shape,
    size: number,
    fill: string,
    transform: string,
    svgData: SVGState,
    paramsLocal: Params,
  ): string {
    const r = size / 2;
    const fillAttr =
      paramsLocal.renderMode === "stroke" ? `fill="none"` : `fill="${fill}"`;
    const strokeAttr = paramsLocal.strokeEnabled
      ? `stroke="${paramsLocal.strokeColor}" stroke-width="${paramsLocal.strokeWidth}"`
      : "";

    const attr = `transform="${transform}" ${fillAttr} ${strokeAttr}`;

    switch (type) {
      case "custom": {
        if (!svgData.customPath) {
          return `<rect x="${-r}" y="${-r}" width="${size}" height="${size}" ${attr} />`;
        }

        const customScale =
          size / Math.max(svgData.viewBox.w, svgData.viewBox.h);
        const dx = -svgData.viewBox.x - svgData.viewBox.w / 2;
        const dy = -svgData.viewBox.y - svgData.viewBox.h / 2;

        return `<g ${attr}><g transform="translate(${dx} ${dy}) scale(${customScale})"><path d="${svgData.customPath}" /></g></g>`;
      }

      case "circle":
        return `<circle cx="0" cy="0" r="${r}" ${attr} />`;

      case "rect":
        return `<rect x="${-r}" y="${-r}" width="${size}" height="${size}" ${attr} />`;

      case "triangle":
        return `<path d="M 0 ${-r} L ${r} ${r} L ${-r} ${r} Z" ${attr} />`;

      case "octagon":
        return `<polygon points="${polygonPoints(r, 8, Math.PI / 8)}" ${attr} />`;

      case "hex_v":
        return `<polygon points="${polygonPoints(r, 6, Math.PI / 6)}" ${attr} />`;

      case "star":
        return `<path d="${starPath(5, r, r * 0.4)}" ${attr} />`;

      case "cross": {
        const w = r / 3;
        return `<path d="M ${-w} ${-r} H ${w} V ${r} H ${-w} Z M ${-r} ${-w} H ${r} V ${w} H ${-r} Z" ${attr} />`;
      }

      case "rect_v":
        return `<rect x="${-r * 0.3}" y="${-r}" width="${size * 0.3}" height="${size}" ${attr} />`;

      case "rect_h":
        return `<rect x="${-r}" y="${-r * 0.3}" width="${size}" height="${size * 0.3}" ${attr} />`;

      case "line_diag_r":
        return `<path d="M ${-r} ${r} L ${-r + size * 0.2} ${r} L ${r} ${-r} L ${r - size * 0.2} ${-r} Z" ${attr} />`;

      case "line_diag_l":
        return `<path d="M ${-r} ${-r} L ${-r + size * 0.2} ${-r} L ${r} ${r} L ${r - size * 0.2} ${r} Z" ${attr} />`;

      case "chevron": {
        const w = r * 0.4;
        return `<path d="M ${-r} ${r * 0.5} L 0 ${-r * 0.5} L ${r} ${r * 0.5} L ${r} ${r * 0.5 - w} L 0 ${-r * 0.5 - w} L ${-r} ${r * 0.5 - w} Z" ${attr} />`;
      }

      case "trapezoid":
        return `<path d="M ${-r * 0.6} ${-r} L ${r * 0.6} ${-r} L ${r} ${r} L ${-r} ${r} Z" ${attr} />`;

      case "semi_top":
        return `<path d="M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0 L 0 0 Z" ${attr} />`;

      case "semi_bottom":
        return `<path d="M ${-r} 0 A ${r} ${r} 0 0 0 ${r} 0 L 0 0 Z" ${attr} />`;

      case "rect_hollow":
        return `<path d="M ${-r} ${-r} H ${r} V ${r} H ${-r} Z M ${-r * 0.5} ${-r * 0.5} H ${r * 0.5} V ${r * 0.5} H ${-r * 0.5} Z" fill-rule="evenodd" ${attr} />`;

      case "concentric":
        return `<path d="M ${-r} 0 A ${r} ${r} 0 1 0 ${r} 0 A ${r} ${r} 0 1 0 ${-r} 0 Z M ${-r * 0.6} 0 A ${r * 0.6} ${r * 0.6} 0 1 1 ${r * 0.6} 0 A ${r * 0.6} ${r * 0.6} 0 1 1 ${-r * 0.6} 0 Z" fill-rule="evenodd" ${attr} />`;

      case "gear":
        return `<path d="${gearPath(r)}" ${attr} />`;

      case "flower":
        return `<g ${attr}>${flowerCircles(r)}</g>`;

      case "lightning":
        return `<path d="M ${r * 0.6} ${-r} L ${-r * 0.2} 0 L ${r * 0.5} 0 L ${-r * 0.6} ${r} L ${-r * 0.6} ${r} L ${-r * 0.2} 0 L ${r * 0.5} 0 Z" ${attr} />`;

      case "leaf":
        return `<path d="M 0 ${-r} Q ${r} 0 0 ${r} Q ${-r} 0 0 ${-r} Z" ${attr} />`;

      case "ghost":
        return `<path d="M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0 L ${r} ${r} L 0 ${r * 0.5} L ${-r} ${r} Z" ${attr} />`;

      case "diamond":
        return `<polygon points="0,${-r} ${r},0 0,${r} ${-r},0" ${attr} />`;

      case "rounded_rect": {
        const radius = Math.min(r * 0.4, 12);
        const w = r * 2;
        const h = r * 2;
        const x0 = -r;
        const y0 = -r;
        return `<path d="M ${x0 + radius} ${y0} H ${x0 + w - radius} A ${radius} ${radius} 0 0 1 ${x0 + w} ${y0 + radius} V ${y0 + h - radius} A ${radius} ${radius} 0 0 1 ${x0 + w - radius} ${y0 + h} H ${x0 + radius} A ${radius} ${radius} 0 0 1 ${x0} ${y0 + h - radius} V ${y0 + radius} A ${radius} ${radius} 0 0 1 ${x0 + radius} ${y0} Z" ${attr} />`;
      }

      case "plus": {
        const bw = r * 0.3;
        return `<g ${attr}><rect x="${-bw}" y="${-r}" width="${bw * 2}" height="${r * 2}" /><rect x="${-r}" y="${-bw}" width="${r * 2}" height="${bw * 2}" /></g>`;
      }

      case "heart": {
        const topY = -r * 0.2;
        return `<path d="M 0 ${topY + r * 0.6} C ${r} ${topY - r * 0.4}, ${r * 0.9} ${r}, 0 ${r} C ${-r * 0.9} ${r}, ${-r} ${topY - r * 0.4}, 0 ${topY + r * 0.6} Z" ${attr} />`;
      }

      case "arrow": {
        return `<path d="M ${-r * 0.6} ${-r * 0.4} L ${r * 0.2} ${-r * 0.4} L ${r * 0.2} ${-r} L ${r} 0 L ${r * 0.2} ${r} L ${r * 0.2} ${r * 0.4} L ${-r * 0.6} ${r * 0.4} Z" ${attr} />`;
      }

      case "shuriken":
        return `<path d="${shurikenPath(r)}" ${attr} />`;

      case "diamond_hollow":
        return `<path d="M 0 ${-r} L ${r} 0 L 0 ${r} L ${-r} 0 Z M 0 ${-r * 0.5} L ${r * 0.5} 0 L 0 ${r * 0.5} L ${-r * 0.5} 0 Z" fill-rule="evenodd" ${attr} />`;

      case "windmill":
        return `<path d="${windmillPath(r)}" ${attr} />`;

      default:
        return `<rect x="${-r}" y="${-r}" width="${size}" height="${size}" ${attr} />`;
    }
  }

  function polygonPoints(radius: number, sides: number, offset: number) {
    return Array.from({ length: sides }, (_, i) => {
      const angle = offset + (i * Math.PI * 2) / sides;
      return `${Math.cos(angle) * radius},${Math.sin(angle) * radius}`;
    }).join(" ");
  }

  function starPath(points: number, outer: number, inner: number) {
    let angle = (Math.PI / 2) * 3;
    let d = `M ${Math.cos(angle) * outer} ${Math.sin(angle) * outer}`;

    for (let i = 0; i < points; i++) {
      d += ` L ${Math.cos(angle) * outer} ${Math.sin(angle) * outer}`;
      angle += Math.PI / points;
      d += ` L ${Math.cos(angle) * inner} ${Math.sin(angle) * inner}`;
      angle += Math.PI / points;
    }

    return `${d} Z`;
  }

  function gearPath(r: number) {
    const teeth = 8;
    let d = "";

    for (let i = 0; i < teeth * 2; i++) {
      const angle = (i * Math.PI) / teeth;
      const radius = i % 2 === 0 ? r : r * 0.7;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;

      d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
    }

    return `${d} Z`;
  }

  function flowerCircles(r: number) {
    return Array.from({ length: 5 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 5;
      const cx = Math.cos(a) * r * 0.6;
      const cy = Math.sin(a) * r * 0.6;
      return `<circle cx="${cx}" cy="${cy}" r="${r * 0.4}" />`;
    }).join("");
  }

  function shurikenPath(r: number) {
    let d = "";
    const points = 8;
    let angle = 0;

    for (let i = 0; i < points; i++) {
      const radius = i % 2 === 0 ? r : r * 0.4;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
      angle += Math.PI / points;
    }

    return `${d} Z`;
  }

  function windmillPath(r: number) {
    const d1 = `M 0 0 L ${r} ${-r * 0.2} L ${r * 0.2} 0 Z`;
    const d2 = `M 0 0 L ${0} ${-r} L ${r * 0.2} ${-r * 0.2} Z`;
    return `${d1} ${d2} ${d1} ${d2}`;
  }

  function saveSVG() {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const svg = getSVGString(canvas, { includeBackground: false });
    const blob = new Blob([svg], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `dither-${Date.now()}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice("SVG exported");
  }

  async function copySVG() {
    const canvas = canvasRef.current;

    if (!canvas || !navigator?.clipboard) return;

    const svg = getSVGString(canvas);

    try {
      if (window.ClipboardItem) {
        const blob = new Blob([svg], { type: "text/plain;charset=utf-8" });
        const item = new ClipboardItem({ "text/plain": blob });
        await navigator.clipboard.write([item]);
        showNotice("SVG copied");
      } else {
        await navigator.clipboard.writeText(svg);
        showNotice("SVG copied");
      }
    } catch (error) {
      console.error("Unable to copy SVG to clipboard:", error);
      try {
        await navigator.clipboard.writeText(svg);
      } catch (fallbackError) {
        console.error(
          "Unable to fall back to plain-text clipboard copy:",
          fallbackError,
        );
        showNotice("Copy failed");
      }
    }
  }

  return (
    <div className="dither-container">
      <header className="dither-header">
        <div className="brand-copy">
          <h1>Magic Pixels</h1>
        </div>
      </header>

      <canvas ref={canvasRef} />

      <input
        ref={fileRef}
        hidden
        type="file"
        accept="image/*"
        onChange={uploadImage}
      />

      <input
        ref={svgRef}
        hidden
        type="file"
        accept=".svg"
        onChange={uploadSVG}
      />

      <div className="controls">
        <Tooltip id="dither-actions" place="top" />

        {notice && (
          <div className="action-notice" role="status" aria-live="polite">
            {notice}
          </div>
        )}

        <button
          onClick={() => {
            fileRef.current?.click();
            showNotice("Upload dialog opened");
          }}
          className="fancy-button"
          data-tooltip-id="dither-actions"
          data-tooltip-content="Upload an image"
        >
          Upload Image/ Insert Image
        </button>

        <button
          onClick={() => {
            saveImage();
          }}
          data-tooltip-id="dither-actions"
          data-tooltip-content="Export the current canvas as PNG"
        >
          Save PNG
        </button>

        <button
          onClick={() => {
            saveSVG();
          }}
          data-tooltip-id="dither-actions"
          data-tooltip-content="Export the current canvas as SVG"
        >
          Save SVG
        </button>

        <button
          onClick={() => {
            void copySVG();
          }}
          data-tooltip-id="dither-actions"
          data-tooltip-content="Copy the SVG artwork to the clipboard"
        >
          Copy SVG
        </button>

        <label>
          Cell Size
          <input
            type="range"
            min="4"
            max="40"
            value={params.cellSize}
            onChange={(e) => setParam("cellSize", Number(e.target.value))}
          />
        </label>

        <label>
          Gap
          <input
            type="range"
            min="0"
            max="20"
            value={params.gap}
            onChange={(e) => setParam("gap", Number(e.target.value))}
          />
        </label>

        <label>
          Contrast
          <input
            type="range"
            min="-100"
            max="100"
            value={params.contrast}
            onChange={(e) => setParam("contrast", Number(e.target.value))}
          />
        </label>

        <div className="field-group">
          <span className="field-label">
            <span className="field-icon">🎛</span>
            Mode
          </span>
          <div className="select-wrapper">
            <select
              className="fancy-select"
              value={params.mode}
              onChange={(e) => setParam("mode", e.target.value as Mode)}
            >
              {Object.entries(modeOptions).map(([name, value]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field-group">
          <span className="field-label">
            <span className="field-icon">🧩</span>
            Shape
          </span>
          <div className="select-wrapper">
            <select
              className="fancy-select"
              value={params.shape}
              onChange={(e) => {
                const shape = e.target.value as Shape;

                setParam("shape", shape);
              }}
            >
              {Object.entries(shapeOptions).map(([name, value]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {params.shape === "custom" && (
          <button onClick={() => svgRef.current?.click()}>Load SVG</button>
        )}

        <label>
          Transparent Background
          <input
            type="checkbox"
            checked={params.transparentBackground}
            onChange={(e) =>
              setParam("transparentBackground", e.target.checked)
            }
          />
        </label>

        <label>
          Original Color
          <input
            type="checkbox"
            checked={params.useColor}
            onChange={(e) => setParam("useColor", e.target.checked)}
          />
        </label>

        {!params.useColor && (
          <input
            type="color"
            value={params.monoColor}
            onChange={(e) => setParam("monoColor", e.target.value)}
          />
        )}
      </div>
    </div>
  );
}
