export type PresetCategory =
  | 'All'
  | '2027'
  | 'Liquid Glass'
  | 'City Gate'
  | 'Shine Shorts'
  | 'RGB Trendy'
  | '3-Line'
  | '4-Line'
  | 'Dynamic'
  | 'Gradient'
  | 'Bold'
  | 'Typewriter'
  | 'Transparent'
  | '3D'
  | 'Pop'
  | 'Bounce'
  | 'Slide'
  | 'Zoom'
  | 'Reveal'
  | 'Rotation'
  | 'Stretch'
  | 'Shake'
  | 'Kinetic'
  | 'Custom';

export type PresetLineage = 'original' | 'motion1000' | 'studio5000' | 'stacked34' | 'curated5000' | 'custom';
export type MotionGranularity = 'line' | 'word' | 'letter';
export type CaptionDisplayMode = 'single-word' | 'multi-word' | 'full-sentence' | 'karaoke';

export type TextAlignment = 'left' | 'center' | 'right';
export type TextTransformCase = 'none' | 'uppercase' | 'lowercase' | 'capitalize';
export type FillMode = 'solid' | 'linear' | 'radial' | 'conical';
export type StrokePosition = 'inside' | 'center' | 'outside';
export type StrokeJoin = 'round' | 'miter' | 'bevel';
export type GlowAnimMode = 'none' | 'pulse' | 'breathe' | 'flicker' | 'wave' | 'slide-glow';

export type SpecialEffectType =
  | 'metallic'
  | 'chrome'
  | 'gold'
  | 'silver'
  | 'glass'
  | 'glossy'
  | 'extrusion3d'
  | 'bevel'
  | 'emboss'
  | 'reflection'
  | 'gradientShine'
  | 'lightSweep'
  | 'rgbSplit'
  | 'glitch'
  | 'texture'
  | 'distortion'
  | 'blur';

export type BlendModeOption =
  | 'normal'
  | 'screen'
  | 'overlay'
  | 'multiply'
  | 'lighten'
  | 'color-dodge'
  | 'soft-light'
  | 'hard-light';

export type DecorationShape =
  | 'none'
  | 'underline'
  | 'brush-underline'
  | 'double-line'
  | 'arrow-curve'
  | 'light-streak'
  | 'pulse-wave'
  | 'arc-flare'
  | 'starburst'
  | 'frame-box'
  | 'ghost-currency';

export type AnimationType =
  | 'none'
  | 'fade'
  // 1. Pop Motion (10)
  | 'pop-in'
  | 'pop-out'
  | 'double-pop'
  | 'elastic-pop'
  | 'soft-pop'
  | 'hard-pop'
  | 'punch-pop'
  | 'word-pop'
  | 'letter-pop'
  | 'beat-pop'
  // 2. Bounce Motion (10)
  | 'bounce-in'
  | 'bounce-out'
  | 'vertical-bounce'
  | 'horizontal-bounce'
  | 'rubber-bounce'
  | 'spring-bounce'
  | 'drop-bounce'
  | 'micro-bounce'
  | 'double-bounce'
  | 'elastic-bounce'
  // 3. Zoom Motion (10)
  | 'zoom-in'
  | 'zoom-out'
  | 'punch-zoom'
  | 'crash-zoom'
  | 'snap-zoom'
  | 'elastic-zoom'
  | 'pulse-zoom'
  | 'micro-zoom'
  | 'overshoot-zoom'
  | 'reverse-zoom'
  // 4. Shake Motion (10)
  | 'horizontal-shake'
  | 'vertical-shake'
  | 'random-shake'
  | 'impact-shake'
  | 'micro-shake'
  | 'earthquake'
  | 'vibration'
  | 'rotational-shake'
  | 'elastic-shake'
  | 'beat-shake'
  // 5. Slide Motion (10)
  | 'slide-up'
  | 'slide-down'
  | 'slide-left'
  | 'slide-right'
  | 'elastic-slide'
  | 'smooth-slide'
  | 'snap-slide'
  | 'overshoot-slide'
  | 'staggered-slide'
  | 'rolling-slide'
  // 6. Rotation Motion (10)
  | 'spin-in'
  | 'spin-out'
  | 'swing'
  | 'pendulum'
  | 'tilt-in'
  | 'tilt-out'
  | 'flip-x'
  | 'flip-y'
  | 'rotation-3d'
  | 'wobble'
  // 7. Stretch Motion (10)
  | 'horizontal-stretch'
  | 'vertical-stretch'
  | 'squash'
  | 'rubber-band'
  | 'elastic-stretch'
  | 'wave-stretch'
  | 'liquid-stretch'
  | 'warp'
  | 'squeeze'
  | 'expand'
  // 8. Reveal Motion (10 + 4 Typewriter variants)
  | 'typewriter'
  | 'typewriter-cursor'
  | 'typewriter-smooth'
  | 'typewriter-bold'
  | 'typewriter-word'
  | 'letter-reveal'
  | 'word-reveal'
  | 'line-reveal'
  | 'mask-reveal'
  | 'center-reveal'
  | 'split-reveal'
  | 'rolling-reveal'
  | 'blur-reveal'
  | 'wipe-reveal'
  // 9. Dynamic Motion (10)
  | 'glitch-in'
  | 'flicker'
  | 'jitter'
  | 'floating'
  | 'breathing'
  | 'heartbeat'
  | 'wave'
  | 'ripple'
  | 'spiral'
  | 'magnetic'
  // 10. Kinetic Motion (10)
  | 'word-jump'
  | 'letter-jump'
  | 'beat-sync'
  | 'karaoke'
  | 'sequential'
  | 'random-letter'
  | 'word-replacement'
  | 'cascading'
  | 'stomp'
  | 'tracking-expansion'
  // 11. 2027 Viral AE Video Motions (13)
  | 'letter-drop-focus'
  | 'wave-tilt-reveal'
  | 'letter-cascade-whip'
  | 'random-blur-focus'
  | 'letter-scale-glow'
  | 'silky-blur-glide'
  | 'depth-focus-in'
  | 'smooth-char-ramp'
  | 'silky-word-rise'
  | 'cinematic-pan-reveal'
  | 'silky-mask-shimmer'
  | 'whip-blur-settle'
  | 'skew-unslant-focus';

export interface MotionCatalogEntry {
  value: AnimationType;
  label: string;
  family: Exclude<PresetCategory, 'All' | 'Custom'>;
  granularity: MotionGranularity;
}

export const MOTION_CATALOG: MotionCatalogEntry[] = [
  // 1. Pop
  { value: 'pop-in', label: 'Pop In', family: 'Pop', granularity: 'line' },
  { value: 'pop-out', label: 'Pop Out', family: 'Pop', granularity: 'line' },
  { value: 'double-pop', label: 'Double Pop', family: 'Pop', granularity: 'word' },
  { value: 'elastic-pop', label: 'Elastic Word Pop', family: 'Pop', granularity: 'word' },
  { value: 'soft-pop', label: 'Soft Pop', family: 'Pop', granularity: 'line' },
  { value: 'hard-pop', label: 'Hard Pop', family: 'Pop', granularity: 'word' },
  { value: 'punch-pop', label: 'Punch Pop', family: 'Pop', granularity: 'word' },
  { value: 'word-pop', label: 'Word Pop', family: 'Pop', granularity: 'word' },
  { value: 'letter-pop', label: 'Letter Pop', family: 'Pop', granularity: 'letter' },
  { value: 'beat-pop', label: 'Beat-Sync Pop', family: 'Pop', granularity: 'word' },
  // 2. Bounce
  { value: 'bounce-in', label: 'Bounce In', family: 'Bounce', granularity: 'line' },
  { value: 'bounce-out', label: 'Bounce Out', family: 'Bounce', granularity: 'line' },
  { value: 'vertical-bounce', label: 'Vertical Bounce', family: 'Bounce', granularity: 'word' },
  { value: 'horizontal-bounce', label: 'Horizontal Bounce', family: 'Bounce', granularity: 'word' },
  { value: 'rubber-bounce', label: 'Rubber Bounce', family: 'Bounce', granularity: 'word' },
  { value: 'spring-bounce', label: 'Spring Bounce', family: 'Bounce', granularity: 'line' },
  { value: 'drop-bounce', label: 'Drop Bounce', family: 'Bounce', granularity: 'word' },
  { value: 'micro-bounce', label: 'Micro Bounce', family: 'Bounce', granularity: 'letter' },
  { value: 'double-bounce', label: 'Double Bounce', family: 'Bounce', granularity: 'word' },
  { value: 'elastic-bounce', label: 'Elastic Bounce', family: 'Bounce', granularity: 'letter' },
  // 3. Zoom
  { value: 'zoom-in', label: 'Zoom In', family: 'Zoom', granularity: 'line' },
  { value: 'zoom-out', label: 'Zoom Out', family: 'Zoom', granularity: 'line' },
  { value: 'punch-zoom', label: 'Punch Zoom', family: 'Zoom', granularity: 'word' },
  { value: 'crash-zoom', label: 'Crash Zoom', family: 'Zoom', granularity: 'line' },
  { value: 'snap-zoom', label: 'Snap Scale', family: 'Zoom', granularity: 'word' },
  { value: 'elastic-zoom', label: 'Elastic Zoom', family: 'Zoom', granularity: 'word' },
  { value: 'pulse-zoom', label: 'Pulse Zoom', family: 'Zoom', granularity: 'line' },
  { value: 'micro-zoom', label: 'Micro Zoom', family: 'Zoom', granularity: 'word' },
  { value: 'overshoot-zoom', label: 'Overshoot Scale', family: 'Zoom', granularity: 'word' },
  { value: 'reverse-zoom', label: 'Rapid Zoom Bounce', family: 'Zoom', granularity: 'line' },
  // 4. Shake
  { value: 'horizontal-shake', label: 'Horizontal Shake', family: 'Shake', granularity: 'line' },
  { value: 'vertical-shake', label: 'Vertical Shake', family: 'Shake', granularity: 'line' },
  { value: 'random-shake', label: 'Random Shake', family: 'Shake', granularity: 'word' },
  { value: 'impact-shake', label: 'Impact Shake', family: 'Shake', granularity: 'line' },
  { value: 'micro-shake', label: 'Micro Shake', family: 'Shake', granularity: 'word' },
  { value: 'earthquake', label: 'Earthquake', family: 'Shake', granularity: 'line' },
  { value: 'vibration', label: 'Vibration', family: 'Shake', granularity: 'letter' },
  { value: 'rotational-shake', label: 'Rotational Shake', family: 'Shake', granularity: 'word' },
  { value: 'elastic-shake', label: 'Elastic Shake', family: 'Shake', granularity: 'word' },
  { value: 'beat-shake', label: 'Beat Shake', family: 'Shake', granularity: 'line' },
  // 5. Slide
  { value: 'slide-up', label: 'Word Slide Up', family: 'Slide', granularity: 'word' },
  { value: 'slide-down', label: 'Slide Down', family: 'Slide', granularity: 'word' },
  { value: 'slide-left', label: 'Slide Left', family: 'Slide', granularity: 'line' },
  { value: 'slide-right', label: 'Slide Right', family: 'Slide', granularity: 'line' },
  { value: 'elastic-slide', label: 'Elastic Slide Up', family: 'Slide', granularity: 'word' },
  { value: 'smooth-slide', label: 'Smooth Slide', family: 'Slide', granularity: 'word' },
  { value: 'snap-slide', label: 'Snap Slide', family: 'Slide', granularity: 'line' },
  { value: 'overshoot-slide', label: 'Overshoot Slide', family: 'Slide', granularity: 'word' },
  { value: 'staggered-slide', label: 'Staggered Slide', family: 'Slide', granularity: 'letter' },
  { value: 'rolling-slide', label: 'Rolling Words', family: 'Slide', granularity: 'word' },
  // 6. Rotation
  { value: 'spin-in', label: 'Spin In', family: 'Rotation', granularity: 'word' },
  { value: 'spin-out', label: 'Spin Out', family: 'Rotation', granularity: 'line' },
  { value: 'swing', label: 'Swing & Drop', family: 'Rotation', granularity: 'word' },
  { value: 'pendulum', label: 'Pendulum', family: 'Rotation', granularity: 'line' },
  { value: 'tilt-in', label: 'Tilt In', family: 'Rotation', granularity: 'word' },
  { value: 'tilt-out', label: 'Tilt Out', family: 'Rotation', granularity: 'line' },
  { value: 'flip-x', label: 'Flip X', family: 'Rotation', granularity: 'word' },
  { value: 'flip-y', label: '3D Word Flip', family: 'Rotation', granularity: 'word' },
  { value: 'rotation-3d', label: '3D Rotation', family: 'Rotation', granularity: 'line' },
  { value: 'wobble', label: 'Wobble', family: 'Rotation', granularity: 'letter' },
  // 7. Stretch
  { value: 'horizontal-stretch', label: 'Horizontal Stretch', family: 'Stretch', granularity: 'word' },
  { value: 'vertical-stretch', label: 'Vertical Stretch', family: 'Stretch', granularity: 'word' },
  { value: 'squash', label: 'Squash & Stretch', family: 'Stretch', granularity: 'word' },
  { value: 'rubber-band', label: 'Rubber Band', family: 'Stretch', granularity: 'word' },
  { value: 'elastic-stretch', label: 'Elastic Stretch', family: 'Stretch', granularity: 'line' },
  { value: 'wave-stretch', label: 'Wave Stretch', family: 'Stretch', granularity: 'letter' },
  { value: 'liquid-stretch', label: 'Liquid Morph', family: 'Stretch', granularity: 'word' },
  { value: 'warp', label: 'Warp', family: 'Stretch', granularity: 'word' },
  { value: 'squeeze', label: 'Squeeze', family: 'Stretch', granularity: 'line' },
  { value: 'expand', label: 'Dynamic Word Expansion', family: 'Stretch', granularity: 'word' },
  // 8. Reveal & Typewriter
  { value: 'typewriter', label: 'Typewriter', family: 'Reveal', granularity: 'line' },
  { value: 'typewriter-cursor', label: 'Typewriter Cursor', family: 'Typewriter', granularity: 'line' },
  { value: 'typewriter-smooth', label: 'Typewriter Smooth', family: 'Typewriter', granularity: 'line' },
  { value: 'typewriter-bold', label: 'Typewriter Bold Punch', family: 'Typewriter', granularity: 'word' },
  { value: 'typewriter-word', label: 'Typewriter Word', family: 'Typewriter', granularity: 'word' },
  { value: 'letter-reveal', label: 'Letter Reveal', family: 'Reveal', granularity: 'letter' },
  { value: 'word-reveal', label: 'Word Reveal', family: 'Reveal', granularity: 'word' },
  { value: 'line-reveal', label: 'Line Reveal', family: 'Reveal', granularity: 'line' },
  { value: 'mask-reveal', label: 'Mask Reveal', family: 'Reveal', granularity: 'line' },
  { value: 'center-reveal', label: 'Center Reveal', family: 'Reveal', granularity: 'line' },
  { value: 'split-reveal', label: 'Split Reveal', family: 'Reveal', granularity: 'word' },
  { value: 'rolling-reveal', label: 'Rolling Reveal', family: 'Reveal', granularity: 'letter' },
  { value: 'blur-reveal', label: 'Blur Reveal', family: 'Reveal', granularity: 'word' },
  { value: 'wipe-reveal', label: 'Wipe Reveal', family: 'Reveal', granularity: 'line' },
  // 9. Dynamic
  { value: 'glitch-in', label: 'Glitch', family: 'Dynamic', granularity: 'word' },
  { value: 'flicker', label: 'Flicker', family: 'Dynamic', granularity: 'letter' },
  { value: 'jitter', label: 'Jitter', family: 'Dynamic', granularity: 'letter' },
  { value: 'floating', label: 'Floating', family: 'Dynamic', granularity: 'word' },
  { value: 'breathing', label: 'Breathing', family: 'Dynamic', granularity: 'line' },
  { value: 'heartbeat', label: 'Heartbeat', family: 'Dynamic', granularity: 'line' },
  { value: 'wave', label: 'Wave', family: 'Dynamic', granularity: 'letter' },
  { value: 'ripple', label: 'Ripple', family: 'Dynamic', granularity: 'letter' },
  { value: 'spiral', label: 'Spiral', family: 'Dynamic', granularity: 'letter' },
  { value: 'magnetic', label: 'Magnetic Snap', family: 'Dynamic', granularity: 'word' },
  // 10. Kinetic
  { value: 'word-jump', label: 'Word-by-Word Jump', family: 'Kinetic', granularity: 'word' },
  { value: 'letter-jump', label: 'Letter-by-Letter Bounce', family: 'Kinetic', granularity: 'letter' },
  { value: 'beat-sync', label: 'Beat Sync', family: 'Kinetic', granularity: 'word' },
  { value: 'karaoke', label: 'Karaoke Motion', family: 'Kinetic', granularity: 'word' },
  { value: 'sequential', label: 'Sequential Motion', family: 'Kinetic', granularity: 'word' },
  { value: 'random-letter', label: 'Random Letter Motion', family: 'Kinetic', granularity: 'letter' },
  { value: 'word-replacement', label: 'Word Replacement', family: 'Kinetic', granularity: 'word' },
  { value: 'cascading', label: 'Cascading Motion', family: 'Kinetic', granularity: 'letter' },
  { value: 'stomp', label: 'Kinetic Stomp', family: 'Kinetic', granularity: 'word' },
  { value: 'tracking-expansion', label: 'Tracking Expansion', family: 'Kinetic', granularity: 'line' },
  // 11. 2027 Viral AE Video Motions
  { value: 'letter-drop-focus', label: 'Letter Drop Focus', family: '2027', granularity: 'letter' },
  { value: 'wave-tilt-reveal', label: 'Wave Tilt Flash', family: '2027', granularity: 'letter' },
  { value: 'letter-cascade-whip', label: 'Letter Cascade Whip', family: '2027', granularity: 'letter' },
  { value: 'random-blur-focus', label: 'Random Blur Focus', family: '2027', granularity: 'letter' },
  { value: 'letter-scale-glow', label: 'Letter Elastic Glow', family: '2027', granularity: 'letter' },
  { value: 'silky-blur-glide', label: 'Silky Blur Glide', family: '2027', granularity: 'word' },
  { value: 'depth-focus-in', label: 'Depth Focus Zoom', family: '2027', granularity: 'line' },
  { value: 'smooth-char-ramp', label: 'Smooth Char Ramp', family: '2027', granularity: 'letter' },
  { value: 'silky-word-rise', label: 'Silky Word Rise', family: '2027', granularity: 'word' },
  { value: 'cinematic-pan-reveal', label: 'Cinematic Pan Reveal', family: '2027', granularity: 'word' },
  { value: 'silky-mask-shimmer', label: 'Silky Mask Shimmer', family: '2027', granularity: 'letter' },
  { value: 'whip-blur-settle', label: 'Whip Blur Settle', family: '2027', granularity: 'line' },
  { value: 'skew-unslant-focus', label: 'Skew Un-Slant Focus', family: '2027', granularity: 'letter' },
];

export type EasingPreset =
  | 'linear'
  | 'easeOut'
  | 'easeInOut'
  | 'expoOut'
  | 'backOut'
  | 'springPop'
  | 'sharpSnap'
  | 'custom';

export type EditScope = 'group' | 'line' | 'word' | 'letter';
export type SoundFxType = 'pop' | 'whoosh' | 'glitch' | 'click';

export interface GradientStop {
  id: string;
  color: string;
  position: number;
  opacity: number;
}

export interface FillConfig {
  mode: FillMode;
  solidColor: string;
  stops: GradientStop[];
  angle: number;
  direction: 'horizontal' | 'vertical' | 'diagonal' | 'custom';
  scale: number;
  offsetX: number;
  offsetY: number;
  opacity: number;
  reversed: boolean;
  animated?: boolean;
  flowSpeed?: number;
}

export interface StrokeLayer {
  id: string;
  enabled: boolean;
  useGradient: boolean;
  color: string;
  gradientEndColor: string;
  gradientAngle: number;
  width: number;
  opacity: number;
  position: StrokePosition;
  join: StrokeJoin;
  softness: number;
}

export interface ShadowLayer {
  id: string;
  enabled: boolean;
  type: 'drop' | 'inner';
  color: string;
  opacity: number;
  angle: number;
  distance: number;
  offsetX: number;
  offsetY: number;
  blur: number;
  softness: number;
  spread: number;
}

export interface GlowConfig {
  enabled: boolean;
  innerGlow: boolean;
  outerGlow: boolean;
  color: string;
  secondaryColor: string;
  intensity: number;
  radius: number;
  opacity: number;
  spread: number;
  softness: number;
  neonIntensity: number;
  neonFlicker: number;
  animation: GlowAnimMode;
}

export interface EffectLayer {
  id: string;
  type: SpecialEffectType;
  label: string;
  enabled: boolean;
  color: string;
  intensity: number;
  strength: number;
  size: number;
  direction: number;
  opacity: number;
  blendMode: BlendModeOption;
  animated: boolean;
  keyframeSpeed: number;
}

export interface ThreeDConfig {
  enabled: boolean;
  extrusionDepth: number;
  extrusionColor: string;
  bevelSize: number;
  bevelColor: string;
  bevelSoftness: number;
  highlightColor: string;
  reflectionIntensity: number;
  metallicIntensity: number;
  surfaceRoughness: number;
  lightDirection: number;
  lightColor: string;
  perspective: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
}

export type LiquidGlassShape =
  | 'slab'
  | 'squircle'
  | 'capsule'
  | 'orb'
  | 'droplet'
  | 'dock'
  | 'chamfer'
  | 'ribbon'
  | 'split-bar';

export type LiquidGlassMaterial =
  | 'crystal'
  | 'prism'
  | 'coral-refract'
  | 'frost'
  | 'obsidian'
  | 'aqua'
  | 'aurora'
  | 'champagne'
  | 'emerald'
  | 'sapphire';

export interface BackgroundConfig {
  enabled: boolean;
  useGradient: boolean;
  color: string;
  gradientColorEnd: string;
  gradientAngle: number;
  opacity: number;
  paddingX: number;
  paddingY: number;
  cornerRadius: number;
  borderColor: string;
  borderThickness: number;
  glassShape?: LiquidGlassShape;
  glassMaterial?: LiquidGlassMaterial;
  glassRefraction?: number;
  glassCausticA?: string;
  glassCausticB?: string;
}

export interface DecorationConfig {
  shape: DecorationShape;
  enabled: boolean;
  color: string;
  secondaryColor: string;
  size: number;
  offsetX: number;
  offsetY: number;
  thickness: number;
  opacity: number;
  ghostText?: string;
}

export interface TransformConfig {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  uniformScale: boolean;
  rotation: number;
  anchorX: number;
  anchorY: number;
  width: number;
  height: number;
  skewX: number;
  skewY: number;
  opacity: number;
  flipH: boolean;
  flipV: boolean;
}

export interface BezierPoints {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export type KeyframeProperty = 'scale' | 'opacity' | 'x' | 'y' | 'rotation' | 'blur' | 'glow';

export interface Keyframe {
  id: string;
  frame: number;
  property: KeyframeProperty;
  value: number;
  easing: EasingPreset;
}

export interface MotionConfig {
  entryAnimation: AnimationType;
  exitAnimation: AnimationType;
  granularity: MotionGranularity;
  unitStaggerFrames: number;
  entryFrames: number;
  holdFrames: number;
  exitFrames: number;
  totalFrames: number;
  fps: 24 | 30 | 60;
  speed: number;
  direction: 'up' | 'down' | 'left' | 'right' | 'center';
  intensity: number;
  easing: EasingPreset;
  bezier: BezierPoints;
  motionBlur: number;
  bounceStrength: number;
  shakeStrength: number;
  independentLines: boolean;
  lineStaggerFrames: number;
  captionMode?: CaptionDisplayMode;
  captionChunkSize?: number;
  keyframes: Keyframe[];
}

export interface SoundChannel {
  enabled: boolean;
  volume: number;
  offsetFrame: number;
  autoSync: boolean;
  soundId?: string;
}

export interface SoundFxConfig {
  masterEnabled: boolean;
  masterVolume: number;
  pop: SoundChannel;
  whoosh: SoundChannel;
  glitch: SoundChannel;
  click: SoundChannel;
}

export interface StyleOverride {
  color?: string;
  fontFamily?: string;
  fontSizeScale?: number;
  fontWeight?: number;
  italic?: boolean;
  bold?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  letterSpacing?: number;
  glowColor?: string;
  glowIntensity?: number;
  strokeColor?: string;
  strokeWidth?: number;
  opacity?: number;
  offsetX?: number;
  offsetY?: number;
  scale?: number;
  rotation?: number;
  fill?: Partial<FillConfig>;
  entryAnimation?: AnimationType;
  exitAnimation?: AnimationType;
  isHero?: boolean;
}

export type CaptionOutputMode =
  | 'original'
  | 'roman-ne'
  | 'roman-hi'
  | 'hinglish'
  | 'mixed-ne-en'
  | 'english-translation'
  | 'roman-ur'
  | 'roman-ar'
  | 'roman-indic';

export interface WordTimestamp {
  word: string;
  startSec: number;
  endSec: number;
}

export interface TranscriptSegment {
  id: string;
  startSec: number;
  endSec: number;
  originalText: string;
  text: string;
  detectedLanguage: string;
  words?: WordTimestamp[];
  hasAccurateWordTimestamps: boolean;
}

export interface TimelineCaptionClip {
  id: string;
  label: string;
  startFrame: number;
  durationFrames: number;
  preset: CaptionPreset;
  clipType?: 'caption' | 'graphics';
  detectedLanguage?: string;
  outputMode?: CaptionOutputMode;
  originalText?: string;
  wordTimings?: WordTimestamp[];
  hasAccurateWordTimestamps?: boolean;
}

export interface CaptionLine {
  id: string;
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  letterSpacing: number;
  wordSpacing: number;
  lineHeight: number;
  textCase: TextTransformCase;
  align: TextAlignment;
  offsetX: number;
  offsetY: number;
  scale: number;
  rotation: number;
  fill: FillConfig;
  useGroupFill: boolean;
  glowColor?: string;
  glowStrength?: number;
  isOutlineOnly?: boolean;
  strokeColor?: string;
  strokeWidth?: number;
  entryAnimation?: AnimationType;
  exitAnimation?: AnimationType;
  wordOverrides: Record<number, StyleOverride>;
  letterOverrides: Record<string, StyleOverride>;
}

export interface CaptionPreset {
  id: string;
  name: string;
  category: Exclude<PresetCategory, 'All'>;
  tags: string[];
  lineage: PresetLineage;
  aspectHint: '16:9' | '9:16' | '1:1';
  wrap: boolean;
  align: TextAlignment;
  lineGap: number;
  lines: CaptionLine[];
  fill: FillConfig;
  strokes: StrokeLayer[];
  shadows: ShadowLayer[];
  glow: GlowConfig;
  effects: EffectLayer[];
  threeD: ThreeDConfig;
  background: BackgroundConfig;
  decoration: DecorationConfig;
  transform: TransformConfig;
  motion: MotionConfig;
  soundFx: SoundFxConfig;
}

export const FONT_OPTIONS: Array<{ label: string; value: string; category: string }> = [
  { label: 'Inter', value: '"Inter", sans-serif', category: 'Clean Pro' },
  { label: 'Roboto', value: '"Roboto", sans-serif', category: 'Clean Bold' },
  { label: 'Space Grotesk', value: '"Space Grotesk", sans-serif', category: 'Modern Tech' },
  { label: 'DM Sans', value: '"DM Sans", sans-serif', category: 'Clean Sans' },
  { label: 'Sora', value: '"Sora", sans-serif', category: 'Geometric Pro' },
  { label: 'Manrope', value: '"Manrope", sans-serif', category: 'Clean UI' },
  { label: 'Urbanist', value: '"Urbanist", sans-serif', category: 'Sleek Sans' },
  { label: 'Poppins', value: '"Poppins", sans-serif', category: 'Modern Pop' },
  { label: 'Rubik', value: '"Rubik", sans-serif', category: 'Rounded Bold' },
  { label: 'Outfit', value: '"Outfit", sans-serif', category: 'Geometric Sans' },
  { label: 'Plus Jakarta Sans', value: '"Plus Jakarta Sans", sans-serif', category: 'Modern Sans' },
  { label: 'Montserrat', value: '"Montserrat", sans-serif', category: 'Viral Sans' },
  { label: 'Barlow Condensed', value: '"Barlow Condensed", sans-serif', category: 'Condensed' },
  { label: 'Anton', value: '"Anton", sans-serif', category: 'Heavy Impact' },
  { label: 'Bebas Neue', value: '"Bebas Neue", sans-serif', category: 'Display Tall' },
  { label: 'Oswald', value: '"Oswald", sans-serif', category: 'Headline' },
  { label: 'Russo One', value: '"Russo One", sans-serif', category: 'Athletic' },
  { label: 'Righteous', value: '"Righteous", sans-serif', category: 'Retro Bold' },
  { label: 'Syne', value: '"Syne", sans-serif', category: 'Experimental' },
  { label: 'Playfair Display', value: '"Playfair Display", serif', category: 'Editorial Serif' },
  { label: 'Bodoni Moda', value: '"Bodoni Moda", serif', category: 'Luxury Serif' },
  { label: 'Cormorant Garamond', value: '"Cormorant Garamond", serif', category: 'Classic Serif' },
  { label: 'Cinzel', value: '"Cinzel", serif', category: 'Cinematic Serif' },
  { label: 'Dancing Script', value: '"Dancing Script", cursive', category: 'Brush Script' },
  { label: 'Satisfy', value: '"Satisfy", cursive', category: 'Flow Script' },
  { label: 'Pacifico', value: '"Pacifico", cursive', category: 'Retro Script' },
  { label: 'Permanent Marker', value: '"Permanent Marker", cursive', category: 'Marker' },
  { label: 'JetBrains Mono', value: '"JetBrains Mono", monospace', category: 'Monospace' },
];

export const SPECIAL_EFFECT_CATALOG: Array<{
  type: SpecialEffectType;
  label: string;
  defaultColor: string;
  desc: string;
}> = [
  { type: 'metallic', label: 'Metallic', defaultColor: '#D6DDE8', desc: 'Reflective brushed sheen' },
  { type: 'chrome', label: 'Chrome', defaultColor: '#F3F6FA', desc: 'Specular horizon chrome' },
  { type: 'gold', label: 'Gold', defaultColor: '#F6C453', desc: 'Warm bullion gradient' },
  { type: 'silver', label: 'Silver', defaultColor: '#C4CCD8', desc: 'Cool polished silver' },
  { type: 'glass', label: 'Glass', defaultColor: '#E0F2FE', desc: 'Translucent frosted refraction' },
  { type: 'glossy', label: 'Glossy', defaultColor: '#FFFFFF', desc: 'Top-edge specular highlight' },
  { type: 'extrusion3d', label: '3D Extrusion', defaultColor: '#1E293B', desc: 'Stacked dimensional depth' },
  { type: 'bevel', label: 'Bevel', defaultColor: '#FFFFFF', desc: 'Chiseled inner edge rim' },
  { type: 'emboss', label: 'Emboss', defaultColor: '#94A3B8', desc: 'Raised relief contour' },
  { type: 'reflection', label: 'Reflection', defaultColor: '#E2E8F0', desc: 'Mirrored floor reflection' },
  { type: 'gradientShine', label: 'Gradient Shine', defaultColor: '#FFFBEB', desc: 'Diagonal satin sheen' },
  { type: 'lightSweep', label: 'Light Sweep', defaultColor: '#FFFFFF', desc: 'Animated sweeping flare' },
  { type: 'rgbSplit', label: 'RGB Split', defaultColor: '#FF2A85', desc: 'Chromatic aberration split' },
  { type: 'glitch', label: 'Glitch', defaultColor: '#00F0FF', desc: 'Digital slice jitter' },
  { type: 'texture', label: 'Texture', defaultColor: '#CBD5E1', desc: 'Fine grain & halftone lines' },
  { type: 'distortion', label: 'Distortion', defaultColor: '#A78BFA', desc: 'Kinetic wave warp' },
  { type: 'blur', label: 'Blur', defaultColor: '#93C5FD', desc: 'Atmospheric optical soften' },
];
