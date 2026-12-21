import * as THREE from "three";
import { GiftMaterialId } from "./types";

const textureCache = new Map<string, THREE.CanvasTexture>();

function createCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to initialize 2D canvas context for procedural texture.");
  }
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, period: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const x0 = ((xi % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y0 = ((yi % period) + period) % period;
  const y1 = (y0 + 1) % period;

  const a = hash2D(x0, y0);
  const b = hash2D(x1, y0);
  const c = hash2D(x0, y1);
  const d = hash2D(x1, y1);

  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

function tileableFbm(nx: number, ny: number): number {
  let value = 0;
  let amp = 0.5;
  let freq = 4;
  for (let i = 0; i < 4; i++) {
    value += amp * smoothNoise(nx * freq, ny * freq, freq);
    freq *= 2;
    amp *= 0.5;
  }
  return value;
}

export function getWovenLinenTexture(isDark: boolean): THREE.CanvasTexture {
  const key = `plinth-stone-${isDark ? "dark" : "light"}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const [canvas, ctx] = createCanvas(size);
  const img = ctx.createImageData(size, size);
  const data = img.data;

  // Organic matte stone / warm frosted clay rim (zero ruled lines)
  const baseR = isDark ? 34 : 230;
  const baseG = isDark ? 46 : 222;
  const baseB = isDark ? 39 : 210;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const fbm = tileableFbm(x / size, y / size);
      const grain = (hash2D(x * 1.7, y * 2.3) - 0.5) * 0.08;
      const delta = (fbm - 0.5) * (isDark ? 18 : 22) + grain * 18;
      const idx = (y * size + x) * 4;
      data[idx] = Math.min(255, Math.max(0, baseR + delta));
      data[idx + 1] = Math.min(255, Math.max(0, baseG + delta));
      data[idx + 2] = Math.min(255, Math.max(0, baseB + delta));
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = finalizeTexture(canvas, 2, 2);
  textureCache.set(key, tex);
  return tex;
}

export function getSnowSurfaceTexture(isDark: boolean): THREE.CanvasTexture {
  const key = `snow-surface-v2-${isDark ? "dark" : "light"}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  const img = ctx.createImageData(size, size);
  const data = img.data;

  // High-density fluffy winter snow: crisp cool blue-grey crevices & bright velvety powder crests
  const baseR = isDark ? 196 : 242;
  const baseG = isDark ? 208 : 247;
  const baseB = isDark ? 224 : 253;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      const ny = y / size;
      // Large pillowy drifts + medium clump lumps + fine fluffy crystal grain
      const macro = tileableFbm(nx, ny);
      const med = smoothNoise(nx * 14, ny * 14, 14);
      const clumps = smoothNoise(nx * 32 + 3.1, ny * 32 + 1.7, 32);
      const grain = hash2D(x * 1.9 + 5, y * 2.3 + 9);
      const tuft = (macro * 0.45 + med * 0.3 + clumps * 0.25) - 0.5;
      const micro = (grain - 0.5) * 18;
      const glint = grain > 0.985 ? 16 : 0;

      // Stronger blue tint in crevices, pure bright white on crests (just like sunlit real snow!)
      const delta = tuft * (isDark ? 56 : 44) + micro + glint;
      const coolShift = tuft < 0 ? tuft * (isDark ? 28 : 22) : 0;

      const idx = (y * size + x) * 4;
      data[idx] = Math.min(255, Math.max(0, baseR + delta + coolShift * 0.7));
      data[idx + 1] = Math.min(255, Math.max(0, baseG + delta + coolShift * 0.3));
      data[idx + 2] = Math.min(255, Math.max(0, baseB + delta * 0.72));
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = finalizeTexture(canvas, 3, 3);
  textureCache.set(key, tex);
  return tex;
}

export function getSnowBumpTexture(): THREE.CanvasTexture {
  const key = "snow-bump-v2";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  const img = ctx.createImageData(size, size);
  const data = img.data;

  // High-density fluffy powder bump map: layered soft drifts + chunky snow clumps + granular crystals
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      const ny = y / size;
      const macro = tileableFbm(nx, ny);
      const med = smoothNoise(nx * 16, ny * 16, 16);
      const clumps = smoothNoise(nx * 36 + 7.2, ny * 36 + 4.3, 36);
      const grain = hash2D(x * 2.3, y * 2.9);
      const height = macro * 0.36 + med * 0.28 + clumps * 0.22 + grain * 0.14;
      const v = Math.min(255, Math.max(0, Math.round(height * 255)));
      const idx = (y * size + x) * 4;
      data[idx] = v;
      data[idx + 1] = v;
      data[idx + 2] = v;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getSoftSnowSpriteTexture(): THREE.CanvasTexture {
  const key = "snow-sprite";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 64;
  const [canvas, ctx] = createCanvas(size);
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    2,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, "rgba(255, 253, 248, 0.95)");
  grad.addColorStop(0.5, "rgba(255, 252, 245, 0.5)");
  grad.addColorStop(1, "rgba(255, 252, 245, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getWarmBulbGlowTexture(): THREE.CanvasTexture {
  const key = "bulb-glow-halo";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 64;
  const [canvas, ctx] = createCanvas(size);
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    1,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, "rgba(255, 248, 224, 1)");
  grad.addColorStop(0.28, "rgba(255, 218, 145, 0.65)");
  grad.addColorStop(0.62, "rgba(255, 196, 105, 0.2)");
  grad.addColorStop(1, "rgba(255, 185, 90, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getGiftPatternTexture(
  material: GiftMaterialId,
  baseHex: string
): THREE.CanvasTexture | null {
  if (material === "matte" || material === "glossy" || material === "metallic") {
    return null;
  }

  const key = `gift-${material}-${baseHex}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const [canvas, ctx] = createCanvas(size);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  if (material === "kraft") {
    // Tactile kraft paper fibers & subtle warm speckles
    for (let i = 0; i < 1600; i++) {
      const x = (i * 97 + 13) % size;
      const y = (i * 53 + 29) % size;
      const w = 1 + (i % 4);
      const h = 1;
      ctx.fillStyle =
        i % 3 === 0 ? "rgba(75, 48, 22, 0.08)" : "rgba(255, 245, 225, 0.09)";
      ctx.fillRect(x, y, w, h);
    }
    for (let i = 0; i < 120; i++) {
      const x = (i * 67) % size;
      const y = (i * 113) % size;
      ctx.strokeStyle = "rgba(92, 62, 34, 0.11)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 8, y + ((i % 3) - 1) * 3);
      ctx.stroke();
    }
  } else if (material === "holographic") {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, baseHex);
    grad.addColorStop(0.28, "#E8C5B0");
    grad.addColorStop(0.52, "#A8D5C2");
    grad.addColorStop(0.76, "#C5B4E3");
    grad.addColorStop(1, baseHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  } else if (material === "polka") {
    ctx.fillStyle = "rgba(252, 248, 240, 0.82)";
    const step = 36;
    for (let y = 0; y < size + step; y += step) {
      const offset = (Math.floor(y / step) % 2) * (step / 2);
      for (let x = -step; x < size + step; x += step) {
        ctx.beginPath();
        ctx.arc(x + offset, y, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (material === "stripes") {
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "rgba(252, 248, 240, 0.8)";
    for (let x = -size; x < size; x += 28) {
      ctx.fillRect(x, -size, 11, size * 2);
    }
    ctx.restore();
  } else if (material === "tartan") {
    // Classic winter plaid
    ctx.fillStyle = "rgba(24, 46, 28, 0.42)";
    for (let i = 0; i < size; i += 64) {
      ctx.fillRect(i, 0, 22, size);
      ctx.fillRect(0, i, size, 22);
    }
    ctx.fillStyle = "rgba(214, 174, 94, 0.55)";
    for (let i = 10; i < size; i += 64) {
      ctx.fillRect(i, 0, 3, size);
      ctx.fillRect(0, i, size, 3);
    }
    ctx.fillStyle = "rgba(250, 244, 232, 0.32)";
    for (let i = 44; i < size; i += 64) {
      ctx.fillRect(i, 0, 2, size);
      ctx.fillRect(0, i, size, 2);
    }
  } else if (material === "snowflakes") {
    ctx.strokeStyle = "rgba(252, 249, 242, 0.84)";
    ctx.lineWidth = 2;
    const centers = [
      [42, 42],
      [128, 36],
      [212, 54],
      [80, 128],
      [178, 124],
      [38, 204],
      [134, 210],
      [218, 206],
    ];
    for (const [cx, cy] of centers) {
      const r = 13;
      for (let a = 0; a < 6; a++) {
        const ang = (a * Math.PI) / 3;
        const x2 = cx + Math.cos(ang) * r;
        const y2 = cy + Math.sin(ang) * r;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Tiny branch ticks
        const mx = cx + Math.cos(ang) * (r * 0.62);
        const my = cy + Math.sin(ang) * (r * 0.62);
        for (const side of [-1, 1]) {
          const tickAng = ang + side * 0.65;
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(mx + Math.cos(tickAng) * 4.5, my + Math.sin(tickAng) * 4.5);
          ctx.stroke();
        }
      }
    }
  }

  const tex = finalizeTexture(canvas, 1, 1);
  textureCache.set(key, tex);
  return tex;
}

export function disposeCachedTextures(): void {
  textureCache.forEach((tex) => tex.dispose());
  textureCache.clear();
}
