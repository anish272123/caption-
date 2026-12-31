import type {
  CaptionLine,
  CaptionPreset,
  EffectLayer,
  FillConfig,
  GlowConfig,
  MotionConfig,
  ShadowLayer,
  SoundFxConfig,
  SpecialEffectType,
  StyleOverride,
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

function linearFill(c1: string, c2: string, angle = 90, c3?: string): FillConfig {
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
    intensity: 55,
    strength: 48,
    size: 40,
    direction: 135,
    opacity: 85,
    blendMode: 'normal',
    animated: false,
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

export type ShineShortType = 'type-1' | 'type-2' | 'type-3';

// Consistent ultra-bold geometric grotesque font across all 100 Shine Shorts presets
export const SHINE_SHORTS_FONT = '"Montserrat", sans-serif';

interface ShinePalette {
  c1: string; // Top highlight tint of hero body
  c2: string; // Mid saturated core
  c3: string; // Lower rich tone
  glow: string; // Outer atmospheric bloom & accent period color
  name: string;
}

// 100 curated glossy neon palettes — starting with the exact Electric Magenta signature look
const PALETTES_100: ShinePalette[] = [
  // 1-10: Signature Electric Magentas & Orchid Pinks (Exact match to reference screenshots)
  { c1: '#F24EFF', c2: '#E024FA', c3: '#C814E8', glow: '#E62EFF', name: 'Electric Magenta' },
  { c1: '#F448FF', c2: '#DF20F7', c3: '#C410E3', glow: '#E82BFF', name: 'Neon Orchid' },
  { c1: '#F254FF', c2: '#E229FC', c3: '#C514E6', glow: '#E830FF', name: 'Hyper Fuchsia' },
  { c1: '#FF63B8', c2: '#FF2496', c3: '#DB0C78', glow: '#FF2A9A', name: 'Hot Bubblegum' },
  { c1: '#FF5C8D', c2: '#FF1F66', c3: '#D40A4C', glow: '#FF246B', name: 'Neon Rose' },
  { c1: '#F472FF', c2: '#D93BFF', c3: '#B318E3', glow: '#DF42FF', name: 'Velvet Pink' },
  { c1: '#FF6FD8', c2: '#F229B8', c3: '#C81294', glow: '#F533BE', name: 'Candy Fuchsia' },
  { c1: '#FF59A8', c2: '#EC1C7E', c3: '#BE0D60', glow: '#F22486', name: 'Laser Cerise' },
  { c1: '#E879FF', c2: '#C938FF', c3: '#9E1AE0', glow: '#CF40FF', name: 'Plum Glow' },
  { c1: '#FF70C8', c2: '#F731AA', c3: '#CC1486', glow: '#FA38B0', name: 'Pink Plasma' },

  // 11-20: Electric Cyans, Ice Blues & Aquas
  { c1: '#6BF7FF', c2: '#14E5FF', c3: '#00B8E6', glow: '#1CE8FF', name: 'Cyber Cyan' },
  { c1: '#70F0FF', c2: '#1ED6F5', c3: '#00A3D9', glow: '#26DCFA', name: 'Ice Beam' },
  { c1: '#5CEBFF', c2: '#00C8FF', c3: '#0095DB', glow: '#0CD0FF', name: 'Aqua Flare' },
  { c1: '#73DEFF', c2: '#2BB9FF', c3: '#0088E8', glow: '#33BEFF', name: 'Sky Pulse' },
  { c1: '#5EEAD4', c2: '#14D9B8', c3: '#05A88F', glow: '#1AE0BF', name: 'Electric Mint' },
  { c1: '#66E8FF', c2: '#12C2F0', c3: '#028CC7', glow: '#1AC8F5', name: 'Glacier Glow' },
  { c1: '#7CEBFF', c2: '#33D4F5', c3: '#0AA3CC', glow: '#3BDBFA', name: 'Lagoon Shine' },
  { c1: '#80D8FF', c2: '#38B6FF', c3: '#0C82E6', glow: '#40BCFF', name: 'Arctic Azure' },
  { c1: '#64FFDA', c2: '#1AE8B8', c3: '#00B389', glow: '#22EEBF', name: 'Neon Teal' },
  { c1: '#7AF5FF', c2: '#26E0F5', c3: '#00B2CC', glow: '#2EE6FA', name: 'Diamond Cyan' },

  // 21-30: Royal Blues, Indigos & Cobalt
  { c1: '#70A8FF', c2: '#337DFF', c3: '#1854D6', glow: '#3D84FF', name: 'Hyper Blue' },
  { c1: '#7C9CFF', c2: '#426BFF', c3: '#2044D4', glow: '#4A73FF', name: 'Royal Cobalt' },
  { c1: '#85A5FF', c2: '#4D79FF', c3: '#2952D9', glow: '#5782FF', name: 'Sapphire Shine' },
  { c1: '#8B95FF', c2: '#5A67FF', c3: '#3843D6', glow: '#6370FF', name: 'Electric Indigo' },
  { c1: '#6EB5FF', c2: '#268CFF', c3: '#0D62D6', glow: '#3094FF', name: 'Ocean Laser' },
  { c1: '#94A6FF', c2: '#6378FF', c3: '#3E50DB', glow: '#6B80FF', name: 'Periwinkle Glow' },
  { c1: '#689EFF', c2: '#296DFF', c3: '#1047C7', glow: '#3375FF', name: 'Deep Azure' },
  { c1: '#82B8FF', c2: '#3E8BFF', c3: '#1A5FD9', glow: '#4791FF', name: 'Sonic Blue' },
  { c1: '#919DFF', c2: '#5E6EFF', c3: '#3B48D9', glow: '#6675FF', name: 'Iris Blaze' },
  { c1: '#73AFFF', c2: '#2E82FF', c3: '#1357C9', glow: '#3889FF', name: 'Bolt Blue' },

  // 31-40: Ultra Violets, Amethysts & Neon Purples
  { c1: '#C585FF', c2: '#9F4DFF', c3: '#7724E0', glow: '#A657FF', name: 'Ultraviolet' },
  { c1: '#D28BFF', c2: '#B052FF', c3: '#8826E0', glow: '#B85CFF', name: 'Neon Amethyst' },
  { c1: '#B388FF', c2: '#864DFF', c3: '#5E24D6', glow: '#8F57FF', name: 'Cosmic Violet' },
  { c1: '#DC8CFF', c2: '#BE4FFF', c3: '#9422DB', glow: '#C459FF', name: 'Cyber Iris' },
  { c1: '#AD8FFF', c2: '#7E57FF', c3: '#542FD4', glow: '#8863FF', name: 'Starlight Purple' },
  { c1: '#E382FF', c2: '#C742FF', c3: '#991CD6', glow: '#CE4CFF', name: 'Orchid Pulse' },
  { c1: '#BA7EFF', c2: '#9142FF', c3: '#681CD4', glow: '#994CFF', name: 'Plasma Violet' },
  { c1: '#CE94FF', c2: '#A85CFF', c3: '#7E30DB', glow: '#B066FF', name: 'Lavender Neon' },
  { c1: '#DF78FF', c2: '#C236FF', c3: '#9214D6', glow: '#C940FF', name: 'Electric Grape' },
  { c1: '#A78BFA', c2: '#7C5CFF', c3: '#5532D6', glow: '#8566FF', name: 'Royal Violet' },

  // 41-50: 24K Golds, Ambers & Solar Yellows
  { c1: '#FFF066', c2: '#FFD014', c3: '#E0A300', glow: '#FFD426', name: '24K Solar Gold' },
  { c1: '#FFE970', c2: '#FFC41A', c3: '#DB9400', glow: '#FFC929', name: 'Golden Hour' },
  { c1: '#FFF67A', c2: '#FFE11F', c3: '#D9B200', glow: '#FFE533', name: 'Electric Lemon' },
  { c1: '#FFD966', c2: '#FFAE14', c3: '#D98000', glow: '#FFB524', name: 'Amber Shine' },
  { c1: '#FFEC7D', c2: '#FFD229', c3: '#D69E00', glow: '#FFD738', name: 'Honey Glow' },
  { c1: '#FFE266', c2: '#FFB80F', c3: '#D18900', glow: '#FFBF1F', name: 'Sunburst Gold' },
  { c1: '#FFF380', c2: '#FFDA24', c3: '#D4A800', glow: '#FFDF33', name: 'Champagne Pop' },
  { c1: '#FFD45C', c2: '#FFA60A', c3: '#CC7400', glow: '#FFAE1A', name: 'Liquid Brass' },
  { c1: '#FFEE73', c2: '#FFCA14', c3: '#D49800', glow: '#FFD024', name: 'Trophy Gold' },
  { c1: '#FFE56E', c2: '#FFBE1F', c3: '#D48D00', glow: '#FFC42E', name: 'Crown Amber' },

  // 51-60: Neon Greens, Limes & Emeralds
  { c1: '#8CFF66', c2: '#42F514', c3: '#22C200', glow: '#4DFF1F', name: 'Radioactive Lime' },
  { c1: '#6EFFA8', c2: '#1CE872', c3: '#05B552', glow: '#26EE7A', name: 'Emerald Spark' },
  { c1: '#7BFF85', c2: '#2BE83D', c3: '#0FB823', glow: '#36EE47', name: 'Neon Clover' },
  { c1: '#A8FF66', c2: '#6BE814', c3: '#47B800', glow: '#75EE24', name: 'Acid Lime' },
  { c1: '#66FFBF', c2: '#14E690', c3: '#00B36B', glow: '#1FEC98', name: 'Jade Glow' },
  { c1: '#82FFA0', c2: '#33EB60', c3: '#12BA3F', glow: '#3EF069', name: 'Mint Laser' },
  { c1: '#99FF73', c2: '#52EB24', c3: '#2EBA08', glow: '#5CF030', name: 'Toxic Shine' },
  { c1: '#70FFD1', c2: '#1FE8AA', c3: '#05B580', glow: '#29EEB2', name: 'Seafoam Neon' },
  { c1: '#73FF94', c2: '#24E652', c3: '#0AB334', glow: '#2EEC5B', name: 'Volt Green' },
  { c1: '#B5FF6E', c2: '#7EE81F', c3: '#55B804', glow: '#88EE2E', name: 'Chartreuse Pop' },

  // 61-70: Fiery Oranges, Corals & Crimson Reds
  { c1: '#FF9457', c2: '#FF5C14', c3: '#D63800', glow: '#FF6624', name: 'Blaze Orange' },
  { c1: '#FFA85C', c2: '#FF771A', c3: '#D95000', glow: '#FF8029', name: 'Neon Tangerine' },
  { c1: '#FF7A7A', c2: '#FF3636', c3: '#D11212', glow: '#FF4040', name: 'Laser Scarlet' },
  { c1: '#FF6B7F', c2: '#FF2448', c3: '#CF0A2C', glow: '#FF2E52', name: 'Crimson Ruby' },
  { c1: '#FF8C6E', c2: '#FF522E', c3: '#D42E0E', glow: '#FF5C3B', name: 'Magma Coral' },
  { c1: '#FFB366', c2: '#FF851F', c3: '#D65C00', glow: '#FF8E2E', name: 'Sunset Flame' },
  { c1: '#FF738B', c2: '#F52A54', c3: '#C71038', glow: '#FA335E', name: 'Cherry Pop' },
  { c1: '#FF8566', c2: '#FF471F', c3: '#CC2504', glow: '#FF522E', name: 'Ignition Red' },
  { c1: '#FF9E7A', c2: '#FF683B', c3: '#D94218', glow: '#FF7247', name: 'Coral Glow' },
  { c1: '#FF6E6E', c2: '#F22626', c3: '#C40C0C', glow: '#F73030', name: 'Nitro Red' },

  // 71-85: High-Energy Dual-Tone Glossy Gradients
  { c1: '#FF69EB', c2: '#B84DFF', c3: '#6852FF', glow: '#D44DFF', name: 'Synthwave Orchid' },
  { c1: '#64F5FF', c2: '#3B9EFF', c3: '#6652FF', glow: '#3DA4FF', name: 'Neon Horizon' },
  { c1: '#FFE45E', c2: '#FF7A45', c3: '#FF2E88', glow: '#FF6857', name: 'Sunset Punch' },
  { c1: '#70FF9E', c2: '#1CE6CC', c3: '#1CA0FF', glow: '#26E8D0', name: 'Aurora Mint' },
  { c1: '#FF75C3', c2: '#FF4785', c3: '#FF8547', glow: '#FF5288', name: 'Miami Peach' },
  { c1: '#7DF5FF', c2: '#42D4FF', c3: '#B34DFF', glow: '#4FD6FF', name: 'Bifrost Cyan' },
  { c1: '#FFF066', c2: '#75F53D', c3: '#14D9A0', glow: '#7CF547', name: 'Tropical Volt' },
  { c1: '#FF80F0', c2: '#FF3DB8', c3: '#8B3DFF', glow: '#FF47BD', name: 'Cyber Berry' },
  { c1: '#94B0FF', c2: '#C75CFF', c3: '#FF47B3', glow: '#CC66FF', name: 'Nebula Shine' },
  { c1: '#FFAB66', c2: '#FF5C5C', c3: '#EB2E96', glow: '#FF5C6B', name: 'Solar Flare' },
  { c1: '#6BFFEA', c2: '#2BE0FF', c3: '#3B75FF', glow: '#33E2FF', name: 'Quantum Aqua' },
  { c1: '#FFE875', c2: '#FFB02E', c3: '#FF5238', glow: '#FFB538', name: 'Phoenix Gold' },
  { c1: '#B8FF75', c2: '#47F06B', c3: '#0FC4A6', glow: '#52F275', name: 'Emerald Surge' },
  { c1: '#F785FF', c2: '#A652FF', c3: '#4785FF', glow: '#AD5CFF', name: 'Galaxy Pulse' },
  { c1: '#FF7AA8', c2: '#E83BFF', c3: '#7352FF', glow: '#ED45FF', name: 'Dream Magenta' },

  // 86-100: Luxe Pastel Neon & Liquid Metallic Tints
  { c1: '#FFB8EC', c2: '#FF7AD6', c3: '#E044B8', glow: '#FF82DA', name: 'Rose Quartz' },
  { c1: '#B8F2FF', c2: '#6BD8FF', c3: '#2EA6F0', glow: '#75DCFF', name: 'Crystal Sky' },
  { c1: '#D8B8FF', c2: '#B07AFF', c3: '#8242EB', glow: '#B885FF', name: 'Lilac Gloss' },
  { c1: '#B8FFD6', c2: '#64F2A8', c3: '#26C478', glow: '#6EF5AE', name: 'Mint Frost' },
  { c1: '#FFF0A8', c2: '#FFD65C', c3: '#E0A824', glow: '#FFDA66', name: 'Buttercup Gold' },
  { c1: '#FFC2B8', c2: '#FF8070', c3: '#E04438', glow: '#FF8878', name: 'Peach Blossom' },
  { c1: '#C4D4FF', c2: '#82A0FF', c3: '#4D6BE8', glow: '#8CA8FF', name: 'Ice Periwinkle' },
  { c1: '#B8FFF5', c2: '#5CF0DC', c3: '#1CB8A6', glow: '#66F2E0', name: 'Opal Aqua' },
  { c1: '#FFD4B8', c2: '#FF9E64', c3: '#E0682B', glow: '#FFA46E', name: 'Apricot Glow' },
  { c1: '#F5C2FF', c2: '#DC75FF', c3: '#B03BE0', glow: '#E080FF', name: 'Sugar Orchid' },
  { c1: '#FFFFFF', c2: '#E2ECFF', c3: '#9BB8EB', glow: '#8EC5FF', name: 'Chrome Ice' },
  { c1: '#FFF6D6', c2: '#FFE299', c3: '#D9AE4E', glow: '#FFE49E', name: 'White Gold' },
  { c1: '#FFE0F0', c2: '#FFADDA', c3: '#E066AB', glow: '#FFB5DF', name: 'Rose Chrome' },
  { c1: '#E0FFF2', c2: '#99F5CE', c3: '#47C796', glow: '#A3F7D4', name: 'Titanium Mint' },
  { c1: '#F0E6FF', c2: '#C7A6FF', c3: '#8F63E8', glow: '#CEB0FF', name: 'Platinum Violet' },
];

// Natural mixed-case copy matching the exact rhythm & proportions of the 3 reference types
const TYPE1_PHRASES: Array<{ hero: string; sub: string }> = [
  { hero: 'Premiere Pro', sub: "won't even" },
  { hero: 'After Effects', sub: 'takes forever' },
  { hero: 'CapCut Pro', sub: "can't do this" },
  { hero: 'Viral Reels', sub: 'need this glow' },
  { hero: 'Every Editor', sub: 'misses this' },
  { hero: 'Watch Closely', sub: 'right here' },
  { hero: 'Zero Plugins', sub: 'needed today' },
  { hero: 'Stop Making', sub: 'boring edits' },
  { hero: 'One Click', sub: 'changes all' },
  { hero: 'Secret Sauce', sub: 'for shorts' },
  { hero: 'Instant Glow', sub: 'in seconds' },
  { hero: 'Clean Motion', sub: 'hits harder' },
  { hero: 'Next Level', sub: 'typography' },
  { hero: 'Retention Hack', sub: 'that works' },
  { hero: 'Studio Polish', sub: 'every frame' },
  { hero: 'Pure Cinema', sub: 'on mobile' },
  { hero: 'Smooth Focus', sub: 'every word' },
  { hero: 'Pro Creators', sub: 'swear by it' },
  { hero: 'Double Views', sub: 'this week' },
  { hero: 'Better Hooks', sub: 'start here' },
  { hero: 'No Keyframes', sub: 'just vibes' },
  { hero: 'Ultra Crisp', sub: 'every time' },
  { hero: 'Make It Pop', sub: 'instantly' },
  { hero: 'Scroll Stopper', sub: 'built fast' },
  { hero: 'Real Impact', sub: 'zero effort' },
  { hero: 'Glossy Shine', sub: 'locked in' },
  { hero: 'Bold Energy', sub: 'on screen' },
  { hero: 'Stand Out', sub: 'right away' },
  { hero: 'Fast Workflow', sub: 'more views' },
  { hero: 'Magic Bevel', sub: 'looks real' },
  { hero: 'Sharp Focus', sub: 'clean fade' },
  { hero: 'Top Trend', sub: 'right now' },
  { hero: 'Edit Smarter', sub: 'not harder' },
  { hero: 'Everest Pro', sub: 'ready now' },
];

const TYPE2_PHRASES: Array<{ top: string; hero: string; botLeft: string; botRight: string }> = [
  { top: 'create', hero: 'This', botLeft: 'text', botRight: 'effect.' },
  { top: 'steal', hero: 'This', botLeft: 'viral', botRight: 'style.' },
  { top: 'master', hero: 'That', botLeft: 'glossy', botRight: 'shine.' },
  { top: 'unlock', hero: 'Real', botLeft: 'smooth', botRight: 'motion.' },
  { top: 'try', hero: 'This', botLeft: 'clean', botRight: 'hook.' },
  { top: 'build', hero: 'Bold', botLeft: 'shorts', botRight: 'faster.' },
  { top: 'watch', hero: 'How', botLeft: 'it', botRight: 'glows.' },
  { top: 'fix', hero: 'Your', botLeft: 'boring', botRight: 'edits.' },
  { top: 'grab', hero: 'More', botLeft: 'watch', botRight: 'time.' },
  { top: 'keep', hero: 'Them', botLeft: 'hooked', botRight: 'longer.' },
  { top: 'drop', hero: 'This', botLeft: 'on', botRight: 'reels.' },
  { top: 'make', hero: 'Every', botLeft: 'frame', botRight: 'count.' },
  { top: 'feel', hero: 'That', botLeft: 'crisp', botRight: 'focus.' },
  { top: 'add', hero: 'Pure', botLeft: 'neon', botRight: 'depth.' },
  { top: 'stop', hero: 'The', botLeft: 'fast', botRight: 'scroll.' },
  { top: 'level', hero: 'Up', botLeft: 'your', botRight: 'clips.' },
  { top: 'turn', hero: 'Raw', botLeft: 'clips', botRight: 'viral.' },
  { top: 'get', hero: 'That', botLeft: 'studio', botRight: 'look.' },
  { top: 'love', hero: 'This', botLeft: 'smooth', botRight: 'fade.' },
  { top: 'ship', hero: 'Pro', botLeft: 'reels', botRight: 'daily.' },
  { top: 'nail', hero: 'Your', botLeft: 'first', botRight: 'second.' },
  { top: 'own', hero: 'The', botLeft: 'whole', botRight: 'feed.' },
  { top: 'see', hero: 'Why', botLeft: 'this', botRight: 'works.' },
  { top: 'push', hero: 'Past', botLeft: 'ten', botRight: 'million.' },
  { top: 'save', hero: 'Hours', botLeft: 'every', botRight: 'week.' },
  { top: 'skip', hero: 'Hard', botLeft: 'manual', botRight: 'masks.' },
  { top: 'just', hero: 'Click', botLeft: 'and', botRight: 'export.' },
  { top: 'hit', hero: 'Peak', botLeft: 'visual', botRight: 'polish.' },
  { top: 'use', hero: 'This', botLeft: 'secret', botRight: 'preset.' },
  { top: 'grow', hero: 'Fast', botLeft: 'with', botRight: 'style.' },
  { top: 'cook', hero: 'Fire', botLeft: 'short', botRight: 'hooks.' },
  { top: 'test', hero: 'This', botLeft: 'today', botRight: 'now.' },
  { top: 'spot', hero: 'The', botLeft: 'clean', botRight: 'bevel.' },
];

const TYPE3_PHRASES: Array<{ top: string; hero: string; bot?: string }> = [
  { top: 'So I', hero: 'Forced it' }, // Exact 2-line match to Screenshot 3!
  { top: 'So I', hero: 'Forced it', bot: 'Anyways.' }, // Exact 3-line match to Video clip 3!
  { top: 'Now it', hero: 'Hits hard' },
  { top: 'And it', hero: 'Went viral', bot: 'Overnight.' },
  { top: 'Then I', hero: 'Fixed it' },
  { top: 'Watch it', hero: 'Focus in', bot: 'Smoothly.' },
  { top: 'Here is', hero: 'The trick' },
  { top: 'Until I', hero: 'Found this', bot: 'Secret.' },
  { top: 'Now my', hero: 'Reels pop' },
  { top: 'Make it', hero: 'Shine bright', bot: 'Always.' },
  { top: 'Wait for', hero: 'The glow' },
  { top: 'Keep it', hero: 'Super clean', bot: 'Everytime.' },
  { top: 'This is', hero: 'Pure gold' },
  { top: 'Just one', hero: 'Simple click', bot: 'Done.' },
  { top: 'See the', hero: 'Difference' },
  { top: 'Build a', hero: 'Better hook', bot: 'Today.' },
  { top: 'Why they', hero: 'Keep watching' },
  { top: 'Zero lag', hero: 'Full speed', bot: 'Export.' },
  { top: 'Made for', hero: 'Top creators' },
  { top: 'Look how', hero: 'Sharp it is', bot: 'Right now.' },
  { top: 'Stop the', hero: 'Fast scroll' },
  { top: 'Give it', hero: 'Real depth', bot: 'Instantly.' },
  { top: 'No more', hero: 'Flat text' },
  { top: 'Turn up', hero: 'The gloss', bot: 'Maxed.' },
  { top: 'That one', hero: 'Clean bevel' },
  { top: 'Ready to', hero: 'Go viral', bot: 'Next.' },
  { top: 'How you', hero: 'Stand out' },
  { top: 'Every cut', hero: 'Feels crisp', bot: 'Cinema.' },
  { top: 'Still so', hero: 'Effortless' },
  { top: 'Try this', hero: 'Right away', bot: 'Now.' },
  { top: 'Built to', hero: 'Retain all' },
  { top: 'Simply', hero: 'Unmatched', bot: 'Quality.' },
  { top: 'Yes it', hero: 'Works fast' },
];

function silverLineFill() {
  return linearFill('#FFFFFF', '#E5E9F0', 180, '#9CA5B4');
}

function makeSubShadow(): ShadowLayer[] {
  return [
    {
      id: 'sh1',
      enabled: true,
      type: 'drop',
      color: '#000000',
      opacity: 52,
      angle: 90,
      distance: 4,
      offsetX: 0,
      offsetY: 4,
      blur: 10,
      softness: 40,
      spread: 0,
    },
  ];
}

function makeDotOverride(text: string, dotColor: string): Record<string, StyleOverride> {
  const words = text.trim().split(/\s+/);
  if (words.length === 0) return {};
  const lastWordIdx = words.length - 1;
  const lastWord = words[lastWordIdx];
  const dotIdx = lastWord.lastIndexOf('.');
  if (dotIdx < 0) return {};
  return {
    [`${lastWordIdx}:${dotIdx}`]: {
      color: dotColor,
      glowColor: dotColor,
      glowIntensity: 14,
    },
  };
}

function buildLine(partial: Partial<CaptionLine> & { id: string; text: string }): CaptionLine {
  return {
    fontFamily: SHINE_SHORTS_FONT,
    fontSize: 54,
    fontWeight: 900,
    italic: false,
    underline: false,
    strikethrough: false,
    textCase: 'none',
    letterSpacing: -2.0,
    wordSpacing: 0,
    lineHeight: 0.94,
    align: 'center',
    offsetX: 0,
    offsetY: 0,
    scale: 1,
    rotation: 0,
    fill: solidFill('#FFFFFF', 100),
    useGroupFill: false,
    isOutlineOnly: false,
    glowStrength: 0,
    entryAnimation: 'blur-reveal',
    exitAnimation: 'fade',
    wordOverrides: {},
    letterOverrides: {},
    ...partial,
  };
}

export const SHINE_SHORTS_PRESETS: CaptionPreset[] = Array.from({ length: 100 }, (_, i) => {
  const num = i + 1;
  const id = `shine-short-${num}`;
  const pal = PALETTES_100[i % PALETTES_100.length];
  const { c1, c2, c3, glow: glowCol, name: colName } = pal;

  // Cycle evenly across the exact 3 reference types: Type 1 (34), Type 2 (33), Type 3 (33)
  const typeIdx = i % 3;
  const layoutType: ShineShortType = typeIdx === 0 ? 'type-1' : typeIdx === 1 ? 'type-2' : 'type-3';
  const variantSlot = Math.floor(i / 3);

  const heroFill = linearFill(c1, c2, 180, c3);

  let lines: CaptionLine[] = [];
  let lineGap = -4;
  let typeLabel = 'Type 1';

  if (layoutType === 'type-1') {
    // TYPE 1 (Screenshot 1): Wide single-line glossy beveled hero on top + crisp pure white sub-line tucked tight below
    typeLabel = 'Type 1';
    const ph = TYPE1_PHRASES[variantSlot % TYPE1_PHRASES.length];
    lineGap = -5;
    lines = [
      buildLine({
        id: 'l1',
        text: ph.hero,
        fontSize: 44,
        fontWeight: 900,
        letterSpacing: -1.8,
        lineHeight: 0.94,
        fill: heroFill,
        glowColor: glowCol,
        glowStrength: 22,
      }),
      buildLine({
        id: 'l2',
        text: ph.sub,
        fontSize: 36,
        fontWeight: 900,
        letterSpacing: -1.4,
        lineHeight: 0.96,
        offsetY: -2,
        fill: solidFill('#FFFFFF', 100),
        glowStrength: 0,
      }),
    ];
  } else if (layoutType === 'type-2') {
    // TYPE 2 (Screenshot 2): Top-left silver lead-in + MASSIVE glossy hero word + crisp white bottom line w/ neon dot
    typeLabel = 'Type 2';
    const ph = TYPE2_PHRASES[variantSlot % TYPE2_PHRASES.length];
    const botText = `${ph.botLeft} ${ph.botRight}`;
    lineGap = -4;
    lines = [
      buildLine({
        id: 'l1',
        text: ph.top,
        fontSize: 30,
        fontWeight: 800,
        letterSpacing: -1.0,
        lineHeight: 0.95,
        offsetX: -56,
        offsetY: 11,
        fill: silverLineFill(),
        glowStrength: 0,
      }),
      buildLine({
        id: 'l2',
        text: ph.hero,
        fontSize: 88,
        fontWeight: 900,
        letterSpacing: -3.6,
        lineHeight: 0.86,
        fill: heroFill,
        glowColor: glowCol,
        glowStrength: 24,
      }),
      buildLine({
        id: 'l3',
        text: botText,
        fontSize: 40,
        fontWeight: 900,
        letterSpacing: -1.5,
        lineHeight: 0.95,
        offsetY: -4,
        fill: solidFill('#FFFFFF', 100),
        glowStrength: 0,
        wordOverrides: {
          0: { fontSizeScale: 0.84, offsetY: -3 },
        },
        letterOverrides: makeDotOverride(botText, glowCol),
      }),
    ];
  } else {
    // TYPE 3 (Screenshot 3 & Video Clip 3): Centered silver intro + wide single-line glossy beveled hero (+ optional silver closer w/ neon dot)
    typeLabel = 'Type 3';
    const ph = TYPE3_PHRASES[variantSlot % TYPE3_PHRASES.length];
    lineGap = -4;
    lines = [
      buildLine({
        id: 'l1',
        text: ph.top,
        fontSize: 36,
        fontWeight: 800,
        letterSpacing: -1.2,
        lineHeight: 0.96,
        offsetY: 8,
        fill: silverLineFill(),
        glowStrength: 0,
      }),
      buildLine({
        id: 'l2',
        text: ph.hero,
        fontSize: 56,
        fontWeight: 900,
        letterSpacing: -2.2,
        lineHeight: 0.92,
        fill: heroFill,
        glowColor: glowCol,
        glowStrength: 24,
      }),
    ];
    if (ph.bot) {
      lines.push(
        buildLine({
          id: 'l3',
          text: ph.bot,
          fontSize: 34,
          fontWeight: 800,
          letterSpacing: -1.1,
          lineHeight: 0.96,
          offsetY: -4,
          fill: silverLineFill(),
          glowStrength: 0,
          letterOverrides: makeDotOverride(ph.bot, glowCol),
        })
      );
    }
  }

  const glow: GlowConfig = {
    enabled: true,
    innerGlow: false,
    outerGlow: true,
    color: glowCol,
    secondaryColor: c1,
    intensity: 88,
    radius: 22,
    opacity: 82,
    spread: 10,
    softness: 24,
    neonIntensity: 68,
    neonFlicker: 0,
    animation: 'none',
  };

  // Exact video motion: smooth optical blur-focus reveal, staggered line-by-line & word-by-word on sub-lines
  const motion: MotionConfig = {
    entryAnimation: 'blur-reveal',
    exitAnimation: 'fade',
    granularity: 'word',
    unitStaggerFrames: 5,
    entryFrames: 11,
    holdFrames: 54,
    exitFrames: 10,
    totalFrames: 82,
    fps: 30,
    speed: 1,
    direction: 'center',
    intensity: 85,
    easing: 'easeOut',
    bezier: { x1: 0.16, y1: 1, x2: 0.3, y2: 1 },
    motionBlur: 12,
    bounceStrength: 0,
    shakeStrength: 0,
    independentLines: true,
    lineStaggerFrames: 10,
    captionMode: 'full-sentence',
    captionChunkSize: 2,
    keyframes: [],
  };

  const soundFx: SoundFxConfig = {
    masterEnabled: true,
    masterVolume: 72,
    pop: { enabled: true, volume: 58, offsetFrame: 0, autoSync: true },
    whoosh: { enabled: true, volume: 52, offsetFrame: 0, autoSync: true },
    glitch: { enabled: false, volume: 40, offsetFrame: 0, autoSync: true },
    click: { enabled: false, volume: 40, offsetFrame: 0, autoSync: true },
  };

  return {
    id,
    name: `Shine ${num} · ${typeLabel} · ${colName}`,
    category: 'Shine Shorts',
    lineage: 'curated5000',
    tags: [
      'shine-shorts',
      'shorts',
      'glossy',
      'bevel',
      'blur-focus',
      layoutType,
      colName.toLowerCase(),
    ],
    aspectHint: '9:16',
    align: 'center',
    wrap: false,
    lineGap,
    fill: heroFill,
    strokes: [],
    shadows: makeSubShadow(),
    glow,
    background: {
      enabled: false,
      color: '#000000',
      gradientColorEnd: '#0F172A',
      opacity: 0,
      paddingX: 16,
      paddingY: 8,
      cornerRadius: 8,
      borderThickness: 0,
      borderColor: 'transparent',
      useGradient: false,
      gradientAngle: 90,
    },
    // Glossy + Bevel triggers true SVG 3D inner specular bevel rim + lush outer bloom on hero lines
    effects: [
      makeEffect('fx1', 'glossy', { intensity: 92, strength: 88, color: '#FFFFFF' }),
      makeEffect('fx2', 'bevel', { intensity: 90, strength: 86, direction: 36, color: '#FFFFFF' }),
    ],
    threeD: makeDefaultThreeD(),
    motion,
    transform: {
      x: 0,
      y: 0,
      scaleX: 1,
      scaleY: 1,
      uniformScale: true,
      rotation: 0,
      skewX: 0,
      skewY: 0,
      opacity: 100,
      flipH: false,
      flipV: false,
      anchorX: 50,
      anchorY: 50,
      width: 0,
      height: 0,
    },
    decoration: {
      enabled: false,
      shape: 'none',
      color: c1,
      secondaryColor: c2,
      size: 100,
      offsetX: 0,
      offsetY: 0,
      thickness: 2,
      opacity: 0,
    },
    soundFx,
    lines,
  };
});
