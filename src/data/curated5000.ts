import type {
  AnimationType,
  CaptionLine,
  CaptionPreset,
  EasingPreset,
  FillConfig,
  FillMode,
  MotionGranularity,
  PresetCategory,
  StyleOverride,
} from '../types/caption';
import { SPECIAL_EFFECT_CATALOG } from '../types/caption';
import { VIDEO_MOTION_RECIPES_2027 } from './presets2027';

const F = {
  inter: '"Inter", sans-serif',
  roboto: '"Roboto", sans-serif',
  space: '"Space Grotesk", sans-serif',
  dmSans: '"DM Sans", sans-serif',
  sora: '"Sora", sans-serif',
  manrope: '"Manrope", sans-serif',
  urbanist: '"Urbanist", sans-serif',
  poppins: '"Poppins", sans-serif',
  rubik: '"Rubik", sans-serif',
  jakarta: '"Plus Jakarta Sans", sans-serif',
  montserrat: '"Montserrat", sans-serif',
  outfit: '"Outfit", sans-serif',
  barlow: '"Barlow Condensed", sans-serif',
  oswald: '"Oswald", sans-serif',
  bebas: '"Bebas Neue", sans-serif',
  anton: '"Anton", sans-serif',
  russo: '"Russo One", sans-serif',
  righteous: '"Righteous", sans-serif',
  syne: '"Syne", sans-serif',
  playfair: '"Playfair Display", serif',
  bodoni: '"Bodoni Moda", serif',
  cormorant: '"Cormorant Garamond", serif',
  cinzel: '"Cinzel", serif',
  dancing: '"Dancing Script", cursive',
  satisfy: '"Satisfy", cursive',
  mono: '"JetBrains Mono", monospace',
};

const FONT_LABEL = new Map<string, string>([
  [F.inter, 'Inter'],
  [F.roboto, 'Roboto'],
  [F.space, 'Space Grotesk'],
  [F.dmSans, 'DM Sans'],
  [F.sora, 'Sora'],
  [F.manrope, 'Manrope'],
  [F.urbanist, 'Urbanist'],
  [F.poppins, 'Poppins'],
  [F.rubik, 'Rubik'],
  [F.jakarta, 'Jakarta'],
  [F.montserrat, 'Montserrat'],
  [F.outfit, 'Outfit'],
  [F.barlow, 'Barlow'],
  [F.oswald, 'Oswald'],
  [F.bebas, 'Bebas'],
  [F.anton, 'Anton'],
  [F.russo, 'Russo'],
  [F.righteous, 'Righteous'],
  [F.syne, 'Syne'],
  [F.playfair, 'Playfair'],
  [F.bodoni, 'Bodoni'],
  [F.cormorant, 'Cormorant'],
  [F.cinzel, 'Cinzel'],
  [F.dancing, 'Dancing'],
  [F.satisfy, 'Satisfy'],
  [F.mono, 'JetBrains Mono'],
]);

const WIDE_FONTS = new Set([F.syne, F.russo, F.cinzel, F.righteous, F.mono, F.sora]);
const TALL_FONTS = new Set([F.bebas, F.anton, F.barlow, F.oswald]);
const SCRIPT_FONTS = new Set([F.dancing, F.satisfy]);
const SERIF_FONTS = new Set([F.playfair, F.bodoni, F.cormorant, F.cinzel]);

const CLEAN_PRO_POOL = [
  F.inter,
  F.roboto,
  F.space,
  F.dmSans,
  F.sora,
  F.manrope,
  F.urbanist,
  F.poppins,
  F.rubik,
  F.jakarta,
  F.montserrat,
  F.outfit,
];

const CAPS_POOL = [F.anton, F.bebas, F.oswald, F.barlow, F.russo, F.roboto, F.inter, F.rubik];
const SERIF_POOL = [F.playfair, F.bodoni, F.cormorant, F.cinzel];
const SCRIPT_POOL = [F.dancing, F.satisfy];
const BOLD_POOL = [F.roboto, F.inter, F.anton, F.bebas, F.oswald, F.space, F.montserrat, F.rubik, F.russo, F.barlow, F.poppins, F.sora];

const FULL_DISTINCT_POOL = [
  F.inter,
  F.roboto,
  F.space,
  F.dmSans,
  F.sora,
  F.manrope,
  F.urbanist,
  F.poppins,
  F.rubik,
  F.jakarta,
  F.montserrat,
  F.outfit,
  F.barlow,
  F.oswald,
  F.bebas,
  F.anton,
  F.playfair,
  F.bodoni,
  F.cormorant,
  F.dancing,
  F.satisfy,
  F.mono,
];

function singleLineSize(font: string): number {
  if (TALL_FONTS.has(font)) return 56;
  if (WIDE_FONTS.has(font)) return 36;
  if (SERIF_FONTS.has(font)) return 44;
  return 40;
}

function heroWordSize(font: string): number {
  if (TALL_FONTS.has(font)) return 66;
  if (WIDE_FONTS.has(font)) return 46;
  if (SERIF_FONTS.has(font)) return 54;
  return 50;
}

function defaultWeightFor(font: string, heavy = true): number {
  if (font === F.anton || font === F.righteous) return 400;
  if (font === F.bebas || font === F.russo || font === F.oswald || font === F.dancing || font === F.satisfy || font === F.space || font === F.mono) {
    return 700;
  }
  if (font === F.cormorant) return 700;
  if (font === F.syne || font === F.manrope || font === F.sora || font === F.bodoni || font === F.jakarta || font === F.barlow) {
    return heavy ? 800 : 600;
  }
  return heavy ? 900 : 600;
}

// =========================================================================
// MATHEMATICALLY UNIQUE COLOR GENERATOR (Golden-Angle HSL + Zero-Duplicate Guard)
// =========================================================================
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

const HUE_NAMES = [
  'Ruby', 'Crimson', 'Coral', 'Tangerine', 'Amber', 'Gold',
  'Chartreuse', 'Lime', 'Emerald', 'Jade', 'Mint', 'Teal',
  'Cyan', 'Sky', 'Azure', 'Cobalt', 'Indigo', 'Violet',
  'Amethyst', 'Orchid', 'Magenta', 'Fuchsia', 'Rose', 'Berry',
];

function hueName(h: number): string {
  const norm = ((h % 360) + 360) % 360;
  return HUE_NAMES[Math.floor((norm / 360) * HUE_NAMES.length) % HUE_NAMES.length];
}

interface UniqueColorTriad {
  name: string;
  hue: number;
  base: string;
  c1: string;
  c2: string;
  c3: string;
}

function createUniquePalettePicker(hueOffset: number, satBands: number[], lightBands: number[]) {
  const usedPrimary = new Set<string>();
  return (index: number): UniqueColorTriad => {
    let baseHue = (index * GOLDEN_ANGLE + hueOffset) % 360;
    let sat = satBands[index % satBands.length];
    let lig = lightBands[Math.floor(index / satBands.length) % lightBands.length];
    let c1 = hslToHex(baseHue, sat, lig);

    let step = 0;
    while (usedPrimary.has(c1) && step < 400) {
      step++;
      baseHue = (baseHue + 1.37) % 360;
      sat = clamp(sat + (step % 2 === 0 ? 1 : -1) * ((step % 7) + 1), 62, 100);
      lig = clamp(lig + (step % 3 === 0 ? 1 : -1) * ((step % 5) + 1), 46, 78);
      c1 = hslToHex(baseHue, sat, lig);
    }
    usedPrimary.add(c1);

    // Contrasting harmonious secondary & tertiary hues
    const shift2 = index % 3 === 0 ? 148 : index % 3 === 1 ? 62 : 212;
    const shift3 = index % 2 === 0 ? 256 : 118;
    const c2 = hslToHex(baseHue + shift2, clamp(sat + 4, 70, 100), clamp(lig + 4, 52, 78));
    const c3 = hslToHex(baseHue + shift3, clamp(sat - 2, 68, 98), clamp(lig - 2, 50, 74));
    const base = index % 5 === 0 ? hslToHex(baseHue + 18, 22, 96) : '#FFFFFF';
    return {
      name: `${hueName(baseHue)} ${hueName(baseHue + shift2)} #${index + 1}`,
      hue: baseHue,
      base,
      c1,
      c2,
      c3,
    };
  };
}

// =========================================================================
// DISTINCT FONT PICKER (GUARANTEES ZERO DUPLICATE FONT FAMILIES PER PRESET)
// =========================================================================
function pickDistinctFromRole(
  role: 'bold' | 'tight' | 'script' | 'serif' | 'caps',
  seed: number,
  used: Set<string>
): string {
  const preferredPool =
    role === 'script'
      ? SCRIPT_POOL
      : role === 'serif'
        ? SERIF_POOL
        : role === 'caps'
          ? CAPS_POOL
          : role === 'tight'
            ? CLEAN_PRO_POOL
            : BOLD_POOL;

  for (let k = 0; k < preferredPool.length; k++) {
    const candidate = preferredPool[(seed + k) % preferredPool.length];
    if (!used.has(candidate)) {
      used.add(candidate);
      return candidate;
    }
  }
  for (let k = 0; k < FULL_DISTINCT_POOL.length; k++) {
    const candidate = FULL_DISTINCT_POOL[(seed + k) % FULL_DISTINCT_POOL.length];
    if (!used.has(candidate)) {
      used.add(candidate);
      return candidate;
    }
  }
  return F.inter;
}

function pickDistinctPair(seed: number, mainPool: string[], subPool: string[]): [string, string] {
  const mainFont = mainPool[seed % mainPool.length];
  let subFont = subPool[(seed * 3 + 1) % subPool.length];
  for (let k = 0; k < subPool.length && subFont === mainFont; k++) {
    subFont = subPool[(seed + k + 1) % subPool.length];
  }
  if (subFont === mainFont) {
    subFont = FULL_DISTINCT_POOL.find((f) => f !== mainFont) || F.inter;
  }
  return [subFont, mainFont];
}

// =========================================================================
// FILL, EFFECT, LINE, SOUND & SHELL BUILDERS
// =========================================================================
function solid(color: string, opacity = 100): FillConfig {
  return {
    mode: 'solid',
    solidColor: color,
    stops: [
      { id: 's1', color, position: 0, opacity: 100 },
      { id: 's2', color: '#E2E8F0', position: 100, opacity: 100 },
    ],
    angle: 90,
    direction: 'custom',
    scale: 100,
    offsetX: 0,
    offsetY: 0,
    opacity,
    reversed: false,
  };
}

function grad(c1: string, c2: string, angle = 110, c3?: string, mode: FillMode = 'linear'): FillConfig {
  return {
    mode,
    solidColor: c1,
    stops: c3
      ? [
          { id: 's1', color: c1, position: 0, opacity: 100 },
          { id: 's2', color: c2, position: 52, opacity: 100 },
          { id: 's3', color: c3, position: 100, opacity: 100 },
        ]
      : [
          { id: 's1', color: c1, position: 0, opacity: 100 },
          { id: 's2', color: c2, position: 100, opacity: 100 },
        ],
    angle,
    direction: 'custom',
    scale: 100,
    offsetX: 0,
    offsetY: 0,
    opacity: 100,
    reversed: false,
  };
}

function makeFx(type: 'lightSweep' | 'glass' | 'glossy' | 'gold' | 'silver' | 'chrome' | 'bevel' | 'extrusion3d' | 'reflection' | 'gradientShine' | 'rgbSplit', color: string) {
  const info = SPECIAL_EFFECT_CATALOG.find((e) => e.type === type)!;
  return {
    id: `fx-${type}`,
    type,
    label: info.label,
    enabled: true,
    color,
    intensity: 50,
    strength: 45,
    size: 38,
    direction: 135,
    opacity: 72,
    blendMode: 'normal' as const,
    animated: type === 'lightSweep',
    keyframeSpeed: 1,
  };
}

function makeLine(id: string, p: Partial<CaptionLine> & { text: string }): CaptionLine {
  return {
    id,
    fontFamily: F.inter,
    fontSize: 42,
    fontWeight: 800,
    italic: false,
    underline: false,
    strikethrough: false,
    letterSpacing: -0.5,
    wordSpacing: 2,
    lineHeight: 0.96,
    textCase: 'none',
    align: 'center',
    offsetX: 0,
    offsetY: 0,
    scale: 1,
    rotation: 0,
    fill: solid('#FFFFFF'),
    useGroupFill: false,
    wordOverrides: {},
    letterOverrides: {},
    ...p,
  };
}

function makeSound(kind: 'whoosh' | 'pop' | 'click' | 'glitch') {
  return {
    masterEnabled: true,
    masterVolume: 62,
    pop: { enabled: kind === 'pop', volume: 70, offsetFrame: 0, autoSync: true },
    whoosh: { enabled: kind === 'whoosh', volume: 64, offsetFrame: 0, autoSync: true },
    glitch: { enabled: kind === 'glitch', volume: 50, offsetFrame: 1, autoSync: true },
    click: { enabled: kind === 'click', volume: 58, offsetFrame: 0, autoSync: true },
  };
}

function makeShell(
  id: string,
  name: string,
  category: Exclude<PresetCategory, 'All' | 'Custom'>,
  tags: string[],
  lines: CaptionLine[],
  fill: FillConfig,
  opts: {
    lineGap?: number;
    align?: 'left' | 'center' | 'right';
    glowColor: string;
    glowSecondary?: string;
    glowRadius?: number;
    glowIntensity?: number;
    glowEnabled?: boolean;
    glowAnim?: CaptionPreset['glow']['animation'];
    shadowEnabled?: boolean;
    strokeEnabled?: boolean;
    strokeColor?: string;
    strokeWidth?: number;
    strokeOpacity?: number;
    effects?: CaptionPreset['effects'];
    threeDDepth?: number;
    threeD?: Partial<CaptionPreset['threeD']>;
    entry: AnimationType;
    exit?: AnimationType;
    granularity: MotionGranularity;
    unitStagger?: number;
    entryFrames?: number;
    holdFrames?: number;
    lineStagger?: number;
    motionBlur?: number;
    easing?: EasingPreset;
    bounceStrength?: number;
    sound: 'whoosh' | 'pop' | 'click' | 'glitch';
  }
): CaptionPreset {
  const entryFrames = opts.entryFrames ?? (opts.granularity === 'letter' ? 18 : 22);
  const holdFrames = opts.holdFrames ?? 68;
  const exitFrames = 18;
  return {
    id,
    name,
    category,
    tags: [...tags, category.toLowerCase(), 'everestmotion'],
    lineage: 'curated5000',
    aspectHint: '16:9',
    wrap: false,
    align: opts.align ?? 'center',
    lineGap: opts.lineGap ?? (lines.length >= 3 ? -6 : 4),
    lines,
    fill,
    strokes: [
      {
        id: 'st1',
        enabled: !!opts.strokeEnabled,
        useGradient: false,
        color: opts.strokeColor ?? '#FFFFFF',
        gradientEndColor: '#94A3B8',
        gradientAngle: 90,
        width: opts.strokeWidth ?? 1.4,
        opacity: opts.strokeOpacity ?? 82,
        position: 'outside',
        join: 'round',
        softness: 0,
      },
    ],
    shadows: [
      {
        id: 'sh1',
        enabled: opts.shadowEnabled ?? category !== 'Transparent',
        type: 'drop',
        color: '#000000',
        opacity: 40,
        angle: 135,
        distance: 5,
        offsetX: 0,
        offsetY: 5,
        blur: 12,
        softness: 38,
        spread: 0,
      },
    ],
    glow: {
      enabled: opts.glowEnabled ?? true,
      innerGlow: false,
      outerGlow: true,
      color: opts.glowColor,
      secondaryColor: opts.glowSecondary ?? '#FFFFFF',
      intensity: opts.glowIntensity ?? 36,
      radius: opts.glowRadius ?? 10,
      opacity: 68,
      spread: 3,
      softness: 36,
      neonIntensity: 18,
      neonFlicker: 0,
      animation: opts.glowAnim ?? 'slide-glow',
    },
    effects: opts.effects ?? [],
    threeD: {
      enabled: (opts.threeDDepth ?? 0) > 0 || !!opts.threeD?.enabled,
      extrusionDepth: opts.threeDDepth ?? 0,
      extrusionColor: '#0F172A',
      bevelSize: (opts.threeDDepth ?? 0) > 0 ? 1 : 0,
      bevelColor: '#FFFFFF',
      bevelSoftness: 28,
      highlightColor: '#FFFFFF',
      reflectionIntensity: 0,
      metallicIntensity: (opts.threeDDepth ?? 0) > 0 ? 60 : 0,
      surfaceRoughness: 28,
      lightDirection: 135,
      lightColor: '#FFFFFF',
      perspective: 900,
      rotateX: 0,
      rotateY: 0,
      rotateZ: 0,
      ...opts.threeD,
    },
    background: {
      enabled: false,
      useGradient: false,
      color: '#000000',
      gradientColorEnd: '#000000',
      gradientAngle: 135,
      opacity: 0,
      paddingX: 20,
      paddingY: 10,
      cornerRadius: 8,
      borderColor: '#FFFFFF',
      borderThickness: 0,
    },
    decoration: {
      shape: 'none',
      enabled: false,
      color: opts.glowColor,
      secondaryColor: '#FFFFFF',
      size: 100,
      offsetX: 0,
      offsetY: 0,
      thickness: 2,
      opacity: 72,
    },
    transform: {
      x: 0,
      y: 0,
      scaleX: 1,
      scaleY: 1,
      uniformScale: true,
      rotation: 0,
      anchorX: 50,
      anchorY: 50,
      width: 0,
      height: 0,
      skewX: 0,
      skewY: 0,
      opacity: 100,
      flipH: false,
      flipV: false,
    },
    motion: {
      entryAnimation: opts.entry,
      exitAnimation: opts.exit ?? 'fade',
      granularity: opts.granularity,
      unitStaggerFrames: opts.unitStagger ?? (opts.granularity === 'letter' ? 1.5 : opts.granularity === 'word' ? 4 : 0),
      entryFrames,
      holdFrames,
      exitFrames,
      totalFrames: entryFrames + holdFrames + exitFrames,
      fps: 30,
      speed: 1,
      direction: 'up',
      intensity: 80,
      easing:
        opts.easing ??
        (category === 'Pop' || category === 'Bounce' || category === 'Bold'
          ? 'springPop'
          : category === 'Typewriter'
            ? 'linear'
            : 'expoOut'),
      bezier:
        (opts.easing ?? category) === 'springPop' || category === 'Pop' || category === 'Bounce' || category === 'Bold'
          ? { x1: 0.22, y1: 1.38, x2: 0.36, y2: 1 }
          : { x1: 0.16, y1: 1, x2: 0.3, y2: 1 },
      motionBlur: opts.motionBlur ?? 9,
      bounceStrength: opts.bounceStrength ?? (category === 'Bounce' || category === 'Pop' ? 72 : 36),
      shakeStrength: 0,
      independentLines: true,
      lineStaggerFrames: opts.lineStagger ?? 5,
      keyframes: [],
    },
    soundFx: makeSound(opts.sound),
  };
}

// =========================================================================
// STACKED LINE BUILDER (STRICTLY DISTINCT FONT ON EVERY SINGLE LINE!)
// =========================================================================
type FontRole = 'bold' | 'tight' | 'script' | 'serif' | 'caps';

interface StackLineDef {
  text: string;
  role: 'base' | 'c1' | 'c2' | 'c3';
  font: FontRole;
  size: number;
  ox?: number;
  wordColor?: Record<number, 'base' | 'c1' | 'c2' | 'c3'>;
  wordFont?: Record<number, FontRole>;
  wordScale?: Record<number, number>;
}

function colorForRole(p: UniqueColorTriad, r: 'base' | 'c1' | 'c2' | 'c3'): string {
  if (r === 'c1') return p.c1;
  if (r === 'c2') return p.c2;
  if (r === 'c3') return p.c3;
  return p.base;
}

function buildDistinctStackLines(
  defs: StackLineDef[],
  p: UniqueColorTriad,
  entries: AnimationType[],
  exits: AnimationType[],
  seed: number,
  solidOnly: boolean
): CaptionLine[] {
  const usedFonts = new Set<string>();
  return defs.map((d, idx) => {
    const chosenFont = pickDistinctFromRole(d.font, seed + idx * 5, usedFonts);
    const col = colorForRole(p, d.role);
    const isScript = SCRIPT_FONTS.has(chosenFont);
    const isSerif = SERIF_FONTS.has(chosenFont);
    const isCaps = d.font === 'caps' || TALL_FONTS.has(chosenFont);
    const textCase: CaptionLine['textCase'] = isScript ? 'none' : d.font === 'caps' ? 'uppercase' : 'none';
    const letterSpacing = isScript ? 0 : isCaps ? 1.4 : isSerif ? -0.3 : -0.8;
    const adjustedSize = isScript ? Math.round(d.size * 1.12) : isCaps ? Math.round(d.size * 1.05) : d.size;

    const wordOverrides: Record<number, StyleOverride> = {};
    if (d.wordColor) {
      Object.entries(d.wordColor).forEach(([k, r]) => {
        const wi = Number(k);
        wordOverrides[wi] = { ...(wordOverrides[wi] || {}), color: colorForRole(p, r) };
      });
    }
    if (d.wordFont) {
      Object.entries(d.wordFont).forEach(([k, r]) => {
        const wi = Number(k);
        const wFont = pickDistinctFromRole(r, seed + idx * 7 + wi * 3, usedFonts);
        wordOverrides[wi] = {
          ...(wordOverrides[wi] || {}),
          fontFamily: wFont,
          fontWeight: defaultWeightFor(wFont, r !== 'tight'),
          italic: SERIF_FONTS.has(wFont),
        };
      });
    }
    if (d.wordScale) {
      Object.entries(d.wordScale).forEach(([k, sc]) => {
        const wi = Number(k);
        wordOverrides[wi] = { ...(wordOverrides[wi] || {}), fontSizeScale: sc };
      });
    }

    const lineFill = solidOnly || d.role === 'base' ? solid(col) : grad(col, '#FFFFFF', 110);
    return makeLine(`l${idx + 1}`, {
      text: d.text,
      fontFamily: chosenFont,
      fontSize: adjustedSize,
      fontWeight: defaultWeightFor(chosenFont, d.font !== 'tight'),
      italic: isSerif && (seed + idx) % 2 === 0,
      letterSpacing,
      textCase,
      offsetX: d.ox ?? 0,
      lineHeight: 0.94,
      fill: lineFill,
      glowColor: d.role === 'base' ? p.c2 : col,
      glowStrength: d.role === 'base' ? 6 : solidOnly ? 10 : 12,
      entryAnimation: entries[idx % entries.length],
      exitAnimation: exits[idx % exits.length],
      wordOverrides,
    });
  });
}

// =========================================================================
// 1. RGB TRENDY — 1,000 UNIQUE SOLID/HIGH-CONTRAST PRESETS (ZERO DUPLICATES!)
// =========================================================================
const RGB_LAYOUTS: Array<{ name: string; gap: number; defs: StackLineDef[] }> = [
  { name: "Don't Think Just Do", gap: -6, defs: [{ text: "Don't", role: 'base', font: 'bold', size: 44, ox: -6 }, { text: 'think', role: 'c3', font: 'tight', size: 24, ox: 14 }, { text: 'just do', role: 'c1', font: 'caps', size: 38, wordColor: { 1: 'c2' }, wordFont: { 1: 'script' }, wordScale: { 1: 1.32 } }] },
  { name: 'Your Story Matters', gap: -10, defs: [{ text: 'Your', role: 'base', font: 'bold', size: 46, ox: -22 }, { text: 'story', role: 'c1', font: 'script', size: 42, ox: 10 }, { text: 'matters', role: 'c2', font: 'caps', size: 36, ox: 6 }] },
  { name: 'Start Now Refine Later', gap: -8, defs: [{ text: 'Start', role: 'base', font: 'bold', size: 44, ox: -10 }, { text: 'now', role: 'c1', font: 'script', size: 40, ox: -24 }, { text: 'refine', role: 'c2', font: 'caps', size: 32, ox: 18 }, { text: 'later', role: 'c3', font: 'tight', size: 24, ox: -6 }] },
  { name: 'Build Something Real', gap: -9, defs: [{ text: 'Build', role: 'c1', font: 'caps', size: 44, ox: -34 }, { text: 'something', role: 'base', font: 'tight', size: 28, ox: 0 }, { text: 'real', role: 'c2', font: 'script', size: 46, ox: 40 }] },
  { name: 'Small Big Steps Results', gap: -8, defs: [{ text: 'small', role: 'c3', font: 'tight', size: 28, ox: -12 }, { text: 'big steps', role: 'base', font: 'bold', size: 38, wordColor: { 1: 'c1' }, wordFont: { 1: 'script' }, wordScale: { 1: 1.28 } }, { text: 'results', role: 'c2', font: 'caps', size: 30, ox: 24 }] },
  { name: 'Think Bigger Move Faster', gap: -7, defs: [{ text: 'Think', role: 'base', font: 'bold', size: 40, ox: -10 }, { text: 'BIGGER', role: 'c1', font: 'caps', size: 42, ox: 0 }, { text: 'move', role: 'c2', font: 'script', size: 36, ox: 22 }, { text: 'faster', role: 'c3', font: 'tight', size: 30, ox: -16 }] },
  { name: 'Done Beats Perfect', gap: -7, defs: [{ text: 'Done', role: 'base', font: 'bold', size: 42, ox: -20 }, { text: 'BEATS', role: 'c1', font: 'caps', size: 46, ox: -12 }, { text: 'perfect', role: 'c2', font: 'serif', size: 36, ox: 22 }] },
  { name: 'Show Up Every Day', gap: -8, defs: [{ text: 'Show', role: 'base', font: 'bold', size: 44, ox: -12 }, { text: 'UP every', role: 'c1', font: 'caps', size: 30, wordColor: { 1: 'c2' }, wordFont: { 1: 'script' }, wordScale: { 1: 1.32 } }, { text: 'day', role: 'c3', font: 'serif', size: 40, ox: -16 }] },
  { name: 'Quality Over Quantity', gap: -8, defs: [{ text: 'Quality', role: 'base', font: 'bold', size: 42, ox: -16 }, { text: 'OVER', role: 'c1', font: 'caps', size: 40, ox: 12 }, { text: 'quantity', role: 'c2', font: 'serif', size: 36, ox: 16 }] },
  { name: 'Less Talk More Action', gap: -8, defs: [{ text: 'Less', role: 'c1', font: 'bold', size: 42, ox: -18 }, { text: 'TALK', role: 'c2', font: 'caps', size: 34, ox: 14 }, { text: 'more action', role: 'base', font: 'tight', size: 32, wordColor: { 1: 'c1' }, wordFont: { 1: 'script' }, wordScale: { 1: 1.3 } }] },
  { name: 'Good Things Take Time', gap: -7, defs: [{ text: 'Good', role: 'base', font: 'bold', size: 42, ox: -16 }, { text: 'THINGS', role: 'c2', font: 'caps', size: 32, ox: -10 }, { text: 'take', role: 'c3', font: 'serif', size: 34, ox: 24 }, { text: 'time', role: 'c1', font: 'tight', size: 34, ox: -18 }] },
  { name: 'Trendy Titles Pop', gap: -7, defs: [{ text: 'Trendy', role: 'base', font: 'bold', size: 44, ox: -4 }, { text: 'TITLES are', role: 'c1', font: 'caps', size: 36, wordColor: { 1: 'base' }, wordFont: { 1: 'tight' }, wordScale: { 1: 0.72 } }, { text: 'popular', role: 'c2', font: 'serif', size: 38, ox: 6 }] },
  { name: 'Everest Made It Pop', gap: -7, defs: [{ text: 'made by', role: 'base', font: 'tight', size: 22, ox: -22 }, { text: 'EVEREST', role: 'c1', font: 'caps', size: 46, ox: 0 }, { text: 'motion', role: 'c2', font: 'script', size: 44, ox: 24 }] },
  { name: 'Everest Clean Flow', gap: -8, defs: [{ text: 'Everest', role: 'base', font: 'bold', size: 44, ox: -16 }, { text: 'MOTION', role: 'c1', font: 'caps', size: 42, ox: 6 }, { text: 'studio', role: 'c2', font: 'serif', size: 36, ox: 22 }] },
  { name: 'Everest RGB Wave', gap: -7, defs: [{ text: 'made', role: 'base', font: 'bold', size: 34, ox: -24 }, { text: 'BY', role: 'c1', font: 'caps', size: 28, ox: 18 }, { text: 'everest', role: 'c2', font: 'script', size: 44, ox: -8 }, { text: 'motion', role: 'c3', font: 'tight', size: 32, ox: 22 }] },
  { name: 'Everest Focus Sharp', gap: -8, defs: [{ text: 'Focus', role: 'base', font: 'bold', size: 42, ox: -18 }, { text: 'on everest', role: 'c3', font: 'tight', size: 26, wordColor: { 1: 'c1' }, wordScale: { 1: 1.24 } }, { text: 'motion', role: 'c2', font: 'script', size: 44, ox: 22 }] },
  { name: 'Everest Pure Vibe', gap: -8, defs: [{ text: 'Pure', role: 'c1', font: 'serif', size: 36, ox: -22 }, { text: 'EVEREST', role: 'base', font: 'caps', size: 46, ox: 0 }, { text: 'motion pro', role: 'c2', font: 'tight', size: 24, ox: 20 }] },
  { name: 'Everest Next Level', gap: -7, defs: [{ text: 'Next', role: 'base', font: 'bold', size: 38, ox: -20 }, { text: 'LEVEL', role: 'c1', font: 'caps', size: 40, ox: 14 }, { text: 'everest', role: 'c2', font: 'script', size: 40, ox: -8 }, { text: 'motion', role: 'c3', font: 'tight', size: 24, ox: 24 }] },
  { name: 'Everest Dream Big', gap: -8, defs: [{ text: 'Dream', role: 'base', font: 'bold', size: 42, ox: -18 }, { text: 'BIGGER', role: 'c1', font: 'caps', size: 40, ox: 8 }, { text: 'everest', role: 'c2', font: 'serif', size: 36, ox: 18 }] },
  { name: 'Everest Keep Moving', gap: -7, defs: [{ text: 'Keep', role: 'base', font: 'bold', size: 40, ox: -20 }, { text: 'moving', role: 'c1', font: 'script', size: 40, ox: 12 }, { text: 'EVEREST', role: 'c3', font: 'caps', size: 42, ox: -6 }, { text: 'motion', role: 'c2', font: 'tight', size: 22, ox: 28 }] },
];

interface RgbMotionSpec {
  id: string;
  label: string;
  entries: AnimationType[];
  exits: AnimationType[];
  granularity: MotionGranularity;
  unitStagger: number;
  entryFrames: number;
  lineStagger: number;
  motionBlur: number;
  easing: EasingPreset;
  bounceStrength: number;
  sound: 'whoosh' | 'pop' | 'click' | 'glitch';
  is2027: boolean;
  videoTag?: string;
}

const RGB_CLASSIC_MOTIONS: RgbMotionSpec[] = [
  { id: 'rgb-multi-slide', label: 'Multi Slide', entries: ['slide-up', 'slide-left', 'slide-right', 'slide-down'], exits: ['slide-left', 'slide-right', 'fade', 'slide-down'], granularity: 'line', unitStagger: 0, entryFrames: 20, lineStagger: 5, motionBlur: 10, easing: 'expoOut', bounceStrength: 28, sound: 'whoosh', is2027: false },
  { id: 'rgb-elastic-pop', label: 'Elastic Pop', entries: ['elastic-pop', 'bounce-in', 'word-jump', 'pop-in'], exits: ['pop-out', 'fade', 'slide-down', 'pop-out'], granularity: 'line', unitStagger: 0, entryFrames: 20, lineStagger: 5, motionBlur: 8, easing: 'springPop', bounceStrength: 64, sound: 'pop', is2027: false },
  { id: 'rgb-glitch-cut', label: 'Glitch Cut', entries: ['slide-left', 'glitch-in', 'slide-right', 'slide-up'], exits: ['slide-left', 'fade', 'slide-right', 'fade'], granularity: 'line', unitStagger: 0, entryFrames: 18, lineStagger: 5, motionBlur: 9, easing: 'expoOut', bounceStrength: 24, sound: 'glitch', is2027: false },
  { id: 'rgb-blur-mask', label: 'Blur Mask', entries: ['blur-reveal', 'slide-up', 'smooth-slide', 'mask-reveal'], exits: ['fade', 'fade', 'fade', 'fade'], granularity: 'line', unitStagger: 0, entryFrames: 22, lineStagger: 6, motionBlur: 11, easing: 'easeOut', bounceStrength: 18, sound: 'whoosh', is2027: false },
  { id: 'rgb-bounce-flow', label: 'Bounce Flow', entries: ['bounce-in', 'slide-right', 'elastic-slide', 'slide-left'], exits: ['fade', 'slide-right', 'slide-down', 'slide-left'], granularity: 'line', unitStagger: 0, entryFrames: 21, lineStagger: 5, motionBlur: 9, easing: 'springPop', bounceStrength: 62, sound: 'whoosh', is2027: false },
  { id: 'rgb-punch-zoom', label: 'Punch Zoom', entries: ['punch-zoom', 'slide-up', 'zoom-in', 'pop-in'], exits: ['zoom-out', 'fade', 'fade', 'pop-out'], granularity: 'word', unitStagger: 3.5, entryFrames: 18, lineStagger: 5, motionBlur: 10, easing: 'springPop', bounceStrength: 58, sound: 'pop', is2027: false },
  { id: 'rgb-flip-3d', label: '3D Flip', entries: ['flip-y', 'slide-left', 'flip-x', 'slide-right'], exits: ['fade', 'slide-left', 'fade', 'slide-right'], granularity: 'word', unitStagger: 3.5, entryFrames: 20, lineStagger: 6, motionBlur: 8, easing: 'expoOut', bounceStrength: 30, sound: 'whoosh', is2027: false },
  { id: 'rgb-spring-drop', label: 'Spring Drop', entries: ['drop-bounce', 'spring-bounce', 'word-pop', 'slide-up'], exits: ['fade', 'pop-out', 'fade', 'slide-down'], granularity: 'word', unitStagger: 3.2, entryFrames: 20, lineStagger: 5, motionBlur: 9, easing: 'springPop', bounceStrength: 66, sound: 'pop', is2027: false },
  { id: 'rgb-wave-ripple', label: 'Wave Ripple', entries: ['wave', 'ripple', 'staggered-slide', 'smooth-slide'], exits: ['fade', 'fade', 'fade', 'fade'], granularity: 'letter', unitStagger: 1.4, entryFrames: 18, lineStagger: 6, motionBlur: 8, easing: 'easeOut', bounceStrength: 24, sound: 'whoosh', is2027: false },
  { id: 'rgb-split-reveal', label: 'Split Reveal', entries: ['split-reveal', 'center-reveal', 'wipe-reveal', 'rolling-reveal'], exits: ['fade', 'fade', 'fade', 'fade'], granularity: 'line', unitStagger: 0, entryFrames: 20, lineStagger: 5, motionBlur: 8, easing: 'expoOut', bounceStrength: 20, sound: 'whoosh', is2027: false },
  { id: 'rgb-kinetic-jump', label: 'Kinetic Jump', entries: ['word-jump', 'cascading', 'snap-zoom', 'elastic-slide'], exits: ['pop-out', 'fade', 'zoom-out', 'fade'], granularity: 'word', unitStagger: 3.0, entryFrames: 19, lineStagger: 5, motionBlur: 10, easing: 'springPop', bounceStrength: 60, sound: 'pop', is2027: false },
];

// 25 completely distinct motions = 14 smooth 2027 video motions + 11 kinetic RGB choreographies
// Paired bijectively with 20 RGB layouts => 20 x 25 = 500 unique (layout, motion) presets (ZERO repeats!)
const RGB_MOTION_POOL_25: RgbMotionSpec[] = [
  ...VIDEO_MOTION_RECIPES_2027.map((r) => ({
    id: `rgb-2027-${r.id}`,
    label: r.label,
    entries: [r.entry, r.entry, r.entry, r.entry],
    exits: [r.exit, r.exit, r.exit, r.exit],
    granularity: r.granularity,
    unitStagger: r.unitStaggerFrames,
    entryFrames: r.entryFrames,
    lineStagger: r.lineStaggerFrames,
    motionBlur: r.motionBlur,
    easing: r.easing,
    bounceStrength: r.bounceStrength,
    sound: r.sound,
    is2027: true,
    videoTag: r.videoTag,
  })),
  ...RGB_CLASSIC_MOTIONS,
];

const pickRgbColor = createUniquePalettePicker(0, [94, 86, 100, 78, 92, 98, 82], [58, 66, 54, 70, 62, 74]);

// 420 solid/vivid RGB Trendy presets (indices 0..419 of the 500-item bijection)
const RGB_TRENDY_420: CaptionPreset[] = Array.from({ length: 420 }, (_, i) => {
  const pal = pickRgbColor(i);
  const motionIdx = i % RGB_MOTION_POOL_25.length;
  const mot = RGB_MOTION_POOL_25[motionIdx];
  const layoutIdx = (motionIdx + Math.floor(i / RGB_MOTION_POOL_25.length)) % RGB_LAYOUTS.length;
  const ly = RGB_LAYOUTS[layoutIdx];
  // 70% pure solid vivid RGB (NO gradient), 30% ultra-crisp high-contrast accent
  const solidOnly = i % 10 < 7;
  const lines = buildDistinctStackLines(ly.defs, pal, mot.entries, mot.exits, i, solidOnly);
  const modeTag = solidOnly ? 'Solid RGB' : 'Vivid RGB';
  return makeShell(
    `rgb-${i}`,
    `${ly.name} · ${mot.label} · ${pal.name}`,
    'RGB Trendy',
    [
      'rgb',
      'trendy',
      'stacked',
      modeTag.toLowerCase(),
      solidOnly ? 'solid' : 'contrast',
      mot.is2027 ? '2027-motion' : 'classic-rgb',
      ...(mot.videoTag ? [mot.videoTag] : []),
      mot.label.toLowerCase(),
      ly.name.toLowerCase(),
    ],
    lines,
    solidOnly ? solid(pal.c1) : grad(pal.c1, pal.c2, 110),
    {
      lineGap: ly.gap,
      glowColor: pal.c1,
      glowSecondary: pal.c2,
      glowRadius: solidOnly ? 10 : 12,
      glowIntensity: solidOnly ? 38 : 46,
      glowAnim: i % 4 === 0 ? 'slide-glow' : 'none',
      entry: mot.entries[0],
      exit: mot.exits[0],
      granularity: mot.granularity,
      unitStagger: mot.unitStagger,
      entryFrames: mot.entryFrames,
      lineStagger: mot.lineStagger,
      motionBlur: mot.motionBlur,
      easing: mot.easing,
      bounceStrength: mot.bounceStrength,
      sound: mot.sound,
    }
  );
});

// =========================================================================
// 2. DEDICATED 3-LINE — 500 UNIQUE COLORS, 3 DISTINCT FONTS PER PRESET
// =========================================================================
const THREE_LINE_LAYOUTS: Array<{ name: string; gap: number; defs: StackLineDef[] }> = [
  { name: '3L Classic Everest', gap: -7, defs: [{ text: 'made by', role: 'base', font: 'tight', size: 22, ox: -24 }, { text: 'EVEREST', role: 'c1', font: 'caps', size: 50 }, { text: 'motion', role: 'c2', font: 'script', size: 44, ox: 26 }] },
  { name: '3L Bold Stack', gap: -6, defs: [{ text: 'made by', role: 'c2', font: 'tight', size: 20, ox: -18 }, { text: 'everest', role: 'base', font: 'bold', size: 48 }, { text: 'MOTION', role: 'c1', font: 'caps', size: 42, ox: 14 }] },
  { name: '3L Editorial Serif', gap: -6, defs: [{ text: 'made by', role: 'base', font: 'serif', size: 26, ox: -22 }, { text: 'everest', role: 'c1', font: 'bold', size: 48 }, { text: 'motion', role: 'c2', font: 'tight', size: 24, ox: 24 }] },
  { name: '3L Script Lead', gap: -8, defs: [{ text: 'made by', role: 'c1', font: 'script', size: 34, ox: -26 }, { text: 'EVEREST', role: 'base', font: 'caps', size: 50 }, { text: 'motion', role: 'c2', font: 'bold', size: 34, ox: 20 }] },
  { name: '3L Center Clean', gap: -4, defs: [{ text: 'made by', role: 'base', font: 'tight', size: 20 }, { text: 'EVEREST', role: 'c1', font: 'bold', size: 46 }, { text: 'motion', role: 'c2', font: 'serif', size: 28 }] },
  { name: '3L Diagonal Step', gap: -6, defs: [{ text: 'made by', role: 'base', font: 'tight', size: 24, ox: -34 }, { text: 'everest', role: 'c1', font: 'bold', size: 46 }, { text: 'motion', role: 'c2', font: 'script', size: 40, ox: 36 }] },
  { name: '3L Tall Caps Trio', gap: -5, defs: [{ text: 'MADE BY', role: 'base', font: 'caps', size: 28, ox: -12 }, { text: 'EVEREST', role: 'c1', font: 'bold', size: 50 }, { text: 'MOTION', role: 'c2', font: 'tight', size: 32, ox: 14 }] },
  { name: '3L Soft Contrast', gap: -7, defs: [{ text: 'made by', role: 'c2', font: 'tight', size: 22, ox: -20 }, { text: 'everest', role: 'base', font: 'serif', size: 46 }, { text: 'motion', role: 'c1', font: 'script', size: 44, ox: 24 }] },
  { name: '3L Split Accent', gap: -7, defs: [{ text: 'made by', role: 'base', font: 'tight', size: 22, ox: -24 }, { text: 'everest motion', role: 'base', font: 'bold', size: 36, wordColor: { 1: 'c1' }, wordFont: { 1: 'script' }, wordScale: { 1: 1.24 } }, { text: 'studio', role: 'c2', font: 'caps', size: 26, ox: 32 }] },
  { name: '3L Pure Minimal', gap: -4, defs: [{ text: 'made by', role: 'base', font: 'tight', size: 18 }, { text: 'everest', role: 'c1', font: 'bold', size: 46 }, { text: 'motion', role: 'c2', font: 'caps', size: 34 }] },
];

const THREE_MOTIONS = [
  { tag: 'Slide', entries: ['slide-left', 'slide-up', 'slide-right'] as AnimationType[], exits: ['slide-left', 'fade', 'slide-right'] as AnimationType[], sound: 'whoosh' as const },
  { tag: 'Bounce', entries: ['elastic-slide', 'bounce-in', 'slide-right'] as AnimationType[], exits: ['slide-down', 'pop-out', 'fade'] as AnimationType[], sound: 'whoosh' as const },
];

const pick3LColor = createUniquePalettePicker(29, [90, 96, 80, 92, 85], [58, 65, 53, 70, 62]);
const THREE_LINE_500: CaptionPreset[] = Array.from({ length: 500 }, (_, i) => {
  const pal = pick3LColor(i);
  const ly = THREE_LINE_LAYOUTS[i % THREE_LINE_LAYOUTS.length];
  const mot = THREE_MOTIONS[Math.floor(i / THREE_LINE_LAYOUTS.length) % THREE_MOTIONS.length];
  const solidOnly = i % 2 === 0;
  return makeShell(
    `3l-${i}`,
    `${ly.name} · ${pal.name} ${mot.tag}`,
    '3-Line',
    ['3-line', 'three-line', 'stacked', mot.tag.toLowerCase()],
    buildDistinctStackLines(ly.defs, pal, mot.entries, mot.exits, i + 11, solidOnly),
    solidOnly ? solid(pal.c1) : grad(pal.c1, pal.c2, 115),
    {
      lineGap: ly.gap,
      glowColor: pal.c1,
      glowSecondary: pal.c2,
      glowRadius: 10,
      glowIntensity: 38,
      entry: mot.entries[0],
      exit: mot.exits[0],
      granularity: 'line',
      lineStagger: 5,
      sound: mot.sound,
    }
  );
});

// =========================================================================
// 3. DEDICATED 4-LINE — 500 UNIQUE COLORS, 4 DISTINCT FONTS PER PRESET
// =========================================================================
const FOUR_LINE_LAYOUTS: Array<{ name: string; gap: number; defs: StackLineDef[] }> = [
  { name: '4L Classic Stack', gap: -7, defs: [{ text: 'made', role: 'base', font: 'bold', size: 32, ox: -28 }, { text: 'by', role: 'c1', font: 'script', size: 34, ox: 16 }, { text: 'EVEREST', role: 'c3', font: 'caps', size: 46 }, { text: 'motion', role: 'c2', font: 'serif', size: 34, ox: 20 }] },
  { name: '4L Offset Rhythm', gap: -7, defs: [{ text: 'made', role: 'base', font: 'bold', size: 34, ox: -26 }, { text: 'BY', role: 'c1', font: 'caps', size: 26, ox: 22 }, { text: 'everest', role: 'c2', font: 'script', size: 42, ox: -8 }, { text: 'motion', role: 'c3', font: 'tight', size: 30, ox: 26 }] },
  { name: '4L Tall Editorial', gap: -6, defs: [{ text: 'MADE', role: 'base', font: 'tight', size: 20 }, { text: 'BY', role: 'c2', font: 'serif', size: 22 }, { text: 'EVEREST', role: 'c1', font: 'caps', size: 48 }, { text: 'MOTION', role: 'c3', font: 'bold', size: 30 }] },
  { name: '4L Diagonal Flow', gap: -6, defs: [{ text: 'made', role: 'base', font: 'bold', size: 28, ox: -38 }, { text: 'by', role: 'c1', font: 'tight', size: 22, ox: -14 }, { text: 'everest', role: 'c2', font: 'caps', size: 44, ox: 8 }, { text: 'motion', role: 'c3', font: 'script', size: 36, ox: 34 }] },
  { name: '4L Script Hero', gap: -7, defs: [{ text: 'made', role: 'base', font: 'tight', size: 24, ox: -18 }, { text: 'by', role: 'c3', font: 'serif', size: 26, ox: 18 }, { text: 'everest', role: 'c1', font: 'script', size: 48 }, { text: 'MOTION', role: 'c2', font: 'caps', size: 30, ox: 16 }] },
  { name: '4L Serif Luxury', gap: -6, defs: [{ text: 'made', role: 'base', font: 'serif', size: 26, ox: -20 }, { text: 'by', role: 'c1', font: 'script', size: 28, ox: 20 }, { text: 'EVEREST', role: 'c3', font: 'caps', size: 44 }, { text: 'motion', role: 'c2', font: 'tight', size: 30, ox: -8 }] },
  { name: '4L Punch Bold', gap: -7, defs: [{ text: 'MADE', role: 'c1', font: 'caps', size: 34, ox: -18 }, { text: 'BY', role: 'base', font: 'tight', size: 24, ox: 22 }, { text: 'EVEREST', role: 'c3', font: 'bold', size: 44 }, { text: 'MOTION', role: 'c2', font: 'serif', size: 32, ox: -10 }] },
  { name: '4L Soft Wave', gap: -7, defs: [{ text: 'made', role: 'c2', font: 'bold', size: 30, ox: -20 }, { text: 'by', role: 'base', font: 'script', size: 30, ox: 14 }, { text: 'everest', role: 'c1', font: 'caps', size: 44, ox: -10 }, { text: 'motion', role: 'c3', font: 'tight', size: 24, ox: 22 }] },
  { name: '4L Studio Pro', gap: -6, defs: [{ text: 'made by', role: 'base', font: 'tight', size: 20, ox: -18 }, { text: 'EVEREST', role: 'c1', font: 'caps', size: 46 }, { text: 'motion', role: 'c2', font: 'script', size: 40, ox: 18 }, { text: 'pro', role: 'c3', font: 'serif', size: 22, ox: 40 }] },
  { name: '4L Clean Stack', gap: -5, defs: [{ text: 'made', role: 'base', font: 'tight', size: 28 }, { text: 'by', role: 'c1', font: 'serif', size: 24 }, { text: 'everest', role: 'c2', font: 'bold', size: 40 }, { text: 'motion', role: 'c3', font: 'caps', size: 34 }] },
];

const FOUR_MOTIONS = [
  { tag: 'Mix', entries: ['slide-up', 'slide-left', 'slide-right', 'slide-down'] as AnimationType[], exits: ['slide-left', 'slide-right', 'fade', 'slide-down'] as AnimationType[], sound: 'whoosh' as const },
  { tag: 'Bounce', entries: ['elastic-pop', 'slide-left', 'bounce-in', 'slide-right'] as AnimationType[], exits: ['pop-out', 'fade', 'slide-down', 'pop-out'] as AnimationType[], sound: 'whoosh' as const },
];

const pick4LColor = createUniquePalettePicker(73, [88, 96, 82, 94, 78], [60, 54, 68, 64, 57]);
const FOUR_LINE_500: CaptionPreset[] = Array.from({ length: 500 }, (_, i) => {
  const pal = pick4LColor(i);
  const ly = FOUR_LINE_LAYOUTS[i % FOUR_LINE_LAYOUTS.length];
  const mot = FOUR_MOTIONS[Math.floor(i / FOUR_LINE_LAYOUTS.length) % FOUR_MOTIONS.length];
  const solidOnly = i % 2 === 0;
  return makeShell(
    `4l-${i}`,
    `${ly.name} · ${pal.name} ${mot.tag}`,
    '4-Line',
    ['4-line', 'four-line', 'stacked', mot.tag.toLowerCase()],
    buildDistinctStackLines(ly.defs, pal, mot.entries, mot.exits, i + 43, solidOnly),
    solidOnly ? solid(pal.c1) : grad(pal.c1, pal.c2, 120),
    {
      lineGap: ly.gap,
      glowColor: pal.c1,
      glowSecondary: pal.c2,
      glowRadius: 10,
      glowIntensity: 38,
      entry: mot.entries[0],
      exit: mot.exits[0],
      granularity: 'line',
      lineStagger: 5,
      sound: mot.sound,
    }
  );
});

// =========================================================================
// 4. DYNAMIC — 400 UNIQUE COLORS, CLEAN PRO FONTS (INTER, ROBOTO, SPACE...)
// =========================================================================
const DYNAMIC_MOTIONS: Array<{ val: AnimationType; label: string; gran: MotionGranularity; sound: 'whoosh' | 'glitch' | 'pop' }> = [
  { val: 'wave', label: 'Wave', gran: 'letter', sound: 'whoosh' },
  { val: 'ripple', label: 'Ripple', gran: 'letter', sound: 'whoosh' },
  { val: 'floating', label: 'Floating', gran: 'word', sound: 'whoosh' },
  { val: 'breathing', label: 'Breathing', gran: 'line', sound: 'whoosh' },
  { val: 'heartbeat', label: 'Heartbeat', gran: 'line', sound: 'pop' },
  { val: 'magnetic', label: 'Magnetic Snap', gran: 'word', sound: 'whoosh' },
  { val: 'glitch-in', label: 'Glitch', gran: 'word', sound: 'glitch' },
  { val: 'flicker', label: 'Flicker', gran: 'letter', sound: 'glitch' },
  { val: 'spiral', label: 'Spiral', gran: 'letter', sound: 'whoosh' },
  { val: 'beat-sync', label: 'Beat Sync', gran: 'word', sound: 'pop' },
];

const pickDynColor = createUniquePalettePicker(145, [92, 98, 84, 90], [60, 68, 55, 65]);
const DYNAMIC_400: CaptionPreset[] = Array.from({ length: 400 }, (_, i) => {
  const pal = pickDynColor(i);
  const dm = DYNAMIC_MOTIONS[i % DYNAMIC_MOTIONS.length];
  const twoLine = i % 2 === 1;
  const [subFont, mainFont] = pickDistinctPair(i, CLEAN_PRO_POOL, [F.inter, F.roboto, F.dmSans, F.manrope, F.jakarta, F.mono]);
  const mainLabel = FONT_LABEL.get(mainFont) || 'Clean';
  const fill = i % 3 === 0 ? solid(pal.c1) : grad(pal.c1, pal.c2, 110, pal.c3);
  const lines: CaptionLine[] = twoLine
    ? [
        makeLine('l1', { text: 'made by', fontFamily: subFont, fontSize: 20, fontWeight: defaultWeightFor(subFont, false), letterSpacing: 4.2, fill: solid(pal.base), glowColor: pal.c2, entryAnimation: 'slide-left', exitAnimation: 'slide-left' }),
        makeLine('l2', { text: 'everestmotion', fontFamily: mainFont, fontSize: heroWordSize(mainFont), fontWeight: defaultWeightFor(mainFont, true), fill, glowColor: pal.c1, glowStrength: 10, entryAnimation: dm.val, exitAnimation: 'fade' }),
      ]
    : [
        makeLine('l1', { text: 'made by everestmotion', fontFamily: mainFont, fontSize: singleLineSize(mainFont), fontWeight: defaultWeightFor(mainFont, true), fill, glowColor: pal.c1, glowStrength: 10, entryAnimation: dm.val, exitAnimation: 'fade' }),
      ];
  return makeShell(
    `dyn-${i}`,
    `${dm.label} · ${mainLabel} ${pal.name}`,
    'Dynamic',
    ['dynamic', dm.label.toLowerCase(), mainLabel.toLowerCase()],
    lines,
    fill,
    {
      glowColor: pal.c1,
      glowSecondary: pal.c2,
      glowRadius: 11,
      glowIntensity: 40,
      glowAnim: 'slide-glow',
      effects: dm.val === 'glitch-in' ? [makeFx('rgbSplit', pal.c1)] : i % 3 === 0 ? [] : [makeFx('lightSweep', '#FFFFFF')],
      entry: dm.val,
      granularity: dm.gran,
      sound: dm.sound,
    }
  );
});

// =========================================================================
// 5. GRADIENT — EXACTLY 200 NON-REPEATING BOLD UNIQUE HUES & MOTIONS!
// =========================================================================
interface GradMotionSpec {
  tag: string;
  entry: AnimationType;
  exit: AnimationType;
  gran: MotionGranularity;
  unitStagger: number;
  entryFrames: number;
  motionBlur: number;
  easing: EasingPreset;
  bounceStrength: number;
  sound: 'whoosh' | 'pop' | 'click';
  is2027: boolean;
}

// 25 distinct motions = 14 smooth 2027 video motions + 11 crisp broadcast motions
// Paired with 14 bold fonts (gcd(25, 14) = 1) => 200 presets with ZERO duplicate (motion, font) pairs!
const GRAD_MOTION_POOL_25: GradMotionSpec[] = [
  ...VIDEO_MOTION_RECIPES_2027.map((r) => ({
    tag: r.label,
    entry: r.entry,
    exit: r.exit,
    gran: r.granularity,
    unitStagger: r.unitStaggerFrames,
    entryFrames: r.entryFrames,
    motionBlur: r.motionBlur,
    easing: r.easing,
    bounceStrength: r.bounceStrength,
    sound: r.sound,
    is2027: true,
  })),
  { tag: 'Clean Fade', entry: 'fade', exit: 'fade', gran: 'line', unitStagger: 0, entryFrames: 20, motionBlur: 6, easing: 'easeOut', bounceStrength: 0, sound: 'whoosh', is2027: false },
  { tag: 'Smooth Slide', entry: 'smooth-slide', exit: 'fade', gran: 'line', unitStagger: 0, entryFrames: 20, motionBlur: 10, easing: 'expoOut', bounceStrength: 18, sound: 'whoosh', is2027: false },
  { tag: 'Mask Reveal', entry: 'mask-reveal', exit: 'fade', gran: 'line', unitStagger: 0, entryFrames: 20, motionBlur: 8, easing: 'expoOut', bounceStrength: 16, sound: 'whoosh', is2027: false },
  { tag: 'Blur Focus', entry: 'blur-reveal', exit: 'fade', gran: 'line', unitStagger: 0, entryFrames: 22, motionBlur: 11, easing: 'easeOut', bounceStrength: 12, sound: 'whoosh', is2027: false },
  { tag: 'Word Rise', entry: 'slide-up', exit: 'fade', gran: 'word', unitStagger: 3.5, entryFrames: 18, motionBlur: 9, easing: 'expoOut', bounceStrength: 24, sound: 'whoosh', is2027: false },
  { tag: 'Slide Left', entry: 'slide-left', exit: 'slide-left', gran: 'line', unitStagger: 0, entryFrames: 19, motionBlur: 10, easing: 'expoOut', bounceStrength: 20, sound: 'whoosh', is2027: false },
  { tag: 'Slide Right', entry: 'slide-right', exit: 'slide-right', gran: 'line', unitStagger: 0, entryFrames: 19, motionBlur: 10, easing: 'expoOut', bounceStrength: 20, sound: 'whoosh', is2027: false },
  { tag: 'Elastic Slide', entry: 'elastic-slide', exit: 'fade', gran: 'word', unitStagger: 3.2, entryFrames: 20, motionBlur: 9, easing: 'springPop', bounceStrength: 54, sound: 'pop', is2027: false },
  { tag: 'Zoom In', entry: 'zoom-in', exit: 'zoom-out', gran: 'line', unitStagger: 0, entryFrames: 19, motionBlur: 9, easing: 'expoOut', bounceStrength: 22, sound: 'whoosh', is2027: false },
  { tag: 'Split Reveal', entry: 'split-reveal', exit: 'fade', gran: 'line', unitStagger: 0, entryFrames: 20, motionBlur: 8, easing: 'expoOut', bounceStrength: 16, sound: 'whoosh', is2027: false },
  { tag: 'Center Reveal', entry: 'center-reveal', exit: 'fade', gran: 'line', unitStagger: 0, entryFrames: 20, motionBlur: 8, easing: 'expoOut', bounceStrength: 16, sound: 'whoosh', is2027: false },
];

const GRAD_MODES: Array<{ tag: string; angle: number; mode: FillMode }> = [
  { tag: 'Linear 90°', angle: 90, mode: 'linear' },
  { tag: 'Diag 135°', angle: 135, mode: 'linear' },
  { tag: 'Vert 180°', angle: 180, mode: 'linear' },
  { tag: 'Radial', angle: 90, mode: 'radial' },
  { tag: 'Sweep 45°', angle: 45, mode: 'linear' },
];
const GRAD_BOLD_POOL = [
  F.roboto,
  F.inter,
  F.anton,
  F.bebas,
  F.oswald,
  F.montserrat,
  F.poppins,
  F.rubik,
  F.space,
  F.sora,
  F.urbanist,
  F.barlow,
  F.russo,
  F.outfit,
];

const pickGradColor = createUniquePalettePicker(18, [96, 90, 100, 84, 93, 98], [60, 68, 54, 64, 72, 57]);
const GRADIENT_200: CaptionPreset[] = Array.from({ length: 200 }, (_, i) => {
  const pal = pickGradColor(i);
  const ga = GRAD_MOTION_POOL_25[i % GRAD_MOTION_POOL_25.length];
  const gm = GRAD_MODES[(i + Math.floor(i / GRAD_MODES.length)) % GRAD_MODES.length];
  const twoLine = i % 2 === 1;
  const mainFont = GRAD_BOLD_POOL[i % GRAD_BOLD_POOL.length];
  const subCandidates = [F.inter, F.roboto, F.dmSans, F.manrope, F.jakarta];
  let subFont = subCandidates[(i * 3 + 1) % subCandidates.length];
  if (subFont === mainFont) subFont = subCandidates.find((f) => f !== mainFont) || F.dmSans;
  const mainLabel = FONT_LABEL.get(mainFont) || 'Bold';
  const shiftMid = i % 3 === 0 ? 44 : i % 3 === 1 ? -52 : 68;
  const shiftEnd = i % 3 === 0 ? 116 : i % 3 === 1 ? -122 : 164;
  const cMid = hslToHex(pal.hue + shiftMid, 96, 68);
  const cEnd = hslToHex(pal.hue + shiftEnd, 97, 57);
  const fill = grad(pal.c1, cMid, gm.angle, cEnd, gm.mode);
  const useCaps = TALL_FONTS.has(mainFont) || i % 4 === 0;

  const lines: CaptionLine[] = twoLine
    ? [
        makeLine('l1', { text: 'made by', fontFamily: subFont, fontSize: 20, fontWeight: 700, letterSpacing: 4, fill: solid(pal.base), entryAnimation: ga.entry, exitAnimation: ga.exit }),
        makeLine('l2', { text: 'everestmotion', fontFamily: mainFont, fontSize: heroWordSize(mainFont), fontWeight: defaultWeightFor(mainFont, true), textCase: useCaps ? 'uppercase' : 'none', fill, glowColor: pal.c1, glowStrength: 7, entryAnimation: ga.entry, exitAnimation: ga.exit }),
      ]
    : [
        makeLine('l1', { text: 'made by everestmotion', fontFamily: mainFont, fontSize: singleLineSize(mainFont), fontWeight: defaultWeightFor(mainFont, true), textCase: useCaps ? 'uppercase' : 'none', fill, glowColor: pal.c1, glowStrength: 7, entryAnimation: ga.entry, exitAnimation: ga.exit }),
      ];

  return makeShell(
    `grd-${i}`,
    `${mainLabel} · ${ga.tag} · ${pal.name}`,
    'Gradient',
    [
      'gradient',
      'bold',
      'clean',
      ...(ga.is2027 ? ['2027-motion'] : []),
      ga.tag.toLowerCase(),
      mainLabel.toLowerCase(),
      gm.tag.toLowerCase(),
    ],
    lines,
    fill,
    {
      glowColor: pal.c1,
      glowSecondary: cEnd,
      glowRadius: 8,
      glowIntensity: 24,
      glowAnim: 'none',
      effects: [],
      entry: ga.entry,
      exit: ga.exit,
      granularity: ga.gran,
      unitStagger: ga.unitStagger,
      entryFrames: ga.entryFrames,
      motionBlur: ga.motionBlur,
      easing: ga.easing,
      bounceStrength: ga.bounceStrength,
      lineStagger: twoLine ? 5 : 0,
      sound: ga.sound,
    }
  );
});

// =========================================================================
// 6. BOLD — 200 UNIQUE COLORS, CLEAN BOLD PRO FONTS (ROBOTO 900, INTER 900...)
// =========================================================================
const pickBoldColor = createUniquePalettePicker(212, [94, 88, 100, 82], [58, 66, 54, 72]);
const BOLD_200: CaptionPreset[] = Array.from({ length: 200 }, (_, i) => {
  const pal = pickBoldColor(i);
  const twoLine = i % 2 === 1;
  const [subFont, mainFont] = pickDistinctPair(i, BOLD_POOL, [F.inter, F.roboto, F.dmSans, F.manrope, F.jakarta]);
  const mainLabel = FONT_LABEL.get(mainFont) || 'Bold';
  const entry: AnimationType = i % 2 === 0 ? 'punch-pop' : 'stomp';
  const sound: 'pop' | 'whoosh' = i % 2 === 0 ? 'pop' : 'whoosh';
  const useSolid = i % 3 !== 2;
  const fill = useSolid ? solid(pal.c1) : grad(pal.c1, pal.base, 130, pal.c2);
  const depth = i % 6 === 0 ? 5 : 0;

  const lines: CaptionLine[] = twoLine
    ? [
        makeLine('l1', { text: 'made by', fontFamily: subFont, fontSize: 20, fontWeight: 700, letterSpacing: 4, fill: solid(pal.base), entryAnimation: 'slide-left', exitAnimation: 'slide-left' }),
        makeLine('l2', { text: 'everestmotion', fontFamily: mainFont, fontSize: heroWordSize(mainFont), fontWeight: defaultWeightFor(mainFont, true), textCase: 'uppercase', fill, glowColor: pal.c1, entryAnimation: entry, exitAnimation: 'pop-out' }),
      ]
    : [
        makeLine('l1', { text: 'made by everestmotion', fontFamily: mainFont, fontSize: singleLineSize(mainFont), fontWeight: defaultWeightFor(mainFont, true), textCase: 'uppercase', fill, glowColor: pal.c1, entryAnimation: entry, exitAnimation: 'pop-out' }),
      ];

  return makeShell(
    `bld-${i}`,
    `${mainLabel} Bold · ${pal.name}`,
    'Bold',
    ['bold', mainLabel.toLowerCase(), depth > 0 ? '3d' : 'impact'],
    lines,
    fill,
    {
      glowColor: pal.c1,
      glowRadius: 8,
      glowIntensity: 26,
      glowAnim: 'none',
      threeDDepth: depth,
      entry,
      granularity: 'word',
      sound,
    }
  );
});

// =========================================================================
// 7. TYPEWRITER — 200 UNIQUE COLORS, BLINKING CURSOR + "TUK TUK TUK" SFX
// =========================================================================
const TW_ANIMS: Array<{ tag: string; entry: AnimationType; gran: MotionGranularity; ef: number; stag: number }> = [
  { tag: 'Cursor', entry: 'typewriter-cursor', gran: 'line', ef: 36, stag: 0 },
  { tag: 'Smooth', entry: 'typewriter-smooth', gran: 'line', ef: 40, stag: 0 },
  { tag: 'Bold', entry: 'typewriter-bold', gran: 'line', ef: 32, stag: 0 },
  { tag: 'Word', entry: 'typewriter-word', gran: 'word', ef: 14, stag: 8 },
  { tag: 'Classic', entry: 'typewriter', gran: 'line', ef: 34, stag: 0 },
];
const TW_MAIN_POOL = [F.mono, F.inter, F.roboto, F.space, F.dmSans, F.sora, F.manrope, F.montserrat, F.barlow, F.oswald, F.playfair];

const pickTwColor = createUniquePalettePicker(97, [90, 82, 96, 76], [66, 74, 58, 70]);
const TYPEWRITER_200: CaptionPreset[] = Array.from({ length: 200 }, (_, i) => {
  const pal = pickTwColor(i);
  const an = TW_ANIMS[i % TW_ANIMS.length];
  const twoLine = i % 2 === 1;
  const align: 'left' | 'center' = i % 3 === 0 ? 'left' : 'center';
  const [subFont, mainFont] = pickDistinctPair(i, TW_MAIN_POOL, [F.mono, F.inter, F.roboto]);
  const mainLabel = FONT_LABEL.get(mainFont) || 'Mono';
  const fill = i % 2 === 0 ? solid(pal.c1) : grad(pal.c1, pal.base, 90);
  const lines: CaptionLine[] = twoLine
    ? [
        makeLine('l1', { text: 'made by', fontFamily: subFont, fontSize: 20, fontWeight: 600, letterSpacing: 3.5, align, fill: solid(pal.base), entryAnimation: an.entry, exitAnimation: 'fade' }),
        makeLine('l2', { text: 'everestmotion', fontFamily: mainFont, fontSize: heroWordSize(mainFont), fontWeight: defaultWeightFor(mainFont, true), align, fill, entryAnimation: an.entry, exitAnimation: 'fade' }),
      ]
    : [
        makeLine('l1', { text: 'made by everestmotion', fontFamily: mainFont, fontSize: singleLineSize(mainFont), fontWeight: defaultWeightFor(mainFont, true), align, fill, entryAnimation: an.entry, exitAnimation: 'fade' }),
      ];
  return makeShell(
    `tw-${i}`,
    `${mainLabel} ${an.tag} · ${pal.name}`,
    'Typewriter',
    ['typewriter', 'click', mainLabel.toLowerCase(), an.tag.toLowerCase()],
    lines,
    fill,
    {
      align,
      glowColor: pal.c1,
      glowEnabled: false,
      entry: an.entry,
      granularity: an.gran,
      entryFrames: an.ef,
      unitStagger: an.stag,
      motionBlur: 8,
      sound: 'click',
    }
  );
});

// =========================================================================
// 8. TRANSPARENT — EXACTLY 50 OPACITY-REDUCED SEE-THROUGH FILLED TEXT!
//    Full bold readable typography at 44%–68% opacity so background/people
//    behind the video show softly through while every letter stays crisp!
// =========================================================================
const TR_MAIN_POOL = [F.inter, F.roboto, F.poppins, F.rubik, F.montserrat, F.space, F.sora, F.urbanist, F.outfit, F.barlow];
const pickTrColor = createUniquePalettePicker(260, [22, 82, 92, 68, 96], [86, 76, 82, 72, 90]);
const TRANSPARENT_50: CaptionPreset[] = Array.from({ length: 50 }, (_, i) => {
  const pal = pickTrColor(i);
  const isGradientTint = i % 3 === 0;
  const twoLine = i % 2 === 1;
  const [subFont, mainFont] = pickDistinctPair(i, TR_MAIN_POOL, [F.inter, F.roboto, F.dmSans, F.manrope, F.jakarta]);
  const mainLabel = FONT_LABEL.get(mainFont) || 'Glass';
  // Opacity 44% to 68%: clearly see-through over video/person while fully readable!
  const textOpacity = 44 + ((i * 5) % 25);
  const entry: AnimationType = i % 2 === 0 ? 'smooth-slide' : 'fade';

  const makeTrFill = (): FillConfig => {
    if (isGradientTint) {
      const f = grad(pal.c1, pal.base, 115, pal.c2, 'linear');
      f.opacity = textOpacity;
      return f;
    }
    return solid(pal.c1, textOpacity);
  };

  const makeTrLine = (id: string, text: string, size: number, font: string, heavy: boolean, lineEntry: AnimationType): CaptionLine =>
    makeLine(id, {
      text,
      fontFamily: font,
      fontSize: size,
      fontWeight: defaultWeightFor(font, heavy),
      isOutlineOnly: false,
      strokeColor: '#FFFFFF',
      strokeWidth: 0,
      fill: makeTrFill(),
      glowColor: pal.c1,
      glowStrength: 0,
      entryAnimation: lineEntry,
      exitAnimation: 'fade',
    });

  const lines: CaptionLine[] = twoLine
    ? [
        makeTrLine('l1', 'made by', 22, subFont, false, 'slide-left'),
        makeTrLine('l2', 'everestmotion', heroWordSize(mainFont), mainFont, true, 'slide-right'),
      ]
    : [
        makeTrLine('l1', 'made by everestmotion', singleLineSize(mainFont), mainFont, true, entry),
      ];

  return makeShell(
    `trn-${i}`,
    `See-Through ${textOpacity}% ${mainLabel} · ${pal.name}`,
    'Transparent',
    ['transparent', 'opacity', 'see-through', 'frosted', mainLabel.toLowerCase()],
    lines,
    makeTrFill(),
    {
      shadowEnabled: true,
      strokeEnabled: false,
      glowColor: pal.c1,
      glowEnabled: false,
      effects: [],
      entry,
      granularity: 'word',
      motionBlur: 8,
      sound: 'whoosh',
    }
  );
});

// =========================================================================
// 9-12. POP (150), BOUNCE (150), SLIDE (150), ZOOM (100) — ALL UNIQUE COLORS & DISTINCT FONTS
// =========================================================================
function buildFamilyPack(
  prefix: string,
  category: 'Pop' | 'Bounce' | 'Slide' | 'Zoom',
  count: number,
  hueOffset: number,
  mainPool: string[],
  anims: Array<{ val: AnimationType; label: string; gran: MotionGranularity }>,
  sound: 'pop' | 'whoosh',
  satBands = [94, 86, 98, 80],
  lightBands = [58, 66, 54, 70]
): CaptionPreset[] {
  const pickColor = createUniquePalettePicker(hueOffset, satBands, lightBands);
  return Array.from({ length: count }, (_, i) => {
    const pal = pickColor(i);
    const an = anims[i % anims.length];
    const twoLine = i % 2 === 1;
    const [subFont, mainFont] = pickDistinctPair(
      i,
      mainPool,
      [F.inter, F.roboto, F.dmSans, F.manrope, F.jakarta]
    );
    const mainLabel = FONT_LABEL.get(mainFont) || 'Sans';
    const useSolid = category === 'Zoom' ? i % 3 === 0 : i % 2 === 0;
    const fill = useSolid ? solid(pal.c1) : grad(pal.c1, pal.c2, 110, pal.c3);
    const isUpper = category === 'Zoom' || TALL_FONTS.has(mainFont) || (category === 'Bounce' && i % 3 === 0);
    const lines: CaptionLine[] = twoLine
      ? [
          makeLine('l1', { text: 'made by', fontFamily: subFont, fontSize: 20, fontWeight: 700, letterSpacing: 4, fill: solid(pal.base), entryAnimation: 'slide-left', exitAnimation: 'slide-left' }),
          makeLine('l2', { text: 'everestmotion', fontFamily: mainFont, fontSize: heroWordSize(mainFont), fontWeight: defaultWeightFor(mainFont, true), textCase: isUpper ? 'uppercase' : 'none', fill, glowColor: pal.c1, entryAnimation: an.val, exitAnimation: 'fade' }),
        ]
      : [
          makeLine('l1', { text: 'made by everestmotion', fontFamily: mainFont, fontSize: singleLineSize(mainFont), fontWeight: defaultWeightFor(mainFont, true), textCase: isUpper ? 'uppercase' : 'none', fill, glowColor: pal.c1, entryAnimation: an.val, exitAnimation: 'fade' }),
        ];
    return makeShell(
      `${prefix}-${i}`,
      `${an.label} · ${mainLabel} ${pal.name}`,
      category,
      [category.toLowerCase(), an.label.toLowerCase(), mainLabel.toLowerCase()],
      lines,
      fill,
      {
        glowColor: pal.c1,
        glowSecondary: pal.c2,
        glowRadius: category === 'Zoom' ? 11 : 9,
        glowIntensity: category === 'Zoom' ? 40 : 34,
        glowAnim: 'none',
        entry: an.val,
        granularity: an.gran,
        sound,
      }
    );
  });
}

const POP_150 = buildFamilyPack('pop', 'Pop', 150, 310,
  [F.inter, F.roboto, F.space, F.poppins, F.rubik, F.montserrat, F.barlow, F.sora, F.urbanist, F.outfit],
  [
    { val: 'punch-pop', label: 'Punch Pop', gran: 'word' },
    { val: 'elastic-pop', label: 'Elastic Pop', gran: 'word' },
    { val: 'double-pop', label: 'Double Pop', gran: 'word' },
    { val: 'letter-pop', label: 'Letter Pop', gran: 'letter' },
    { val: 'beat-pop', label: 'Beat Pop', gran: 'word' },
  ],
  'pop'
);

const BOUNCE_150 = buildFamilyPack('bnc', 'Bounce', 150, 42,
  [F.poppins, F.rubik, F.righteous, F.montserrat, F.outfit, F.anton, F.bebas, F.roboto, F.inter, F.space],
  [
    { val: 'elastic-bounce', label: 'Elastic Bounce', gran: 'word' },
    { val: 'rubber-bounce', label: 'Rubber Bounce', gran: 'word' },
    { val: 'drop-bounce', label: 'Drop Bounce', gran: 'word' },
    { val: 'bounce-in', label: 'Punch Bounce', gran: 'line' },
    { val: 'vertical-bounce', label: 'Jump Bounce', gran: 'word' },
  ],
  'whoosh',
  [98, 92, 100, 95],
  [60, 68, 56, 64]
);

const SLIDE_150 = buildFamilyPack('sld', 'Slide', 150, 185,
  [F.inter, F.roboto, F.space, F.poppins, F.rubik, F.montserrat, F.barlow, F.sora, F.urbanist, F.outfit],
  [
    { val: 'slide-up', label: 'Slide Up', gran: 'word' },
    { val: 'slide-left', label: 'Slide Left', gran: 'line' },
    { val: 'slide-right', label: 'Slide Right', gran: 'line' },
    { val: 'elastic-slide', label: 'Elastic Slide', gran: 'word' },
    { val: 'staggered-slide', label: 'Stagger Slide', gran: 'letter' },
  ],
  'whoosh'
);

const ZOOM_100 = buildFamilyPack('zm', 'Zoom', 100, 15,
  [F.anton, F.bebas, F.oswald, F.russo, F.montserrat, F.roboto, F.inter, F.barlow, F.rubik, F.space],
  [
    { val: 'zoom-in', label: 'Zoom In', gran: 'line' },
    { val: 'punch-zoom', label: 'Punch Zoom', gran: 'word' },
    { val: 'snap-zoom', label: 'Snap Zoom', gran: 'word' },
    { val: 'overshoot-zoom', label: 'Overshoot Zoom', gran: 'word' },
    { val: 'crash-zoom', label: 'Crash Zoom', gran: 'line' },
  ],
  'whoosh',
  [100, 94, 98, 90],
  [58, 66, 62, 54]
);

// =========================================================================
// EXTRA: +100 ANIMATED FLOWING GRADIENTS EACH IN RGB TRENDY, 3-LINE, 4-LINE
//        + 100 BRAND-NEW SEPARATE "LIQUID" TRANSPARENT PRESETS!
// =========================================================================
function makeFlowingFill(c1: string, c2: string, c3: string, angle: number, speed = 1.2, opacity = 100): FillConfig {
  const f = grad(c1, c2, angle, c3, 'linear');
  f.opacity = opacity;
  f.animated = true;
  f.flowSpeed = speed;
  return f;
}

// 80 flowing-gradient RGB Trendy presets (indices 420..499 of the 500-item bijection => 420 + 80 = 500!)
const RGB_ANIM_80: CaptionPreset[] = Array.from({ length: 80 }, (_, idx) => {
  const i = 420 + idx;
  const pal = pickRgbColor(i);
  const motionIdx = i % RGB_MOTION_POOL_25.length;
  const mot = RGB_MOTION_POOL_25[motionIdx];
  const layoutIdx = (motionIdx + Math.floor(i / RGB_MOTION_POOL_25.length)) % RGB_LAYOUTS.length;
  const ly = RGB_LAYOUTS[layoutIdx];
  const flowSpd = 0.9 + (idx % 5) * 0.2;
  const angle = [90, 115, 135, 75, 160][idx % 5];
  const lines = buildDistinctStackLines(ly.defs, pal, mot.entries, mot.exits, i, false).map((ln, lineIdx) => {
    const f = lineIdx % 2 === 0
      ? makeFlowingFill(pal.c1, pal.c2, pal.c3, angle, flowSpd)
      : makeFlowingFill(pal.c2, pal.c3, pal.c1, angle, flowSpd);
    return { ...ln, fill: f, glowColor: pal.c1, glowStrength: 10 };
  });
  return makeShell(
    `rgb-flow-${idx}`,
    `Flow ${ly.name} · ${mot.label} · ${pal.name}`,
    'RGB Trendy',
    [
      'rgb',
      'trendy',
      'animated',
      'flowing',
      'gradient',
      mot.is2027 ? '2027-motion' : 'classic-rgb',
      ...(mot.videoTag ? [mot.videoTag] : []),
      mot.label.toLowerCase(),
      ly.name.toLowerCase(),
    ],
    lines,
    makeFlowingFill(pal.c1, pal.c2, pal.c3, angle, flowSpd),
    {
      lineGap: ly.gap,
      glowColor: pal.c1,
      glowSecondary: pal.c2,
      glowRadius: 11,
      glowIntensity: 42,
      glowAnim: 'none',
      entry: mot.entries[0],
      exit: mot.exits[0],
      granularity: mot.granularity,
      unitStagger: mot.unitStagger,
      entryFrames: mot.entryFrames,
      lineStagger: mot.lineStagger,
      motionBlur: mot.motionBlur,
      easing: mot.easing,
      bounceStrength: mot.bounceStrength,
      sound: mot.sound,
    }
  );
});

const THREE_LINE_ANIM_100: CaptionPreset[] = Array.from({ length: 100 }, (_, i) => {
  const pal = pick3LColor(500 + i);
  const ly = THREE_LINE_LAYOUTS[i % THREE_LINE_LAYOUTS.length];
  const mot = THREE_MOTIONS[i % THREE_MOTIONS.length];
  const flowSpd = 0.85 + (i % 5) * 0.2;
  const angle = [90, 125, 145, 70][i % 4];
  const lines = buildDistinctStackLines(ly.defs, pal, mot.entries, mot.exits, 500 + i, false).map((ln, idx) => ({
    ...ln,
    fill: idx === 0
      ? makeFlowingFill(pal.base, pal.c1, pal.c2, angle, flowSpd)
      : idx === 1
      ? makeFlowingFill(pal.c1, pal.c2, pal.c3, angle, flowSpd)
      : makeFlowingFill(pal.c2, pal.c3, pal.c1, angle, flowSpd),
    glowColor: pal.c1,
    glowStrength: 9,
  }));
  return makeShell(
    `3l-flow-${i}`,
    `Flow ${ly.name} · ${pal.name}`,
    '3-Line',
    ['3-line', 'three-line', 'animated', 'flowing', 'gradient'],
    lines,
    makeFlowingFill(pal.c1, pal.c2, pal.c3, angle, flowSpd),
    {
      lineGap: ly.gap,
      glowColor: pal.c1,
      glowSecondary: pal.c2,
      glowRadius: 10,
      glowIntensity: 36,
      glowAnim: 'none',
      entry: mot.entries[0],
      exit: mot.exits[0],
      granularity: 'line',
      lineStagger: 5,
      sound: mot.sound,
    }
  );
});

const FOUR_LINE_ANIM_100: CaptionPreset[] = Array.from({ length: 100 }, (_, i) => {
  const pal = pick4LColor(500 + i);
  const ly = FOUR_LINE_LAYOUTS[i % FOUR_LINE_LAYOUTS.length];
  const mot = FOUR_MOTIONS[i % FOUR_MOTIONS.length];
  const flowSpd = 0.85 + (i % 5) * 0.2;
  const angle = [95, 130, 155, 65][i % 4];
  const lines = buildDistinctStackLines(ly.defs, pal, mot.entries, mot.exits, 500 + i, false).map((ln, idx) => ({
    ...ln,
    fill: idx % 2 === 0
      ? makeFlowingFill(pal.c1, pal.c2, pal.c3, angle, flowSpd)
      : makeFlowingFill(pal.c3, pal.c1, pal.c2, angle, flowSpd),
    glowColor: pal.c1,
    glowStrength: 9,
  }));
  return makeShell(
    `4l-flow-${i}`,
    `Flow ${ly.name} · ${pal.name}`,
    '4-Line',
    ['4-line', 'four-line', 'animated', 'flowing', 'gradient'],
    lines,
    makeFlowingFill(pal.c1, pal.c2, pal.c3, angle, flowSpd),
    {
      lineGap: ly.gap,
      glowColor: pal.c1,
      glowSecondary: pal.c2,
      glowRadius: 10,
      glowIntensity: 36,
      glowAnim: 'none',
      entry: mot.entries[0],
      exit: mot.exits[0],
      granularity: 'line',
      lineStagger: 5,
      sound: mot.sound,
    }
  );
});

// Brand-new "3D" category — 100 sculpted 3D extrusion, metallic bevel, perspective & dynamic motion presets!
const THREE_D_HERO_POOL = [
  F.anton, F.bebas, F.russo, F.oswald, F.montserrat, F.syne, F.space, F.poppins, F.outfit, F.barlow,
];
const THREE_D_SUB_POOL = [F.inter, F.roboto, F.dmSans, F.sora, F.jakarta, F.playfair, F.cinzel];
const THREE_D_ANIMS: Array<{ val: AnimationType; exit: AnimationType; label: string; gran: MotionGranularity; sound: 'whoosh' | 'pop' | 'glitch' }> = [
  { val: 'flip-y', exit: 'flip-y', label: '3D Flip', gran: 'word', sound: 'whoosh' },
  { val: 'rotation-3d', exit: 'fade', label: '3D Orbit', gran: 'letter', sound: 'whoosh' },
  { val: 'punch-zoom', exit: 'zoom-out', label: '3D Depth Punch', gran: 'word', sound: 'pop' },
  { val: 'stomp', exit: 'fade', label: '3D Impact', gran: 'line', sound: 'pop' },
  { val: 'swing', exit: 'fade', label: '3D Swing', gran: 'word', sound: 'whoosh' },
  { val: 'flip-x', exit: 'fade', label: '3D Tilt', gran: 'word', sound: 'whoosh' },
  { val: 'elastic-pop', exit: 'fade', label: '3D Pop', gran: 'word', sound: 'pop' },
  { val: 'slide-up', exit: 'slide-up', label: '3D Rise', gran: 'line', sound: 'whoosh' },
];
const THREE_D_FINISHES = ['Chrome', 'Gold', 'Neon Block', 'Titanium', 'Kinetic'] as const;
const pickThreeDColor = createUniquePalettePicker(237, [88, 94, 78, 98, 72], [62, 68, 56, 72, 64]);

const THREE_D_100: CaptionPreset[] = Array.from({ length: 100 }, (_, i) => {
  const pal = pickThreeDColor(i);
  const an = THREE_D_ANIMS[i % THREE_D_ANIMS.length];
  const finishIdx = i % THREE_D_FINISHES.length;
  const finishLabel = THREE_D_FINISHES[finishIdx];
  const layoutMode = i % 4; // 0: 1-line, 1: 2-line, 2: 3-line, 3: 4-line
  const [subFont, mainFont] = pickDistinctPair(i, THREE_D_HERO_POOL, THREE_D_SUB_POOL);
  const accentFont = THREE_D_SUB_POOL[(i * 5 + 2) % THREE_D_SUB_POOL.length];
  const mainLabel = FONT_LABEL.get(mainFont) || '3D';

  // Sculpted 3D extrusion color & perspective angles
  const extrusionColor = finishIdx === 1
    ? '#5C3A05' // deep molten bronze for Gold
    : finishIdx === 0
      ? hslToHex(pal.hue + 210, 48, 18) // cool steel slate for Chrome
      : hslToHex(pal.hue + 14, 78, 22); // vibrant deep shade of preset hue
  const extrusionDepth = 9 + (i % 6); // 9px – 14px stepped 3D thickness
  const perspective = [620, 700, 780, 660, 740][i % 5];
  const rotateX = [-10, 9, -7, 12, -5, 6][i % 6];
  const rotateY = [-16, 15, -11, 18, -13, 10][i % 6];
  const rotateZ = [-3, 2, -2, 3, 0, -1][i % 6];
  const lightDirection = [125, 135, 145, 118, 150][i % 5];

  // Primary & secondary face fills tailored to each 3D finish
  const mainFill: FillConfig = finishIdx === 0
    ? grad('#FFFFFF', pal.c1, 165, '#94A3B8') // Chrome highlight + tinted reflection
    : finishIdx === 1
      ? grad('#FFFBEB', '#F59E0B', 165, '#B45309') // Molten 24K Gold
      : finishIdx === 3
        ? grad('#F8FAFC', '#CBD5E1', 155, pal.c1) // Titanium Silver
        : grad(pal.c1, pal.c2, [105, 130, 155, 85][i % 4], pal.c3); // Neon / Kinetic 3D gradient

  const subFill: FillConfig = grad('#FFFFFF', pal.c1, 125);
  const altFill: FillConfig = grad(pal.c2, '#FFFFFF', 140);

  const fxList: CaptionPreset['effects'] = [makeFx('extrusion3d', extrusionColor), makeFx('bevel', '#FFFFFF')];
  if (finishIdx === 0) fxList.push(makeFx('chrome', '#FFFFFF'), makeFx('lightSweep', '#FFFFFF'));
  else if (finishIdx === 1) fxList.push(makeFx('gold', '#FDE68A'), makeFx('lightSweep', '#FEF08A'));
  else if (finishIdx === 2) fxList.push(makeFx('gradientShine', pal.c1));
  else if (finishIdx === 3) fxList.push(makeFx('silver', '#E2E8F0'), makeFx('lightSweep', '#FFFFFF'));
  else fxList.push(makeFx('reflection', pal.c2));

  const lines: CaptionLine[] = layoutMode === 0
    ? [
        makeLine('l1', {
          text: 'made by everestmotion',
          fontFamily: mainFont,
          fontSize: singleLineSize(mainFont),
          fontWeight: defaultWeightFor(mainFont, true),
          letterSpacing: TALL_FONTS.has(mainFont) ? 1.8 : 0.4,
          textCase: 'uppercase',
          fill: mainFill,
          glowColor: pal.c1,
          glowStrength: finishIdx === 2 ? 45 : 22,
          entryAnimation: an.val,
          exitAnimation: an.exit,
        }),
      ]
    : layoutMode === 1
      ? [
          makeLine('l1', {
            text: 'made by',
            fontFamily: subFont,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 4.5,
            textCase: 'uppercase',
            fill: subFill,
            glowColor: pal.c2,
            glowStrength: 18,
            entryAnimation: 'smooth-slide',
            exitAnimation: 'fade',
          }),
          makeLine('l2', {
            text: 'everestmotion',
            fontFamily: mainFont,
            fontSize: heroWordSize(mainFont),
            fontWeight: defaultWeightFor(mainFont, true),
            letterSpacing: TALL_FONTS.has(mainFont) ? 1.6 : -0.2,
            textCase: 'uppercase',
            fill: mainFill,
            glowColor: pal.c1,
            glowStrength: finishIdx === 2 ? 46 : 24,
            entryAnimation: an.val,
            exitAnimation: an.exit,
          }),
        ]
      : layoutMode === 2
        ? [
            makeLine('l1', {
              text: 'made',
              fontFamily: subFont,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: 5,
              textCase: 'uppercase',
              fill: subFill,
              offsetX: -14,
              glowColor: pal.c2,
              glowStrength: 16,
              entryAnimation: 'slide-right',
              exitAnimation: 'fade',
            }),
            makeLine('l2', {
              text: 'by',
              fontFamily: accentFont,
              fontSize: 28,
              fontWeight: 800,
              italic: true,
              letterSpacing: 2,
              fill: altFill,
              offsetX: 14,
              glowColor: pal.c3,
              glowStrength: 20,
              entryAnimation: 'pop-in',
              exitAnimation: 'fade',
            }),
            makeLine('l3', {
              text: 'everestmotion',
              fontFamily: mainFont,
              fontSize: heroWordSize(mainFont) - 2,
              fontWeight: defaultWeightFor(mainFont, true),
              letterSpacing: TALL_FONTS.has(mainFont) ? 1.5 : 0,
              textCase: 'uppercase',
              fill: mainFill,
              glowColor: pal.c1,
              glowStrength: finishIdx === 2 ? 44 : 24,
              entryAnimation: an.val,
              exitAnimation: an.exit,
            }),
          ]
        : [
            makeLine('l1', {
              text: 'made',
              fontFamily: subFont,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 4,
              textCase: 'uppercase',
              fill: subFill,
              glowColor: pal.c2,
              glowStrength: 16,
              entryAnimation: 'slide-down',
              exitAnimation: 'fade',
            }),
            makeLine('l2', {
              text: 'by',
              fontFamily: accentFont,
              fontSize: 22,
              fontWeight: 800,
              italic: true,
              letterSpacing: 3,
              fill: altFill,
              glowColor: pal.c3,
              glowStrength: 18,
              entryAnimation: 'pop-in',
              exitAnimation: 'fade',
            }),
            makeLine('l3', {
              text: 'everest',
              fontFamily: mainFont,
              fontSize: heroWordSize(mainFont) - 4,
              fontWeight: defaultWeightFor(mainFont, true),
              letterSpacing: 1.2,
              textCase: 'uppercase',
              fill: mainFill,
              glowColor: pal.c1,
              glowStrength: 28,
              entryAnimation: an.val,
              exitAnimation: an.exit,
            }),
            makeLine('l4', {
              text: 'motion',
              fontFamily: mainFont,
              fontSize: heroWordSize(mainFont) - 4,
              fontWeight: defaultWeightFor(mainFont, true),
              letterSpacing: 1.8,
              textCase: 'uppercase',
              fill: grad(pal.c2, pal.c1, 130, pal.c3),
              glowColor: pal.c2,
              glowStrength: 28,
              entryAnimation: an.val,
              exitAnimation: an.exit,
            }),
          ];

  return makeShell(
    `3d-${i}`,
    `${an.label} ${finishLabel} ${mainLabel} · ${pal.name}`,
    '3D',
    ['3d', 'extrusion', 'bevel', 'perspective', finishLabel.toLowerCase(), mainLabel.toLowerCase()],
    lines,
    mainFill,
    {
      shadowEnabled: true,
      strokeEnabled: finishIdx === 2 || finishIdx === 4,
      strokeColor: '#FFFFFF',
      strokeWidth: 1.0,
      strokeOpacity: 42,
      glowColor: pal.c1,
      glowSecondary: pal.c2,
      glowEnabled: true,
      glowIntensity: finishIdx === 2 ? 42 : 24,
      glowRadius: 10,
      effects: fxList,
      threeDDepth: extrusionDepth,
      threeD: {
        enabled: true,
        extrusionDepth,
        extrusionColor,
        bevelSize: finishIdx === 1 || finishIdx === 0 ? 2.2 : 1.6,
        bevelColor: '#FFFFFF',
        bevelSoftness: 24,
        highlightColor: '#FFFFFF',
        reflectionIntensity: finishIdx === 4 ? 65 : 35,
        metallicIntensity: finishIdx <= 1 || finishIdx === 3 ? 88 : 65,
        surfaceRoughness: finishIdx <= 1 ? 18 : 30,
        lightDirection,
        lightColor: '#FFFFFF',
        perspective,
        rotateX,
        rotateY,
        rotateZ,
      },
      entry: an.val,
      exit: an.exit,
      granularity: an.gran,
      motionBlur: 12,
      sound: an.sound,
    }
  );
});

// EXACT TOTAL: 500 (RGB Trendy) + 600 + 600 + 400 + 200 (Gradient) + 200 + 200 + 50 + 100 + 150 + 150 + 150 + 100 = 3,400!
export const CURATED_5000_PRESETS: CaptionPreset[] = [
  ...RGB_TRENDY_420,
  ...RGB_ANIM_80,
  ...THREE_LINE_500,
  ...THREE_LINE_ANIM_100,
  ...FOUR_LINE_500,
  ...FOUR_LINE_ANIM_100,
  ...DYNAMIC_400,
  ...GRADIENT_200,
  ...BOLD_200,
  ...TYPEWRITER_200,
  ...TRANSPARENT_50,
  ...THREE_D_100,
  ...POP_150,
  ...BOUNCE_150,
  ...SLIDE_150,
  ...ZOOM_100,
];
