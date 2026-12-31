import type {
  AnimationType,
  CaptionLine,
  CaptionPreset,
  EffectLayer,
  EasingPreset,
  FillConfig,
  MotionGranularity,
  SpecialEffectType,
  ThreeDConfig,
} from '../types/caption';
import { SPECIAL_EFFECT_CATALOG } from '../types/caption';

function solidFill(color: string, opacity = 100): FillConfig {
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

function linearFill(c1: string, c2: string, angle = 180, c3?: string): FillConfig {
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
    intensity: 86,
    strength: 75,
    size: 40,
    direction: 118,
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
    surfaceRoughness: 30,
    lightDirection: 135,
    lightColor: '#FFFFFF',
    perspective: 900,
    rotateX: 0,
    rotateY: 0,
    rotateZ: 0,
  };
}

// Photo-style font families matching "VIRAL / caption / effect"
const TOP_FONTS = [
  '"Anton", sans-serif',
  '"Bebas Neue", sans-serif',
  '"Barlow Condensed", sans-serif',
  '"Oswald", sans-serif',
] as const;

const MID_FONTS = [
  '"Poppins", sans-serif',
  '"Montserrat", sans-serif',
  '"Outfit", sans-serif',
  '"Rubik", sans-serif',
] as const;

const SCRIPT_FONTS = [
  '"Satisfy", cursive',
  '"Dancing Script", cursive',
  '"Pacifico", cursive',
] as const;

export type VideoSourceTag = 'video-1' | 'video-2' | 'video-3';

export interface MotionRecipe2027 {
  id: string;
  label: string;
  videoTag: VideoSourceTag;
  entry: AnimationType;
  exit: AnimationType;
  granularity: MotionGranularity;
  unitStaggerFrames: number;
  entryFrames: number;
  lineStaggerFrames: number;
  motionBlur: number;
  easing: EasingPreset;
  bounceStrength: number;
  speed: number;
  sound: 'pop' | 'whoosh' | 'click';
}

// ALL 14 distinct motions extracted across all 3 attached user videos:
// - Video 1 ("Motion."): letter-drop-focus
// - Video 2 ("Creative." Ex 1-4): wave-tilt-reveal, letter-cascade-whip, random-blur-focus, letter-scale-glow
// - Video 3 ("Silky Smooth AE" + Styles 1-4): silky-blur-glide, depth-focus-in, smooth-char-ramp,
//   silky-word-rise, cinematic-pan-reveal, silky-mask-shimmer, whip-blur-settle, skew-unslant-focus, typewriter-smooth
export const VIDEO_MOTION_RECIPES_2027: MotionRecipe2027[] = [
  // 1. Video 1 ("Motion.")
  {
    id: 'v1-motion-drop',
    label: 'Motion Drop Focus',
    videoTag: 'video-1',
    entry: 'letter-drop-focus',
    exit: 'fade',
    granularity: 'letter',
    unitStaggerFrames: 1.5,
    entryFrames: 18,
    lineStaggerFrames: 7,
    motionBlur: 10,
    easing: 'easeOut',
    bounceStrength: 20,
    speed: 1,
    sound: 'whoosh',
  },
  // 2. Video 2 Ex 1 ("Creative." Wave Tilt + Accent Flash)
  {
    id: 'v2-wave-tilt',
    label: 'Wave Tilt Flash',
    videoTag: 'video-2',
    entry: 'wave-tilt-reveal',
    exit: 'fade',
    granularity: 'letter',
    unitStaggerFrames: 1.4,
    entryFrames: 20,
    lineStaggerFrames: 6,
    motionBlur: 9,
    easing: 'springPop',
    bounceStrength: 64,
    speed: 1,
    sound: 'pop',
  },
  // 3. Video 2 Ex 2 ("Creative." Rapid Horizontal Letter Whip)
  {
    id: 'v2-cascade-whip',
    label: 'Cascade Whip',
    videoTag: 'video-2',
    entry: 'letter-cascade-whip',
    exit: 'fade',
    granularity: 'letter',
    unitStaggerFrames: 1.15,
    entryFrames: 16,
    lineStaggerFrames: 6,
    motionBlur: 12,
    easing: 'expoOut',
    bounceStrength: 45,
    speed: 1,
    sound: 'whoosh',
  },
  // 4. Video 2 Ex 3 ("Creative." Random-Order Deep Optical Blur Focus)
  {
    id: 'v2-random-blur',
    label: 'Random Blur Focus',
    videoTag: 'video-2',
    entry: 'random-blur-focus',
    exit: 'fade',
    granularity: 'letter',
    unitStaggerFrames: 2.0,
    entryFrames: 22,
    lineStaggerFrames: 5,
    motionBlur: 14,
    easing: 'easeOut',
    bounceStrength: 18,
    speed: 1,
    sound: 'whoosh',
  },
  // 5. Video 2 Ex 4 ("Creative." Per-Letter Elastic Pop + Glow Flash)
  {
    id: 'v2-scale-glow',
    label: 'Elastic Glow Pop',
    videoTag: 'video-2',
    entry: 'letter-scale-glow',
    exit: 'fade',
    granularity: 'letter',
    unitStaggerFrames: 1.35,
    entryFrames: 19,
    lineStaggerFrames: 6,
    motionBlur: 9,
    easing: 'springPop',
    bounceStrength: 68,
    speed: 1,
    sound: 'pop',
  },
  // 6. Video 3 ("is Easy" Silky Blur Glide)
  {
    id: 'v3-silky-glide',
    label: 'Silky Blur Glide',
    videoTag: 'video-3',
    entry: 'silky-blur-glide',
    exit: 'fade',
    granularity: 'word',
    unitStaggerFrames: 4,
    entryFrames: 20,
    lineStaggerFrames: 7,
    motionBlur: 11,
    easing: 'easeOut',
    bounceStrength: 15,
    speed: 1,
    sound: 'whoosh',
  },
  // 7. Video 3 ("But," Depth Focus Zoom)
  {
    id: 'v3-depth-focus',
    label: 'Depth Focus Zoom',
    videoTag: 'video-3',
    entry: 'depth-focus-in',
    exit: 'fade',
    granularity: 'line',
    unitStaggerFrames: 0,
    entryFrames: 22,
    lineStaggerFrames: 8,
    motionBlur: 13,
    easing: 'expoOut',
    bounceStrength: 15,
    speed: 1,
    sound: 'whoosh',
  },
  // 8. Video 3 ("Most people think" / Style 2 Smooth Char Ramp)
  {
    id: 'v3-char-ramp',
    label: 'Smooth Char Ramp',
    videoTag: 'video-3',
    entry: 'smooth-char-ramp',
    exit: 'fade',
    granularity: 'letter',
    unitStaggerFrames: 1.1,
    entryFrames: 18,
    lineStaggerFrames: 6,
    motionBlur: 10,
    easing: 'easeOut',
    bounceStrength: 12,
    speed: 1,
    sound: 'click',
  },
  // 9. Video 3 ("They need to be" / "In this video," / "We'll make" / Style 1)
  {
    id: 'v3-word-rise',
    label: 'Silky Word Rise',
    videoTag: 'video-3',
    entry: 'silky-word-rise',
    exit: 'fade',
    granularity: 'word',
    unitStaggerFrames: 4.5,
    entryFrames: 19,
    lineStaggerFrames: 7,
    motionBlur: 10,
    easing: 'easeOut',
    bounceStrength: 14,
    speed: 1,
    sound: 'whoosh',
  },
  // 10. Video 3 ("an After Effects Pro" Cinematic Pan Reveal)
  {
    id: 'v3-cinematic-pan',
    label: 'Cinematic Pan',
    videoTag: 'video-3',
    entry: 'cinematic-pan-reveal',
    exit: 'fade',
    granularity: 'word',
    unitStaggerFrames: 3.5,
    entryFrames: 20,
    lineStaggerFrames: 7,
    motionBlur: 12,
    easing: 'expoOut',
    bounceStrength: 16,
    speed: 1,
    sound: 'whoosh',
  },
  // 11. Video 3 ("Silky" -> "Smooth" Vertical Shimmer Mask)
  {
    id: 'v3-mask-shimmer',
    label: 'Silky Mask Shimmer',
    videoTag: 'video-3',
    entry: 'silky-mask-shimmer',
    exit: 'fade',
    granularity: 'letter',
    unitStaggerFrames: 1.25,
    entryFrames: 20,
    lineStaggerFrames: 6,
    motionBlur: 11,
    easing: 'easeOut',
    bounceStrength: 16,
    speed: 1,
    sound: 'whoosh',
  },
  // 12. Video 3 ("Text" Horizontal Whip Blur Settle)
  {
    id: 'v3-whip-settle',
    label: 'Whip Blur Settle',
    videoTag: 'video-3',
    entry: 'whip-blur-settle',
    exit: 'fade',
    granularity: 'line',
    unitStaggerFrames: 0,
    entryFrames: 18,
    lineStaggerFrames: 7,
    motionBlur: 13,
    easing: 'expoOut',
    bounceStrength: 18,
    speed: 1,
    sound: 'whoosh',
  },
  // 13. Video 3 ("Style 4" Italic-to-Upright Skew Un-Slant Focus)
  {
    id: 'v3-skew-unslant',
    label: 'Skew Un-Slant',
    videoTag: 'video-3',
    entry: 'skew-unslant-focus',
    exit: 'fade',
    granularity: 'letter',
    unitStaggerFrames: 1.2,
    entryFrames: 19,
    lineStaggerFrames: 6,
    motionBlur: 11,
    easing: 'easeOut',
    bounceStrength: 16,
    speed: 1,
    sound: 'whoosh',
  },
  // 14. Video 3 ("Style 3" Crisp Smooth Typewriter Reveal)
  {
    id: 'v3-type-smooth',
    label: 'Crisp Type Reveal',
    videoTag: 'video-3',
    entry: 'typewriter-smooth',
    exit: 'fade',
    granularity: 'line',
    unitStaggerFrames: 0,
    entryFrames: 26,
    lineStaggerFrames: 8,
    motionBlur: 9,
    easing: 'linear',
    bounceStrength: 10,
    speed: 1,
    sound: 'click',
  },
];

// 50 distinct editorial colorways inspired by the "VIRAL / caption / effect" photo
interface Palette2027 {
  name: string;
  topA: string;
  topB: string;
  topGlow: string;
  midA: string;
  midB: string;
  midGlow: string;
  botA: string;
  botB: string;
  botGlow: string;
}

const PALETTES_2027: Palette2027[] = [
  // #1 Exact Photo Match: Blazing Crimson Red + Electric Cyan + Glowing Red Script
  { name: 'Crimson Cyan', topA: '#FF2A2A', topB: '#B91C1C', topGlow: '#FF1E1E', midA: '#38F2FF', midB: '#0284C7', midGlow: '#00D4FF', botA: '#FF4545', botB: '#DC2626', botGlow: '#FF2A2A' },
  { name: 'Solar Cobalt', topA: '#FF9F1C', topB: '#EA580C', topGlow: '#F97316', midA: '#60EFFF', midB: '#2563EB', midGlow: '#38BDF8', botA: '#FDE047', botB: '#F59E0B', botGlow: '#FACC15' },
  { name: 'Violet Mint', topA: '#C084FC', topB: '#7E22CE', topGlow: '#A855F7', midA: '#5EEAD4', midB: '#0D9488', midGlow: '#2DD4BF', botA: '#F472B6', botB: '#DB2777', botGlow: '#EC4899' },
  { name: 'Hyper Pink Ice', topA: '#FF3B9A', topB: '#BE185D', topGlow: '#EC4899', midA: '#E0F2FE', midB: '#38BDF8', midGlow: '#7DD3FC', botA: '#FF75B5', botB: '#E11D48', botGlow: '#F43F5E' },
  { name: 'Gold Emerald', topA: '#FDE047', topB: '#CA8A04', topGlow: '#EAB308', midA: '#4ADE80', midB: '#15803D', midGlow: '#22C55E', botA: '#FEF08A', botB: '#F59E0B', botGlow: '#FACC15' },
  { name: 'Ruby Silver', topA: '#FF3358', topB: '#9F1239', topGlow: '#F43F5E', midA: '#FFFFFF', midB: '#94A3B8', midGlow: '#E2E8F0', botA: '#FB7185', botB: '#E11D48', botGlow: '#F43F5E' },
  { name: 'Electric Azure', topA: '#38BDF8', topB: '#1D4ED8', topGlow: '#0EA5E9', midA: '#FDE68A', midB: '#F59E0B', midGlow: '#FBBF24', botA: '#7DD3FC', botB: '#2563EB', botGlow: '#38BDF8' },
  { name: 'Acid Lime Coral', topA: '#BEF264', topB: '#4D7C0F', topGlow: '#84CC16', midA: '#FFFFFF', midB: '#CBD5E1', midGlow: '#F1F5F9', botA: '#FB7185', botB: '#E11D48', botGlow: '#FB7185' },
  { name: 'Lava Turquoise', topA: '#FF5722', topB: '#B91C1C', topGlow: '#F97316', midA: '#22D3EE', midB: '#0E7490', midGlow: '#06B6D4', botA: '#FDBA74', botB: '#EA580C', botGlow: '#FB923C' },
  { name: 'Orchid Gold', topA: '#E879F9', topB: '#A21CAF', topGlow: '#D946EF', midA: '#FEF08A', midB: '#CA8A04', midGlow: '#FACC15', botA: '#F5D0FE', botB: '#C026D3', botGlow: '#E879F9' },
  { name: 'Scarlet Aqua', topA: '#FF2944', topB: '#991B1B', topGlow: '#EF4444', midA: '#67E8F9', midB: '#0891B2', midGlow: '#22D3EE', botA: '#FCA5A5', botB: '#DC2626', botGlow: '#F87171' },
  { name: 'Indigo Peach', topA: '#818CF8', topB: '#4338CA', topGlow: '#6366F1', midA: '#FDBA74', midB: '#EA580C', midGlow: '#FB923C', botA: '#C7D2FE', botB: '#6366F1', botGlow: '#818CF8' },
  { name: 'Emerald Sky', topA: '#34D399', topB: '#047857', topGlow: '#10B981', midA: '#7DD3FC', midB: '#0369A1', midGlow: '#38BDF8', botA: '#A7F3D0', botB: '#059669', botGlow: '#34D399' },
  { name: 'Amber Rose', topA: '#FBBF24', topB: '#B45309', topGlow: '#F59E0B', midA: '#FDA4AF', midB: '#BE123C', midGlow: '#FB7185', botA: '#FDE68A', botB: '#D97706', botGlow: '#FBBF24' },
  { name: 'Cyan Magenta', topA: '#22D3EE', topB: '#0369A1', topGlow: '#06B6D4', midA: '#F472B6', midB: '#BE185D', midGlow: '#EC4899', botA: '#A5F3FC', botB: '#0891B2', botGlow: '#22D3EE' },
  { name: 'Flame Pearl', topA: '#FF4D29', topB: '#C2410C', topGlow: '#F97316', midA: '#F8FAFC', midB: '#94A3B8', midGlow: '#E2E8F0', botA: '#FF6B4A', botB: '#DC2626', botGlow: '#EF4444' },
  { name: 'Neon Teal Gold', topA: '#2DD4BF', topB: '#0F766E', topGlow: '#14B8A6', midA: '#FDE047', midB: '#CA8A04', midGlow: '#EAB308', botA: '#99F6E4', botB: '#0D9488', botGlow: '#2DD4BF' },
  { name: 'Cherry Ice', topA: '#F43F5E', topB: '#9F1239', topGlow: '#E11D48', midA: '#93C5FD', midB: '#1D4ED8', midGlow: '#60A5FA', botA: '#FDA4AF', botB: '#E11D48', botGlow: '#F43F5E' },
  { name: 'Tangerine Mint', topA: '#FB923C', topB: '#C2410C', topGlow: '#F97316', midA: '#6EE7B7', midB: '#047857', midGlow: '#34D399', botA: '#FED7AA', botB: '#EA580C', botGlow: '#FB923C' },
  { name: 'Ultra Violet', topA: '#A78BFA', topB: '#5B21B6', topGlow: '#8B5CF6', midA: '#38BDF8', midB: '#0284C7', midGlow: '#0EA5E9', botA: '#DDD6FE', botB: '#7C3AED', botGlow: '#A78BFA' },
  { name: 'Sunburst Cyan', topA: '#FACC15', topB: '#A16207', topGlow: '#EAB308', midA: '#22D3EE', midB: '#0E7490', midGlow: '#06B6D4', botA: '#FEF08A', botB: '#CA8A04', botGlow: '#FACC15' },
  { name: 'Fuchsia Lime', topA: '#F044FF', topB: '#A21CAF', topGlow: '#D946EF', midA: '#A3E635', midB: '#4D7C0F', midGlow: '#84CC16', botA: '#F5D0FE', botB: '#C026D3', botGlow: '#E879F9' },
  { name: 'Arctic Crimson', topA: '#60A5FA', topB: '#1E40AF', topGlow: '#3B82F6', midA: '#FF3B5C', midB: '#BE123C', midGlow: '#F43F5E', botA: '#BFDBFE', botB: '#2563EB', botGlow: '#60A5FA' },
  { name: 'Mint Coral', topA: '#4ADE80', topB: '#15803D', topGlow: '#22C55E', midA: '#FB7185', midB: '#BE123C', midGlow: '#F43F5E', botA: '#BBF7D0', botB: '#16A34A', botGlow: '#4ADE80' },
  { name: 'Champagne Cyan', topA: '#FDE68A', topB: '#B45309', topGlow: '#F59E0B', midA: '#67E8F9', midB: '#0369A1', midGlow: '#38BDF8', botA: '#FEF3C7', botB: '#D97706', botGlow: '#FBBF24' },
  { name: 'Berry Sky', topA: '#EC4899', topB: '#831843', topGlow: '#DB2777', midA: '#7DD3FC', midB: '#0284C7', midGlow: '#38BDF8', botA: '#FBCFE8', botB: '#DB2777', botGlow: '#EC4899' },
  { name: 'Volt Electric', topA: '#D9F99D', topB: '#65A30D', topGlow: '#A3E635', midA: '#38BDF8', midB: '#1D4ED8', midGlow: '#0EA5E9', botA: '#ECFCCB', botB: '#84CC16', botGlow: '#BEF264' },
  { name: 'Crimson Gold', topA: '#EF4444', topB: '#991B1B', topGlow: '#DC2626', midA: '#FDE047', midB: '#B45309', midGlow: '#F59E0B', botA: '#FCA5A5', botB: '#DC2626', botGlow: '#EF4444' },
  { name: 'Sapphire Rose', topA: '#3B82F6', topB: '#1E3A8A', topGlow: '#2563EB', midA: '#F9A8D4', midB: '#BE185D', midGlow: '#EC4899', botA: '#93C5FD', botB: '#1D4ED8', botGlow: '#60A5FA' },
  { name: 'Sunset Lilac', topA: '#FB7185', topB: '#BE123C', topGlow: '#F43F5E', midA: '#DDD6FE', midB: '#7C3AED', midGlow: '#A78BFA', botA: '#FDBA74', botB: '#EA580C', botGlow: '#FB923C' },
  { name: 'Jade Amber', topA: '#10B981', topB: '#065F46', topGlow: '#059669', midA: '#FCD34D', midB: '#B45309', midGlow: '#F59E0B', botA: '#6EE7B7', botB: '#047857', botGlow: '#34D399' },
  { name: 'Laser Red White', topA: '#FF1F3D', topB: '#991B1B', topGlow: '#FF1F3D', midA: '#FFFFFF', midB: '#CBD5E1', midGlow: '#F8FAFC', botA: '#38BDF8', botB: '#0284C7', botGlow: '#0EA5E9' },
  { name: 'Plum Aqua', topA: '#C026D3', topB: '#701A75', topGlow: '#A21CAF', midA: '#5EEAD4', midB: '#0F766E', midGlow: '#14B8A6', botA: '#F0ABFC', botB: '#A21CAF', botGlow: '#D946EF' },
  { name: 'Cobalt Lime', topA: '#2563EB', topB: '#1E3A8A', topGlow: '#3B82F6', midA: '#BEF264', midB: '#4D7C0F', midGlow: '#84CC16', botA: '#93C5FD', botB: '#2563EB', botGlow: '#60A5FA' },
  { name: 'Coral Ice', topA: '#FF6347', topB: '#B91C1C', topGlow: '#F97316', midA: '#A5F3FC', midB: '#0284C7', midGlow: '#22D3EE', botA: '#FCA5A5', botB: '#DC2626', botGlow: '#EF4444' },
  { name: 'Gold Violet', topA: '#F59E0B', topB: '#92400E', topGlow: '#D97706', midA: '#C4B5FD', midB: '#6D28D9', midGlow: '#8B5CF6', botA: '#FDE68A', botB: '#D97706', botGlow: '#FBBF24' },
  { name: 'Turquoise Ruby', topA: '#06B6D4', topB: '#155E75', topGlow: '#0891B2', midA: '#FDA4AF', midB: '#BE123C', midGlow: '#F43F5E', botA: '#67E8F9', botB: '#0E7490', botGlow: '#22D3EE' },
  { name: 'Neon Rose Gold', topA: '#F43F5E', topB: '#881337', topGlow: '#E11D48', midA: '#FDE68A', midB: '#B45309', midGlow: '#F59E0B', botA: '#FDA4AF', botB: '#E11D48', botGlow: '#FB7185' },
  { name: 'Emerald Ice', topA: '#22C55E', topB: '#166534', topGlow: '#16A34A', midA: '#E0F2FE', midB: '#0284C7', midGlow: '#38BDF8', botA: '#86EFAC', botB: '#15803D', botGlow: '#4ADE80' },
  { name: 'Magenta Gold', topA: '#EC4899', topB: '#9D174D', topGlow: '#DB2777', midA: '#FDE047', midB: '#CA8A04', midGlow: '#EAB308', botA: '#F9A8D4', botB: '#DB2777', botGlow: '#F472B6' },
  { name: 'Sky Crimson', topA: '#0EA5E9', topB: '#075985', topGlow: '#0284C7', midA: '#FF4557', midB: '#991B1B', midGlow: '#EF4444', botA: '#7DD3FC', botB: '#0284C7', botGlow: '#38BDF8' },
  { name: 'Bronze Teal', topA: '#F97316', topB: '#9A3412', topGlow: '#EA580C', midA: '#2DD4BF', midB: '#115E59', midGlow: '#14B8A6', botA: '#FED7AA', botB: '#EA580C', botGlow: '#FB923C' },
  { name: 'Iris Emerald', topA: '#6366F1', topB: '#312E81', topGlow: '#4F46E5', midA: '#34D399', midB: '#065F46', midGlow: '#10B981', botA: '#A5B4FC', botB: '#4F46E5', botGlow: '#818CF8' },
  { name: 'Ruby Cyan Pro', topA: '#FF1E42', topB: '#9F1239', topGlow: '#FF1E42', midA: '#00E5FF', midB: '#0369A1', midGlow: '#00D4FF', botA: '#FFFFFF', botB: '#FDA4AF', botGlow: '#FB7185' },
  { name: 'Citrus Violet', topA: '#FACC15', topB: '#B45309', topGlow: '#EAB308', midA: '#A78BFA', midB: '#5B21B6', midGlow: '#8B5CF6', botA: '#FEF08A', botB: '#D97706', botGlow: '#FACC15' },
  { name: 'Mint Crimson', topA: '#2DD4BF', topB: '#115E59', topGlow: '#14B8A6', midA: '#FB7185', midB: '#9F1239', midGlow: '#F43F5E', botA: '#99F6E4', botB: '#0D9488', botGlow: '#2DD4BF' },
  { name: 'Electric Coral', topA: '#FF5A36', topB: '#991B1B', topGlow: '#F97316', midA: '#38BDF8', midB: '#1D4ED8', midGlow: '#0EA5E9', botA: '#FDBA74', botB: '#EA580C', botGlow: '#FB923C' },
  { name: 'Orchid Sky', topA: '#D946EF', topB: '#86198F', topGlow: '#C026D3', midA: '#67E8F9', midB: '#0284C7', midGlow: '#22D3EE', botA: '#F5D0FE', botB: '#C026D3', botGlow: '#E879F9' },
  { name: 'Emerald Flame', topA: '#34D399', topB: '#065F46', topGlow: '#10B981', midA: '#FF5733', midB: '#B91C1C', midGlow: '#F97316', botA: '#A7F3D0', botB: '#059669', botGlow: '#34D399' },
  { name: 'Platinum Red', topA: '#FFFFFF', topB: '#94A3B8', topGlow: '#E2E8F0', midA: '#FF2A42', midB: '#991B1B', midGlow: '#EF4444', botA: '#38ECFF', botB: '#0284C7', botGlow: '#00D4FF' },
];

// 50 distinct viral photo-type 3-line phrases (Top Condensed Caps / Mid Clean Bold / Bottom Script Accent)
const PHRASES_2027: Array<[string, string, string]> = [
  ['VIRAL', 'caption', 'effect'],
  ['MOTION', 'studio', 'magic'],
  ['CREATIVE', 'title', 'flow'],
  ['SILKY', 'smooth', 'edits'],
  ['CINEMA', 'reels', 'glow'],
  ['FUTURE', 'design', 'style'],
  ['ULTRA', 'sharp', 'frames'],
  ['INSTANT', 'hook', 'drops'],
  ['NEXTGEN', 'creator', 'pack'],
  ['BOLD', 'story', 'mode'],
  ['DYNAMIC', 'letter', 'wave'],
  ['PURE', 'visual', 'craft'],
  ['TREND', 'maker', 'gold'],
  ['PRO', 'motion', 'suite'],
  ['IMPACT', 'headline', 'pop'],
  ['GLOW', 'render', 'shine'],
  ['STUDIO', 'caption', 'vibe'],
  ['SMOOTH', 'kinetic', 'blur'],
  ['FLASH', 'reel', 'boost'],
  ['MAGIC', 'type', 'beats'],
  ['PRIME', 'creator', 'look'],
  ['SHARP', 'focus', 'zoom'],
  ['HYPER', 'viral', 'hook'],
  ['MODERN', 'script', 'edge'],
  ['ENERGY', 'pulse', 'rush'],
  ['CLEAN', 'editor', 'touch'],
  ['NEON', 'light', 'sweep'],
  ['SUPER', 'fast', 'cuts'],
  ['ICONIC', 'brand', 'aura'],
  ['ELITE', 'title', 'drop'],
  ['BRIGHT', 'shine', 'beam'],
  ['FLUID', 'word', 'glide'],
  ['VIVID', 'color', 'pop'],
  ['EPIC', 'short', 'intro'],
  ['CRISP', 'detail', 'line'],
  ['SWIFT', 'whip', 'snap'],
  ['FRESH', 'style', '2027'],
  ['POWER', 'voice', 'sync'],
  ['DREAM', 'blur', 'fade'],
  ['RAPID', 'text', 'flow'],
  ['SLEEK', 'frame', 'shift'],
  ['SPARK', 'reel', 'energy'],
  ['GRAND', 'visual', 'scene'],
  ['APEX', 'motion', 'pro'],
  ['NOVA', 'light', 'flare'],
  ['AURA', 'caption', 'glow'],
  ['PULSE', 'beat', 'drop'],
  ['PRISM', 'shine', 'craft'],
  ['SONIC', 'title', 'wave'],
  ['MASTER', 'viral', 'edit'],
];

// Balanced distribution of all 14 video motions across all 50 presets:
// Presets 1..14 showcase ALL 14 motions in exact order (Video 1, Video 2 Ex 1-4, Video 3 Styles 1-9),
// and Presets 15..50 distribute across all 14 motions so:
// Video 1 = 6 presets, Video 2 = 16 presets (4 per example), Video 3 = 28 presets (every motion 2-4x) = 50 total!
const MOTION_ASSIGNMENT_50: number[] = [
  // First 14: one of every single video motion immediately visible!
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13,
  // Next 14: second full cycle of all 14 motions
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13,
  // Next 14: third full cycle (Video 1 + Video 2 + Video 3 motions)
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 5,
  // Final 8: extra Video 1 (3 more = 6 total), Video 2 (4 more = 16 total), Video 3 (1 more = 28 total)
  0, 1, 2, 3, 4, 0, 7, 0,
];

function build2027Preset(index: number): CaptionPreset {
  const num = index + 1;
  const pal = PALETTES_2027[index % PALETTES_2027.length];
  const [topText, midText, botText] = PHRASES_2027[index % PHRASES_2027.length];
  const recipeIdx = MOTION_ASSIGNMENT_50[index % MOTION_ASSIGNMENT_50.length];
  const recipe = VIDEO_MOTION_RECIPES_2027[recipeIdx];

  // Photo-type font pairings: #1 uses exact Anton + Poppins + Satisfy, then cycles cleanly across matching families
  const topFont = index === 0 ? TOP_FONTS[0] : TOP_FONTS[index % TOP_FONTS.length];
  const midFont = index === 0 ? MID_FONTS[0] : MID_FONTS[index % MID_FONTS.length];
  const botFont = index === 0 ? SCRIPT_FONTS[0] : SCRIPT_FONTS[index % SCRIPT_FONTS.length];

  // Signature right-tucked script accent (like "effect" in the photo), with balanced editorial variations
  const scriptOffsetX = index === 0 ? 32 : index % 4 === 0 ? 30 : index % 4 === 1 ? 24 : index % 4 === 2 ? 0 : -22;
  const scriptRotation = index === 0 ? -3 : index % 3 === 0 ? -4 : index % 3 === 1 ? -2 : 0;
  const shineDirection = 112 + (index % 5) * 4;

  // Slightly tune top font size for Anton/Bebas vs Oswald/Barlow so every 3-line stack sits rock-solid
  const topSize = topFont.includes('Bebas') ? 86 : topFont.includes('Anton') ? 80 : 76;
  const topWeight = topFont.includes('Anton') || topFont.includes('Bebas') ? 400 : 900;
  const midSize = 50;
  const botSize = botFont.includes('Pacifico') ? 46 : 54;

  const lines: CaptionLine[] = [
    {
      id: `v27-${num}-l1`,
      text: topText,
      fontFamily: topFont,
      fontSize: topSize,
      fontWeight: topWeight,
      italic: false,
      underline: false,
      strikethrough: false,
      letterSpacing: topFont.includes('Bebas') ? 2 : 0.5,
      wordSpacing: 2,
      lineHeight: 0.86,
      textCase: 'uppercase',
      align: 'center',
      offsetX: 0,
      offsetY: 0,
      scale: 1,
      rotation: 0,
      fill: linearFill(pal.topA, pal.topB, 178),
      useGroupFill: false,
      glowColor: pal.topGlow,
      glowStrength: 18,
      entryAnimation: recipe.entry,
      exitAnimation: recipe.exit,
      wordOverrides: {},
      letterOverrides: {},
    },
    {
      id: `v27-${num}-l2`,
      text: midText,
      fontFamily: midFont,
      fontSize: midSize,
      fontWeight: 800,
      italic: false,
      underline: false,
      strikethrough: false,
      letterSpacing: -1.5,
      wordSpacing: 1,
      lineHeight: 0.94,
      textCase: 'none',
      align: 'center',
      offsetX: 0,
      offsetY: -5,
      scale: 1,
      rotation: 0,
      fill: linearFill(pal.midA, pal.midB, 175),
      useGroupFill: false,
      glowColor: pal.midGlow,
      glowStrength: 16,
      entryAnimation: recipe.entry,
      exitAnimation: recipe.exit,
      wordOverrides: {},
      letterOverrides: {},
    },
    {
      id: `v27-${num}-l3`,
      text: botText,
      fontFamily: botFont,
      fontSize: botSize,
      fontWeight: 700,
      italic: false,
      underline: false,
      strikethrough: false,
      letterSpacing: 0,
      wordSpacing: 1,
      lineHeight: 0.9,
      textCase: 'none',
      align: 'center',
      offsetX: scriptOffsetX,
      offsetY: -10,
      scale: 1,
      rotation: scriptRotation,
      fill: linearFill(pal.botA, pal.botB, 170),
      useGroupFill: false,
      glowColor: pal.botGlow,
      glowStrength: 20,
      entryAnimation: recipe.entry,
      exitAnimation: recipe.exit,
      wordOverrides: {},
      letterOverrides: {},
    },
  ];

  // Subtle timing variety when a motion repeats on later presets
  const cycleNum = Math.floor(index / 14);
  const speedVariant = cycleNum === 0 ? 1 : cycleNum === 1 ? 0.9 : 1.08;

  return {
    id: `viral-2027-${String(num).padStart(2, '0')}`,
    name: `${String(num).padStart(2, '0')} · ${pal.name} · ${recipe.label}`,
    category: '2027',
    tags: [
      '2027',
      'viral-photo',
      recipe.videoTag,
      recipe.entry,
      recipe.label.toLowerCase(),
      pal.name.toLowerCase(),
      recipe.granularity,
    ],
    lineage: 'curated5000',
    aspectHint: '9:16',
    wrap: false,
    align: 'center',
    lineGap: -4,
    lines,
    fill: linearFill(pal.topA, pal.topB, 178),
    strokes: [],
    shadows: [
      {
        id: 'sh1',
        enabled: true,
        type: 'drop',
        color: '#000000',
        opacity: 58,
        angle: 135,
        distance: 8,
        offsetX: 0,
        offsetY: 6,
        blur: 16,
        softness: 45,
        spread: 0,
      },
    ],
    glow: {
      enabled: true,
      innerGlow: false,
      outerGlow: true,
      color: pal.topGlow,
      secondaryColor: pal.midGlow,
      intensity: 76,
      radius: 18,
      opacity: 72,
      spread: 4,
      softness: 40,
      neonIntensity: 24,
      neonFlicker: 0,
      animation: 'none',
    },
    effects: [
      makeEffect('fx-shine', 'gradientShine', {
        color: '#FFFFFF',
        intensity: 88,
        strength: 80,
        direction: shineDirection,
        opacity: 92,
      }),
      makeEffect('fx-sweep', 'lightSweep', {
        color: '#FFFFFF',
        intensity: 64,
        opacity: 70,
        animated: true,
      }),
    ],
    threeD: makeDefaultThreeD(),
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
    decoration: {
      shape: 'none',
      enabled: false,
      color: pal.topGlow,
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
      holdFrames: 66,
      exitFrames: 18,
      totalFrames: 108,
      fps: 30,
      speed: speedVariant,
      direction: 'up',
      intensity: 88,
      easing: recipe.easing,
      bezier:
        recipe.easing === 'springPop'
          ? { x1: 0.22, y1: 1.38, x2: 0.36, y2: 1 }
          : recipe.easing === 'expoOut'
            ? { x1: 0.19, y1: 1, x2: 0.22, y2: 1 }
            : { x1: 0.16, y1: 1, x2: 0.3, y2: 1 },
      motionBlur: recipe.motionBlur,
      bounceStrength: recipe.bounceStrength,
      shakeStrength: 0,
      independentLines: true,
      lineStaggerFrames: recipe.lineStaggerFrames,
      keyframes: [],
    },
    soundFx: {
      masterEnabled: true,
      masterVolume: 62,
      pop: { enabled: recipe.sound === 'pop', volume: 64, offsetFrame: 0, autoSync: true },
      whoosh: { enabled: recipe.sound === 'whoosh', volume: 58, offsetFrame: 0, autoSync: true },
      glitch: { enabled: false, volume: 0, offsetFrame: 0, autoSync: true },
      click: { enabled: recipe.sound === 'click', volume: 52, offsetFrame: 0, autoSync: true },
    },
  };
}

// =========================================================================
// 50 BOLD SIMPLE SINGLE-COLOR SINGLE-LINE 2027 PRESETS (ALL 14 VIDEO MOTIONS)
// =========================================================================
const SINGLE_LINE_FONTS = [
  '"Montserrat", sans-serif',
  '"Poppins", sans-serif',
  '"Inter", sans-serif',
  '"Rubik", sans-serif',
  '"Plus Jakarta Sans", sans-serif',
  '"Outfit", sans-serif',
  '"DM Sans", sans-serif',
  '"Sora", sans-serif',
] as const;

interface SingleColorSpec {
  name: string;
  hex: string;
  flash: string;
}

const SINGLE_LINE_COLORS_50: SingleColorSpec[] = [
  { name: 'Pure White', hex: '#FFFFFF', flash: '#93C5FD' },
  { name: 'Snow White', hex: '#F8FAFC', flash: '#818CF8' },
  { name: 'Crisp White', hex: '#FFFFFF', flash: '#A5B4FC' },
  { name: 'Clean White', hex: '#F1F5F9', flash: '#818CF8' },
  { name: 'Studio White', hex: '#FFFFFF', flash: '#60A5FA' },
  { name: 'Silver Mist', hex: '#E2E8F0', flash: '#FFFFFF' },
  { name: 'Warm Cream', hex: '#FEF3C7', flash: '#FDE047' },
  { name: 'Electric Sky', hex: '#38BDF8', flash: '#E0F2FE' },
  { name: 'Signal Yellow', hex: '#FACC15', flash: '#FEF9C3' },
  { name: 'Mint Fresh', hex: '#4ADE80', flash: '#DCFCE7' },
  { name: 'Coral Red', hex: '#FB7185', flash: '#FFE4E6' },
  { name: 'Periwinkle', hex: '#818CF8', flash: '#E0E7FF' },
  { name: 'Bright Cyan', hex: '#22D3EE', flash: '#CFFAFE' },
  { name: 'Tangerine', hex: '#FB923C', flash: '#FFEDD5' },
  { name: 'Soft Lavender', hex: '#C084FC', flash: '#F3E8FF' },
  { name: 'Crimson Red', hex: '#EF4444', flash: '#FEE2E2' },
  { name: 'Emerald', hex: '#10B981', flash: '#D1FAE5' },
  { name: 'Cobalt Blue', hex: '#3B82F6', flash: '#DBEAFE' },
  { name: 'Hot Pink', hex: '#EC4899', flash: '#FCE7F3' },
  { name: 'Acid Lime', hex: '#A3E635', flash: '#ECFCCB' },
  { name: 'Solar Gold', hex: '#EAB308', flash: '#FEF9C3' },
  { name: 'Ice Blue', hex: '#93C5FD', flash: '#EFF6FF' },
  { name: 'Warm Peach', hex: '#FDBA74', flash: '#FFF7ED' },
  { name: 'Aqua Mint', hex: '#2DD4BF', flash: '#CCFBF1' },
  { name: 'Rose Pink', hex: '#F43F5E', flash: '#FFE4E6' },
  { name: 'Orchid', hex: '#E879F9', flash: '#FAE8FF' },
  { name: 'Amber Glow', hex: '#F59E0B', flash: '#FEF3C7' },
  { name: 'Spring Green', hex: '#22C55E', flash: '#DCFCE7' },
  { name: 'Ocean Blue', hex: '#0EA5E9', flash: '#E0F2FE' },
  { name: 'Soft Rose', hex: '#FDA4AF', flash: '#FFF1F2' },
  { name: 'Lemon Pop', hex: '#FDE047', flash: '#FEFCE8' },
  { name: 'Indigo Bright', hex: '#6366F1', flash: '#E0E7FF' },
  { name: 'Turquoise', hex: '#06B6D4', flash: '#CFFAFE' },
  { name: 'Sunset Orange', hex: '#F97316', flash: '#FFEDD5' },
  { name: 'Violet Pop', hex: '#A855F7', flash: '#F3E8FF' },
  { name: 'Scarlet', hex: '#FF2E4D', flash: '#FFE4E6' },
  { name: 'Jade Green', hex: '#34D399', flash: '#D1FAE5' },
  { name: 'Powder Blue', hex: '#7DD3FC', flash: '#F0F9FF' },
  { name: 'Honey Gold', hex: '#FBBF24', flash: '#FEF3C7' },
  { name: 'Berry Magenta', hex: '#D946EF', flash: '#FAE8FF' },
  { name: 'Neon Lime', hex: '#BEF264', flash: '#F7FEE7' },
  { name: 'Flame Red', hex: '#FF453A', flash: '#FFE4E6' },
  { name: 'Arctic White', hex: '#F0F9FF', flash: '#7DD3FC' },
  { name: 'Teal Breeze', hex: '#14B8A6', flash: '#CCFBF1' },
  { name: 'Royal Blue', hex: '#60A5FA', flash: '#DBEAFE' },
  { name: 'Blush Pink', hex: '#F472B6', flash: '#FCE7F3' },
  { name: 'Champagne', hex: '#FDE68A', flash: '#FFFBEB' },
  { name: 'Lilac Mist', hex: '#DDD6FE', flash: '#F5F3FF' },
  { name: 'Seafoam', hex: '#6EE7B7', flash: '#ECFDF5' },
  { name: 'Pearl White', hex: '#FFFFFF', flash: '#E2E8F0' },
];

// Single-line phrases echoing the exact video flow (Motion., Creative., Silky Smooth, Style 1-4, etc.)
const SINGLE_LINE_PHRASES_50: string[] = [
  'Motion.',
  'Creative.',
  'Creative.',
  'Creative.',
  'Creative.',
  'is Easy',
  'But,',
  'Most people think',
  'They need to be',
  'After Effects Pro',
  'Silky Smooth',
  'Text',
  'This is Style 4',
  'This is Style 3',
  'Clean Motion.',
  'Stay Creative.',
  'Fast Flow.',
  'Focus Sharp.',
  'Smooth Pop.',
  'Simple Bold.',
  'Pure Clarity.',
  'Watch This.',
  'Next Level.',
  'Make It Pop.',
  'Silky Text.',
  'Crisp Slide.',
  'Modern Type.',
  'Type Fast.',
  'Bold Story.',
  'Wave Reveal.',
  'Whip Focus.',
  'Blur To Sharp.',
  'Elastic Hit.',
  'Easy Edits.',
  'Depth Zoom.',
  'Linear Ramp.',
  'Word Rise.',
  'Smooth Pan.',
  'Mask Reveal.',
  'Quick Whip.',
  'Slant Focus.',
  'Clean Cut.',
  'Viral Hook.',
  'Keep Moving.',
  'Simple Style.',
  'Sharp Line.',
  'Zero Noise.',
  'Studio Bold.',
  'Flow 2027.',
  'Motion Pro.',
];

function build2027SingleLinePreset(index: number): CaptionPreset {
  const num = index + 1;
  const col = SINGLE_LINE_COLORS_50[index % SINGLE_LINE_COLORS_50.length];
  const text = SINGLE_LINE_PHRASES_50[index % SINGLE_LINE_PHRASES_50.length];
  const recipeIdx = MOTION_ASSIGNMENT_50[index % MOTION_ASSIGNMENT_50.length];
  const recipe = VIDEO_MOTION_RECIPES_2027[recipeIdx];

  // Video-matched bold geometric sans fonts
  const fontFamily =
    index === 0
      ? '"Montserrat", sans-serif'
      : index >= 1 && index <= 4
        ? '"Rubik", sans-serif'
        : SINGLE_LINE_FONTS[index % SINGLE_LINE_FONTS.length];

  // Adaptive sizing so both short ("Motion.") and multi-word ("Most people think") fit cleanly on a single line
  const charCount = text.length;
  const fontSize = charCount <= 6 ? 70 : charCount <= 10 ? 62 : charCount <= 14 ? 54 : 46;
  const fontWeight = index >= 5 && index <= 13 ? 800 : 900;
  const cycleNum = Math.floor(index / 14);
  const speedVariant = cycleNum === 0 ? 1 : cycleNum === 1 ? 0.9 : 1.08;

  const line: CaptionLine = {
    id: `v27-sl-${num}-l1`,
    text,
    fontFamily,
    fontSize,
    fontWeight,
    italic: false,
    underline: false,
    strikethrough: false,
    letterSpacing: charCount <= 10 ? -1.5 : -0.8,
    wordSpacing: 2,
    lineHeight: 1.0,
    textCase: 'none',
    align: 'center',
    offsetX: 0,
    offsetY: 0,
    scale: 1,
    rotation: 0,
    fill: solidFill(col.hex),
    useGroupFill: false,
    glowColor: col.flash,
    glowStrength: 0,
    entryAnimation: recipe.entry,
    exitAnimation: recipe.exit,
    wordOverrides: {},
    letterOverrides: {},
  };

  return {
    id: `viral-2027-sl-${String(num).padStart(2, '0')}`,
    name: `SL ${String(num).padStart(2, '0')} · ${col.name} · ${recipe.label}`,
    category: '2027',
    tags: [
      '2027',
      'single-line',
      'bold-simple',
      recipe.videoTag,
      recipe.entry,
      recipe.label.toLowerCase(),
      col.name.toLowerCase(),
      recipe.granularity,
    ],
    lineage: 'curated5000',
    aspectHint: '16:9',
    wrap: false,
    align: 'center',
    lineGap: 0,
    lines: [line],
    fill: solidFill(col.hex),
    strokes: [],
    shadows: [
      {
        id: 'sh1',
        enabled: true,
        type: 'drop',
        color: '#000000',
        opacity: 42,
        angle: 135,
        distance: 4,
        offsetX: 0,
        offsetY: 4,
        blur: 10,
        softness: 40,
        spread: 0,
      },
    ],
    glow: {
      enabled: false,
      innerGlow: false,
      outerGlow: false,
      color: col.flash,
      secondaryColor: col.hex,
      intensity: 0,
      radius: 0,
      opacity: 0,
      spread: 0,
      softness: 0,
      neonIntensity: 0,
      neonFlicker: 0,
      animation: 'none',
    },
    effects: [],
    threeD: makeDefaultThreeD(),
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
    decoration: {
      shape: 'none',
      enabled: false,
      color: col.hex,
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
      holdFrames: 64,
      exitFrames: 18,
      totalFrames: 104,
      fps: 30,
      speed: speedVariant,
      direction: 'up',
      intensity: 88,
      easing: recipe.easing,
      bezier:
        recipe.easing === 'springPop'
          ? { x1: 0.22, y1: 1.38, x2: 0.36, y2: 1 }
          : recipe.easing === 'expoOut'
            ? { x1: 0.19, y1: 1, x2: 0.22, y2: 1 }
            : { x1: 0.16, y1: 1, x2: 0.3, y2: 1 },
      motionBlur: recipe.motionBlur,
      bounceStrength: recipe.bounceStrength,
      shakeStrength: 0,
      independentLines: false,
      lineStaggerFrames: 0,
      keyframes: [],
    },
    soundFx: {
      masterEnabled: true,
      masterVolume: 58,
      pop: { enabled: recipe.sound === 'pop', volume: 60, offsetFrame: 0, autoSync: true },
      whoosh: { enabled: recipe.sound === 'whoosh', volume: 54, offsetFrame: 0, autoSync: true },
      glitch: { enabled: false, volume: 0, offsetFrame: 0, autoSync: true },
      click: { enabled: recipe.sound === 'click', volume: 48, offsetFrame: 0, autoSync: true },
    },
  };
}

export const PRESETS_2027_VIRAL_PHOTO: CaptionPreset[] = Array.from({ length: 50 }, (_, i) => build2027Preset(i));
export const PRESETS_2027_SINGLE_LINE: CaptionPreset[] = Array.from({ length: 50 }, (_, i) => build2027SingleLinePreset(i));
export const PRESETS_2027: CaptionPreset[] = [...PRESETS_2027_VIRAL_PHOTO, ...PRESETS_2027_SINGLE_LINE];

