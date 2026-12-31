import type {
  AnimationType,
  CaptionLine,
  CaptionPreset,
  DecorationConfig,
  DecorationShape,
  EffectLayer,
  FillConfig,
  GlowAnimMode,
  MotionGranularity,
  PresetCategory,
  ShadowLayer,
  SpecialEffectType,
  StrokeLayer,
  ThreeDConfig,
} from '../types/caption';
import { SPECIAL_EFFECT_CATALOG } from '../types/caption';
import { SHINE_SHORTS_PRESETS } from './shineShorts50';
import { CURATED_5000_PRESETS } from './curated5000';
import { CITY_GATE_100_PRESETS } from './cityGate100';
import { PRESETS_2027 } from './presets2027';
import { LIQUID_GLASS_120_PRESETS } from './liquidGlass50';

const F = {
  outfit: '"Outfit", sans-serif',
  jakarta: '"Plus Jakarta Sans", sans-serif',
  montserrat: '"Montserrat", sans-serif',
  barlow: '"Barlow Condensed", sans-serif',
  anton: '"Anton", sans-serif',
  bebas: '"Bebas Neue", sans-serif',
  oswald: '"Oswald", sans-serif',
  russo: '"Russo One", sans-serif',
  righteous: '"Righteous", sans-serif',
  syne: '"Syne", sans-serif',
  playfair: '"Playfair Display", serif',
  bodoni: '"Bodoni Moda", serif',
  cormorant: '"Cormorant Garamond", serif',
  cinzel: '"Cinzel", serif',
  dancing: '"Dancing Script", cursive',
  satisfy: '"Satisfy", cursive',
  pacifico: '"Pacifico", cursive',
  marker: '"Permanent Marker", cursive',
  mono: '"JetBrains Mono", monospace',
};

export function solidFill(color: string, opacity = 100): FillConfig {
  return {
    mode: 'solid',
    solidColor: color,
    stops: [
      { id: 's1', color, position: 0, opacity: 100 },
      { id: 's2', color: '#E2E8F0', position: 100, opacity: 100 },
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

export function linearFill(c1: string, c2: string, angle = 90, c3?: string): FillConfig {
  const stops = c3
    ? [
        { id: 's1', color: c1, position: 0, opacity: 100 },
        { id: 's2', color: c2, position: 52, opacity: 100 },
        { id: 's3', color: c3, position: 100, opacity: 100 },
      ]
    : [
        { id: 's1', color: c1, position: 0, opacity: 100 },
        { id: 's2', color: c2, position: 100, opacity: 100 },
      ];
  return {
    mode: 'linear',
    solidColor: c1,
    stops,
    angle,
    direction: 'custom',
    scale: 100,
    offsetX: 0,
    offsetY: 0,
    opacity: 100,
    reversed: false,
  };
}

export function makeEffect(
  id: string,
  type: SpecialEffectType,
  overrides: Partial<EffectLayer> = {}
): EffectLayer {
  const info = SPECIAL_EFFECT_CATALOG.find((e) => e.type === type)!;
  return {
    id,
    type,
    label: info.label,
    enabled: true,
    color: info.defaultColor,
    intensity: 55,
    strength: 48,
    size: 40,
    direction: 135,
    opacity: 85,
    blendMode: 'normal',
    animated: type === 'lightSweep' || type === 'glitch' || type === 'distortion',
    keyframeSpeed: 1,
    ...overrides,
  };
}

function makeLine(id: string, partial: Partial<CaptionLine> & { text: string }): CaptionLine {
  return {
    id,
    fontFamily: F.montserrat,
    fontSize: 54,
    fontWeight: 800,
    italic: false,
    underline: false,
    strikethrough: false,
    letterSpacing: -0.5,
    wordSpacing: 2,
    lineHeight: 1.0,
    textCase: 'none',
    align: 'center',
    offsetX: 0,
    offsetY: 0,
    scale: 1,
    rotation: 0,
    fill: solidFill('#FFFFFF'),
    useGroupFill: false,
    wordOverrides: {},
    letterOverrides: {},
    ...partial,
  };
}

export function makeDefaultThreeD(overrides: Partial<ThreeDConfig> = {}): ThreeDConfig {
  return {
    enabled: false,
    extrusionDepth: 0,
    extrusionColor: '#0F172A',
    bevelSize: 0,
    bevelColor: '#FFFFFF',
    bevelSoftness: 30,
    highlightColor: '#FFFFFF',
    reflectionIntensity: 0,
    metallicIntensity: 0,
    surfaceRoughness: 30,
    lightDirection: 135,
    lightColor: '#FFFFFF',
    perspective: 900,
    rotateX: 0,
    rotateY: 0,
    rotateZ: 0,
    ...overrides,
  };
}

function makeDefaultDecoration(overrides: Partial<DecorationConfig> = {}): DecorationConfig {
  return {
    shape: 'none',
    enabled: false,
    color: '#93C5FD',
    secondaryColor: '#FFFFFF',
    size: 100,
    offsetX: 0,
    offsetY: 0,
    thickness: 2,
    opacity: 75,
    ...overrides,
  };
}

function makeShadow(overrides: Partial<ShadowLayer> & { id: string }): ShadowLayer {
  return {
    enabled: true,
    type: 'drop',
    color: '#000000',
    opacity: 42,
    angle: 135,
    distance: 6,
    offsetX: 0,
    offsetY: 6,
    blur: 14,
    softness: 40,
    spread: 0,
    ...overrides,
  };
}

function makeStroke(overrides: Partial<StrokeLayer> & { id: string }): StrokeLayer {
  return {
    enabled: false,
    useGradient: false,
    color: '#FFFFFF',
    gradientEndColor: '#94A3B8',
    gradientAngle: 90,
    width: 1.5,
    opacity: 100,
    position: 'outside',
    join: 'round',
    softness: 0,
    ...overrides,
  };
}

// 10 Refined, Professional, Horizontal Design Themes (NO muddy neon shadows!)
interface DesignTheme {
  name: string;
  topText: string;
  mainText: string;
  isTwoLine: boolean;
  fontMain: string;
  fontSub: string;
  weightMain: number;
  italicMain: boolean;
  textCase: 'none' | 'uppercase';
  letterSpacing: number;
  fill: () => FillConfig;
  subColor: string;
  glowEnabled: boolean;
  glowColor: string;
  glowRadius: number;
  glowIntensity: number;
  glowAnim: GlowAnimMode;
  effect?: SpecialEffectType;
  decoration?: DecorationShape;
  outline?: boolean;
  sound: 'pop' | 'whoosh' | 'glitch' | 'click';
  threeDDepth?: number;
}

const DESIGN_THEMES: DesignTheme[] = [
  {
    name: 'Studio White',
    topText: '',
    mainText: 'Clean Motion Title',
    isTwoLine: false,
    fontMain: F.jakarta,
    fontSub: F.jakarta,
    weightMain: 800,
    italicMain: false,
    textCase: 'none',
    letterSpacing: -1,
    fill: () => solidFill('#F8FAFC'),
    subColor: '#CBD5E1',
    glowEnabled: true,
    glowColor: '#E2E8F0',
    glowRadius: 10,
    glowIntensity: 32,
    glowAnim: 'slide-glow',
    sound: 'click',
  },
  {
    name: 'Silver Chrome',
    topText: 'BROADCAST SERIES',
    mainText: 'MODERN DESIGN',
    isTwoLine: true,
    fontMain: F.montserrat,
    fontSub: F.jakarta,
    weightMain: 900,
    italicMain: false,
    textCase: 'uppercase',
    letterSpacing: 1,
    fill: () => linearFill('#FFFFFF', '#94A3B8', 180, '#E2E8F0'),
    subColor: '#94A3B8',
    glowEnabled: true,
    glowColor: '#CBD5E1',
    glowRadius: 12,
    glowIntensity: 38,
    glowAnim: 'slide-glow',
    effect: 'lightSweep',
    sound: 'whoosh',
  },
  {
    name: 'Champagne Gold',
    topText: 'signature edition',
    mainText: 'Pure Elegance',
    isTwoLine: true,
    fontMain: F.playfair,
    fontSub: F.jakarta,
    weightMain: 800,
    italicMain: true,
    textCase: 'none',
    letterSpacing: 0,
    fill: () => linearFill('#FFFBEB', '#D9A441', 165, '#FDE68A'),
    subColor: '#E5E7EB',
    glowEnabled: true,
    glowColor: '#EAB308',
    glowRadius: 12,
    glowIntensity: 34,
    glowAnim: 'slide-glow',
    effect: 'gold',
    decoration: 'double-line',
    sound: 'whoosh',
  },
  {
    name: 'Arctic Sky',
    topText: '',
    mainText: 'MAKE IT MOVE',
    isTwoLine: false,
    fontMain: F.barlow,
    fontSub: F.jakarta,
    weightMain: 800,
    italicMain: true,
    textCase: 'uppercase',
    letterSpacing: 1.5,
    fill: () => linearFill('#E0F2FE', '#38BDF8', 95, '#0284C7'),
    subColor: '#E0F2FE',
    glowEnabled: true,
    glowColor: '#38BDF8',
    glowRadius: 13,
    glowIntensity: 42,
    glowAnim: 'slide-glow',
    decoration: 'light-streak',
    sound: 'pop',
  },
  {
    name: 'Coral Sunset',
    topText: 'NEXT CHAPTER',
    mainText: 'BIGGER VISION',
    isTwoLine: true,
    fontMain: F.outfit,
    fontSub: F.oswald,
    weightMain: 800,
    italicMain: false,
    textCase: 'none',
    letterSpacing: -0.5,
    fill: () => linearFill('#FEF08A', '#FB923C', 110, '#F43F5E'),
    subColor: '#FDE68A',
    glowEnabled: true,
    glowColor: '#F97316',
    glowRadius: 12,
    glowIntensity: 36,
    glowAnim: 'none',
    sound: 'pop',
  },
  {
    name: 'Emerald Crisp',
    topText: '',
    mainText: 'Growth Starts Now',
    isTwoLine: false,
    fontMain: F.syne,
    fontSub: F.jakarta,
    weightMain: 800,
    italicMain: false,
    textCase: 'none',
    letterSpacing: -0.5,
    fill: () => linearFill('#ECFDF5', '#34D399', 100, '#059669'),
    subColor: '#D1FAE5',
    glowEnabled: true,
    glowColor: '#10B981',
    glowRadius: 12,
    glowIntensity: 36,
    glowAnim: 'slide-glow',
    decoration: 'underline',
    sound: 'click',
  },
  {
    name: 'Royal Indigo',
    topText: 'creative flow',
    mainText: 'Level Up Today',
    isTwoLine: true,
    fontMain: F.russo,
    fontSub: F.dancing,
    weightMain: 700,
    italicMain: false,
    textCase: 'none',
    letterSpacing: 0.5,
    fill: () => linearFill('#EEF2FF', '#818CF8', 115, '#6366F1'),
    subColor: '#C7D2FE',
    glowEnabled: true,
    glowColor: '#6366F1',
    glowRadius: 14,
    glowIntensity: 40,
    glowAnim: 'slide-glow',
    sound: 'whoosh',
  },
  {
    name: 'Crimson Editorial',
    topText: '',
    mainText: 'BOLD STATEMENT',
    isTwoLine: false,
    fontMain: F.anton,
    fontSub: F.jakarta,
    weightMain: 400,
    italicMain: false,
    textCase: 'uppercase',
    letterSpacing: 2,
    fill: () => linearFill('#FFE4E6', '#FB7185', 140, '#E11D48'),
    subColor: '#FFE4E6',
    glowEnabled: true,
    glowColor: '#F43F5E',
    glowRadius: 11,
    glowIntensity: 34,
    glowAnim: 'none',
    decoration: 'brush-underline',
    sound: 'glitch',
  },
  {
    name: 'Hollow Outline',
    topText: 'MINIMAL FRAME',
    mainText: 'PURE CLARITY',
    isTwoLine: true,
    fontMain: F.bebas,
    fontSub: F.mono,
    weightMain: 700,
    italicMain: false,
    textCase: 'uppercase',
    letterSpacing: 3,
    fill: () => solidFill('#F1F5F9'),
    subColor: '#94A3B8',
    glowEnabled: true,
    glowColor: '#93C5FD',
    glowRadius: 9,
    glowIntensity: 28,
    glowAnim: 'slide-glow',
    outline: true,
    sound: 'click',
  },
  {
    name: 'Cinema 3D Slate',
    topText: '',
    mainText: 'EVEREST STUDIO',
    isTwoLine: false,
    fontMain: F.cinzel,
    fontSub: F.jakarta,
    weightMain: 800,
    italicMain: false,
    textCase: 'uppercase',
    letterSpacing: 3.5,
    fill: () => linearFill('#FFFFFF', '#CBD5E1', 180, '#64748B'),
    subColor: '#CBD5E1',
    glowEnabled: true,
    glowColor: '#94A3B8',
    glowRadius: 10,
    glowIntensity: 26,
    glowAnim: 'slide-glow',
    effect: 'silver',
    threeDDepth: 5,
    sound: 'whoosh',
  },
];

// Every preset uses "made by everestmotion" cleanly sized for horizontal 16:9 framing
const WIDE_FONTS = new Set([F.syne, F.russo, F.cinzel, F.righteous, F.mono]);
const TALL_FONTS = new Set([F.bebas, F.anton, F.barlow, F.oswald]);

function getSingleLineFontSize(fontMain: string): number {
  if (TALL_FONTS.has(fontMain)) return 56;
  if (WIDE_FONTS.has(fontMain)) return 36;
  if (fontMain === F.playfair || fontMain === F.bodoni || fontMain === F.cormorant) return 44;
  return 41;
}

function getMainWordFontSize(fontMain: string): number {
  if (TALL_FONTS.has(fontMain)) return 68;
  if (WIDE_FONTS.has(fontMain)) return 46;
  if (fontMain === F.playfair || fontMain === F.bodoni || fontMain === F.cormorant) return 56;
  return 52;
}

function buildMotionPreset(
  index: number,
  family: Exclude<PresetCategory, 'All' | 'Custom'>,
  motionVal: AnimationType,
  motionLabel: string,
  granularity: MotionGranularity,
  theme: DesignTheme,
  themeIdx: number
): CaptionPreset {
  const isWideTwoLine = theme.isTwoLine;
  const line1Entry: AnimationType = isWideTwoLine
    ? (themeIdx % 2 === 0 ? 'slide-left' : motionVal)
    : motionVal;
  const line2Entry: AnimationType = isWideTwoLine
    ? (themeIdx % 2 === 0 ? 'slide-right' : motionVal)
    : motionVal;

  const lines: CaptionLine[] = isWideTwoLine
    ? [
        makeLine('l1', {
          text: 'made by',
          fontFamily: theme.fontSub,
          fontSize: theme.fontSub === F.dancing ? 34 : 20,
          fontWeight: theme.fontSub === F.dancing ? 700 : 600,
          letterSpacing: theme.fontSub === F.dancing ? 0 : 4.5,
          textCase: 'none',
          fill: solidFill(theme.subColor),
          entryAnimation: line1Entry,
          exitAnimation: 'slide-left',
        }),
        makeLine('l2', {
          text: 'everestmotion',
          fontFamily: theme.fontMain,
          fontSize: getMainWordFontSize(theme.fontMain),
          fontWeight: theme.weightMain,
          italic: theme.italicMain,
          letterSpacing: Math.min(theme.letterSpacing, 1.5),
          textCase: 'none',
          isOutlineOnly: theme.outline,
          strokeColor: theme.outline ? '#E2E8F0' : undefined,
          strokeWidth: theme.outline ? 1.6 : 0,
          fill: theme.fill(),
          glowColor: theme.glowColor,
          glowStrength: theme.glowRadius,
          entryAnimation: line2Entry,
          exitAnimation: 'slide-right',
        }),
      ]
    : [
        makeLine('l1', {
          text: 'made by everestmotion',
          fontFamily: theme.fontMain,
          fontSize: getSingleLineFontSize(theme.fontMain),
          fontWeight: theme.weightMain,
          italic: theme.italicMain,
          letterSpacing: Math.min(theme.letterSpacing, 1.2),
          textCase: 'none',
          isOutlineOnly: theme.outline,
          strokeColor: theme.outline ? '#F1F5F9' : undefined,
          strokeWidth: theme.outline ? 1.6 : 0,
          fill: theme.fill(),
          glowColor: theme.glowColor,
          glowStrength: theme.glowRadius,
          entryAnimation: motionVal,
          exitAnimation: 'fade',
        }),
      ];

  const effects: EffectLayer[] = [];
  if (theme.effect) {
    effects.push(makeEffect('fx1', theme.effect, { color: theme.glowColor, intensity: 58, opacity: 75 }));
  }
  if (family === 'Dynamic' && (motionVal === 'glitch-in' || motionVal === 'flicker')) {
    effects.push(makeEffect('fx-rgb', 'rgbSplit', { color: '#38BDF8', intensity: 48, opacity: 70 }));
  }
  if (theme.glowAnim === 'slide-glow' && !effects.some((e) => e.type === 'lightSweep')) {
    effects.push(makeEffect('fx-sw', 'lightSweep', { color: '#FFFFFF', intensity: 60, opacity: 75 }));
  }

  const exitAnim: AnimationType =
    family === 'Slide' ? 'slide-right' : family === 'Zoom' ? 'zoom-out' : family === 'Pop' ? 'pop-out' : 'fade';

  return {
    id: `m-${family.toLowerCase()}-${String(index).padStart(3, '0')}-${themeIdx}`,
    name: `${motionLabel} · ${theme.name}`,
    category: family,
    tags: [family.toLowerCase(), motionLabel.toLowerCase(), theme.name.toLowerCase(), granularity, 'horizontal', '16:9'],
    lineage: 'motion1000',
    aspectHint: '16:9',
    wrap: false,
    align: 'center',
    lineGap: isWideTwoLine ? 4 : 0,
    lines,
    fill: theme.fill(),
    strokes: [makeStroke({ id: 'st1', enabled: false })],
    shadows: [makeShadow({ id: 'sh1', color: '#000000', opacity: 44, offsetX: 0, offsetY: 6, blur: 14 })],
    glow: {
      enabled: theme.glowEnabled,
      innerGlow: false,
      outerGlow: true,
      color: theme.glowColor,
      secondaryColor: '#FFFFFF',
      intensity: theme.glowIntensity,
      radius: theme.glowRadius,
      opacity: 68,
      spread: 4,
      softness: 38,
      neonIntensity: 18,
      neonFlicker: motionVal === 'flicker' ? 50 : 0,
      animation: theme.glowAnim,
    },
    effects,
    threeD: makeDefaultThreeD(
      theme.threeDDepth
        ? { enabled: true, extrusionDepth: theme.threeDDepth, extrusionColor: '#1E293B', bevelSize: 1, metallicIntensity: 68 }
        : {}
    ),
    background: {
      enabled: false,
      useGradient: false,
      color: '#111827',
      gradientColorEnd: '#1E293B',
      gradientAngle: 135,
      opacity: 75,
      paddingX: 24,
      paddingY: 12,
      cornerRadius: 10,
      borderColor: '#FFFFFF',
      borderThickness: 0,
    },
    decoration: makeDefaultDecoration(
      theme.decoration
        ? {
            enabled: true,
            shape: theme.decoration,
            color: theme.glowColor,
            secondaryColor: '#FFFFFF',
            size: 102,
            offsetY: theme.decoration === 'double-line' ? -4 : 18,
            thickness: 2,
            opacity: 72,
          }
        : {}
    ),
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
      entryAnimation: motionVal,
      exitAnimation: exitAnim,
      granularity,
      unitStaggerFrames: granularity === 'letter' ? 1.6 : granularity === 'word' ? 4 : 0,
      entryFrames: granularity === 'letter' ? 16 : 20,
      holdFrames: 68,
      exitFrames: 18,
      totalFrames: 106,
      fps: 30,
      speed: 1,
      direction: 'up',
      intensity: 82,
      easing: family === 'Pop' || family === 'Bounce' ? 'springPop' : family === 'Slide' ? 'expoOut' : 'easeOut',
      bezier: family === 'Pop' || family === 'Bounce' ? { x1: 0.22, y1: 1.38, x2: 0.36, y2: 1 } : { x1: 0.16, y1: 1, x2: 0.3, y2: 1 },
      motionBlur: family === 'Slide' || family === 'Zoom' || family === 'Bounce' ? 10 : 8,
      bounceStrength: family === 'Bounce' || family === 'Pop' ? 68 : 42,
      shakeStrength: 0,
      independentLines: true,
      lineStaggerFrames: 5,
      keyframes: [],
    },
    soundFx: {
      masterEnabled: true,
      masterVolume: 65,
      pop: { enabled: theme.sound === 'pop', volume: 70, offsetFrame: 0, autoSync: true },
      whoosh: { enabled: theme.sound === 'whoosh', volume: 62, offsetFrame: 0, autoSync: true },
      glitch: { enabled: theme.sound === 'glitch', volume: 52, offsetFrame: 1, autoSync: true },
      click: { enabled: theme.sound === 'click', volume: 56, offsetFrame: 4, autoSync: true },
    },
  };
}

// Studio presets + dedicated 2027, Liquid Glass, City Gate, and Shine Shorts collections
export const BUILT_IN_PRESETS: CaptionPreset[] = [
  ...PRESETS_2027,
  ...LIQUID_GLASS_120_PRESETS,
  ...CITY_GATE_100_PRESETS,
  ...SHINE_SHORTS_PRESETS,
  ...CURATED_5000_PRESETS,
];

export const PRESET_CATEGORIES: PresetCategory[] = [
  'All',
  '2027',
  'Liquid Glass',
  'City Gate',
  'Shine Shorts',
  'RGB Trendy',
  '3-Line',
  '4-Line',
  'Dynamic',
  'Gradient',
  'Bold',
  'Typewriter',
  'Transparent',
  '3D',
  'Pop',
  'Bounce',
  'Slide',
  'Zoom',
  'Custom',
];

export function clonePreset<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}
