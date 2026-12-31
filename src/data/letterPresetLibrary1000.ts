import type { StyleOverride } from '../types/caption';
import { buildFillCss } from '../utils/color';

export type LetterPresetGroup = 'All' | 'My Saved' | 'Bold' | 'Gradient' | 'Neon' | 'Serif / Script' | 'Minimal';

export interface LetterStylePresetItem {
  id: string;
  name: string;
  group: Exclude<LetterPresetGroup, 'All' | 'My Saved'>;
  previewBg: string;
  style: StyleOverride;
}

const BOLD_FONTS = [
  '"Anton", sans-serif',
  '"Bebas Neue", sans-serif',
  '"Montserrat", sans-serif',
  '"Poppins", sans-serif',
  '"Oswald", sans-serif',
  '"Russo One", sans-serif',
  '"Inter", sans-serif',
  '"Roboto", sans-serif',
  '"Rubik", sans-serif',
  '"Space Grotesk", sans-serif',
];

const SERIF_SCRIPT_FONTS = [
  '"Playfair Display", serif',
  '"Bodoni Moda", serif',
  '"Cormorant Garamond", serif',
  '"Cinzel", serif',
  '"Dancing Script", cursive',
  '"Satisfy", cursive',
  '"Pacifico", cursive',
];

const MINIMAL_FONTS = [
  '"Inter", sans-serif',
  '"DM Sans", sans-serif',
  '"Sora", sans-serif',
  '"Manrope", sans-serif',
  '"Urbanist", sans-serif',
  '"Plus Jakarta Sans", sans-serif',
  '"Outfit", sans-serif',
  '"JetBrains Mono", monospace',
];

const FONT_SHORT = new Map<string, string>([
  ['"Anton", sans-serif', 'Anton'],
  ['"Bebas Neue", sans-serif', 'Bebas'],
  ['"Montserrat", sans-serif', 'Mont'],
  ['"Poppins", sans-serif', 'Poppins'],
  ['"Oswald", sans-serif', 'Oswald'],
  ['"Russo One", sans-serif', 'Russo'],
  ['"Inter", sans-serif', 'Inter'],
  ['"Roboto", sans-serif', 'Roboto'],
  ['"Rubik", sans-serif', 'Rubik'],
  ['"Space Grotesk", sans-serif', 'Space'],
  ['"Playfair Display", serif', 'Playfair'],
  ['"Bodoni Moda", serif', 'Bodoni'],
  ['"Cormorant Garamond", serif', 'Cormorant'],
  ['"Cinzel", serif', 'Cinzel'],
  ['"Dancing Script", cursive', 'Dancing'],
  ['"Satisfy", cursive', 'Satisfy'],
  ['"Pacifico", cursive', 'Pacifico'],
  ['"DM Sans", sans-serif', 'DM Sans'],
  ['"Sora", sans-serif', 'Sora'],
  ['"Manrope", sans-serif', 'Manrope'],
  ['"Urbanist", sans-serif', 'Urbanist'],
  ['"Plus Jakarta Sans", sans-serif', 'Jakarta'],
  ['"Outfit", sans-serif', 'Outfit'],
  ['"JetBrains Mono", monospace', 'Mono'],
]);

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lig = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) {
    r = c; g = x;
  } else if (hue < 120) {
    r = x; g = c;
  } else if (hue < 180) {
    g = c; b = x;
  } else if (hue < 240) {
    g = x; b = c;
  } else if (hue < 300) {
    r = x; b = c;
  } else {
    r = c; b = x;
  }
  const hex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0').toUpperCase();
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

const GOLDEN_ANGLE = 137.50776405003785;

function generateLetterPresetLibrary1000(): LetterStylePresetItem[] {
  const usedSignatures = new Set<string>();
  const items: LetterStylePresetItem[] = [];

  const claimColor = (seedHue: number, sat: number, lig: number): string => {
    let h = seedHue;
    let l = lig;
    for (let a = 0; a < 90; a++) {
      const hex = hslToHex(h, sat, l);
      if (!usedSignatures.has(hex)) {
        usedSignatures.add(hex);
        return hex;
      }
      h += 1.73;
      l = Math.max(38, Math.min(88, l + (a % 2 === 0 ? 1.5 : -1.5)));
    }
    return hslToHex(h, sat, l);
  };

  const groups: Array<{ group: LetterStylePresetItem['group']; count: number }> = [
    { group: 'Bold', count: 220 },
    { group: 'Gradient', count: 260 },
    { group: 'Neon', count: 200 },
    { group: 'Serif / Script', count: 160 },
    { group: 'Minimal', count: 160 },
  ];

  let idx = 0;
  for (const cfg of groups) {
    for (let i = 0; i < cfg.count; i++) {
      const hue = (idx * GOLDEN_ANGLE) % 360;
      const c1 = claimColor(hue, cfg.group === 'Minimal' ? 42 + (i % 24) : 80 + (i % 18), cfg.group === 'Minimal' ? 76 + (i % 16) : 58 + (i % 14));
      const c2 = claimColor(hue + 38 + (i % 45), 86, 56 + ((i * 3) % 16));
      const c3 = claimColor(hue + 78 + (i % 35), 74, 72 + (i % 12));

      let font = BOLD_FONTS[i % BOLD_FONTS.length];
      let scale = Number((1.05 + (i % 6) * 0.1).toFixed(2));
      let italic = false;
      let bold = true;
      let weight = 800;

      if (cfg.group === 'Serif / Script') {
        font = SERIF_SCRIPT_FONTS[i % SERIF_SCRIPT_FONTS.length];
        italic = font.includes('serif') && i % 2 === 0;
        bold = false;
        weight = 700;
        scale = Number((1.12 + (i % 5) * 0.08).toFixed(2));
      } else if (cfg.group === 'Minimal') {
        font = MINIMAL_FONTS[i % MINIMAL_FONTS.length];
        bold = i % 3 === 0;
        weight = i % 3 === 0 ? 700 : 500;
        scale = Number((0.72 + (i % 5) * 0.09).toFixed(2));
      }

      if (font.includes('Anton')) weight = 400;

      const useGradient = cfg.group === 'Gradient' || (cfg.group !== 'Minimal' && i % 3 === 0);
      const stops = [
        { id: 's1', color: c1, position: 0, opacity: 100 },
        { id: 's2', color: c2, position: 52, opacity: 100 },
        { id: 's3', color: c3, position: 100, opacity: 100 },
      ];
      const angle = (90 + i * 23) % 360;

      const style: StyleOverride = {
        fontFamily: font,
        fontSizeScale: scale,
        fontWeight: weight,
        italic,
        bold,
        letterSpacing: font.includes('Anton') || font.includes('Bebas') ? 1.5 : cfg.group === 'Minimal' ? 1.2 : 0,
        color: useGradient ? undefined : c1,
        fill: useGradient
          ? {
              mode: i % 5 === 0 ? 'radial' : 'linear',
              solidColor: c1,
              stops,
              angle,
              animated: cfg.group === 'Gradient' && i % 2 === 0,
              flowSpeed: 1,
            }
          : undefined,
        glowColor: cfg.group === 'Neon' ? c1 : undefined,
        glowIntensity: cfg.group === 'Neon' ? 14 + (i % 8) : undefined,
      };

      const previewBg = useGradient
        ? buildFillCss({
            mode: style.fill!.mode || 'linear',
            solidColor: c1,
            stops,
            angle,
            direction: 'custom',
            scale: 100,
            offsetX: 0,
            offsetY: 0,
            opacity: 100,
            reversed: false,
          })
        : c1;

      const fontName = FONT_SHORT.get(font) || 'Pro';
      items.push({
        id: `lp1k-${idx + 1}`,
        name: `${cfg.group.split(' ')[0]} ${fontName} #${i + 1}`,
        group: cfg.group,
        previewBg,
        style,
      });
      idx++;
    }
  }
  return items;
}

export const LETTER_PRESET_LIBRARY_1000: LetterStylePresetItem[] = generateLetterPresetLibrary1000();
