import type {
  AnimationType,
  CaptionLine,
  CaptionPreset,
  DecorationShape,
  EffectLayer,
  FillConfig,
  FillMode,
  GlowAnimMode,
  MotionGranularity,
  SoundFxType,
  StyleOverride,
} from '../types/caption';
import { SPECIAL_EFFECT_CATALOG } from '../types/caption';

// =========================================================================
// CITY GATE MEDICAL CENTER — EXACT LOGO BRAND SPECTRUM
// Sampled from /public/assets/aistudio/city_gate_logo-01_388dd513.jpg
//   Royal Navy:   #041567  |  Mid Navy:  #162470  |  Slate Navy: #344284
//   Medical Teal: #2E786F  |  Mid Teal:  #40837B  |  Sage Teal:  #649795
//   Mist Teal:    #8EABB4  |  Sea Mist:  #A0C1BE  |  Soft Ice:   #D0DAE0
// Paired with luminous high-contrast tints in the exact same Navy (206°–238°)
// & Medical Teal/Aqua/Mint (158°–198°) hue families so every RGB Trendy,
// 3-Line, 4-Line, 2-Line, and Single-Line preset POPS vividly on black!
// =========================================================================
export const CITY_GATE_BRAND = {
  navy: '#041567',
  navyMid: '#162470',
  navySlate: '#344284',
  navySoft: '#5C689D',
  teal: '#2E786F',
  tealMid: '#40837B',
  tealSage: '#649795',
  mist: '#8EABB4',
  seaMist: '#A0C1BE',
  ice: '#D0DAE0',
  white: '#FFFFFF',
  logoUrl: '/assets/aistudio/city_gate_logo-01_388dd513.jpg',
} as const;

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
  [F.space, 'Space'],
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
  [F.mono, 'Mono'],
]);

const WIDE_FONTS = new Set([F.syne, F.russo, F.cinzel, F.righteous, F.mono, F.sora]);
const TALL_FONTS = new Set([F.bebas, F.anton, F.barlow, F.oswald]);
const SCRIPT_FONTS = new Set([F.dancing, F.satisfy]);
const SERIF_FONTS = new Set([F.playfair, F.bodoni, F.cormorant, F.cinzel]);

const BOLD_POOL = [F.montserrat, F.poppins, F.roboto, F.inter, F.sora, F.rubik, F.space, F.outfit, F.urbanist, F.russo];
const TIGHT_POOL = [F.dmSans, F.manrope, F.jakarta, F.inter, F.urbanist, F.mono, F.roboto];
const CAPS_POOL = [F.anton, F.bebas, F.oswald, F.barlow, F.russo, F.oswald];
const SERIF_POOL = [F.playfair, F.bodoni, F.cormorant, F.cinzel];
const SCRIPT_POOL = [F.dancing, F.satisfy];
const HERO_FONTS = [
  F.poppins, F.sora, F.space, F.inter, F.montserrat, F.outfit, F.urbanist,
  F.manrope, F.jakarta, F.rubik, F.roboto, F.dmSans, F.bebas, F.oswald,
  F.barlow, F.anton, F.russo, F.playfair, F.bodoni, F.cormorant, F.cinzel,
  F.syne, F.righteous, F.dancing, F.satisfy,
];

function weightFor(font: string, heavy = true): number {
  if (font === F.anton || font === F.righteous) return 400;
  if (
    font === F.bebas ||
    font === F.russo ||
    font === F.oswald ||
    font === F.dancing ||
    font === F.satisfy ||
    font === F.space ||
    font === F.mono ||
    font === F.cormorant
  ) {
    return 700;
  }
  if (
    font === F.syne ||
    font === F.manrope ||
    font === F.sora ||
    font === F.bodoni ||
    font === F.jakarta ||
    font === F.barlow
  ) {
    return heavy ? 800 : 600;
  }
  return heavy ? 900 : 600;
}

type FontRole = 'bold' | 'tight' | 'script' | 'serif' | 'caps';

function poolForRole(role: FontRole): string[] {
  if (role === 'caps') return CAPS_POOL;
  if (role === 'serif') return SERIF_POOL;
  if (role === 'script') return SCRIPT_POOL;
  if (role === 'tight') return TIGHT_POOL;
  return BOLD_POOL;
}

function pickDistinctFromRole(role: FontRole, seed: number, used: Set<string>): string {
  const pool = poolForRole(role);
  for (let i = 0; i < pool.length; i++) {
    const f = pool[(seed + i) % pool.length];
    if (!used.has(f)) {
      used.add(f);
      return f;
    }
  }
  for (let i = 0; i < HERO_FONTS.length; i++) {
    const f = HERO_FONTS[(seed + i) % HERO_FONTS.length];
    if (!used.has(f)) {
      used.add(f);
      return f;
    }
  }
  return pool[0];
}

// =========================================================================
// UNIQUE LUMINOUS CITY GATE GRADIENT GENERATOR (150 PRESETS · 450 UNIQUE STOPS!)
// Zero repeated gradient keys AND zero repeated individual stop hex colors!
// =========================================================================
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
  const toHex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

interface UniqueCgGradient {
  name: string;
  base: string; // crisp luminous white/ice tint for strong RGB Trendy contrast
  c1: string;   // vivid Medical Teal / Aqua / Mint
  c2: string;   // electric Royal Navy / Cobalt / Sapphire
  c3: string;   // luminous Mist / Seafoam / Sky highlight
  glow: string;
  angle: number;
  mode: FillMode;
  animated: boolean;
  flowSpeed: number;
}

const usedGradientKeys = new Set<string>();
const usedStopColors = new Set<string>();

function claimUniqueColor(h: number, s: number, l: number): string {
  let hh = h;
  let ss = s;
  let ll = l;
  for (let attempt = 0; attempt < 260; attempt++) {
    const hex = hslToHex(hh, ss, ll);
    if (!usedStopColors.has(hex)) {
      usedStopColors.add(hex);
      return hex;
    }
    hh += 1.43;
    ll = clamp(ll + (attempt % 2 === 0 ? 1.5 : -1.5), 48, 95);
    ss = clamp(ss + (attempt % 3 === 0 ? 3 : -2), 38, 98);
  }
  const fallback = hslToHex(hh, ss, ll);
  usedStopColors.add(fallback);
  return fallback;
}

const GRADIENT_NAMES = [
  'Electric Teal Gate',
  'Royal Sapphire Wave',
  'Clinical Cyan Flash',
  'Mint Pulse Navy',
  'Emerald Horizon',
  'Aqua Care Beam',
  'Cobalt Ice Glow',
  'Seafoam Royal',
  'Midnight Mint',
  'Arctic Medical',
  'Sapphire Mist',
  'Luminous Teal',
  'Cerulean Care',
  'Oceanic Spire',
  'Harbor Glow',
  'Indigo Mint',
  'Pure Gate Frost',
  'Kinetic Teal',
  'Electric Navy',
  'Vivid Lagoon',
  'Steel Aqua',
  'Crisp Eucalyptus',
  'Bright Cobalt',
  'Prism Seafoam',
  'Aurora Care',
];

function generateUniqueCityGateGradients(total: number): UniqueCgGradient[] {
  const results: UniqueCgGradient[] = [];
  for (let i = 0; i < total; i++) {
    const lane = i % 5;
    let c1: string;
    let c2: string;
    let c3: string;

    if (lane === 0) {
      // Vivid Medical Teal -> Electric Sapphire -> Ice Mint
      c1 = claimUniqueColor(164 + ((i * 2.1) % 20), 78 + (i % 18), 58 + (i % 14));
      c2 = claimUniqueColor(214 + ((i * 2.7) % 22), 84 + (i % 14), 63 + ((i * 3) % 12));
      c3 = claimUniqueColor(186 + (i % 16), 62 + (i % 24), 84 + (i % 10));
    } else if (lane === 1) {
      // Luminous Royal Cobalt -> Bright Aqua Teal -> Seafoam Pearl
      c1 = claimUniqueColor(220 + ((i * 2.3) % 18), 86 + (i % 12), 66 + (i % 11));
      c2 = claimUniqueColor(160 + ((i * 3.1) % 22), 72 + (i % 22), 56 + (i % 14));
      c3 = claimUniqueColor(172 + (i % 18), 66 + (i % 20), 78 + (i % 13));
    } else if (lane === 2) {
      // Bright Clinical Sky -> Emerald Teal -> Deep Luminous Azure
      c1 = claimUniqueColor(194 + ((i * 1.9) % 16), 80 + (i % 16), 74 + (i % 12));
      c2 = claimUniqueColor(166 + ((i * 2.4) % 18), 76 + (i % 18), 55 + (i % 13));
      c3 = claimUniqueColor(224 + ((i * 2.9) % 16), 82 + (i % 14), 64 + (i % 12));
    } else if (lane === 3) {
      // Neon Mint Medical -> Indigo Royal -> Crisp Teal
      c1 = claimUniqueColor(156 + ((i * 2.5) % 18), 82 + (i % 16), 64 + (i % 14));
      c2 = claimUniqueColor(228 + ((i * 1.7) % 14), 78 + (i % 18), 66 + (i % 12));
      c3 = claimUniqueColor(178 + ((i * 2.2) % 16), 74 + (i % 18), 58 + (i % 12));
    } else {
      // Electric Cerulean -> Royal Navy Light -> Mint Glow
      c1 = claimUniqueColor(202 + ((i * 2.6) % 18), 88 + (i % 10), 68 + (i % 12));
      c2 = claimUniqueColor(232 + ((i * 1.5) % 12), 80 + (i % 14), 65 + (i % 11));
      c3 = claimUniqueColor(164 + ((i * 2.8) % 20), 72 + (i % 20), 72 + (i % 14));
    }

    const key = `${c1}-${c2}-${c3}`;
    if (usedGradientKeys.has(key)) {
      c3 = claimUniqueColor(180 + i * 2, 82, 74);
    }
    usedGradientKeys.add(`${c1}-${c2}-${c3}`);

    const base = i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#EDF8F7' : '#ECF2FF';
    const modes: FillMode[] = ['linear', 'linear', 'linear', 'radial', 'conical'];
    const mode = modes[(i + Math.floor(i / 5)) % modes.length];
    const angle = (95 + i * 23) % 360;
    const animated = i % 2 === 0;
    const flowSpeed = animated ? Number((0.7 + (i % 5) * 0.22).toFixed(2)) : 1;

    results.push({
      name: GRADIENT_NAMES[i % GRADIENT_NAMES.length],
      base,
      c1,
      c2,
      c3,
      glow: i % 2 === 0 ? c1 : c2,
      angle,
      mode,
      animated,
      flowSpeed,
    });
  }
  return results;
}

const CITY_GATE_GRADIENTS = generateUniqueCityGateGradients(150);

function makeCgFill(g: UniqueCgGradient, opacity = 100, angleShift = 0, forceLinear = false): FillConfig {
  return {
    mode: forceLinear ? 'linear' : g.mode,
    solidColor: g.c1,
    stops: [
      { id: 's1', color: g.c1, position: 0, opacity: 100 },
      { id: 's2', color: g.c2, position: 52, opacity: 100 },
      { id: 's3', color: g.c3, position: 100, opacity: 100 },
    ],
    angle: (g.angle + angleShift + 360) % 360,
    direction: 'custom',
    scale: 100,
    offsetX: 0,
    offsetY: 0,
    opacity,
    reversed: false,
    animated: g.animated,
    flowSpeed: g.flowSpeed,
  };
}

function makeSolidFill(color: string, opacity = 100): FillConfig {
  return {
    mode: 'solid',
    solidColor: color,
    stops: [
      { id: 's1', color, position: 0, opacity: 100 },
      { id: 's2', color: '#FFFFFF', position: 100, opacity: 100 },
    ],
    angle: 135,
    direction: 'custom',
    scale: 100,
    offsetX: 0,
    offsetY: 0,
    opacity,
    reversed: false,
  };
}

function makeRoleGrad(cStart: string, cEnd: string, angle = 110, animated = false, flowSpeed = 1): FillConfig {
  return {
    mode: 'linear',
    solidColor: cStart,
    stops: [
      { id: 's1', color: cStart, position: 0, opacity: 100 },
      { id: 's2', color: cEnd, position: 100, opacity: 100 },
    ],
    angle,
    direction: 'custom',
    scale: 100,
    offsetX: 0,
    offsetY: 0,
    opacity: 100,
    reversed: false,
    animated,
    flowSpeed,
  };
}

function makeEffect(id: string, type: EffectLayer['type'], color: string, intensity = 50): EffectLayer {
  const info = SPECIAL_EFFECT_CATALOG.find((e) => e.type === type)!;
  return {
    id,
    type,
    label: info.label,
    enabled: true,
    color,
    intensity,
    strength: 46,
    size: 38,
    direction: 135,
    opacity: 75,
    blendMode: 'normal',
    animated: type === 'lightSweep' || type === 'distortion' || type === 'glitch',
    keyframeSpeed: 1,
  };
}

function makeLine(id: string, partial: Partial<CaptionLine> & { text: string }): CaptionLine {
  return {
    id,
    fontFamily: F.montserrat,
    fontSize: 48,
    fontWeight: 800,
    italic: false,
    underline: false,
    strikethrough: false,
    letterSpacing: -0.4,
    wordSpacing: 2,
    lineHeight: 0.94,
    textCase: 'none',
    align: 'center',
    offsetX: 0,
    offsetY: 0,
    scale: 1,
    rotation: 0,
    fill: makeSolidFill('#FFFFFF'),
    useGroupFill: false,
    wordOverrides: {},
    letterOverrides: {},
    ...partial,
  };
}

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

function colorForRole(g: UniqueCgGradient, r: 'base' | 'c1' | 'c2' | 'c3'): string {
  if (r === 'c1') return g.c1;
  if (r === 'c2') return g.c2;
  if (r === 'c3') return g.c3;
  return g.base;
}

function buildRgbStackedLines(
  defs: StackLineDef[],
  g: UniqueCgGradient,
  entries: AnimationType[],
  exits: AnimationType[],
  seed: number,
  useFlowGrads: boolean
): CaptionLine[] {
  const used = new Set<string>();
  return defs.map((d, idx) => {
    const font = pickDistinctFromRole(d.font, seed + idx * 5, used);
    const col = colorForRole(g, d.role);
    const isScript = SCRIPT_FONTS.has(font);
    const isSerif = SERIF_FONTS.has(font);
    const isCaps = d.font === 'caps' || TALL_FONTS.has(font);
    const adjustedSize = isScript ? Math.round(d.size * 1.14) : isCaps ? Math.round(d.size * 1.06) : d.size;

    const wordOverrides: Record<number, StyleOverride> = {};
    if (d.wordColor) {
      Object.entries(d.wordColor).forEach(([k, role]) => {
        const wi = Number(k);
        const wCol = colorForRole(g, role);
        wordOverrides[wi] = {
          ...(wordOverrides[wi] || {}),
          color: useFlowGrads && role !== 'base' ? undefined : wCol,
          fill:
            useFlowGrads && role !== 'base'
              ? makeRoleGrad(wCol, role === 'c1' ? g.c3 : g.c1, (g.angle + wi * 60) % 360, g.animated, g.flowSpeed)
              : undefined,
        };
      });
    }
    if (d.wordFont) {
      Object.entries(d.wordFont).forEach(([k, fRole]) => {
        const wi = Number(k);
        const wf = pickDistinctFromRole(fRole, seed + idx * 7 + wi * 3, used);
        wordOverrides[wi] = {
          ...(wordOverrides[wi] || {}),
          fontFamily: wf,
          fontWeight: weightFor(wf, fRole !== 'tight'),
          italic: SERIF_FONTS.has(wf),
        };
      });
    }
    if (d.wordScale) {
      Object.entries(d.wordScale).forEach(([k, sc]) => {
        const wi = Number(k);
        wordOverrides[wi] = { ...(wordOverrides[wi] || {}), fontSizeScale: sc };
      });
    }

    const lineFill =
      d.role === 'base'
        ? makeSolidFill(g.base)
        : useFlowGrads
          ? makeRoleGrad(col, d.role === 'c1' ? g.c2 : d.role === 'c2' ? g.c3 : g.c1, (g.angle + idx * 55) % 360, g.animated, g.flowSpeed)
          : makeSolidFill(col);

    return makeLine(`l${idx + 1}`, {
      text: d.text,
      fontFamily: font,
      fontSize: adjustedSize,
      fontWeight: weightFor(font, d.font !== 'tight'),
      italic: isSerif && (seed + idx) % 2 === 0,
      letterSpacing: isScript ? 0 : isCaps ? 1.4 : isSerif ? -0.3 : -0.8,
      textCase: isScript ? 'none' : d.font === 'caps' ? 'uppercase' : 'none',
      offsetX: d.ox ?? 0,
      lineHeight: 0.93,
      fill: lineFill,
      glowColor: d.role === 'base' ? g.c2 : col,
      glowStrength: d.role === 'base' ? 6 : 12,
      entryAnimation: entries[idx % entries.length],
      exitAnimation: exits[idx % exits.length],
      wordOverrides,
    });
  });
}

// =========================================================================
// MOTION RECIPES (25 DISTINCT CHOREOGRAPHIES)
// =========================================================================
interface MotionRecipe {
  label: string;
  entry: AnimationType;
  exit: AnimationType;
  granularity: MotionGranularity;
  sound: SoundFxType;
  easing: CaptionPreset['motion']['easing'];
  motionBlur: number;
  bounce: number;
  glowAnim: GlowAnimMode;
  effect?: EffectLayer['type'];
  decoration?: DecorationShape;
  glassOpacity?: number;
  threeDDepth?: number;
}

const MOTION_RECIPES: MotionRecipe[] = [
  { label: 'Elastic Pop', entry: 'elastic-pop', exit: 'pop-out', granularity: 'word', sound: 'pop', easing: 'springPop', motionBlur: 8, bounce: 72, glowAnim: 'slide-glow', effect: 'lightSweep' },
  { label: 'Slide Up', entry: 'slide-up', exit: 'slide-down', granularity: 'word', sound: 'whoosh', easing: 'expoOut', motionBlur: 10, bounce: 28, glowAnim: 'none' },
  { label: 'Typewriter', entry: 'typewriter-cursor', exit: 'fade', granularity: 'line', sound: 'click', easing: 'linear', motionBlur: 7, bounce: 0, glowAnim: 'none' },
  { label: 'Smooth Zoom', entry: 'overshoot-zoom', exit: 'zoom-out', granularity: 'word', sound: 'whoosh', easing: 'springPop', motionBlur: 9, bounce: 52, glowAnim: 'pulse', decoration: 'underline' },
  { label: 'Split Reveal', entry: 'split-reveal', exit: 'fade', granularity: 'word', sound: 'whoosh', easing: 'expoOut', motionBlur: 8, bounce: 22, glowAnim: 'slide-glow', effect: 'glossy' },
  { label: 'Spring Bounce', entry: 'spring-bounce', exit: 'fade', granularity: 'line', sound: 'pop', easing: 'springPop', motionBlur: 9, bounce: 76, glowAnim: 'none' },
  { label: 'Blur Reveal', entry: 'blur-reveal', exit: 'fade', granularity: 'word', sound: 'whoosh', easing: 'easeOut', motionBlur: 11, bounce: 18, glowAnim: 'breathe', effect: 'glass', glassOpacity: 74 },
  { label: '3D Flip', entry: 'flip-y', exit: 'flip-x', granularity: 'word', sound: 'whoosh', easing: 'expoOut', motionBlur: 9, bounce: 36, glowAnim: 'slide-glow', threeDDepth: 4 },
  { label: 'Letter Wave', entry: 'wave', exit: 'fade', granularity: 'letter', sound: 'click', easing: 'easeInOut', motionBlur: 7, bounce: 32, glowAnim: 'wave' },
  { label: 'Mask Wipe', entry: 'wipe-reveal', exit: 'slide-right', granularity: 'line', sound: 'whoosh', easing: 'expoOut', motionBlur: 8, bounce: 14, glowAnim: 'slide-glow', decoration: 'light-streak' },
  { label: 'Word Jump', entry: 'word-jump', exit: 'fade', granularity: 'word', sound: 'pop', easing: 'springPop', motionBlur: 9, bounce: 68, glowAnim: 'none' },
  { label: 'Tracking Expand', entry: 'tracking-expansion', exit: 'fade', granularity: 'line', sound: 'whoosh', easing: 'expoOut', motionBlur: 8, bounce: 10, glowAnim: 'breathe', decoration: 'double-line' },
  { label: 'Cascading', entry: 'cascading', exit: 'fade', granularity: 'letter', sound: 'click', easing: 'easeOut', motionBlur: 8, bounce: 28, glowAnim: 'slide-glow' },
  { label: 'Punch Zoom', entry: 'punch-zoom', exit: 'zoom-out', granularity: 'word', sound: 'pop', easing: 'sharpSnap', motionBlur: 10, bounce: 58, glowAnim: 'pulse', effect: 'lightSweep' },
  { label: 'Floating Glass', entry: 'floating', exit: 'fade', granularity: 'word', sound: 'whoosh', easing: 'easeInOut', motionBlur: 7, bounce: 20, glowAnim: 'breathe', effect: 'glass', glassOpacity: 70 },
  { label: 'Magnetic Snap', entry: 'magnetic', exit: 'fade', granularity: 'word', sound: 'pop', easing: 'springPop', motionBlur: 9, bounce: 46, glowAnim: 'slide-glow' },
  { label: 'Type Bold', entry: 'typewriter-bold', exit: 'fade', granularity: 'word', sound: 'click', easing: 'linear', motionBlur: 7, bounce: 30, glowAnim: 'none' },
  { label: 'Stagger Slide', entry: 'staggered-slide', exit: 'slide-left', granularity: 'letter', sound: 'whoosh', easing: 'expoOut', motionBlur: 9, bounce: 24, glowAnim: 'none', decoration: 'underline' },
  { label: 'Swing Drop', entry: 'swing', exit: 'fade', granularity: 'word', sound: 'pop', easing: 'springPop', motionBlur: 9, bounce: 64, glowAnim: 'none' },
  { label: 'Letter Reveal', entry: 'letter-reveal', exit: 'fade', granularity: 'letter', sound: 'click', easing: 'easeOut', motionBlur: 8, bounce: 18, glowAnim: 'slide-glow', effect: 'gradientShine' },
  { label: 'Kinetic Stomp', entry: 'stomp', exit: 'zoom-out', granularity: 'word', sound: 'pop', easing: 'sharpSnap', motionBlur: 11, bounce: 62, glowAnim: 'pulse', threeDDepth: 3 },
  { label: 'Ripple Flow', entry: 'ripple', exit: 'fade', granularity: 'letter', sound: 'whoosh', easing: 'easeInOut', motionBlur: 7, bounce: 30, glowAnim: 'wave', effect: 'glossy' },
  { label: 'Elastic Slide', entry: 'elastic-slide', exit: 'slide-right', granularity: 'word', sound: 'whoosh', easing: 'springPop', motionBlur: 9, bounce: 66, glowAnim: 'none', decoration: 'arc-flare' },
  { label: 'Karaoke Pop', entry: 'karaoke', exit: 'fade', granularity: 'word', sound: 'click', easing: 'easeOut', motionBlur: 7, bounce: 24, glowAnim: 'slide-glow' },
  { label: 'Tilt Cinematic', entry: 'tilt-in', exit: 'tilt-out', granularity: 'word', sound: 'whoosh', easing: 'expoOut', motionBlur: 9, bounce: 34, glowAnim: 'breathe', effect: 'lightSweep' },
];

const RGB_CHOREOS: Array<{ entries: AnimationType[]; exits: AnimationType[]; sound: SoundFxType }> = [
  { entries: ['slide-up', 'slide-left', 'slide-right', 'slide-down'], exits: ['slide-left', 'slide-right', 'fade', 'slide-down'], sound: 'whoosh' },
  { entries: ['elastic-pop', 'bounce-in', 'word-jump', 'pop-in'], exits: ['pop-out', 'fade', 'slide-down', 'pop-out'], sound: 'pop' },
  { entries: ['slide-left', 'glitch-in', 'slide-right', 'slide-up'], exits: ['slide-left', 'fade', 'slide-right', 'fade'], sound: 'glitch' },
  { entries: ['blur-reveal', 'slide-up', 'smooth-slide', 'mask-reveal'], exits: ['fade', 'fade', 'fade', 'fade'], sound: 'whoosh' },
  { entries: ['bounce-in', 'slide-right', 'elastic-slide', 'slide-left'], exits: ['fade', 'slide-right', 'slide-down', 'slide-left'], sound: 'whoosh' },
];

function makePresetShell(
  id: string,
  name: string,
  subTag: 'rgb-trendy' | '1-line' | '2-line' | '3-line' | '4-line',
  extraTags: string[],
  g: UniqueCgGradient,
  lines: CaptionLine[],
  lineGap: number,
  opts: {
    entry: AnimationType;
    exit: AnimationType;
    granularity: MotionGranularity;
    sound: SoundFxType;
    easing?: CaptionPreset['motion']['easing'];
    motionBlur?: number;
    bounce?: number;
    glowAnim?: GlowAnimMode;
    glowIntensity?: number;
    glowRadius?: number;
    effects?: EffectLayer[];
    decoration?: DecorationShape;
    threeDDepth?: number;
    glassOpacity?: number;
    lineStagger?: number;
  }
): CaptionPreset {
  const isType = opts.entry.startsWith('typewriter');
  const entryFrames = opts.granularity === 'letter' ? 16 : isType ? 38 : 20;
  const holdFrames = isType ? 62 : 70;
  const exitFrames = 18;

  return {
    id,
    name,
    category: 'City Gate',
    tags: [
      'citygate',
      'city gate',
      'medical center',
      'navy',
      'teal',
      subTag,
      ...extraTags,
      g.name.toLowerCase(),
      g.animated ? 'flowing' : 'gradient',
    ],
    lineage: 'curated5000',
    aspectHint: '16:9',
    wrap: false,
    align: 'center',
    lineGap,
    lines,
    fill: makeCgFill(g, opts.glassOpacity ?? 100),
    strokes: [
      {
        id: 'st1',
        enabled: false,
        useGradient: false,
        color: '#FFFFFF',
        gradientEndColor: g.c3,
        gradientAngle: 90,
        width: 1.5,
        opacity: 100,
        position: 'outside',
        join: 'round',
        softness: 0,
      },
    ],
    shadows: [
      {
        id: 'sh1',
        enabled: true,
        type: 'drop',
        color: '#02081F',
        opacity: 60,
        angle: 135,
        distance: 6,
        offsetX: 0,
        offsetY: 6,
        blur: 14,
        softness: 42,
        spread: 0,
      },
    ],
    glow: {
      enabled: (opts.glowIntensity ?? 42) > 0,
      innerGlow: false,
      outerGlow: true,
      color: g.glow,
      secondaryColor: g.c3,
      intensity: opts.glowIntensity ?? 42,
      radius: opts.glowRadius ?? 12,
      opacity: 68,
      spread: 3,
      softness: 38,
      neonIntensity: 18,
      neonFlicker: 0,
      animation: opts.glowAnim ?? 'slide-glow',
    },
    effects: opts.effects ?? [],
    threeD: {
      enabled: Boolean(opts.threeDDepth),
      extrusionDepth: opts.threeDDepth ?? 0,
      extrusionColor: '#041567',
      bevelSize: opts.threeDDepth ? 1 : 0,
      bevelColor: g.c3,
      bevelSoftness: 28,
      highlightColor: '#FFFFFF',
      reflectionIntensity: 0,
      metallicIntensity: opts.threeDDepth ? 58 : 0,
      surfaceRoughness: 26,
      lightDirection: 135,
      lightColor: '#FFFFFF',
      perspective: 900,
      rotateX: 0,
      rotateY: 0,
      rotateZ: 0,
    },
    background: {
      enabled: false,
      useGradient: false,
      color: '#041567',
      gradientColorEnd: '#2E786F',
      gradientAngle: 135,
      opacity: 0,
      paddingX: 20,
      paddingY: 10,
      cornerRadius: 8,
      borderColor: g.c3,
      borderThickness: 0,
    },
    decoration: {
      shape: opts.decoration ?? 'none',
      enabled: Boolean(opts.decoration),
      color: g.glow,
      secondaryColor: g.c3,
      size: 102,
      offsetX: 0,
      offsetY: opts.decoration === 'double-line' ? -4 : 16,
      thickness: 2,
      opacity: 76,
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
      exitAnimation: opts.exit,
      granularity: opts.granularity,
      unitStaggerFrames: opts.granularity === 'letter' ? 1.5 : opts.granularity === 'word' ? 4 : 0,
      entryFrames,
      holdFrames,
      exitFrames,
      totalFrames: entryFrames + holdFrames + exitFrames,
      fps: 30,
      speed: 1,
      direction: 'up',
      intensity: 82,
      easing: opts.easing ?? 'expoOut',
      bezier:
        opts.easing === 'springPop'
          ? { x1: 0.22, y1: 1.38, x2: 0.36, y2: 1 }
          : { x1: 0.16, y1: 1, x2: 0.3, y2: 1 },
      motionBlur: opts.motionBlur ?? 9,
      bounceStrength: opts.bounce ?? 40,
      shakeStrength: 0,
      independentLines: true,
      lineStaggerFrames: opts.lineStagger ?? 5,
      keyframes: [],
    },
    soundFx: {
      masterEnabled: true,
      masterVolume: 64,
      pop: { enabled: opts.sound === 'pop', volume: 68, offsetFrame: 0, autoSync: true },
      whoosh: { enabled: opts.sound === 'whoosh', volume: 62, offsetFrame: 0, autoSync: true },
      glitch: { enabled: opts.sound === 'glitch', volume: 50, offsetFrame: 1, autoSync: true },
      click: { enabled: opts.sound === 'click', volume: 54, offsetFrame: 3, autoSync: true },
    },
  };
}

// =========================================================================
// 1. RGB TRENDY STACKED (50 presets — EXACT RGB TRENDY / 3L / 4L ENERGY!)
// =========================================================================
const CG_RGB_LAYOUTS: Array<{ name: string; gap: number; defs: StackLineDef[] }> = [
  { name: 'City Gate Care', gap: -7, defs: [{ text: 'City', role: 'base', font: 'bold', size: 46, ox: -16 }, { text: 'GATE', role: 'c1', font: 'caps', size: 48, ox: 10 }, { text: 'medical care', role: 'c2', font: 'tight', size: 28, wordColor: { 1: 'c1' }, wordFont: { 1: 'script' }, wordScale: { 1: 1.36 } }] },
  { name: 'Your Health Matters', gap: -9, defs: [{ text: 'Your', role: 'base', font: 'bold', size: 46, ox: -22 }, { text: 'health', role: 'c1', font: 'script', size: 46, ox: 10 }, { text: 'MATTERS', role: 'c2', font: 'caps', size: 38, ox: 6 }] },
  { name: 'Trusted Medical Pro', gap: -8, defs: [{ text: 'Trusted', role: 'base', font: 'bold', size: 44, ox: -10 }, { text: 'care', role: 'c1', font: 'script', size: 42, ox: -24 }, { text: 'CITY GATE', role: 'c2', font: 'caps', size: 34, ox: 18 }, { text: 'center', role: 'c3', font: 'tight', size: 26, ox: -6 }] },
  { name: 'Care Something Real', gap: -9, defs: [{ text: 'Care', role: 'c1', font: 'caps', size: 44, ox: -32 }, { text: 'for every', role: 'base', font: 'tight', size: 28, ox: 0 }, { text: 'life', role: 'c2', font: 'script', size: 48, ox: 38 }] },
  { name: 'Modern Clinic Pop', gap: -8, defs: [{ text: 'modern', role: 'c3', font: 'tight', size: 28, ox: -12 }, { text: 'city gate', role: 'base', font: 'bold', size: 40, wordColor: { 1: 'c1' }, wordFont: { 1: 'script' }, wordScale: { 1: 1.32 } }, { text: 'MEDICINE', role: 'c2', font: 'caps', size: 32, ox: 20 }] },
  { name: 'Heal Better Today', gap: -7, defs: [{ text: 'Heal', role: 'base', font: 'bold', size: 42, ox: -10 }, { text: 'BETTER', role: 'c1', font: 'caps', size: 44, ox: 0 }, { text: 'with', role: 'c2', font: 'script', size: 38, ox: 22 }, { text: 'city gate', role: 'c3', font: 'tight', size: 30, ox: -16 }] },
  { name: 'Expert Beats Guess', gap: -7, defs: [{ text: 'Expert', role: 'base', font: 'bold', size: 42, ox: -20 }, { text: 'CARE', role: 'c1', font: 'caps', size: 48, ox: -10 }, { text: 'always', role: 'c2', font: 'serif', size: 38, ox: 22 }] },
  { name: 'Care Every Single Day', gap: -8, defs: [{ text: 'Care', role: 'base', font: 'bold', size: 44, ox: -12 }, { text: 'FOR every', role: 'c1', font: 'caps', size: 30, wordColor: { 1: 'c2' }, wordFont: { 1: 'script' }, wordScale: { 1: 1.34 } }, { text: 'family', role: 'c3', font: 'serif', size: 40, ox: -14 }] },
  { name: 'Quality Over All', gap: -8, defs: [{ text: 'Quality', role: 'base', font: 'bold', size: 42, ox: -16 }, { text: 'MEDICAL', role: 'c1', font: 'caps', size: 40, ox: 12 }, { text: 'center', role: 'c2', font: 'serif', size: 38, ox: 16 }] },
  { name: 'True Heart Care', gap: -8, defs: [{ text: 'True', role: 'c1', font: 'bold', size: 42, ox: -18 }, { text: 'TRUST', role: 'c2', font: 'caps', size: 36, ox: 14 }, { text: 'city gate', role: 'base', font: 'tight', size: 32, wordColor: { 1: 'c1' }, wordFont: { 1: 'script' }, wordScale: { 1: 1.3 } }] },
  { name: 'Welcome To City Gate', gap: -7, defs: [{ text: 'Welcome', role: 'base', font: 'bold', size: 40, ox: -14 }, { text: 'TO', role: 'c2', font: 'caps', size: 30, ox: 18 }, { text: 'City Gate', role: 'c1', font: 'serif', size: 42, ox: -4 }, { text: 'center', role: 'c3', font: 'tight', size: 28, ox: 20 }] },
  { name: 'City Gate Vibe', gap: -7, defs: [{ text: 'City Gate', role: 'base', font: 'bold', size: 44, ox: -4 }, { text: 'CARE is', role: 'c1', font: 'caps', size: 36, wordColor: { 1: 'base' }, wordFont: { 1: 'tight' }, wordScale: { 1: 0.72 } }, { text: 'personal', role: 'c2', font: 'serif', size: 38, ox: 6 }] },
  { name: 'Always Here For You', gap: -8, defs: [{ text: 'Always', role: 'base', font: 'bold', size: 42, ox: -18 }, { text: 'HERE for', role: 'c3', font: 'tight', size: 26, wordColor: { 1: 'c1' }, wordScale: { 1: 1.26 } }, { text: 'you', role: 'c2', font: 'script', size: 46, ox: 22 }] },
  { name: 'Clinical Excellence', gap: -7, defs: [{ text: 'Pure', role: 'c1', font: 'serif', size: 36, ox: -22 }, { text: 'CITY GATE', role: 'base', font: 'caps', size: 46, ox: 0 }, { text: 'excellence', role: 'c2', font: 'tight', size: 26, ox: 20 }] },
  { name: 'Next Level Health', gap: -7, defs: [{ text: 'Next', role: 'base', font: 'bold', size: 38, ox: -20 }, { text: 'LEVEL', role: 'c1', font: 'caps', size: 42, ox: 14 }, { text: 'medical', role: 'c2', font: 'script', size: 42, ox: -8 }, { text: 'care', role: 'c3', font: 'tight', size: 26, ox: 24 }] },
  { name: 'Safe Hands Stack', gap: -7, defs: [{ text: 'In', role: 'base', font: 'tight', size: 24, ox: -26 }, { text: 'SAFE', role: 'c1', font: 'caps', size: 46, ox: 0 }, { text: 'hands', role: 'c2', font: 'script', size: 44, ox: 24 }] },
  { name: 'Better Tomorrow', gap: -8, defs: [{ text: 'Better', role: 'base', font: 'bold', size: 42, ox: -16 }, { text: 'HEALTH', role: 'c1', font: 'caps', size: 44, ox: 6 }, { text: 'tomorrow', role: 'c2', font: 'serif', size: 36, ox: 22 }] },
  { name: 'Precision Care 4L', gap: -7, defs: [{ text: 'Precision', role: 'base', font: 'bold', size: 34, ox: -24 }, { text: 'IN', role: 'c1', font: 'caps', size: 28, ox: 20 }, { text: 'city gate', role: 'c2', font: 'script', size: 44, ox: -6 }, { text: 'medical', role: 'c3', font: 'tight', size: 28, ox: 22 }] },
  { name: 'Compassionate Care', gap: -8, defs: [{ text: 'Heartfelt', role: 'base', font: 'bold', size: 40, ox: -14 }, { text: 'MEDICAL', role: 'c1', font: 'caps', size: 42, ox: 8 }, { text: 'solutions', role: 'c2', font: 'serif', size: 36, ox: 16 }] },
  { name: 'Trusted Doctors 4L', gap: -7, defs: [{ text: 'Trusted', role: 'base', font: 'bold', size: 38, ox: -20 }, { text: 'experts', role: 'c1', font: 'script', size: 40, ox: 12 }, { text: 'CITY GATE', role: 'c3', font: 'caps', size: 42, ox: -6 }, { text: 'clinic', role: 'c2', font: 'tight', size: 24, ox: 26 }] },
];

const CITY_GATE_RGB_50: CaptionPreset[] = Array.from({ length: 50 }, (_, i) => {
  const g = CITY_GATE_GRADIENTS[i];
  const ly = CG_RGB_LAYOUTS[i % CG_RGB_LAYOUTS.length];
  const ch = RGB_CHOREOS[Math.floor(i / CG_RGB_LAYOUTS.length) % RGB_CHOREOS.length];
  const useFlowGrads = i % 2 === 1;
  const lines = buildRgbStackedLines(ly.defs, g, ch.entries, ch.exits, i + 3, useFlowGrads);
  const lineTag = ly.defs.length === 4 ? '4-line' : '3-line';

  return makePresetShell(
    `cg-rgb-${String(i + 1).padStart(2, '0')}`,
    `RGB · ${ly.name} · ${g.name}`,
    'rgb-trendy',
    ['rgb trendy', lineTag, 'stacked', 'bold'],
    g,
    lines,
    ly.gap,
    {
      entry: ch.entries[0],
      exit: ch.exits[0],
      granularity: 'line',
      sound: ch.sound,
      easing: i % 2 === 0 ? 'springPop' : 'expoOut',
      glowAnim: i % 3 === 0 ? 'slide-glow' : 'none',
      glowIntensity: useFlowGrads ? 46 : 38,
      glowRadius: useFlowGrads ? 13 : 11,
      effects: ch.sound === 'glitch' ? [makeEffect('fx1', 'rgbSplit', g.c1, 44)] : useFlowGrads ? [makeEffect('fx1', 'lightSweep', g.base, 46)] : [],
      lineStagger: 5,
    }
  );
});

// =========================================================================
// 2. SINGLE-LINE (25 presets — clean luminous horizontal motions)
// =========================================================================
const SINGLE_TEXTS = [
  'City Gate Medical Center',
  'CITY GATE MEDICAL CENTER',
  'City Gate Care For Life',
  'Trusted Healthcare Daily',
  'Modern Medical Excellence',
];

const CITY_GATE_1LINE: CaptionPreset[] = Array.from({ length: 25 }, (_, i) => {
  const g = CITY_GATE_GRADIENTS[50 + i];
  const recipe = MOTION_RECIPES[i];
  const used = new Set<string>();
  const font = HERO_FONTS[i % HERO_FONTS.length];
  used.add(font);
  const label = FONT_LABEL.get(font) || 'Sans';
  const text = SINGLE_TEXTS[i % SINGLE_TEXTS.length];
  const isScript = SCRIPT_FONTS.has(font);
  const isTall = TALL_FONTS.has(font);
  const isWide = WIDE_FONTS.has(font);
  const size = isTall ? 52 : isWide ? 34 : isScript ? 48 : SERIF_FONTS.has(font) ? 40 : 38;
  const wordOverrides: Record<number, StyleOverride> = {};
  if (i % 3 === 1) {
    wordOverrides[1] = { fill: makeRoleGrad(g.c2, g.c3, 120, g.animated, g.flowSpeed) };
  }

  const lines: CaptionLine[] = [
    makeLine('l1', {
      text,
      fontFamily: font,
      fontSize: size,
      fontWeight: weightFor(font, true),
      italic: i % 5 === 2 && !isScript,
      letterSpacing: isScript ? 0 : isTall ? 1.4 : isWide ? 0.2 : -0.5,
      textCase: isTall ? 'uppercase' : 'none',
      fill: makeCgFill(g, recipe.glassOpacity ?? 100),
      glowColor: g.glow,
      glowStrength: recipe.glowAnim === 'none' ? 0 : 11,
      entryAnimation: recipe.entry,
      exitAnimation: recipe.exit,
      wordOverrides,
    }),
  ];

  return makePresetShell(
    `cg-1l-${String(i + 1).padStart(2, '0')}`,
    `1-Line · ${recipe.label} · ${label}`,
    '1-line',
    ['single-line', recipe.label.toLowerCase(), label.toLowerCase()],
    g,
    lines,
    0,
    {
      entry: recipe.entry,
      exit: recipe.exit,
      granularity: recipe.granularity,
      sound: recipe.sound,
      easing: recipe.easing,
      motionBlur: recipe.motionBlur,
      bounce: recipe.bounce,
      glowAnim: recipe.glowAnim,
      glowIntensity: recipe.glowAnim === 'none' ? 0 : 38,
      effects: recipe.effect ? [makeEffect('fx1', recipe.effect, g.glow, 48)] : [],
      decoration: recipe.decoration,
      threeDDepth: recipe.threeDDepth,
      glassOpacity: recipe.glassOpacity,
    }
  );
});

// =========================================================================
// 3. 2-LINE (25 presets — bold high-contrast pairings)
// =========================================================================
const TWO_LINE_COPY: Array<[string, string]> = [
  ['City Gate', 'Medical Center'],
  ['TRUSTED', 'City Gate Care'],
  ['MODERN', 'HEALTHCARE'],
  ['City Gate', 'ALWAYS WITH YOU'],
  ['CARING FOR', 'Every Family'],
];

const CITY_GATE_2LINE: CaptionPreset[] = Array.from({ length: 25 }, (_, i) => {
  const g = CITY_GATE_GRADIENTS[75 + i];
  const recipe = MOTION_RECIPES[(i + 5) % MOTION_RECIPES.length];
  const used = new Set<string>();
  const f1 = pickDistinctFromRole(i % 2 === 0 ? 'bold' : 'tight', i * 3 + 2, used);
  const f2 = pickDistinctFromRole(i % 3 === 0 ? 'serif' : i % 3 === 1 ? 'caps' : 'script', i * 5 + 1, used);
  const label = FONT_LABEL.get(f1) || 'Sans';
  const [topText, botText] = TWO_LINE_COPY[i % TWO_LINE_COPY.length];
  const topHero = i % 2 === 0;
  const altEntries: AnimationType[] = ['slide-left', 'slide-right', 'slide-up', 'blur-reveal', 'elastic-pop'];

  const lines: CaptionLine[] = [
    makeLine('l1', {
      text: topText,
      fontFamily: f1,
      fontSize: topHero ? (TALL_FONTS.has(f1) ? 62 : WIDE_FONTS.has(f1) ? 46 : 54) : 26,
      fontWeight: weightFor(f1, topHero),
      italic: !topHero && i % 3 === 0 && !SCRIPT_FONTS.has(f1),
      letterSpacing: topHero ? -0.8 : 3.2,
      textCase: topHero ? 'none' : 'uppercase',
      fill: topHero ? makeCgFill(g, recipe.glassOpacity ?? 100, 0) : makeSolidFill(g.base),
      glowColor: g.glow,
      glowStrength: 10,
      entryAnimation: i % 2 === 0 ? recipe.entry : altEntries[i % altEntries.length],
      exitAnimation: recipe.exit,
    }),
    makeLine('l2', {
      text: botText,
      fontFamily: f2,
      fontSize: topHero
        ? SCRIPT_FONTS.has(f2) ? 38 : TALL_FONTS.has(f2) ? 34 : 26
        : SCRIPT_FONTS.has(f2) ? 58 : TALL_FONTS.has(f2) ? 62 : 48,
      fontWeight: weightFor(f2, !topHero),
      letterSpacing: SCRIPT_FONTS.has(f2) ? 0 : topHero ? 2.4 : -0.6,
      textCase: SCRIPT_FONTS.has(f2) ? 'none' : topHero ? 'none' : TALL_FONTS.has(f2) ? 'uppercase' : 'none',
      fill: topHero ? makeRoleGrad(g.c2, g.c3, 145, g.animated, g.flowSpeed) : makeCgFill(g, recipe.glassOpacity ?? 100, 60),
      glowColor: g.c2,
      glowStrength: 11,
      entryAnimation: i % 2 === 0 ? altEntries[(i + 1) % altEntries.length] : recipe.entry,
      exitAnimation: recipe.exit,
    }),
  ];

  return makePresetShell(
    `cg-2l-${String(i + 1).padStart(2, '0')}`,
    `2-Line · ${recipe.label} · ${label}`,
    '2-line',
    ['two-line', recipe.label.toLowerCase(), label.toLowerCase()],
    g,
    lines,
    -3,
    {
      entry: recipe.entry,
      exit: recipe.exit,
      granularity: recipe.granularity,
      sound: recipe.sound,
      easing: recipe.easing,
      motionBlur: recipe.motionBlur,
      bounce: recipe.bounce,
      glowAnim: recipe.glowAnim,
      glowIntensity: 40,
      effects: recipe.effect ? [makeEffect('fx1', recipe.effect, g.glow, 46)] : [],
      decoration: recipe.decoration,
      threeDDepth: recipe.threeDDepth,
      glassOpacity: recipe.glassOpacity,
    }
  );
});

// =========================================================================
// 4. 3-LINE (25 presets — exact stacked RGB Trendy / 3-Line editorial DNA!)
// =========================================================================
const CG_THREE_LINE_LAYOUTS: Array<{ name: string; gap: number; defs: StackLineDef[] }> = [
  { name: '3L Classic Gate', gap: -7, defs: [{ text: 'trusted by', role: 'base', font: 'tight', size: 22, ox: -24 }, { text: 'CITY GATE', role: 'c1', font: 'caps', size: 50 }, { text: 'medical', role: 'c2', font: 'script', size: 46, ox: 26 }] },
  { name: '3L Bold Stack', gap: -6, defs: [{ text: 'welcome to', role: 'c3', font: 'tight', size: 20, ox: -18 }, { text: 'city gate', role: 'base', font: 'bold', size: 48 }, { text: 'MEDICAL', role: 'c1', font: 'caps', size: 42, ox: 14 }] },
  { name: '3L Editorial Serif', gap: -6, defs: [{ text: 'trusted', role: 'base', font: 'serif', size: 28, ox: -22 }, { text: 'City Gate', role: 'c1', font: 'bold', size: 48 }, { text: 'medical center', role: 'c2', font: 'tight', size: 24, ox: 24 }] },
  { name: '3L Script Lead', gap: -8, defs: [{ text: 'healthy', role: 'c1', font: 'script', size: 36, ox: -26 }, { text: 'CITY GATE', role: 'base', font: 'caps', size: 50 }, { text: 'lives', role: 'c2', font: 'bold', size: 34, ox: 22 }] },
  { name: '3L Center Clean', gap: -5, defs: [{ text: 'precision', role: 'base', font: 'tight', size: 20 }, { text: 'CITY GATE', role: 'c1', font: 'bold', size: 48 }, { text: 'medical care', role: 'c2', font: 'serif', size: 28 }] },
  { name: '3L Diagonal Step', gap: -7, defs: [{ text: 'expert', role: 'base', font: 'tight', size: 24, ox: -34 }, { text: 'city gate', role: 'c1', font: 'bold', size: 46 }, { text: 'care', role: 'c2', font: 'script', size: 44, ox: 36 }] },
  { name: '3L Tall Caps Trio', gap: -6, defs: [{ text: 'MODERN', role: 'base', font: 'caps', size: 28, ox: -12 }, { text: 'CITY GATE', role: 'c1', font: 'bold', size: 50 }, { text: 'CENTER', role: 'c2', font: 'tight', size: 32, ox: 14 }] },
  { name: '3L Soft Contrast', gap: -7, defs: [{ text: 'always here', role: 'c3', font: 'tight', size: 22, ox: -20 }, { text: 'City Gate', role: 'base', font: 'serif', size: 46 }, { text: 'for you', role: 'c1', font: 'script', size: 44, ox: 24 }] },
  { name: '3L Split Accent', gap: -7, defs: [{ text: 'trusted', role: 'base', font: 'tight', size: 22, ox: -24 }, { text: 'city gate', role: 'base', font: 'bold', size: 38, wordColor: { 1: 'c1' }, wordFont: { 1: 'script' }, wordScale: { 1: 1.28 } }, { text: 'center', role: 'c2', font: 'caps', size: 28, ox: 32 }] },
  { name: '3L Pure Minimal', gap: -5, defs: [{ text: 'your health', role: 'base', font: 'tight', size: 20 }, { text: 'City Gate', role: 'c1', font: 'bold', size: 48 }, { text: 'medical', role: 'c2', font: 'caps', size: 34 }] },
];

const CITY_GATE_3LINE: CaptionPreset[] = Array.from({ length: 25 }, (_, i) => {
  const g = CITY_GATE_GRADIENTS[100 + i];
  const ly = CG_THREE_LINE_LAYOUTS[i % CG_THREE_LINE_LAYOUTS.length];
  const ch = RGB_CHOREOS[i % RGB_CHOREOS.length];
  const useFlowGrads = i % 2 === 0;
  const lines = buildRgbStackedLines(ly.defs, g, ch.entries, ch.exits, i + 17, useFlowGrads);

  return makePresetShell(
    `cg-3l-${String(i + 1).padStart(2, '0')}`,
    `${ly.name} · ${g.name}`,
    '3-line',
    ['three-line', 'stacked', 'rgb trendy'],
    g,
    lines,
    ly.gap,
    {
      entry: ch.entries[0],
      exit: ch.exits[0],
      granularity: 'line',
      sound: ch.sound,
      easing: i % 2 === 0 ? 'springPop' : 'expoOut',
      glowAnim: i % 2 === 0 ? 'slide-glow' : 'none',
      glowIntensity: 42,
      glowRadius: 12,
      effects: useFlowGrads ? [makeEffect('fx1', 'lightSweep', g.base, 44)] : [],
      lineStagger: 5,
    }
  );
});

// =========================================================================
// 5. 4-LINE (25 presets — exact stacked RGB Trendy / 4-Line editorial DNA!)
// =========================================================================
const CG_FOUR_LINE_LAYOUTS: Array<{ name: string; gap: number; defs: StackLineDef[] }> = [
  { name: '4L Classic Gate', gap: -7, defs: [{ text: 'welcome', role: 'base', font: 'bold', size: 32, ox: -28 }, { text: 'to', role: 'c1', font: 'script', size: 34, ox: 16 }, { text: 'CITY GATE', role: 'c3', font: 'caps', size: 46 }, { text: 'medical', role: 'c2', font: 'serif', size: 34, ox: 20 }] },
  { name: '4L Offset Rhythm', gap: -7, defs: [{ text: 'trusted', role: 'base', font: 'bold', size: 34, ox: -26 }, { text: 'BY', role: 'c1', font: 'caps', size: 26, ox: 22 }, { text: 'city gate', role: 'c2', font: 'script', size: 42, ox: -8 }, { text: 'center', role: 'c3', font: 'tight', size: 30, ox: 26 }] },
  { name: '4L Tall Editorial', gap: -6, defs: [{ text: 'EXPERT', role: 'base', font: 'tight', size: 20 }, { text: 'MEDICAL', role: 'c2', font: 'serif', size: 24 }, { text: 'CITY GATE', role: 'c1', font: 'caps', size: 48 }, { text: 'CENTER', role: 'c3', font: 'bold', size: 30 }] },
  { name: '4L Diagonal Flow', gap: -6, defs: [{ text: 'your', role: 'base', font: 'bold', size: 28, ox: -38 }, { text: 'health', role: 'c1', font: 'tight', size: 24, ox: -14 }, { text: 'city gate', role: 'c2', font: 'caps', size: 44, ox: 8 }, { text: 'care', role: 'c3', font: 'script', size: 38, ox: 34 }] },
  { name: '4L Script Hero', gap: -7, defs: [{ text: 'modern', role: 'base', font: 'tight', size: 24, ox: -18 }, { text: 'care at', role: 'c3', font: 'serif', size: 26, ox: 18 }, { text: 'City Gate', role: 'c1', font: 'script', size: 48 }, { text: 'CENTER', role: 'c2', font: 'caps', size: 30, ox: 16 }] },
  { name: '4L Serif Luxury', gap: -6, defs: [{ text: 'pure', role: 'base', font: 'serif', size: 26, ox: -20 }, { text: 'trust', role: 'c1', font: 'script', size: 28, ox: 20 }, { text: 'CITY GATE', role: 'c3', font: 'caps', size: 44 }, { text: 'medical', role: 'c2', font: 'tight', size: 30, ox: -8 }] },
  { name: '4L Punch Bold', gap: -7, defs: [{ text: 'CARE', role: 'c1', font: 'caps', size: 34, ox: -18 }, { text: 'AT', role: 'base', font: 'tight', size: 24, ox: 22 }, { text: 'CITY GATE', role: 'c3', font: 'bold', size: 44 }, { text: 'CLINIC', role: 'c2', font: 'serif', size: 32, ox: -10 }] },
  { name: '4L Soft Wave', gap: -7, defs: [{ text: 'safe', role: 'c2', font: 'bold', size: 30, ox: -20 }, { text: 'hands', role: 'base', font: 'script', size: 32, ox: 14 }, { text: 'city gate', role: 'c1', font: 'caps', size: 44, ox: -10 }, { text: 'medical', role: 'c3', font: 'tight', size: 24, ox: 22 }] },
  { name: '4L Studio Pro', gap: -6, defs: [{ text: 'welcome to', role: 'base', font: 'tight', size: 20, ox: -18 }, { text: 'CITY GATE', role: 'c1', font: 'caps', size: 46 }, { text: 'medical', role: 'c2', font: 'script', size: 40, ox: 18 }, { text: 'center', role: 'c3', font: 'serif', size: 24, ox: 38 }] },
  { name: '4L Clean Stack', gap: -5, defs: [{ text: 'precision', role: 'base', font: 'tight', size: 26 }, { text: 'and care', role: 'c1', font: 'serif', size: 24 }, { text: 'city gate', role: 'c2', font: 'bold', size: 40 }, { text: 'center', role: 'c3', font: 'caps', size: 34 }] },
];

const CITY_GATE_4LINE: CaptionPreset[] = Array.from({ length: 25 }, (_, i) => {
  const g = CITY_GATE_GRADIENTS[125 + i];
  const ly = CG_FOUR_LINE_LAYOUTS[i % CG_FOUR_LINE_LAYOUTS.length];
  const ch = RGB_CHOREOS[(i + 1) % RGB_CHOREOS.length];
  const useFlowGrads = i % 2 === 1;
  const lines = buildRgbStackedLines(ly.defs, g, ch.entries, ch.exits, i + 43, useFlowGrads);

  return makePresetShell(
    `cg-4l-${String(i + 1).padStart(2, '0')}`,
    `${ly.name} · ${g.name}`,
    '4-line',
    ['four-line', 'stacked', 'rgb trendy'],
    g,
    lines,
    ly.gap,
    {
      entry: ch.entries[0],
      exit: ch.exits[0],
      granularity: 'line',
      sound: ch.sound,
      easing: i % 2 === 0 ? 'springPop' : 'expoOut',
      glowAnim: i % 2 === 1 ? 'slide-glow' : 'none',
      glowIntensity: 42,
      glowRadius: 12,
      effects: useFlowGrads ? [makeEffect('fx1', 'lightSweep', g.base, 44)] : [],
      lineStagger: 5,
    }
  );
});

export const CITY_GATE_100_PRESETS: CaptionPreset[] = [
  ...CITY_GATE_RGB_50,
  ...CITY_GATE_1LINE,
  ...CITY_GATE_2LINE,
  ...CITY_GATE_3LINE,
  ...CITY_GATE_4LINE,
];
