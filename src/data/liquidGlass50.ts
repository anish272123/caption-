import type {
  CaptionLine,
  CaptionPreset,
  EffectLayer,
  FillConfig,
  LiquidGlassMaterial,
  LiquidGlassShape,
  SpecialEffectType,
  ThreeDConfig,
} from '../types/caption';
import { SPECIAL_EFFECT_CATALOG } from '../types/caption';
import { VIDEO_MOTION_RECIPES_2027 } from './presets2027';

function solidFill(color: string, opacity = 100): FillConfig {
  return {
    mode: 'solid',
    solidColor: color,
    stops: [
      { id: 's1', color, position: 0, opacity },
      { id: 's2', color: '#E2E8F0', position: 100, opacity },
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

function translucentLinearFill(
  c1: string,
  op1: number,
  c2: string,
  op2: number,
  angle = 155
): FillConfig {
  return {
    mode: 'linear',
    solidColor: c1,
    stops: [
      { id: 's1', color: c1, position: 0, opacity: op1 },
      { id: 's2', color: c2, position: 100, opacity: op2 },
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

function makeEffect(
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
    intensity: 88,
    strength: 92,
    size: 40,
    direction: 315,
    opacity: 90,
    blendMode: 'screen',
    animated: type === 'lightSweep',
    keyframeSpeed: 1,
    ...overrides,
  };
}

function makeDefaultThreeD(): ThreeDConfig {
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
    surfaceRoughness: 20,
    lightDirection: 315,
    lightColor: '#FFFFFF',
    perspective: 900,
    rotateX: 0,
    rotateY: 0,
    rotateZ: 0,
  };
}

const APPLE_FONTS = {
  jakarta: '"Plus Jakarta Sans", sans-serif',
  outfit: '"Outfit", sans-serif',
  dmSans: '"DM Sans", sans-serif',
  montserrat: '"Montserrat", sans-serif',
  poppins: '"Poppins", sans-serif',
  urbanist: '"Urbanist", sans-serif',
  syne: '"Syne", sans-serif',
  barlow: '"Barlow Condensed", sans-serif',
  playfair: '"Playfair Display", serif',
} as const;

export type LiquidGlassShapeFilterKey = LiquidGlassShape | 'glyph';

export interface LiquidGlassShapeDefinition {
  key: LiquidGlassShapeFilterKey;
  label: string;
  tag: string;
  videoRef: 'video-apple' | 'video-slab' | 'video-refract';
  containerShape?: LiquidGlassShape;
  paddingX: number;
  paddingY: number;
  cornerRadius: number;
  borderThickness: number;
  lineGap: number;
  buildLines: (
    material: LiquidGlassMaterialSpec,
    styleIdx: number,
    entry: CaptionLine['entryAnimation'],
    exit: CaptionLine['exitAnimation']
  ) => CaptionLine[];
}

export interface LiquidGlassMaterialSpec {
  key: LiquidGlassMaterial;
  label: string;
  bgStart: string;
  bgEnd: string;
  bgOpacity: number;
  borderColor: string;
  glassTint: string;
  causticA: string;
  causticB: string;
  textColor: string;
  subTextColor: string;
  refraction: number;
  sweep: boolean;
  azimuth: number;
}

export const LIQUID_GLASS_MATERIALS_10: LiquidGlassMaterialSpec[] = [
  {
    key: 'crystal',
    label: 'Crystal Clear',
    bgStart: '#FFFFFF',
    bgEnd: '#E0F2FE',
    bgOpacity: 14,
    borderColor: '#FFFFFF',
    glassTint: '#BAE6FD',
    causticA: '#7DD3FC',
    causticB: '#F9A8D4',
    textColor: '#FFFFFF',
    subTextColor: '#E0F2FE',
    refraction: 96,
    sweep: true,
    azimuth: 315,
  },
  {
    key: 'prism',
    label: 'Prism Caustic',
    bgStart: '#F0FDF4',
    bgEnd: '#E0F2FE',
    bgOpacity: 17,
    borderColor: '#FFFFFF',
    glassTint: '#A7F3D0',
    causticA: '#86EFAC',
    causticB: '#C084FC',
    textColor: '#FFFFFF',
    subTextColor: '#ECFDF5',
    refraction: 100,
    sweep: true,
    azimuth: 310,
  },
  {
    key: 'coral-refract',
    label: 'Coral Refract',
    bgStart: '#FB7185',
    bgEnd: '#2563EB',
    bgOpacity: 24,
    borderColor: '#FFE4E6',
    glassTint: '#FCA5A5',
    causticA: '#FB7185',
    causticB: '#60A5FA',
    textColor: '#FFFFFF',
    subTextColor: '#FFF1F2',
    refraction: 98,
    sweep: true,
    azimuth: 320,
  },
  {
    key: 'frost',
    label: 'VisionOS Frost',
    bgStart: '#FFFFFF',
    bgEnd: '#CBD5E1',
    bgOpacity: 26,
    borderColor: '#FFFFFF',
    glassTint: '#E0F2FE',
    causticA: '#E0F2FE',
    causticB: '#CBD5E1',
    textColor: '#FFFFFF',
    subTextColor: '#F1F5F9',
    refraction: 78,
    sweep: false,
    azimuth: 315,
  },
  {
    key: 'obsidian',
    label: 'Obsidian Smoke',
    bgStart: '#0F172A',
    bgEnd: '#334155',
    bgOpacity: 50,
    borderColor: '#E2E8F0',
    glassTint: '#93C5FD',
    causticA: '#93C5FD',
    causticB: '#CBD5E1',
    textColor: '#F8FAFC',
    subTextColor: '#CBD5E1',
    refraction: 88,
    sweep: true,
    azimuth: 325,
  },
  {
    key: 'aqua',
    label: 'Tahoe Aqua',
    bgStart: '#38BDF8',
    bgEnd: '#0284C7',
    bgOpacity: 24,
    borderColor: '#E0F2FE',
    glassTint: '#38BDF8',
    causticA: '#67E8F9',
    causticB: '#818CF8',
    textColor: '#FFFFFF',
    subTextColor: '#E0F2FE',
    refraction: 92,
    sweep: false,
    azimuth: 305,
  },
  {
    key: 'aurora',
    label: 'Aurora Holo',
    bgStart: '#A78BFA',
    bgEnd: '#38BDF8',
    bgOpacity: 24,
    borderColor: '#F5D0FE',
    glassTint: '#C4B5FD',
    causticA: '#22D3EE',
    causticB: '#F472B6',
    textColor: '#FFFFFF',
    subTextColor: '#FAF5FF',
    refraction: 96,
    sweep: true,
    azimuth: 320,
  },
  {
    key: 'champagne',
    label: 'Champagne Gold',
    bgStart: '#FEF3C7',
    bgEnd: '#D97706',
    bgOpacity: 22,
    borderColor: '#FEF9C3',
    glassTint: '#FDE68A',
    causticA: '#FDE68A',
    causticB: '#FDBA74',
    textColor: '#FFFBEB',
    subTextColor: '#FEF3C7',
    refraction: 86,
    sweep: false,
    azimuth: 315,
  },
  {
    key: 'emerald',
    label: 'Emerald Dew',
    bgStart: '#34D399',
    bgEnd: '#0D9488',
    bgOpacity: 24,
    borderColor: '#A7F3D0',
    glassTint: '#5EEAD4',
    causticA: '#6EE7B7',
    causticB: '#38BDF8',
    textColor: '#ECFDF5',
    subTextColor: '#D1FAE5',
    refraction: 90,
    sweep: false,
    azimuth: 310,
  },
  {
    key: 'sapphire',
    label: 'Sapphire Lens',
    bgStart: '#1D4ED8',
    bgEnd: '#4F46E5',
    bgOpacity: 36,
    borderColor: '#BFDBFE',
    glassTint: '#60A5FA',
    causticA: '#60A5FA',
    causticB: '#E879F9',
    textColor: '#FFFFFF',
    subTextColor: '#DBEAFE',
    refraction: 94,
    sweep: true,
    azimuth: 315,
  },
];

function makeBaseLine(
  id: string,
  text: string,
  opts: Partial<CaptionLine> & {
    fontFamily: string;
    fontSize: number;
    fontWeight: number;
    fill: FillConfig;
  }
): CaptionLine {
  return {
    id,
    text,
    italic: false,
    underline: false,
    strikethrough: false,
    letterSpacing: -0.8,
    wordSpacing: 2,
    lineHeight: 1.04,
    textCase: 'none',
    align: 'center',
    offsetX: 0,
    offsetY: 0,
    scale: 1,
    rotation: 0,
    useGroupFill: false,
    wordOverrides: {},
    letterOverrides: {},
    ...opts,
  };
}

const SLAB_TITLES = [
  ['Liquid Glass', 'just like apple'],
  ['Pure Optics', 'refractive lens'],
  ['iOS 26 Glass', 'fluid meniscus'],
  ['Spatial Glass', 'crafted in light'],
  ['Titanium Frost', 'pro studio edition'],
  ['Tahoe Clarity', 'depth & focus'],
  ['Prism Surface', 'curved refraction'],
  ['Velvet Sheen', 'optical glass'],
  ['Glass Motion', 'silky fluid frame'],
  ['Studio Lens', 'crystal interface'],
] as const;

const SQUIRCLE_TITLES = [
  ['LIQUID GLASS', 'WITH REFRACTIONS'],
  ['APPLE GLASS', 'OPTICAL BEVEL'],
  ['PURE PRISM', 'EDGE DISPERSION'],
  ['VISION UI', 'FROSTED LENS'],
  ['DARK GLASS', 'TITANIUM RIM'],
  ['AQUA LENS', 'SPATIAL DEPTH'],
  ['HOLO GLASS', 'LIGHT BENDING'],
  ['GOLD GLASS', 'SPECULAR EDGE'],
  ['DEW GLASS', 'LIQUID CLARITY'],
  ['DEEP LENS', 'STUDIO GLASS'],
] as const;

const CAPSULE_TITLES = [
  'Readability',
  'Liquid Glass',
  'iOS 26 Style',
  'VisionOS Pill',
  'Space Glass',
  'Tahoe Aqua',
  'Prism Flow',
  'Pure Luxury',
  'Mint Clarity',
  'Focus Mode',
] as const;

const ORB_TITLES = [
  ['iOS 26', 'GLASS'],
  ['PRISM', 'LENS'],
  ['REFRACT', 'OPTICS'],
  ['FROST', 'ORB'],
  ['PRO', 'SMOKE'],
  ['AQUA', 'DROP'],
  ['HOLO', 'GLOW'],
  ['GOLD', 'LENS'],
  ['MINT', 'DEW'],
  ['DEEP', 'BLUE'],
] as const;

const DROPLET_TITLES = [
  'Fluid Drop',
  'Prism Dew',
  'Warm Melt',
  'Soft Pearl',
  'Mercury',
  'Water Lens',
  'Aurora Mist',
  'Amber Drop',
  'Jade Dew',
  'Cobalt Orb',
] as const;

const DOCK_TITLES = [
  'Home  ·  Glass  ·  Studio',
  'Create  ·  Refract  ·  Play',
  'Lens  ·  Motion  ·  Export',
  'Spatial  ·  Depth  ·  Air',
  'Pro  ·  Edit  ·  Render',
  'Tahoe  ·  Flow  ·  Live',
  'Prism  ·  Color  ·  Glow',
  'Gold  ·  Craft  ·  Light',
  'Mint  ·  Focus  ·  Clean',
  'Vision  ·  Sync  ·  Now',
] as const;

const CHAMFER_TITLES = [
  'CUT CRYSTAL',
  'PRISM FRAME',
  'REFRACT PRO',
  'FROST EDGE',
  'OBSIDIAN CUT',
  'GLACIER BAY',
  'AURORA CUT',
  'CHAMPAGNE',
  'EMERALD CUT',
  'SAPPHIRE',
] as const;

const RIBBON_TITLES = [
  'LIQUID MOTION',
  'OPTIC SWEEP',
  'CORAL SHIFT',
  'AERO FROST',
  'STEALTH GLASS',
  'AQUA GLIDE',
  'HOLO STREAK',
  'SOLAR GLASS',
  'JADE VELOCITY',
  'HYPER LENS',
] as const;

const SPLIT_TITLES = [
  ['Apple Glass', 'iOS 26 Edition'],
  ['Prism Lens', 'Chromatic Rim'],
  ['Refraction', 'Dual Caustic'],
  ['Frost HUD', 'VisionOS Bar'],
  ['Dark Glass', 'Titanium Edge'],
  ['Aqua Dock', 'Glacial Blur'],
  ['Holo Badge', 'Aurora Rim'],
  ['Gold Spec', 'Warm Caustic'],
  ['Dew Glass', 'Fresh Optics'],
  ['Cobalt HUD', 'Deep Clarity'],
] as const;

const GLYPH_TITLES = [
  '9:41',
  '13:04',
  'Liquid Glass',
  'CRYSTAL',
  'Titanium',
  'Ocean Glass',
  'PRISM',
  'Elegance',
  'PURE DEW',
  'Sapphire',
] as const;

export const LIQUID_GLASS_SHAPES_10: LiquidGlassShapeDefinition[] = [
  {
    key: 'slab',
    label: 'Glass Slab',
    tag: 'shape-slab',
    videoRef: 'video-slab',
    containerShape: 'slab',
    paddingX: 40,
    paddingY: 22,
    cornerRadius: 28,
    borderThickness: 1.6,
    lineGap: 4,
    buildLines: (mat, styleIdx, entry, exit) => {
      const [top, sub] = SLAB_TITLES[styleIdx];
      return [
        makeBaseLine('l1', top, {
          fontFamily: styleIdx % 2 === 0 ? APPLE_FONTS.jakarta : APPLE_FONTS.outfit,
          fontSize: 42,
          fontWeight: 700,
          letterSpacing: -1.1,
          fill: solidFill(mat.textColor, 96),
          glowColor: mat.glassTint,
          glowStrength: 8,
          entryAnimation: entry,
          exitAnimation: exit,
        }),
        makeBaseLine('l2', sub, {
          fontFamily: APPLE_FONTS.dmSans,
          fontSize: 21,
          fontWeight: 400,
          letterSpacing: 0.2,
          fill: solidFill(mat.subTextColor, 88),
          glowColor: mat.glassTint,
          glowStrength: 4,
          entryAnimation: entry,
          exitAnimation: exit,
        }),
      ];
    },
  },
  {
    key: 'squircle',
    label: 'iOS Squircle',
    tag: 'shape-squircle',
    videoRef: 'video-refract',
    containerShape: 'squircle',
    paddingX: 34,
    paddingY: 28,
    cornerRadius: 34,
    borderThickness: 1.6,
    lineGap: 6,
    buildLines: (mat, styleIdx, entry, exit) => {
      const [top, sub] = SQUIRCLE_TITLES[styleIdx];
      return [
        makeBaseLine('l1', top, {
          fontFamily: styleIdx % 2 === 0 ? APPLE_FONTS.urbanist : APPLE_FONTS.outfit,
          fontSize: 38,
          fontWeight: 300,
          letterSpacing: 2.2,
          textCase: 'uppercase',
          fill: solidFill(mat.textColor, 98),
          glowColor: mat.glassTint,
          glowStrength: 8,
          entryAnimation: entry,
          exitAnimation: exit,
        }),
        makeBaseLine('l2', sub, {
          fontFamily: APPLE_FONTS.montserrat,
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: 2.0,
          textCase: 'uppercase',
          fill: solidFill(mat.subTextColor, 92),
          glowColor: mat.causticA,
          glowStrength: 5,
          entryAnimation: entry,
          exitAnimation: exit,
        }),
      ];
    },
  },
  {
    key: 'capsule',
    label: 'Capsule Pill',
    tag: 'shape-capsule',
    videoRef: 'video-apple',
    containerShape: 'capsule',
    paddingX: 52,
    paddingY: 20,
    cornerRadius: 999,
    borderThickness: 1.3,
    lineGap: 0,
    buildLines: (mat, styleIdx, entry, exit) => [
      makeBaseLine('l1', CAPSULE_TITLES[styleIdx], {
        fontFamily:
          styleIdx === 7
            ? APPLE_FONTS.playfair
            : styleIdx === 0
              ? APPLE_FONTS.jakarta
              : styleIdx % 2 === 0
                ? APPLE_FONTS.outfit
                : APPLE_FONTS.jakarta,
        fontSize: styleIdx === 0 ? 48 : 44,
        fontWeight: styleIdx === 0 ? 500 : 600,
        italic: styleIdx === 7,
        letterSpacing: styleIdx === 0 ? -1.0 : -0.8,
        fill: solidFill(mat.textColor, 96),
        glowColor: mat.glassTint,
        glowStrength: 4,
        entryAnimation: entry,
        exitAnimation: exit,
      }),
    ],
  },
  {
    key: 'orb',
    label: 'Glass Orb',
    tag: 'shape-orb',
    videoRef: 'video-apple',
    containerShape: 'orb',
    paddingX: 28,
    paddingY: 28,
    cornerRadius: 999,
    borderThickness: 1.6,
    lineGap: 2,
    buildLines: (mat, styleIdx, entry, exit) => {
      const [top, sub] = ORB_TITLES[styleIdx];
      return [
        makeBaseLine('l1', top, {
          fontFamily: APPLE_FONTS.outfit,
          fontSize: 34,
          fontWeight: 800,
          letterSpacing: -0.5,
          textCase: 'uppercase',
          fill: solidFill(mat.textColor, 98),
          glowColor: mat.glassTint,
          glowStrength: 8,
          entryAnimation: entry,
          exitAnimation: exit,
        }),
        makeBaseLine('l2', sub, {
          fontFamily: APPLE_FONTS.jakarta,
          fontSize: 16,
          fontWeight: 600,
          letterSpacing: 3.2,
          textCase: 'uppercase',
          fill: solidFill(mat.subTextColor, 86),
          glowColor: mat.causticA,
          glowStrength: 5,
          entryAnimation: entry,
          exitAnimation: exit,
        }),
      ];
    },
  },
  {
    key: 'droplet',
    label: 'Liquid Drop',
    tag: 'shape-droplet',
    videoRef: 'video-refract',
    containerShape: 'droplet',
    paddingX: 38,
    paddingY: 24,
    cornerRadius: 48,
    borderThickness: 1.5,
    lineGap: 0,
    buildLines: (mat, styleIdx, entry, exit) => [
      makeBaseLine('l1', DROPLET_TITLES[styleIdx], {
        fontFamily: styleIdx % 3 === 0 ? APPLE_FONTS.outfit : APPLE_FONTS.jakarta,
        fontSize: 36,
        fontWeight: 700,
        letterSpacing: -0.8,
        fill: solidFill(mat.textColor, 98),
        glowColor: mat.causticA,
        glowStrength: 8,
        entryAnimation: entry,
        exitAnimation: exit,
      }),
    ],
  },
  {
    key: 'dock',
    label: 'Glass Dock',
    tag: 'shape-dock',
    videoRef: 'video-slab',
    containerShape: 'dock',
    paddingX: 36,
    paddingY: 16,
    cornerRadius: 999,
    borderThickness: 1.4,
    lineGap: 0,
    buildLines: (mat, styleIdx, entry, exit) => [
      makeBaseLine('l1', DOCK_TITLES[styleIdx], {
        fontFamily: APPLE_FONTS.dmSans,
        fontSize: 27,
        fontWeight: 600,
        letterSpacing: 0.4,
        fill: solidFill(mat.textColor, 96),
        glowColor: mat.glassTint,
        glowStrength: 6,
        entryAnimation: entry,
        exitAnimation: exit,
      }),
    ],
  },
  {
    key: 'chamfer',
    label: 'Crystal Prism',
    tag: 'shape-chamfer',
    videoRef: 'video-refract',
    containerShape: 'chamfer',
    paddingX: 38,
    paddingY: 18,
    cornerRadius: 6,
    borderThickness: 1.5,
    lineGap: 0,
    buildLines: (mat, styleIdx, entry, exit) => [
      makeBaseLine('l1', CHAMFER_TITLES[styleIdx], {
        fontFamily: styleIdx % 2 === 0 ? APPLE_FONTS.barlow : APPLE_FONTS.syne,
        fontSize: styleIdx % 2 === 0 ? 48 : 36,
        fontWeight: 800,
        letterSpacing: styleIdx % 2 === 0 ? 2.2 : 1.0,
        textCase: 'uppercase',
        fill: solidFill(mat.textColor, 98),
        glowColor: mat.causticA,
        glowStrength: 8,
        entryAnimation: entry,
        exitAnimation: exit,
      }),
    ],
  },
  {
    key: 'ribbon',
    label: 'Aero Ribbon',
    tag: 'shape-ribbon',
    videoRef: 'video-slab',
    containerShape: 'ribbon',
    paddingX: 40,
    paddingY: 15,
    cornerRadius: 16,
    borderThickness: 1.4,
    lineGap: 0,
    buildLines: (mat, styleIdx, entry, exit) => [
      makeBaseLine('l1', RIBBON_TITLES[styleIdx], {
        fontFamily: APPLE_FONTS.montserrat,
        fontSize: 36,
        fontWeight: 900,
        italic: true,
        letterSpacing: 0.8,
        textCase: 'uppercase',
        fill: solidFill(mat.textColor, 98),
        glowColor: mat.causticA,
        glowStrength: 8,
        entryAnimation: entry,
        exitAnimation: exit,
      }),
    ],
  },
  {
    key: 'split-bar',
    label: 'Dual Lens',
    tag: 'shape-split-bar',
    videoRef: 'video-apple',
    containerShape: 'split-bar',
    paddingX: 34,
    paddingY: 15,
    cornerRadius: 24,
    borderThickness: 1.5,
    lineGap: 2,
    buildLines: (mat, styleIdx, entry, exit) => {
      const [top, sub] = SPLIT_TITLES[styleIdx];
      return [
        makeBaseLine('l1', top, {
          fontFamily: APPLE_FONTS.jakarta,
          fontSize: 34,
          fontWeight: 800,
          letterSpacing: -0.8,
          align: 'left',
          fill: solidFill(mat.textColor, 98),
          glowColor: mat.glassTint,
          glowStrength: 7,
          entryAnimation: entry,
          exitAnimation: exit,
        }),
        makeBaseLine('l2', sub, {
          fontFamily: APPLE_FONTS.dmSans,
          fontSize: 16,
          fontWeight: 500,
          letterSpacing: 0.6,
          align: 'left',
          fill: solidFill(mat.subTextColor, 86),
          glowColor: mat.causticA,
          glowStrength: 4,
          entryAnimation: entry,
          exitAnimation: exit,
        }),
      ];
    },
  },
  {
    key: 'glyph',
    label: 'Glass Type',
    tag: 'shape-glyph',
    videoRef: 'video-refract',
    containerShape: undefined,
    paddingX: 24,
    paddingY: 12,
    cornerRadius: 24,
    borderThickness: 0,
    lineGap: 0,
    buildLines: (mat, styleIdx, entry, exit) => {
      const isClockHero = styleIdx === 0 || styleIdx === 1;
      const isUpper = styleIdx === 3 || styleIdx === 6 || styleIdx === 8;
      const isSerif = styleIdx === 7;
      // Smooth, calm, milky-translucent frosted glass body matching Photo 1 "9:41" & Photo 2 "13:04"
      const fill = translucentLinearFill('#FFFFFF', 36, mat.causticA, 22, 162);
      return [
        makeBaseLine('l1', GLYPH_TITLES[styleIdx], {
          fontFamily: isClockHero
            ? APPLE_FONTS.outfit
            : isSerif
              ? APPLE_FONTS.playfair
              : isUpper
                ? APPLE_FONTS.outfit
                : APPLE_FONTS.jakarta,
          fontSize: isClockHero ? 112 : isSerif ? 68 : 66,
          fontWeight: isClockHero ? 600 : isUpper ? 800 : 700,
          italic: isSerif,
          letterSpacing: isClockHero ? -2.2 : isUpper ? -0.4 : -1.2,
          textCase: isUpper ? 'uppercase' : 'none',
          fill,
          strokeColor: mat.borderColor,
          strokeWidth: 0,
          glowColor: mat.causticA,
          glowStrength: 0,
          entryAnimation: entry,
          exitAnimation: exit,
        }),
      ];
    },
  },
];

function buildLiquidGlassPreset(shapeIdx: number, styleIdx: number, serialNum: number): CaptionPreset {
  const shape = LIQUID_GLASS_SHAPES_10[shapeIdx];
  const mat = LIQUID_GLASS_MATERIALS_10[styleIdx];
  // Coprime step (3) with 14 ensures:
  // - 0 consecutive motion repeats across all 100 presets
  // - 10/10 distinct motions within every shape tab and every material family
  const motionIdx = (styleIdx * 3 + shapeIdx) % VIDEO_MOTION_RECIPES_2027.length;
  const recipe = VIDEO_MOTION_RECIPES_2027[motionIdx];

  const isGlyph = shape.key === 'glyph';
  const lines = shape.buildLines(mat, styleIdx, recipe.entry, recipe.exit);
  const primaryFill = lines[0].fill;

  const effects: EffectLayer[] = [
    makeEffect('fx-liquid-glass', 'glass', {
      color: isGlyph ? '#E0F2FE' : mat.glassTint,
      intensity: isGlyph ? 92 : 86,
      strength: isGlyph ? 96 : 72,
      direction: isGlyph ? 225 : mat.azimuth,
      opacity: 94,
    }),
  ];

  // Keep glass letters completely calm and clean (no flashy lightSweep); only subtle sweep on select glass containers
  if (!isGlyph && mat.sweep && shapeIdx % 2 === 0) {
    effects.push(
      makeEffect('fx-glass-sweep', 'lightSweep', {
        color: '#FFFFFF',
        intensity: 44,
        opacity: 48,
      })
    );
  }

  return {
    id: `apple-glass-${shape.key}-${mat.key}`,
    name: `AG ${String(serialNum).padStart(3, '0')} · ${shape.label} · ${mat.label}`,
    category: 'Liquid Glass',
    tags: [
      'liquid-glass',
      'apple-liquid-glass',
      shape.tag,
      `material-${mat.key}`,
      shape.videoRef,
      isGlyph ? 'glass-type' : 'glass-container',
      lines.length === 1 ? 'single-line' : '2-line',
      recipe.videoTag,
      recipe.entry,
      recipe.label.toLowerCase(),
    ],
    lineage: 'motion1000',
    aspectHint: '16:9',
    wrap: false,
    align: shape.key === 'split-bar' ? 'left' : 'center',
    lineGap: shape.lineGap,
    lines,
    fill: primaryFill,
    strokes: [
      {
        id: 'st1',
        enabled: false,
        useGradient: false,
        color: mat.borderColor,
        gradientEndColor: mat.causticA,
        gradientAngle: 135,
        width: 1.1,
        opacity: 72,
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
        color: '#000000',
        opacity: isGlyph ? 42 : 34,
        angle: 135,
        distance: isGlyph ? 5 : 4,
        offsetX: 0,
        offsetY: isGlyph ? 4 : 3,
        blur: isGlyph ? 14 : 10,
        softness: 40,
        spread: 0,
      },
    ],
    glow: {
      enabled: !isGlyph,
      innerGlow: false,
      outerGlow: !isGlyph,
      color: mat.causticA,
      secondaryColor: '#FFFFFF',
      intensity: isGlyph ? 0 : 24,
      radius: isGlyph ? 0 : 8,
      opacity: isGlyph ? 0 : 32,
      spread: 1,
      softness: 40,
      neonIntensity: 0,
      neonFlicker: 0,
      animation: 'none',
    },
    effects,
    threeD: makeDefaultThreeD(),
    background: {
      enabled: !isGlyph,
      useGradient: !isGlyph,
      color: mat.bgStart,
      gradientColorEnd: mat.bgEnd,
      gradientAngle: 142,
      opacity: isGlyph ? 0 : mat.bgOpacity,
      paddingX: shape.paddingX,
      paddingY: shape.paddingY,
      cornerRadius: shape.cornerRadius,
      borderColor: mat.borderColor,
      borderThickness: shape.borderThickness,
      glassShape: shape.containerShape,
      glassMaterial: mat.key,
      glassRefraction: mat.refraction,
      glassCausticA: mat.causticA,
      glassCausticB: mat.causticB,
    },
    decoration: {
      shape: 'none',
      enabled: false,
      color: mat.causticA,
      secondaryColor: '#FFFFFF',
      size: 100,
      offsetX: 0,
      offsetY: 0,
      thickness: 2,
      opacity: 75,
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
      entryAnimation: recipe.entry,
      exitAnimation: recipe.exit,
      granularity: recipe.granularity,
      unitStaggerFrames: recipe.unitStaggerFrames,
      entryFrames: recipe.entryFrames,
      holdFrames: 70,
      exitFrames: 18,
      totalFrames: 108,
      fps: 30,
      speed: recipe.speed,
      direction: 'up',
      intensity: 84,
      easing: recipe.easing,
      bezier: { x1: 0.16, y1: 1, x2: 0.3, y2: 1 },
      motionBlur: recipe.motionBlur,
      bounceStrength: recipe.bounceStrength,
      shakeStrength: 0,
      independentLines: lines.length > 1,
      lineStaggerFrames: lines.length > 1 ? 4 : 0,
      keyframes: [],
    },
    soundFx: {
      masterEnabled: true,
      masterVolume: 64,
      pop: { enabled: recipe.sound === 'pop', volume: 66, offsetFrame: 0, autoSync: true },
      whoosh: { enabled: recipe.sound === 'whoosh', volume: 62, offsetFrame: 0, autoSync: true },
      glitch: { enabled: false, volume: 0, offsetFrame: 0, autoSync: true },
      click: { enabled: recipe.sound === 'click', volume: 58, offsetFrame: 2, autoSync: true },
    },
  };
}

// Interleave across shapes & materials with diagonal permutation so the first 10 cards
// display all 10 distinct Apple Liquid Glass shapes AND all 10 optical materials!
export const LIQUID_GLASS_100_PRESETS: CaptionPreset[] = (() => {
  const list: CaptionPreset[] = [];
  for (let row = 0; row < 10; row++) {
    for (let shapeIdx = 0; shapeIdx < 10; shapeIdx++) {
      const styleIdx = (row + shapeIdx) % 10;
      list.push(buildLiquidGlassPreset(shapeIdx, styleIdx, list.length + 1));
    }
  }
  return list;
})();

interface BoldGlassTypeSpec {
  colorName: string;
  text: string;
  font: string;
  fontSize: number;
  weight: number;
  letterSpacing: number;
  textCase: 'none' | 'uppercase';
  coreStart: string;
  coreEnd: string;
  rimColor: string;
  tintColor: string;
  azimuth: number;
  sweep: boolean;
}

const BOLD_GLASS_TYPE_20_SPECS: BoldGlassTypeSpec[] = [
  { colorName: 'Crystal Ice', text: 'LIQUID', font: APPLE_FONTS.montserrat, fontSize: 66, weight: 900, letterSpacing: -1.2, textCase: 'uppercase', coreStart: '#FFFFFF', coreEnd: '#7DD3FC', rimColor: '#FFFFFF', tintColor: '#38BDF8', azimuth: 315, sweep: true },
  { colorName: 'Electric Cobalt', text: 'VISION', font: APPLE_FONTS.jakarta, fontSize: 64, weight: 800, letterSpacing: -1.6, textCase: 'uppercase', coreStart: '#DBEAFE', coreEnd: '#2563EB', rimColor: '#EFF6FF', tintColor: '#3B82F6', azimuth: 310, sweep: true },
  { colorName: 'Crimson Ruby', text: 'IMPACT', font: APPLE_FONTS.montserrat, fontSize: 66, weight: 900, letterSpacing: -1.0, textCase: 'uppercase', coreStart: '#FFE4E6', coreEnd: '#E11D48', rimColor: '#FFF1F2', tintColor: '#F43F5E', azimuth: 320, sweep: true },
  { colorName: 'Emerald Mint', text: 'CLARITY', font: APPLE_FONTS.outfit, fontSize: 66, weight: 900, letterSpacing: -1.2, textCase: 'uppercase', coreStart: '#D1FAE5', coreEnd: '#10B981', rimColor: '#ECFDF5', tintColor: '#34D399', azimuth: 305, sweep: false },
  { colorName: 'Solar Amber', text: 'GOLDEN', font: APPLE_FONTS.montserrat, fontSize: 64, weight: 900, letterSpacing: -0.8, textCase: 'uppercase', coreStart: '#FEF3C7', coreEnd: '#F59E0B', rimColor: '#FFFBEB', tintColor: '#FBBF24', azimuth: 315, sweep: true },
  { colorName: 'Hot Magenta', text: 'VIBRANT', font: APPLE_FONTS.poppins, fontSize: 64, weight: 900, letterSpacing: -1.0, textCase: 'uppercase', coreStart: '#FAE8FF', coreEnd: '#D946EF', rimColor: '#FDF4FF', tintColor: '#E879F9', azimuth: 322, sweep: true },
  { colorName: 'Arctic Cyan', text: 'REFRACT', font: APPLE_FONTS.barlow, fontSize: 76, weight: 800, letterSpacing: 1.6, textCase: 'uppercase', coreStart: '#CFFAFE', coreEnd: '#06B6D4', rimColor: '#ECFEFF', tintColor: '#22D3EE', azimuth: 312, sweep: true },
  { colorName: 'Ultra Violet', text: 'SPATIAL', font: APPLE_FONTS.jakarta, fontSize: 64, weight: 800, letterSpacing: -1.4, textCase: 'uppercase', coreStart: '#EDE9FE', coreEnd: '#7C3AED', rimColor: '#F5F3FF', tintColor: '#8B5CF6', azimuth: 318, sweep: false },
  { colorName: 'Tangerine Flame', text: 'ENERGY', font: APPLE_FONTS.montserrat, fontSize: 66, weight: 900, letterSpacing: -1.0, textCase: 'uppercase', coreStart: '#FFEDD5', coreEnd: '#EA580C', rimColor: '#FFF7ED', tintColor: '#FB923C', azimuth: 308, sweep: true },
  { colorName: 'Neon Lime', text: 'FRESH', font: APPLE_FONTS.outfit, fontSize: 68, weight: 900, letterSpacing: -1.2, textCase: 'uppercase', coreStart: '#ECFCCB', coreEnd: '#65A30D', rimColor: '#F7FEE7', tintColor: '#84CC16', azimuth: 315, sweep: false },
  { colorName: 'Rose Quartz', text: 'GLOSSY', font: APPLE_FONTS.poppins, fontSize: 64, weight: 900, letterSpacing: -1.0, textCase: 'uppercase', coreStart: '#FCE7F3', coreEnd: '#EC4899', rimColor: '#FDF2F8', tintColor: '#F472B6', azimuth: 320, sweep: true },
  { colorName: 'Pacific Teal', text: 'OCEANIC', font: APPLE_FONTS.jakarta, fontSize: 64, weight: 800, letterSpacing: -1.4, textCase: 'uppercase', coreStart: '#CCFBF1', coreEnd: '#0D9488', rimColor: '#F0FDFA', tintColor: '#14B8A6', azimuth: 310, sweep: false },
  { colorName: 'Champagne Gold', text: 'LUXURY', font: APPLE_FONTS.syne, fontSize: 58, weight: 800, letterSpacing: 0.4, textCase: 'uppercase', coreStart: '#FEF9C3', coreEnd: '#CA8A04', rimColor: '#FEFCE8', tintColor: '#EAB308', azimuth: 315, sweep: true },
  { colorName: 'Coral Sunset', text: 'HORIZON', font: APPLE_FONTS.montserrat, fontSize: 64, weight: 900, letterSpacing: -1.0, textCase: 'uppercase', coreStart: '#FFE4E6', coreEnd: '#FB7185', rimColor: '#FFF1F2', tintColor: '#F97316', azimuth: 325, sweep: true },
  { colorName: 'Royal Indigo', text: 'FUTURE', font: APPLE_FONTS.outfit, fontSize: 66, weight: 900, letterSpacing: -1.2, textCase: 'uppercase', coreStart: '#E0E7FF', coreEnd: '#4F46E5', rimColor: '#EEF2FF', tintColor: '#6366F1', azimuth: 312, sweep: false },
  { colorName: 'Liquid Silver', text: 'CHROME', font: APPLE_FONTS.barlow, fontSize: 78, weight: 800, letterSpacing: 1.8, textCase: 'uppercase', coreStart: '#F8FAFC', coreEnd: '#94A3B8', rimColor: '#FFFFFF', tintColor: '#CBD5E1', azimuth: 318, sweep: true },
  { colorName: 'Glacier Sky', text: 'CRYSTAL', font: APPLE_FONTS.poppins, fontSize: 64, weight: 900, letterSpacing: -0.8, textCase: 'uppercase', coreStart: '#E0F2FE', coreEnd: '#0EA5E9', rimColor: '#F0F9FF', tintColor: '#38BDF8', azimuth: 305, sweep: false },
  { colorName: 'Berry Plum', text: 'STUDIO', font: APPLE_FONTS.montserrat, fontSize: 66, weight: 900, letterSpacing: -1.2, textCase: 'uppercase', coreStart: '#F3E8FF', coreEnd: '#9333EA', rimColor: '#FAF5FF', tintColor: '#C084FC', azimuth: 315, sweep: true },
  { colorName: 'Chartreuse Glow', text: 'OPTICS', font: APPLE_FONTS.jakarta, fontSize: 66, weight: 800, letterSpacing: -1.4, textCase: 'uppercase', coreStart: '#FEF9C3', coreEnd: '#84CC16', rimColor: '#F7FEE7', tintColor: '#A3E635', azimuth: 320, sweep: false },
  { colorName: 'Iridescent Prism', text: 'PRISM 26', font: APPLE_FONTS.montserrat, fontSize: 64, weight: 900, letterSpacing: -1.0, textCase: 'uppercase', coreStart: '#A5F3FC', coreEnd: '#F472B6', rimColor: '#FFFFFF', tintColor: '#C4B5FD', azimuth: 315, sweep: true },
];

export const LIQUID_GLASS_BOLD_TYPE_20: CaptionPreset[] = BOLD_GLASS_TYPE_20_SPECS.map((spec, idx) => {
  const recipe = VIDEO_MOTION_RECIPES_2027[(idx * 3 + 2) % VIDEO_MOTION_RECIPES_2027.length];
  // Calm, smooth, simple 9:41 frosted colored glass body (46% -> 32% translucency) — zero flashy chrome or neon glow
  const glassFill = translucentLinearFill(spec.coreStart, 46, spec.coreEnd, 32, 160);
  const serialNum = 101 + idx;
  const topLeftAzimuth = 225;

  const line = makeBaseLine('l1', spec.text, {
    fontFamily: spec.font,
    fontSize: spec.fontSize + 4,
    fontWeight: spec.weight,
    letterSpacing: spec.letterSpacing,
    textCase: spec.textCase,
    fill: glassFill,
    strokeColor: spec.rimColor,
    strokeWidth: 0,
    glowColor: spec.tintColor,
    glowStrength: 0,
    entryAnimation: recipe.entry,
    exitAnimation: recipe.exit,
  });

  const effects: EffectLayer[] = [
    makeEffect('fx-bold-liquid-glass', 'glass', {
      color: spec.tintColor,
      intensity: 94,
      strength: 96,
      direction: topLeftAzimuth,
      opacity: 96,
    }),
  ];

  return {
    id: `apple-glass-bold-${String(idx + 1).padStart(2, '0')}`,
    name: `AG ${String(serialNum).padStart(3, '0')} · Bold Glass · ${spec.colorName}`,
    category: 'Liquid Glass',
    tags: [
      'liquid-glass',
      'apple-liquid-glass',
      'shape-bold-type',
      'bold-glass',
      'glass-type',
      'single-line',
      'video-refract',
      spec.colorName.toLowerCase(),
      recipe.videoTag,
      recipe.entry,
      recipe.label.toLowerCase(),
    ],
    lineage: 'motion1000',
    aspectHint: '16:9',
    wrap: false,
    align: 'center',
    lineGap: 0,
    lines: [line],
    fill: glassFill,
    strokes: [
      {
        id: 'st1',
        enabled: false,
        useGradient: false,
        color: spec.rimColor,
        gradientEndColor: spec.tintColor,
        gradientAngle: 135,
        width: 1.1,
        opacity: 72,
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
        color: '#071B4A',
        opacity: 30,
        angle: 135,
        distance: 5,
        offsetX: 2,
        offsetY: 4,
        blur: 10,
        softness: 44,
        spread: 0,
      },
    ],
    glow: {
      enabled: false,
      innerGlow: false,
      outerGlow: false,
      color: spec.tintColor,
      secondaryColor: '#FFFFFF',
      intensity: 0,
      radius: 0,
      opacity: 0,
      spread: 0,
      softness: 40,
      neonIntensity: 0,
      neonFlicker: 0,
      animation: 'none',
    },
    effects,
    threeD: makeDefaultThreeD(),
    background: {
      enabled: false,
      useGradient: false,
      color: '#0F172A',
      gradientColorEnd: '#1E293B',
      gradientAngle: 135,
      opacity: 0,
      paddingX: 24,
      paddingY: 12,
      cornerRadius: 24,
      borderColor: spec.rimColor,
      borderThickness: 0,
    },
    decoration: {
      shape: 'none',
      enabled: false,
      color: spec.tintColor,
      secondaryColor: '#FFFFFF',
      size: 100,
      offsetX: 0,
      offsetY: 0,
      thickness: 2,
      opacity: 75,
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
      entryAnimation: recipe.entry,
      exitAnimation: recipe.exit,
      granularity: recipe.granularity,
      unitStaggerFrames: recipe.unitStaggerFrames,
      entryFrames: recipe.entryFrames,
      holdFrames: 70,
      exitFrames: 18,
      totalFrames: 108,
      fps: 30,
      speed: recipe.speed,
      direction: 'up',
      intensity: 86,
      easing: recipe.easing,
      bezier: { x1: 0.16, y1: 1, x2: 0.3, y2: 1 },
      motionBlur: recipe.motionBlur,
      bounceStrength: recipe.bounceStrength,
      shakeStrength: 0,
      independentLines: false,
      lineStaggerFrames: 0,
      keyframes: [],
    },
    soundFx: {
      masterEnabled: true,
      masterVolume: 64,
      pop: { enabled: recipe.sound === 'pop', volume: 66, offsetFrame: 0, autoSync: true },
      whoosh: { enabled: recipe.sound === 'whoosh', volume: 62, offsetFrame: 0, autoSync: true },
      glitch: { enabled: false, volume: 0, offsetFrame: 0, autoSync: true },
      click: { enabled: recipe.sound === 'click', volume: 58, offsetFrame: 2, autoSync: true },
    },
  };
});

export const LIQUID_GLASS_120_PRESETS: CaptionPreset[] = [
  ...LIQUID_GLASS_100_PRESETS,
  ...LIQUID_GLASS_BOLD_TYPE_20,
];

// Backward-compatible export alias
export const LIQUID_GLASS_50_PRESETS: CaptionPreset[] = LIQUID_GLASS_120_PRESETS;
