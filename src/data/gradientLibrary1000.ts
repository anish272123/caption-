import type { FillConfig, FillMode, GradientStop } from '../types/caption';
import { makeId } from '../utils/color';

export type GradientSwatchGroup = 'All' | 'Vivid' | 'Warm' | 'Cool' | 'Neon' | 'Metal' | 'Flowing';

export interface GradientSwatch {
  id: string;
  name: string;
  group: Exclude<GradientSwatchGroup, 'All'>;
  mode: FillMode;
  angle: number;
  stops: Array<{ color: string; position: number }>;
  animated: boolean;
  css: string;
}

const GOLDEN_ANGLE = 137.50776405003785;

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp(s, 0, 100) / 100;
  const lig = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) {
    r = c; g = x; b = 0;
  } else if (hue < 120) {
    r = x; g = c; b = 0;
  } else if (hue < 180) {
    r = 0; g = c; b = x;
  } else if (hue < 240) {
    r = 0; g = x; b = c;
  } else if (hue < 300) {
    r = x; g = 0; b = c;
  } else {
    r = c; g = 0; b = x;
  }
  const toHex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

const HUE_LABELS = [
  'Ruby', 'Crimson', 'Coral', 'Orange', 'Amber', 'Gold',
  'Chartreuse', 'Lime', 'Emerald', 'Jade', 'Mint', 'Teal',
  'Cyan', 'Sky', 'Azure', 'Cobalt', 'Indigo', 'Violet',
  'Purple', 'Orchid', 'Magenta', 'Fuchsia', 'Rose', 'Berry',
];

function labelForHue(h: number): string {
  const norm = ((h % 360) + 360) % 360;
  return HUE_LABELS[Math.floor((norm / 360) * HUE_LABELS.length) % HUE_LABELS.length];
}

function buildLibrary(): GradientSwatch[] {
  const usedKeys = new Set<string>();
  const items: GradientSwatch[] = [];

  for (let i = 0; i < 1000; i++) {
    let group: Exclude<GradientSwatchGroup, 'All'> = 'Vivid';
    let h1 = (i * GOLDEN_ANGLE) % 360;
    let s1 = 92;
    let l1 = 60;
    let shift2 = 52;
    let shift3 = 118;
    let s2 = 95;
    let l2 = 64;
    let s3 = 96;
    let l3 = 56;
    let animated = false;

    if (i < 220) {
      group = 'Vivid';
      h1 = (i * GOLDEN_ANGLE) % 360;
      s1 = [96, 90, 100, 86][i % 4];
      l1 = [58, 66, 54, 62][Math.floor(i / 4) % 4];
      shift2 = i % 2 === 0 ? 48 : -54;
      shift3 = i % 2 === 0 ? 116 : -124;
    } else if (i < 380) {
      group = 'Warm';
      const idx = i - 220;
      h1 = (335 + (idx * 17.3) % 88) % 360; // Rose -> Red -> Orange -> Gold -> Yellow
      s1 = 94 + (idx % 7);
      l1 = 56 + ((idx * 3) % 18);
      shift2 = 24 + (idx % 28);
      shift3 = 52 + (idx % 36);
      l2 = 68;
      l3 = 58;
    } else if (i < 540) {
      group = 'Cool';
      const idx = i - 380;
      h1 = (155 + (idx * 19.7) % 140) % 360; // Mint -> Cyan -> Blue -> Indigo -> Violet
      s1 = 88 + (idx % 12);
      l1 = 55 + ((idx * 3) % 20);
      shift2 = 34 + (idx % 32);
      shift3 = 68 + (idx % 48);
      l2 = 66;
      l3 = 56;
    } else if (i < 700) {
      group = 'Neon';
      const idx = i - 540;
      h1 = (idx * GOLDEN_ANGLE + 22) % 360;
      s1 = 100;
      l1 = 60 + ((idx * 2) % 12);
      shift2 = 148 + (idx % 28);
      shift3 = 228 + (idx % 36);
      s2 = 100;
      s3 = 100;
      l2 = 64;
      l3 = 58;
    } else if (i < 840) {
      group = 'Metal';
      const idx = i - 700;
      const metalHues = [42, 215, 32, 198, 28, 345, 165, 270]; // Gold, Steel, Bronze, Chrome, Copper, Rose Gold, Titanium, Platinum
      h1 = (metalHues[idx % metalHues.length] + (idx * 2.1)) % 360;
      s1 = 18 + (idx % 42);
      l1 = 82 - (idx % 22);
      shift2 = 6;
      shift3 = -10;
      s2 = clamp(s1 + 14, 12, 72);
      l2 = 42 + (idx % 18);
      s3 = clamp(s1 - 4, 8, 60);
      l3 = 90 - (idx % 14);
    } else {
      group = 'Flowing';
      const idx = i - 840;
      h1 = (idx * GOLDEN_ANGLE + 85) % 360;
      s1 = 96;
      l1 = 60 + (idx % 10);
      shift2 = 68;
      shift3 = 152;
      animated = true;
    }

    let c1 = hslToHex(h1, s1, l1);
    let c2 = hslToHex(h1 + shift2, s2, l2);
    let c3 = hslToHex(h1 + shift3, s3, l3);
    let key = `${c1}-${c2}-${c3}`;
    let step = 0;
    while (usedKeys.has(key) && step < 200) {
      step++;
      h1 = (h1 + 2.71) % 360;
      c1 = hslToHex(h1, clamp(s1 - (step % 5), 10, 100), clamp(l1 + (step % 4) - 1, 35, 92));
      c2 = hslToHex(h1 + shift2 + step, s2, l2);
      c3 = hslToHex(h1 + shift3 - step, s3, l3);
      key = `${c1}-${c2}-${c3}`;
    }
    usedKeys.add(key);

    const angle = [90, 115, 135, 180, 45, 70][i % 6];
    const mode: FillMode = i % 11 === 0 ? 'radial' : 'linear';
    const useThree = i % 3 !== 0 || group === 'Metal' || group === 'Flowing';
    const stops = useThree
      ? [
          { color: c1, position: 0 },
          { color: c2, position: 50 },
          { color: c3, position: 100 },
        ]
      : [
          { color: c1, position: 0 },
          { color: c2, position: 100 },
        ];

    const stopsCss = stops.map((s) => `${s.color} ${s.position}%`).join(', ');
    const css =
      mode === 'radial'
        ? `radial-gradient(circle, ${stopsCss})`
        : `linear-gradient(${angle}deg, ${stopsCss})`;

    items.push({
      id: `gsw-${i}`,
      name: `${group} ${labelForHue(h1)} ${labelForHue(h1 + shift2)} #${i + 1}`,
      group,
      mode,
      angle,
      stops,
      animated,
      css,
    });
  }

  return items;
}

export const GRADIENT_LIBRARY_1000: GradientSwatch[] = buildLibrary();

export function swatchToFillConfig(sw: GradientSwatch, currentOpacity = 100, forceFlow?: boolean): FillConfig {
  const stops: GradientStop[] = sw.stops.map((s) => ({
    id: makeId('st'),
    color: s.color,
    position: s.position,
    opacity: 100,
  }));
  return {
    mode: sw.mode,
    solidColor: sw.stops[0].color,
    stops,
    angle: sw.angle,
    direction: 'custom',
    scale: 100,
    offsetX: 0,
    offsetY: 0,
    opacity: currentOpacity,
    reversed: false,
    animated: forceFlow ?? sw.animated,
    flowSpeed: 1.2,
  };
}
