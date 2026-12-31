import type { AnimationType, BezierPoints, EasingPreset, Keyframe, KeyframeProperty, MotionConfig } from '../types/caption';
import { clamp } from './color';

export const EASING_BEZIERS: Record<Exclude<EasingPreset, 'custom'>, BezierPoints> = {
  linear: { x1: 0, y1: 0, x2: 1, y2: 1 },
  easeOut: { x1: 0.16, y1: 1, x2: 0.3, y2: 1 },
  easeInOut: { x1: 0.45, y1: 0, x2: 0.55, y2: 1 },
  expoOut: { x1: 0.19, y1: 1, x2: 0.22, y2: 1 },
  backOut: { x1: 0.34, y1: 1.56, x2: 0.64, y2: 1 },
  springPop: { x1: 0.22, y1: 1.38, x2: 0.36, y2: 1 },
  sharpSnap: { x1: 0.7, y1: 0, x2: 0.12, y2: 1 },
};

function cubicAt(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

export function evaluateBezier(t: number, b: BezierPoints): number {
  const x = clamp(t, 0, 1);
  let lo = 0;
  let hi = 1;
  let mid = x;
  for (let i = 0; i < 14; i++) {
    mid = (lo + hi) * 0.5;
    const est = cubicAt(0, b.x1, b.x2, 1, mid);
    if (est < x) lo = mid;
    else hi = mid;
  }
  return cubicAt(0, b.y1, b.y2, 1, mid);
}

export function getEasingFn(preset: EasingPreset, customBezier: BezierPoints): (t: number) => number {
  const pts = preset === 'custom' ? customBezier : EASING_BEZIERS[preset];
  return (t: number) => evaluateBezier(t, pts);
}

export interface MotionSolve {
  tx: number;
  ty: number;
  scaleX: number;
  scaleY: number;
  rotate: number;
  rotateX: number;
  rotateY: number;
  skewX: number;
  opacity: number;
  blur: number;
  blurX: number;
  blurY: number;
  glowMult: number;
  charRatio: number;
  clipPath?: string;
  letterSpacingDelta?: number;
  karaokeActive?: boolean;
}

export const IDENTITY_SOLVE: MotionSolve = {
  tx: 0,
  ty: 0,
  scaleX: 1,
  scaleY: 1,
  rotate: 0,
  rotateX: 0,
  rotateY: 0,
  skewX: 0,
  opacity: 1,
  blur: 0,
  blurX: 0,
  blurY: 0,
  glowMult: 1,
  charRatio: 1,
};

function solveAnimation(
  anim: AnimationType,
  rawT: number,
  frame: number,
  unitIndex: number,
  intensity: number,
  bounceStrength: number,
  ease: (t: number) => number,
  motionBlurAmount: number
): Partial<MotionSolve> {
  if (anim === 'none') return {};
  const t = clamp(rawT, 0, 1);
  const p = ease(t);
  const inv = 1 - p;
  const k = clamp(intensity / 100, 0.25, 1.5);
  const bounce = Math.max(0.25, bounceStrength / 100);

  // Instant velocity estimate for smooth After Effects directional motion blur
  const eps = 0.03;
  const pNext = ease(clamp(t + eps, 0, 1));
  const velocity = Math.min(2.4, Math.abs(pNext - p) / eps);
  const blurFactor = t >= 0.95 ? 0 : Math.pow(Math.max(0, 1 - t), 1.2) * Math.max(0.45, velocity) * (motionBlurAmount * 0.62);
  const damp = Math.exp(-t * 4.2);
  const spring = t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -8.5 * t) * Math.sin(((t * 10 - 0.75) * (2 * Math.PI)) / 3) + 1;

  const part: Partial<MotionSolve> = (() => {
    switch (anim) {
      // 1. POP MOTION
      case 'pop-in':
      case 'soft-pop':
        return { scaleX: 0.6 + 0.4 * p, scaleY: 0.6 + 0.4 * p, opacity: clamp(t * 2.6, 0, 1), blur: blurFactor * 0.48 };
      case 'pop-out':
        return { scaleX: 1.4 - 0.4 * p, scaleY: 1.4 - 0.4 * p, opacity: clamp(t * 2.6, 0, 1), blur: blurFactor * 0.52 };
      case 'double-pop': {
        const dbl = Math.sin(t * Math.PI * 2) * damp * 0.28 * bounce;
        const sc = 0.65 + 0.35 * p + dbl;
        return { scaleX: sc, scaleY: sc, opacity: clamp(t * 3, 0, 1), blur: (blurFactor * 0.45) + Math.abs(Math.cos(t * Math.PI * 2)) * damp * motionBlurAmount * 0.28 };
      }
      case 'elastic-pop':
      case 'word-pop':
      case 'letter-pop': {
        const sc = 0.4 + 0.6 * spring;
        return { scaleX: sc, scaleY: sc, opacity: clamp(t * 3, 0, 1), ty: inv * 12, blur: blurFactor * 0.42 + damp * motionBlurAmount * 0.22 };
      }
      case 'hard-pop':
      case 'punch-pop': {
        const sc = t < 0.25 ? 0.35 + t * 4.2 : 1 + damp * 0.35 * Math.cos(t * 14);
        return { scaleX: sc, scaleY: sc, opacity: clamp(t * 4, 0, 1), blur: t < 0.45 ? motionBlurAmount * 0.52 * (1 - t * 1.4) : damp * motionBlurAmount * 0.16 };
      }
      case 'beat-pop': {
        const pulse = Math.sin(frame * 0.28 + unitIndex * 0.4) * 0.055 * k;
        const vel = Math.abs(Math.cos(frame * 0.28 + unitIndex * 0.4));
        const sc = 0.55 + 0.45 * spring + (t > 0.8 ? pulse : 0);
        return { scaleX: sc, scaleY: sc, opacity: clamp(t * 3, 0, 1), blur: Math.max(blurFactor * 0.4, vel * motionBlurAmount * 0.16) };
      }

      // 2. BOUNCE MOTION
      case 'bounce-in':
      case 'spring-bounce':
      case 'drop-bounce': {
        const osc = Math.cos(t * Math.PI * 3.5);
        return {
          ty: damp * osc * -68 * k * (0.45 + bounce * 0.65),
          scaleX: 1 - damp * 0.08 * osc,
          scaleY: 1 + damp * 0.08 * osc,
          opacity: clamp(t * 3.2, 0, 1),
          blurY: Math.abs(Math.sin(t * Math.PI * 3.5)) * damp * motionBlurAmount * 0.72 + blurFactor * 0.35,
        };
      }
      case 'bounce-out':
        return { ty: damp * Math.cos(t * Math.PI * 3) * 58 * k, opacity: clamp(t * 3, 0, 1), blurY: damp * motionBlurAmount * 0.62 };
      case 'vertical-bounce':
        return { ty: damp * Math.sin(t * Math.PI * 4) * -52 * k, opacity: clamp(t * 3, 0, 1), blurY: damp * motionBlurAmount * 0.68 };
      case 'horizontal-bounce':
        return { tx: damp * Math.cos(t * Math.PI * 3.5) * -78 * k, opacity: clamp(t * 3, 0, 1), blurX: damp * motionBlurAmount * 0.78 };
      case 'rubber-bounce':
        return {
          scaleX: 1 + damp * Math.sin(t * Math.PI * 4) * 0.34 * bounce,
          scaleY: 1 - damp * Math.sin(t * Math.PI * 4) * 0.26 * bounce,
          opacity: clamp(t * 3, 0, 1),
          blurX: damp * Math.abs(Math.cos(t * Math.PI * 4)) * motionBlurAmount * 0.55,
        };
      case 'micro-bounce':
        return { ty: damp * Math.cos(t * Math.PI * 4) * -22 * k, opacity: clamp(t * 3.5, 0, 1), blurY: damp * motionBlurAmount * 0.45 };
      case 'double-bounce':
        return { ty: Math.abs(Math.sin(t * Math.PI * 2.5)) * damp * -64 * k, opacity: clamp(t * 3, 0, 1), blurY: damp * motionBlurAmount * 0.65 };
      case 'elastic-bounce':
        return { ty: (1 - spring) * -48 * k, scaleY: 0.8 + 0.2 * spring, opacity: clamp(t * 3, 0, 1), blurY: damp * motionBlurAmount * 0.58 + blurFactor * 0.4 };

      // 3. ZOOM MOTION
      case 'zoom-in':
      case 'micro-zoom': {
        const start = anim === 'micro-zoom' ? 0.84 : 0.45;
        return { scaleX: start + (1 - start) * p, scaleY: start + (1 - start) * p, opacity: clamp(t * 2.4, 0, 1), blur: blurFactor * 0.55 };
      }
      case 'zoom-out':
      case 'crash-zoom': {
        const start = anim === 'crash-zoom' ? 2.2 : 1.45;
        return { scaleX: start - (start - 1) * p, scaleY: start - (start - 1) * p, opacity: clamp(t * 2.6, 0, 1), blur: inv * motionBlurAmount * 0.72 };
      }
      case 'punch-zoom':
      case 'snap-zoom': {
        const sc = t < 0.2 ? 1.85 - t * 4.5 : 1 + damp * 0.16;
        return { scaleX: sc, scaleY: sc, opacity: clamp(t * 4, 0, 1), blur: t < 0.38 ? motionBlurAmount * 0.62 * (1 - t * 1.8) : damp * motionBlurAmount * 0.18 };
      }
      case 'elastic-zoom':
      case 'overshoot-zoom': {
        const sc = 0.35 + 0.65 * spring;
        return { scaleX: sc, scaleY: sc, opacity: clamp(t * 3, 0, 1), blur: blurFactor * 0.48 + damp * motionBlurAmount * 0.22 };
      }
      case 'pulse-zoom': {
        const pulse = t > 0.7 ? Math.sin(frame * 0.2) * 0.055 * k : 0;
        const vel = t > 0.7 ? Math.abs(Math.cos(frame * 0.2)) : 0;
        return { scaleX: 0.7 + 0.3 * p + pulse, scaleY: 0.7 + 0.3 * p + pulse, opacity: clamp(t * 2.6, 0, 1), blur: Math.max(blurFactor * 0.45, vel * motionBlurAmount * 0.16) };
      }
      case 'reverse-zoom': {
        const sc = 1.65 - 0.65 * spring;
        return { scaleX: sc, scaleY: sc, opacity: clamp(t * 2.8, 0, 1), blur: inv * motionBlurAmount * 0.56 };
      }

      // 4. SHAKE MOTION
      case 'horizontal-shake':
        return { tx: damp * Math.sin(t * 44) * 32 * k, opacity: clamp(t * 3.5, 0, 1), blurX: damp * motionBlurAmount * 0.78 };
      case 'vertical-shake':
        return { ty: damp * Math.sin(t * 46) * 26 * k, opacity: clamp(t * 3.5, 0, 1), blurY: damp * motionBlurAmount * 0.72 };
      case 'random-shake':
        return {
          tx: damp * Math.sin(t * 53 + unitIndex * 2.3) * 24 * k,
          ty: damp * Math.cos(t * 47 + unitIndex * 1.7) * 18 * k,
          opacity: clamp(t * 3.5, 0, 1),
          blurX: damp * Math.abs(Math.cos(t * 53)) * motionBlurAmount * 0.65,
          blurY: damp * Math.abs(Math.sin(t * 47)) * motionBlurAmount * 0.48,
        };
      case 'impact-shake':
        return {
          scaleX: t < 0.2 ? 1.5 - t * 2.5 : 1,
          scaleY: t < 0.2 ? 1.5 - t * 2.5 : 1,
          tx: damp * Math.sin(t * 58) * 28 * k,
          ty: damp * Math.cos(t * 52) * 16 * k,
          opacity: clamp(t * 4, 0, 1),
          blurX: damp * motionBlurAmount * 0.82,
        };
      case 'micro-shake':
        return { tx: damp * Math.sin(t * 62) * 8 * k, ty: damp * Math.cos(t * 54) * 5 * k, opacity: clamp(t * 3, 0, 1), blurX: damp * motionBlurAmount * 0.42 };
      case 'earthquake':
        return { tx: damp * Math.sin(t * 72) * 34 * k, ty: damp * Math.sin(t * 61) * 22 * k, rotate: damp * Math.sin(t * 42) * 4 * k, opacity: clamp(t * 3.5, 0, 1), blurX: damp * motionBlurAmount * 0.75, blurY: damp * motionBlurAmount * 0.48 };
      case 'vibration':
        return { tx: Math.sin(frame * 1.9 + unitIndex * 1.1) * 2.5 * k, ty: Math.cos(frame * 2.2 + unitIndex) * 2 * k, opacity: clamp(t * 3, 0, 1), blurX: Math.abs(Math.cos(frame * 1.9 + unitIndex)) * motionBlurAmount * 0.18 };
      case 'rotational-shake':
        return { rotate: damp * Math.sin(t * 42) * 14 * k, opacity: clamp(t * 3.2, 0, 1), blur: damp * motionBlurAmount * 0.55 };
      case 'elastic-shake':
        return { tx: (1 - spring) * -36 * k, skewX: damp * Math.sin(t * 36) * 12 * k, opacity: clamp(t * 3, 0, 1), blurX: damp * motionBlurAmount * 0.65 };
      case 'beat-shake':
        return { tx: damp * Math.sin(t * 48) * 20 * k, scaleX: 1 + damp * 0.14, scaleY: 1 + damp * 0.14, opacity: clamp(t * 3.5, 0, 1), blurX: damp * motionBlurAmount * 0.62 };

      // 5. SLIDE MOTION
      case 'slide-up':
      case 'smooth-slide':
      case 'staggered-slide':
        return { ty: inv * 68 * k, opacity: clamp(t * 2.2, 0, 1), blurY: blurFactor * 1.35 };
      case 'slide-down':
        return { ty: -inv * 68 * k, opacity: clamp(t * 2.2, 0, 1), blurY: blurFactor * 1.35 };
      case 'slide-left':
        return { tx: -inv * 110 * k, opacity: clamp(t * 2.2, 0, 1), blurX: blurFactor * 1.7 };
      case 'slide-right':
        return { tx: inv * 110 * k, opacity: clamp(t * 2.2, 0, 1), blurX: blurFactor * 1.7 };
      case 'elastic-slide':
        return { ty: (1 - spring) * 76 * k, opacity: clamp(t * 2.6, 0, 1), blurY: blurFactor * 1.25 };
      case 'snap-slide':
        return { tx: inv * 130 * k * (unitIndex % 2 === 0 ? -1 : 1), opacity: clamp(t * 3.5, 0, 1), blurX: blurFactor * 1.9 };
      case 'overshoot-slide':
        return { tx: (1 - spring) * -96 * k, opacity: clamp(t * 2.6, 0, 1), blurX: blurFactor * 1.45 };
      case 'rolling-slide':
        return { ty: (1 - spring) * 54 * k, rotateX: inv * -75, opacity: clamp(t * 2.4, 0, 1), blurY: blurFactor * 0.95 };

      // 6. ROTATION MOTION
      case 'spin-in':
        return { rotate: inv * -180 * k, scaleX: 0.5 + 0.5 * p, scaleY: 0.5 + 0.5 * p, opacity: clamp(t * 2.4, 0, 1), blur: blurFactor * 0.68 };
      case 'spin-out':
        return { rotate: inv * 180 * k, scaleX: 1.3 - 0.3 * p, scaleY: 1.3 - 0.3 * p, opacity: clamp(t * 2.4, 0, 1), blur: blurFactor * 0.68 };
      case 'swing':
        return { rotate: damp * Math.sin(t * Math.PI * 3.2) * -32 * k, ty: inv * -28, opacity: clamp(t * 2.8, 0, 1), blurY: blurFactor * 0.55 + damp * motionBlurAmount * 0.3 };
      case 'pendulum':
        return { rotate: Math.sin(frame * 0.08 + unitIndex * 0.3) * 5 * k + damp * Math.cos(t * 14) * 20, opacity: clamp(t * 2.6, 0, 1), blurX: Math.max(blurFactor * 0.4, Math.abs(Math.cos(frame * 0.08 + unitIndex * 0.3)) * motionBlurAmount * 0.16) };
      case 'tilt-in':
        return { rotate: inv * -14 * k, ty: inv * 28 * k, opacity: clamp(t * 2.5, 0, 1), blurY: blurFactor * 0.72 };
      case 'tilt-out':
        return { rotate: inv * 14 * k, ty: -inv * 28 * k, opacity: clamp(t * 2.5, 0, 1), blurY: blurFactor * 0.72 };
      case 'flip-x':
        return { rotateX: inv * 92 * k, opacity: clamp(t * 2.3, 0, 1), blurY: blurFactor * 0.78 };
      case 'flip-y':
        return { rotateY: inv * 95 * k, opacity: clamp(t * 2.3, 0, 1), blurX: blurFactor * 0.78 };
      case 'rotation-3d':
        return { rotateX: inv * 55 * k, rotateY: inv * -65 * k, opacity: clamp(t * 2.4, 0, 1), blur: blurFactor * 0.58 };
      case 'wobble':
        return { rotate: damp * Math.sin(t * 28) * 18 * k, tx: damp * Math.sin(t * 20) * 10 * k, opacity: clamp(t * 3, 0, 1), blurX: damp * motionBlurAmount * 0.52 };

      // 7. STRETCH MOTION
      case 'horizontal-stretch':
        return { scaleX: 2.1 - 1.1 * spring, scaleY: 0.72 + 0.28 * spring, opacity: clamp(t * 2.8, 0, 1), blurX: blurFactor * 0.95 };
      case 'vertical-stretch':
        return { scaleY: 2.1 - 1.1 * spring, scaleX: 0.74 + 0.26 * spring, opacity: clamp(t * 2.8, 0, 1), blurY: blurFactor * 0.95 };
      case 'squash':
        return {
          scaleX: 1 + damp * Math.cos(t * Math.PI * 3.5) * 0.42 * bounce,
          scaleY: 1 - damp * Math.cos(t * Math.PI * 3.5) * 0.32 * bounce,
          ty: inv * -24,
          opacity: clamp(t * 3, 0, 1),
          blurY: damp * motionBlurAmount * 0.55,
        };
      case 'rubber-band':
        return {
          scaleX: 1 + damp * Math.sin(t * Math.PI * 4.5) * 0.38 * bounce,
          scaleY: 1 - damp * Math.sin(t * Math.PI * 4.5) * 0.28 * bounce,
          opacity: clamp(t * 3, 0, 1),
          blurX: damp * motionBlurAmount * 0.52,
        };
      case 'elastic-stretch':
        return { scaleX: 0.25 + 0.75 * spring, scaleY: 1.35 - 0.35 * spring, opacity: clamp(t * 2.8, 0, 1), blurX: blurFactor * 0.75 };
      case 'wave-stretch':
        return { scaleY: 1 + Math.sin(frame * 0.16 + unitIndex * 0.6) * 0.2 * k, ty: Math.cos(frame * 0.16 + unitIndex * 0.6) * 4 * k, opacity: clamp(t * 2.5, 0, 1), blurY: Math.abs(Math.cos(frame * 0.16 + unitIndex * 0.6)) * motionBlurAmount * 0.22 };
      case 'liquid-stretch':
        return { scaleX: 0.6 + 0.4 * spring, scaleY: 1.45 - 0.45 * spring, skewX: damp * Math.sin(t * 16) * 18, opacity: clamp(t * 2.8, 0, 1), blurY: blurFactor * 0.72 };
      case 'warp':
        return { skewX: inv * -32 * k, scaleX: 1.3 - 0.3 * p, opacity: clamp(t * 2.6, 0, 1), blurX: blurFactor * 0.88 };
      case 'squeeze':
        return { scaleX: 1.75 - 0.75 * spring, scaleY: 0.55 + 0.45 * spring, opacity: clamp(t * 2.6, 0, 1), blurX: blurFactor * 0.75 };
      case 'expand':
        return { scaleX: 0.35 + 0.65 * spring, letterSpacingDelta: inv * 14, opacity: clamp(t * 2.6, 0, 1), blurX: blurFactor * 0.72 };

      // 8. REVEAL & TYPEWRITER MOTION
      case 'typewriter':
        return { charRatio: t, opacity: 1, blurX: t > 0.02 && t < 0.96 ? motionBlurAmount * 0.22 : 0 };
      case 'typewriter-cursor':
        return { charRatio: t, opacity: 1, blurX: t > 0.02 && t < 0.96 ? motionBlurAmount * 0.24 : 0 };
      case 'typewriter-smooth':
        return { charRatio: t, opacity: clamp(t * 2.5, 0.15, 1), blurX: t > 0.02 && t < 0.95 ? motionBlurAmount * 0.32 * (1 - t * 0.4) : 0 };
      case 'typewriter-bold': {
        const punch = t < 0.35 ? 1.24 - t * 0.68 : 1;
        return { charRatio: t, scaleX: punch, scaleY: punch, opacity: clamp(t * 4, 0, 1), blur: t < 0.45 ? motionBlurAmount * 0.38 * (1 - t) : t < 0.95 ? motionBlurAmount * 0.18 : 0 };
      }
      case 'typewriter-word':
        return { charRatio: 1, opacity: t > 0.04 ? 1 : 0, scaleX: 0.88 + 0.12 * spring, scaleY: 0.88 + 0.12 * spring, ty: inv * 10, blurY: blurFactor * 0.55 };
      case 'letter-reveal':
      case 'word-reveal':
      case 'line-reveal':
        return { ty: inv * 24 * k, clipPath: `inset(${Math.round(inv * 100)}% 0 0 0)`, opacity: clamp(t * 2.6, 0, 1), blurY: blurFactor * 0.72 };
      case 'mask-reveal':
        return { clipPath: `inset(0 ${Math.round(inv * 100)}% 0 0)`, tx: -inv * 16, opacity: 1, blurX: blurFactor * 0.78 };
      case 'center-reveal':
        return { clipPath: `inset(0 ${Math.round(inv * 50)}% 0 ${Math.round(inv * 50)}%)`, scaleX: 0.94 + 0.06 * p, opacity: 1, blurX: blurFactor * 0.68 };
      case 'split-reveal':
        return { clipPath: `inset(${Math.round(inv * 50)}% 0 ${Math.round(inv * 50)}% 0)`, opacity: 1, blurY: blurFactor * 0.68 };
      case 'rolling-reveal':
        return { ty: inv * 38 * k, rotateX: inv * -65, clipPath: `inset(0 0 ${Math.round(inv * 90)}% 0)`, opacity: clamp(t * 2.5, 0, 1), blurY: blurFactor * 0.85 };
      case 'blur-reveal': {
        const focusBlur = Math.pow(Math.max(0, 1 - t), 1.45) * Math.max(10, Math.min(18, motionBlurAmount * 1.3));
        const sc = 0.94 + 0.06 * p;
        return {
          blur: t >= 0.98 ? 0 : focusBlur,
          scaleX: sc,
          scaleY: sc,
          opacity: clamp(Math.pow(p, 0.85), 0, 1),
        };
      }
      case 'wipe-reveal':
        return { clipPath: `inset(0 ${Math.round(inv * 100)}% 0 0)`, opacity: 1, blurX: blurFactor * 0.75 };

      // 9. DYNAMIC MOTION
      case 'glitch-in':
        return {
          tx: t < 0.84 ? Math.sin(t * 95 + unitIndex * 2) * 20 * inv * k : 0,
          ty: t < 0.78 ? Math.cos(t * 78) * 6 * inv * k : 0,
          opacity: t < 0.2 && Math.sin(t * 115) < 0 ? 0.15 : clamp(t * 2.6, 0, 1),
          blurX: t < 0.82 ? Math.abs(Math.sin(t * 84)) * motionBlurAmount * 0.82 : 0,
        };
      case 'flicker':
        return {
          opacity: t < 0.75 ? (Math.sin(t * 80 + unitIndex * 1.8) > -0.2 ? 1 : 0.18) : 1,
          blur: t < 0.75 && Math.sin(t * 80 + unitIndex * 1.8) <= -0.2 ? motionBlurAmount * 0.45 : blurFactor * 0.25,
        };
      case 'jitter':
        return {
          tx: Math.sin(frame * 2.1 + unitIndex * 3.1) * 2.8 * k,
          ty: Math.cos(frame * 2.5 + unitIndex * 2.4) * 2.2 * k,
          rotate: Math.sin(frame * 1.7 + unitIndex) * 1.8 * k,
          opacity: clamp(t * 2.8, 0, 1),
          blurX: Math.abs(Math.cos(frame * 2.1 + unitIndex)) * motionBlurAmount * 0.2,
        };
      case 'floating':
        return {
          ty: Math.sin(frame * 0.09 + unitIndex * 0.7) * 7 * k + inv * 24,
          opacity: clamp(t * 2.2, 0, 1),
          blurY: Math.max(blurFactor * 0.55, Math.abs(Math.cos(frame * 0.09 + unitIndex * 0.7)) * motionBlurAmount * 0.14),
        };
      case 'breathing': {
        const b = Math.sin(frame * 0.075) * 0.045 * k;
        return {
          scaleX: 1 + b,
          scaleY: 1 + b,
          opacity: clamp(t * 2.2, 0, 1),
          blur: Math.max(blurFactor * 0.38, Math.abs(Math.cos(frame * 0.075)) * motionBlurAmount * 0.12),
        };
      }
      case 'heartbeat': {
        const beatPhase = Math.sin(frame * 0.16);
        const beat = Math.pow(Math.max(0, beatPhase), 6) * 0.14 * k;
        return {
          scaleX: 1 + beat,
          scaleY: 1 + beat,
          opacity: clamp(t * 2.5, 0, 1),
          blur: Math.max(blurFactor * 0.4, (beat > 0.02 ? motionBlurAmount * 0.32 : 0)),
        };
      }
      case 'wave':
        return {
          ty: Math.sin(frame * 0.15 + unitIndex * 0.65) * 11 * k,
          opacity: clamp(t * 2.5, 0, 1),
          blurY: Math.max(blurFactor * 0.45, Math.abs(Math.cos(frame * 0.15 + unitIndex * 0.65)) * motionBlurAmount * 0.22),
        };
      case 'ripple':
        return {
          scaleX: 0.75 + 0.25 * spring + Math.sin(frame * 0.16 - unitIndex * 0.65) * 0.08 * k,
          scaleY: 0.75 + 0.25 * spring + Math.sin(frame * 0.16 - unitIndex * 0.65) * 0.08 * k,
          opacity: clamp(t * 2.5, 0, 1),
          blur: Math.max(blurFactor * 0.48, Math.abs(Math.cos(frame * 0.16 - unitIndex * 0.65)) * motionBlurAmount * 0.18),
        };
      case 'spiral':
        return {
          rotate: inv * -140 * k,
          tx: inv * Math.cos(unitIndex * 1.2) * 38 * k,
          ty: inv * Math.sin(unitIndex * 1.2) * 38 * k,
          opacity: clamp(t * 2.4, 0, 1),
          blur: blurFactor * 0.68,
        };
      case 'magnetic': {
        const side = unitIndex % 2 === 0 ? -1 : 1;
        return { tx: (1 - spring) * 68 * side * k, opacity: clamp(t * 2.8, 0, 1), blurX: blurFactor * 1.25 };
      }

      // 10. KINETIC MOTION
      case 'word-jump':
      case 'letter-jump': {
        const arc = Math.sin(clamp(t, 0, 1) * Math.PI) * -42 * k;
        const sc = 0.75 + 0.25 * spring;
        return { ty: arc + inv * 24, scaleX: sc, scaleY: sc, opacity: clamp(t * 3.2, 0, 1), blurY: damp * motionBlurAmount * 0.58 + blurFactor * 0.35 };
      }
      case 'beat-sync': {
        const hit = Math.pow(Math.max(0, Math.cos(frame * 0.24 - unitIndex * 0.2)), 4) * 0.14 * k;
        return { scaleX: 0.7 + 0.3 * spring + hit, scaleY: 0.7 + 0.3 * spring + hit, opacity: clamp(t * 3, 0, 1), blur: Math.max(blurFactor * 0.42, hit > 0.02 ? motionBlurAmount * 0.28 : 0) };
      }
      case 'karaoke':
        return { opacity: t > 0.08 ? 1 : 0.35, scaleX: t > 0.15 && t < 0.75 ? 1.07 : 1, scaleY: t > 0.15 && t < 0.75 ? 1.07 : 1, karaokeActive: t > 0.1 && t < 0.92, blur: blurFactor * 0.35 };
      case 'sequential':
        return { ty: inv * 36 * k, opacity: clamp(t * 3, 0, 1), blurY: blurFactor * 0.95 };
      case 'random-letter': {
        const seed = Math.sin(unitIndex * 12.9898) * 43758.5453;
        const frac = seed - Math.floor(seed);
        return { ty: inv * (frac > 0.5 ? -54 : 54) * k, rotate: inv * (frac - 0.5) * 45, opacity: clamp(t * 2.8, 0, 1), blurY: blurFactor * 0.88 };
      }
      case 'word-replacement':
        return { ty: inv * 32 * k, clipPath: `inset(${Math.round(inv * 100)}% 0 0 0)`, opacity: t > 0.05 ? 1 : 0, blurY: blurFactor * 0.72 };
      case 'cascading':
        return { ty: (1 - spring) * -42 * k, tx: (1 - spring) * -18 * k, opacity: clamp(t * 2.8, 0, 1), blurY: blurFactor * 0.78 };
      case 'stomp': {
        const sc = t < 0.22 ? 2.1 - t * 5 : 1;
        return { scaleX: sc, scaleY: sc, ty: t < 0.22 ? -18 : damp * Math.sin(t * 34) * 5, opacity: clamp(t * 4, 0, 1), blur: t < 0.35 ? motionBlurAmount * 0.62 * (1 - t * 1.5) : damp * motionBlurAmount * 0.2 };
      }
      case 'tracking-expansion':
        return { letterSpacingDelta: inv * 24 * k, opacity: clamp(t * 2.2, 0, 1), blurX: inv * motionBlurAmount * 0.65 };

      // 11. 2027 VIRAL AE VIDEO MOTIONS (matching all 3 user reference videos)
      case 'letter-drop-focus': {
        // Video 1 ("Motion."): smooth per-letter rise/drop from soft blur + gentle tilt settle
        const focusBlur = Math.pow(Math.max(0, 1 - t), 1.35) * Math.max(8, motionBlurAmount * 1.15);
        const sc = 0.84 + 0.16 * p;
        return {
          ty: inv * 26 * k,
          rotate: inv * -9 * k,
          scaleX: sc,
          scaleY: sc,
          opacity: clamp(Math.pow(p, 0.82), 0, 1),
          blur: t >= 0.96 ? 0 : focusBlur,
        };
      }
      case 'wave-tilt-reveal': {
        // Video 2 Ex 1 ("Creative."): smooth wave rise + subtle angle curve + bright accent glow flash
        const waveAngle = inv * -14 * k * (unitIndex % 2 === 0 ? 1 : -0.75);
        const sc = 0.78 + 0.22 * spring;
        const flash = t > 0.05 && t < 0.72 ? 1 + Math.sin(clamp((t - 0.05) / 0.67, 0, 1) * Math.PI) * 0.85 : 1;
        return {
          ty: (1 - spring) * 32 * k,
          rotate: waveAngle,
          scaleX: sc,
          scaleY: sc,
          opacity: clamp(t * 3.1, 0, 1),
          blur: Math.pow(Math.max(0, 1 - t), 1.5) * Math.max(6, motionBlurAmount * 0.8),
          glowMult: flash,
        };
      }
      case 'letter-cascade-whip': {
        // Video 2 Ex 2 ("Creative."): rapid horizontal letter whip-out with directional blurX + crisp settle
        const sc = 0.88 + 0.12 * spring;
        return {
          tx: (1 - spring) * -36 * k,
          scaleX: sc,
          scaleY: sc,
          opacity: clamp(t * 3.6, 0, 1),
          blurX: t >= 0.94 ? 0 : Math.pow(Math.max(0, 1 - t), 1.2) * Math.max(10, motionBlurAmount * 1.35),
        };
      }
      case 'random-blur-focus': {
        // Video 2 Ex 3 ("Creative."): organic random-order deep Gaussian blur focus + subtle depth settle
        const focusBlur = Math.pow(Math.max(0, 1 - t), 1.25) * Math.max(14, Math.min(18, motionBlurAmount * 1.55));
        const sc = 1.12 - 0.12 * p;
        const flash = t > 0.15 && t < 0.8 ? 1 + Math.sin(((t - 0.15) / 0.65) * Math.PI) * 0.55 : 1;
        return {
          scaleX: sc,
          scaleY: sc,
          opacity: clamp(Math.pow(p, 0.72), 0, 1),
          blur: t >= 0.97 ? 0 : focusBlur,
          glowMult: flash,
        };
      }
      case 'letter-scale-glow': {
        // Video 2 Ex 4 ("Creative."): elastic per-letter pop scale + brief color-glow surge
        const sc = 0.42 + 0.58 * spring;
        const flash = t > 0.06 && t < 0.75 ? 1 + Math.sin(((t - 0.06) / 0.69) * Math.PI) * 0.95 : 1;
        return {
          scaleX: sc,
          scaleY: sc,
          ty: inv * 10 * k,
          opacity: clamp(t * 3.2, 0, 1),
          blur: Math.pow(Math.max(0, 1 - t), 1.4) * Math.max(7, motionBlurAmount * 0.9),
          glowMult: flash,
        };
      }
      case 'silky-blur-glide': {
        // Video 3 ("is Easy"): silky optical blur + soft horizontal glide + smooth scale settle
        const focusBlur = Math.pow(Math.max(0, 1 - t), 1.4) * Math.max(11, motionBlurAmount * 1.2);
        const sc = 0.95 + 0.05 * p;
        return {
          tx: inv * -22 * k,
          scaleX: sc,
          scaleY: sc,
          opacity: clamp(Math.pow(p, 0.85), 0, 1),
          blur: t >= 0.97 ? 0 : focusBlur,
        };
      }
      case 'depth-focus-in': {
        // Video 3 ("But,"): smooth depth zoom-in emerging from heavy optical blur
        const focusBlur = Math.pow(Math.max(0, 1 - t), 1.35) * Math.max(13, Math.min(18, motionBlurAmount * 1.45));
        const sc = 0.84 + 0.16 * p;
        return {
          scaleX: sc,
          scaleY: sc,
          opacity: clamp(Math.pow(p, 0.8), 0, 1),
          blur: t >= 0.97 ? 0 : focusBlur,
        };
      }
      case 'smooth-char-ramp': {
        // Video 3 ("Most people think" / Style 2): continuous AE smooth left-to-right letter blur & opacity ramp
        const focusBlur = Math.pow(Math.max(0, 1 - t), 1.35) * Math.max(9, motionBlurAmount * 1.05);
        return {
          tx: inv * -10 * k,
          opacity: clamp(Math.pow(p, 0.9), 0, 1),
          blur: t >= 0.97 ? 0 : focusBlur,
        };
      }
      case 'silky-word-rise': {
        // Video 3 ("They need to be" / "In this video," / "We'll make" / Style 1): buttery word rise + focus
        const focusBlur = Math.pow(Math.max(0, 1 - t), 1.4) * Math.max(9, motionBlurAmount * 1.05);
        return {
          ty: inv * 22 * k,
          opacity: clamp(Math.pow(p, 0.85), 0, 1),
          blur: t >= 0.97 ? 0 : focusBlur,
        };
      }
      case 'cinematic-pan-reveal': {
        // Video 3 ("an After Effects Pro"): smooth horizontal camera pan + directional blurX
        return {
          tx: inv * 44 * k,
          opacity: clamp(Math.pow(p, 0.85), 0, 1),
          blurX: t >= 0.96 ? 0 : Math.pow(Math.max(0, 1 - t), 1.3) * Math.max(9, motionBlurAmount * 1.25),
        };
      }
      case 'silky-mask-shimmer': {
        // Video 3 ("Silky" -> "Smooth"): vertical soft mask shimmer + optical vertical blur
        const scY = 0.86 + 0.14 * p;
        return {
          ty: inv * 18 * k,
          scaleY: scY,
          clipPath: `inset(${Math.round(inv * 85)}% 0 0 0)`,
          opacity: clamp(Math.pow(p, 0.78), 0, 1),
          blurY: t >= 0.96 ? 0 : Math.pow(Math.max(0, 1 - t), 1.25) * Math.max(10, motionBlurAmount * 1.3),
        };
      }
      case 'whip-blur-settle': {
        // Video 3 ("Text"): crisp horizontal whip-slide with heavy directional blurX + tracking settle
        return {
          tx: inv * -58 * k,
          letterSpacingDelta: inv * 8 * k,
          opacity: clamp(t * 2.8, 0, 1),
          blurX: t >= 0.95 ? 0 : Math.pow(Math.max(0, 1 - t), 1.2) * Math.max(12, motionBlurAmount * 1.45),
        };
      }
      case 'skew-unslant-focus': {
        // Video 3 ("Style 4"): slanted optical blur glide that smoothly un-skews upright
        const focusBlur = Math.pow(Math.max(0, 1 - t), 1.35) * Math.max(10, motionBlurAmount * 1.15);
        return {
          skewX: inv * -22 * k,
          tx: inv * -14 * k,
          opacity: clamp(Math.pow(p, 0.85), 0, 1),
          blur: t >= 0.97 ? 0 : focusBlur,
        };
      }

      case 'fade':
      default:
        return { opacity: p, blur: blurFactor * 0.42 };
    }
  })();

  if (motionBlurAmount <= 0) {
    return part;
  }

  // Fallback optical / directional motion blur if any animation branch left all blur channels at zero during motion
  const hasAnyBlur = (part.blur ?? 0) > 0.05 || (part.blurX ?? 0) > 0.05 || (part.blurY ?? 0) > 0.05;
  if (!hasAnyBlur && t < 0.95) {
    const absX = Math.abs(part.tx ?? 0);
    const absY = Math.abs(part.ty ?? 0);
    if (absX > absY && absX > 1) {
      part.blurX = blurFactor * 0.75;
    } else if (absY > 1) {
      part.blurY = blurFactor * 0.75;
    } else {
      part.blur = blurFactor * 0.45;
    }
  }

  return part;
}

export function sampleKeyframeValue(
  keyframes: Keyframe[],
  property: KeyframeProperty,
  frame: number,
  customBezier: BezierPoints,
  fallback: number
): number {
  const propFrames = keyframes.filter((k) => k.property === property).sort((a, b) => a.frame - b.frame);
  if (propFrames.length === 0) return fallback;
  if (frame <= propFrames[0].frame) return propFrames[0].value;
  if (frame >= propFrames[propFrames.length - 1].frame) return propFrames[propFrames.length - 1].value;

  for (let i = 0; i < propFrames.length - 1; i++) {
    const a = propFrames[i];
    const b = propFrames[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const span = Math.max(1, b.frame - a.frame);
      const rawT = (frame - a.frame) / span;
      const ease = getEasingFn(b.easing, customBezier);
      return a.value + (b.value - a.value) * ease(rawT);
    }
  }
  return fallback;
}

export function solveMotionFrame(
  motion: MotionConfig,
  frame: number,
  lineIndex = 0,
  isStaticPreview = false,
  overrideEntryAnim?: AnimationType,
  overrideExitAnim?: AnimationType,
  unitIndex = 0,
  unitStaggerOverride = 0
): MotionSolve {
  if (isStaticPreview) return { ...IDENTITY_SOLVE };

  const entryAnim = (motion.independentLines && overrideEntryAnim) ? overrideEntryAnim : motion.entryAnimation;
  const exitAnim = (motion.independentLines && overrideExitAnim) ? overrideExitAnim : motion.exitAnimation;

  let effectiveUnitStagger = unitStaggerOverride;
  if (entryAnim === 'random-blur-focus' && unitStaggerOverride > 0) {
    // Deterministic organic scramble so letters focus in scattered After Effects order
    const hash = Math.sin((unitIndex + 1) * 12.9898 + (lineIndex + 1) * 78.233) * 43758.5453;
    const rand01 = hash - Math.floor(hash);
    const maxSpread = Math.max(10, Math.min(24, (motion.unitStaggerFrames || 2) * 8));
    effectiveUnitStagger = rand01 * maxSpread;
  }

  const lineStagger = motion.independentLines ? lineIndex * motion.lineStaggerFrames : 0;
  const localFrame = frame - lineStagger - effectiveUnitStagger;
  const total = Math.max(10, motion.totalFrames);
  const entryDur = Math.max(1, motion.entryFrames);
  const exitDur = Math.max(1, motion.exitFrames);
  const exitStart = Math.max(entryDur, total - exitDur);
  const ease = getEasingFn(motion.easing, motion.bezier);

  let result: MotionSolve = { ...IDENTITY_SOLVE };

  const continuousAnims: AnimationType[] = ['floating', 'breathing', 'heartbeat', 'wave', 'ripple', 'vibration', 'jitter', 'pendulum', 'beat-pop', 'beat-sync', 'wave-stretch', 'pulse-zoom'];

  if (localFrame < 0) {
    const part = solveAnimation(entryAnim, 0, frame, unitIndex, motion.intensity, motion.bounceStrength, ease, motion.motionBlur);
    result = { ...result, ...part };
    if (entryAnim !== 'none') result.opacity = 0;
  } else if (localFrame < entryDur || continuousAnims.includes(entryAnim)) {
    const t = clamp(localFrame / entryDur, 0, 1);
    const part = solveAnimation(entryAnim, t, frame, unitIndex, motion.intensity, motion.bounceStrength, ease, motion.motionBlur);
    result = { ...result, ...part };
  }

  if (frame > exitStart) {
    const t = clamp(1 - (frame - exitStart) / exitDur, 0, 1);
    const part = solveAnimation(exitAnim, t, frame, unitIndex, motion.intensity, motion.bounceStrength * 0.6, ease, motion.motionBlur);
    result = { ...result, ...part };
  }

  if (motion.shakeStrength > 0) {
    const amp = motion.shakeStrength * 0.08;
    result.tx += Math.sin(frame * 1.9 + lineIndex * 1.3) * amp;
    result.ty += Math.cos(frame * 2.4 + lineIndex * 0.9) * amp;
    result.rotate += Math.sin(frame * 1.5 + lineIndex) * amp * 0.14;
    if (motion.motionBlur > 0) {
      result.blurX = Math.max(result.blurX, Math.abs(Math.cos(frame * 1.9 + lineIndex * 1.3)) * motion.motionBlur * 0.25 * (motion.shakeStrength / 100));
    }
  }

  if (motion.keyframes.length > 0) {
    const kfScale = sampleKeyframeValue(motion.keyframes, 'scale', frame, motion.bezier, 1);
    const kfOpacity = sampleKeyframeValue(motion.keyframes, 'opacity', frame, motion.bezier, 1);
    const kfX = sampleKeyframeValue(motion.keyframes, 'x', frame, motion.bezier, 0);
    const kfY = sampleKeyframeValue(motion.keyframes, 'y', frame, motion.bezier, 0);
    const kfRot = sampleKeyframeValue(motion.keyframes, 'rotation', frame, motion.bezier, 0);
    const kfBlur = sampleKeyframeValue(motion.keyframes, 'blur', frame, motion.bezier, 0);
    const kfGlow = sampleKeyframeValue(motion.keyframes, 'glow', frame, motion.bezier, 1);
    result.scaleX *= kfScale;
    result.scaleY *= kfScale;
    result.opacity *= clamp(kfOpacity, 0, 1);
    result.tx += kfX;
    result.ty += kfY;
    result.rotate += kfRot;
    result.blur += Math.max(0, kfBlur);
    result.glowMult *= Math.max(0, kfGlow);
  }

  return result;
}

export function formatTimecode(frame: number, fps: number): string {
  const safeFps = Math.max(1, fps);
  const f = Math.max(0, Math.floor(frame));
  const frames = f % safeFps;
  const totalSec = Math.floor(f / safeFps);
  const secs = totalSec % 60;
  const mins = Math.floor(totalSec / 60) % 60;
  const hrs = Math.floor(totalSec / 3600);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}:${pad(frames)}`;
}
