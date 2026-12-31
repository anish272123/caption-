import type { FillConfig, GradientStop } from '../types/caption';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSV {
  h: number;
  s: number;
  v: number;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function normalizeHex(hex: string): string {
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    return (
      '#' +
      clean
        .split('')
        .map((c) => c + c)
        .join('')
        .toUpperCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return '#' + clean.toUpperCase();
  }
  return '#FFFFFF';
}

export function hexToRgb(hex: string): RGB {
  const normalized = normalizeHex(hex).slice(1);
  const num = parseInt(normalized, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function hexToRgba(hex: string, opacityPercent: number): string {
  const { r, g, b } = hexToRgb(hex);
  const a = clamp(opacityPercent / 100, 0, 1);
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
}

export function rgbToHsv(r: number, g: number, b: number): HSV {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;

  if (d !== 0) {
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h: Math.round(h), s: Math.round(s * 100), v: Math.round(v * 100) };
}

export function hsvToRgb(h: number, s: number, v: number): RGB {
  const hh = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const vn = clamp(v, 0, 100) / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = vn - c;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hh < 60) {
    r = c; g = x; b = 0;
  } else if (hh < 120) {
    r = x; g = c; b = 0;
  } else if (hh < 180) {
    r = 0; g = c; b = x;
  } else if (hh < 240) {
    r = 0; g = x; b = c;
  } else if (hh < 300) {
    r = x; g = 0; b = c;
  } else {
    r = c; g = 0; b = x;
  }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

export function resolveGradientAngle(fill: FillConfig): number {
  if (fill.direction === 'horizontal') return 90;
  if (fill.direction === 'vertical') return 180;
  if (fill.direction === 'diagonal') return 135;
  return fill.angle;
}

export function buildGradientStopsCss(stops: GradientStop[], reversed: boolean, opacityMultiplier = 1): string {
  const sorted = [...stops].sort((a, b) => a.position - b.position);
  const effective = reversed
    ? sorted.map((s) => ({ ...s, position: 100 - s.position })).sort((a, b) => a.position - b.position)
    : sorted;
  return effective
    .map((s) => `${hexToRgba(s.color, s.opacity * opacityMultiplier)} ${clamp(s.position, 0, 100)}%`)
    .join(', ');
}

export function buildFillCss(fill: FillConfig): string {
  const op = clamp(fill.opacity / 100, 0, 1);
  if (fill.mode === 'solid') {
    return hexToRgba(fill.solidColor, fill.opacity);
  }
  const stopsCss = buildGradientStopsCss(fill.stops, fill.reversed, op);
  if (fill.mode === 'linear') {
    const angle = resolveGradientAngle(fill);
    return `linear-gradient(${angle}deg, ${stopsCss})`;
  }
  if (fill.mode === 'radial') {
    const cx = 50 + fill.offsetX * 0.5;
    const cy = 50 + fill.offsetY * 0.5;
    return `radial-gradient(circle at ${cx}% ${cy}%, ${stopsCss})`;
  }
  const angle = resolveGradientAngle(fill);
  const cx = 50 + fill.offsetX * 0.5;
  const cy = 50 + fill.offsetY * 0.5;
  return `conic-gradient(from ${angle}deg at ${cx}% ${cy}%, ${stopsCss})`;
}

export async function pickScreenColor(): Promise<string | null> {
  const win = window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } };
  if (typeof win.EyeDropper === 'function') {
    try {
      const dropper = new win.EyeDropper();
      const result = await dropper.open();
      return normalizeHex(result.sRGBHex);
    } catch {
      return null;
    }
  }
  return null;
}

export function makeId(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}
