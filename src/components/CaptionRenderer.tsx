import React, { useId } from 'react';
import type { CaptionLine, CaptionPreset, DecorationConfig, EditScope, StyleOverride, WordTimestamp } from '../types/caption';
import { buildFillCss, hexToRgba } from '../utils/color';
import { buildLiquidGlassContainerPlan } from '../utils/liquidGlass';
import { IDENTITY_SOLVE, solveMotionFrame } from '../utils/motion';

interface CaptionRendererProps {
  preset: CaptionPreset;
  frame?: number;
  scale?: number;
  isStaticPreview?: boolean;
  interactive?: boolean;
  selectedScope?: EditScope;
  selectedLineIndex?: number;
  selectedWordIndex?: number;
  selectedLetterKey?: string;
  wordTimings?: WordTimestamp[];
  clipStartSec?: number;
  onSelectLine?: (lineIdx: number) => void;
  onSelectWord?: (lineIdx: number, wordIdx: number) => void;
  onSelectLetter?: (lineIdx: number, letterKey: string) => void;
}

function DecorationSvg({ decoration }: { decoration: DecorationConfig }) {
  if (!decoration.enabled || decoration.shape === 'none') return null;

  const { shape, color, secondaryColor, size, offsetX, offsetY, thickness, opacity, ghostText } = decoration;
  const s = size / 100;
  const op = opacity / 100;

  if (shape === 'ghost-currency') {
    return (
      <div
        className="pointer-events-none select-none absolute inset-0 flex items-center justify-center"
        style={{
          transform: `translate(${offsetX}px, ${offsetY}px) scale(${s})`,
          opacity: op,
          zIndex: 0,
        }}
      >
        <span
          style={{
            fontFamily: '"Montserrat", sans-serif',
            fontWeight: 900,
            fontSize: '116px',
            letterSpacing: '-5px',
            color: 'transparent',
            WebkitTextStroke: `${Math.max(1.2, thickness)}px ${color}`,
            whiteSpace: 'nowrap',
            lineHeight: 1,
          }}
        >
          {ghostText || '$500'}
        </span>
      </div>
    );
  }

  return (
    <svg
      className="pointer-events-none overflow-visible absolute left-1/2 top-1/2"
      width={380 * s}
      height={120 * s}
      viewBox="0 0 380 120"
      style={{
        transform: `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px))`,
        opacity: op,
        zIndex: shape === 'frame-box' ? 0 : 3,
      }}
    >
      <defs>
        <linearGradient id={`dec-grad-${shape}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={color} stopOpacity="0" />
          <stop offset="50%" stopColor={color} stopOpacity="0.95" />
          <stop offset="100%" stopColor={secondaryColor || color} stopOpacity="0" />
        </linearGradient>
      </defs>

      {shape === 'underline' && (
        <line x1="56" y1="84" x2="324" y2="84" stroke={color} strokeWidth={Math.max(1.5, thickness)} strokeLinecap="round" />
      )}
      {shape === 'brush-underline' && (
        <path d="M40 86 C 120 76, 240 74, 340 82 C 285 88, 175 93, 55 95 Z" fill={color} opacity="0.88" />
      )}
      {shape === 'double-line' && (
        <g>
          <line x1="12" y1="62" x2="72" y2="62" stroke={`url(#dec-grad-${shape})`} strokeWidth={thickness} strokeLinecap="round" />
          <line x1="308" y1="62" x2="368" y2="62" stroke={`url(#dec-grad-${shape})`} strokeWidth={thickness} strokeLinecap="round" />
        </g>
      )}
      {shape === 'light-streak' && (
        <g>
          <rect x="28" y="82" width="324" height={Math.max(1.5, thickness * 0.7)} rx="2" fill={`url(#dec-grad-${shape})`} />
          <circle cx="240" cy="83" r={Math.max(2.2, thickness * 1.1)} fill="#FFFFFF" opacity="0.9" />
        </g>
      )}
      {shape === 'arc-flare' && (
        <g>
          <path d="M48 86 Q 190 108, 338 56" fill="none" stroke={color} strokeWidth={Math.max(1.5, thickness * 0.8)} strokeLinecap="round" />
          <circle cx="332" cy="58" r={thickness} fill="#FFFFFF" />
        </g>
      )}
      {shape === 'arrow-curve' && (
        <g>
          <path d="M72 90 Q 220 96, 316 40" fill="none" stroke={color} strokeWidth={thickness} strokeLinecap="round" />
          <path d="M298 38 L 320 38 L 314 58" fill="none" stroke={color} strokeWidth={thickness} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {shape === 'pulse-wave' && (
        <g>
          <path d="M8 62 L 32 62 L 42 42 L 54 82 L 64 56 L 74 62 L 86 62" fill="none" stroke={color} strokeWidth={thickness * 0.8} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M294 62 L 306 62 L 316 42 L 328 82 L 338 56 L 348 62 L 372 62" fill="none" stroke={secondaryColor || color} strokeWidth={thickness * 0.8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {shape === 'starburst' && (
        <g>
          <path d="M44 76 Q 190 106, 334 56" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          <g transform="translate(306, 66)">
            <path d="M0 -13 L 2 -2 L 13 0 L 2 2 L 0 13 L -2 2 L -13 0 L -2 -2 Z" fill="#FFFFFF" />
          </g>
        </g>
      )}
      {shape === 'frame-box' && (
        <rect x="20" y="16" width="340" height="88" rx="8" fill="none" stroke={color} strokeWidth={Math.max(1.2, thickness * 0.7)} opacity="0.7" />
      )}
    </svg>
  );
}

// Restrained, editorial-grade broadcast glow (zero heavy muddy neon shadow!)
function buildTextShadowStack(preset: CaptionPreset, line: CaptionLine, glowMult = 1, isThumb = false): string {
  const parts: string[] = [];
  const thumbScale = isThumb ? 0.52 : 1;

  const lineGlowStrength = line.glowStrength ?? preset.glow.radius;
  const hasShineBevel =
    preset.effects.some((e) => e.enabled && e.type === 'glossy') &&
    preset.effects.some((e) => e.enabled && e.type === 'bevel');

  if (preset.glow.enabled && preset.glow.outerGlow && preset.glow.intensity > 0 && lineGlowStrength > 0) {
    if (!hasShineBevel) {
      const gc = line.glowColor || preset.glow.color;
      const rawR = Math.min(24, lineGlowStrength);
      const radius = rawR * Math.max(0.15, preset.glow.intensity / 140) * glowMult * thumbScale;
      const op = (preset.glow.opacity / 100) * 0.52;

      if (radius > 0.8) {
        parts.push(`0 0 ${Math.max(2, Math.round(radius * 0.25))}px ${hexToRgba(gc, op * 90)}`);
        if (!isThumb) {
          parts.push(`0 0 ${Math.round(radius * 0.75)}px ${hexToRgba(gc, op * 42)}`);
        }
      }
    }
  }

  // Clean subtle 3D Extrusion
  const extFx = preset.effects.find((e) => e.enabled && e.type === 'extrusion3d');
  const extDepth = preset.threeD.enabled
    ? preset.threeD.extrusionDepth
    : extFx
    ? Math.round((extFx.intensity / 100) * 10)
    : 0;
  const extColor = preset.threeD.enabled ? preset.threeD.extrusionColor : extFx?.color || '#0F172A';

  if (extDepth > 0) {
    const rad = ((preset.threeD.lightDirection || 135) * Math.PI) / 180;
    const dx = Math.cos(rad);
    const dy = Math.sin(rad);
    const steps = Math.min(14, Math.round(extDepth));
    for (let i = 1; i <= steps; i++) {
      parts.push(`${(dx * i * 0.6).toFixed(1)}px ${(dy * i * 0.6).toFixed(1)}px 0px ${extColor}`);
    }
  }

  // Subtle Bevel / Emboss (skip flat drop-shadow bevel when true SVG 3D specular bevel is active)
  const bevelFx = preset.effects.find((e) => e.enabled && e.type === 'bevel');
  if (!hasShineBevel && (bevelFx || (preset.threeD.enabled && preset.threeD.bevelSize > 0))) {
    const bs = Math.max(0.7, Math.min(2, preset.threeD.bevelSize || (bevelFx?.size ?? 24) / 20));
    const bc = preset.threeD.bevelColor || bevelFx?.color || '#FFFFFF';
    parts.push(`-${bs * 0.5}px -${bs * 0.5}px ${bs * 0.5}px ${hexToRgba(bc, 42)}`);
    parts.push(`${bs * 0.5}px ${bs * 0.5}px ${bs * 0.7}px rgba(0,0,0,0.52)`);
  }

  // RGB Split chromatic aberration
  const rgbFx = preset.effects.find((e) => e.enabled && e.type === 'rgbSplit');
  if (rgbFx) {
    const off = Math.max(1.2, (rgbFx.intensity / 100) * 4.5) * thumbScale;
    parts.push(`${off.toFixed(1)}px 0 0 ${hexToRgba(rgbFx.color || '#FF2A85', rgbFx.opacity * 0.85)}`);
    parts.push(`-${off.toFixed(1)}px 0 0 ${hexToRgba('#00E5FF', rgbFx.opacity * 0.85)}`);
  }

  // Crisp subtle drop shadows for clean separation
  preset.shadows.forEach((s) => {
    if (!s.enabled || s.type === 'inner') return;
    parts.push(
      `${(s.offsetX * thumbScale).toFixed(1)}px ${(s.offsetY * thumbScale).toFixed(1)}px ${(s.blur * thumbScale * 0.55).toFixed(1)}px ${hexToRgba(s.color, Math.min(60, s.opacity))}`
    );
  });

  return parts.join(', ');
}

function getEffectiveFillStyle(
  fill: CaptionLine['fill'],
  effects: CaptionPreset['effects'],
  isOutlineOnly?: boolean,
  overrideStrokeColor?: string,
  overrideStrokeWidth?: number,
  isStaticPreview?: boolean,
  motionSpeed = 1,
  isLiquidGlassPill = false,
  isLiquidGlassType = false
): React.CSSProperties {
  if (isOutlineOnly) {
    return {
      color: 'transparent',
      WebkitTextStroke: `${overrideStrokeWidth || 2}px ${overrideStrokeColor || fill.solidColor || '#FFFFFF'}`,
    };
  }

  const hasChrome = effects.find((e) => e.enabled && e.type === 'chrome');
  const hasGold = effects.find((e) => e.enabled && e.type === 'gold');
  const hasSilver = effects.find((e) => e.enabled && e.type === 'silver');
  const hasGlass = effects.find((e) => e.enabled && e.type === 'glass');
  const hasGlossy = effects.find((e) => e.enabled && e.type === 'glossy');
  const hasBevel = effects.find((e) => e.enabled && e.type === 'bevel');
  const isTrueShineBevel = Boolean(hasGlossy && hasBevel);

  if (fill.mode === 'solid') {
    if (hasGold && fill.solidColor.toUpperCase() === '#FFFFFF') {
      return {
        backgroundImage: 'linear-gradient(180deg, #FFFBEB 0%, #F5D06F 42%, #B8860B 78%, #FDE68A 100%)',
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
      };
    }
    if (hasChrome && fill.solidColor.toUpperCase() === '#FFFFFF') {
      return {
        backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #94A3B8 46%, #334155 50%, #CBD5E1 56%, #FFFFFF 100%)',
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
      };
    }
    if (hasSilver && fill.solidColor.toUpperCase() === '#FFFFFF') {
      return {
        backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #CBD5E1 52%, #64748B 100%)',
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
      };
    }
    if (isLiquidGlassType) {
      // Pure translucent watery glass core — let the 3D Fresnel SVG bevel shader sculpt the luminous rim (no harsh flat stroke!)
      const glassCoreOpacity = Math.min(fill.opacity, 34);
      return {
        color: hexToRgba(fill.solidColor, glassCoreOpacity),
      };
    }
    if (hasGlass && !isLiquidGlassPill) {
      return {
        color: hexToRgba(fill.solidColor, Math.min(fill.opacity, 78)),
        WebkitTextStroke: overrideStrokeWidth && overrideStrokeWidth > 0
          ? `${overrideStrokeWidth}px ${hexToRgba(overrideStrokeColor || '#FFFFFF', 45)}`
          : undefined,
        paintOrder: 'stroke fill',
      };
    }
    if (hasGlossy && !isTrueShineBevel) {
      return {
        backgroundImage: `linear-gradient(180deg, #FFFFFF 0%, ${hexToRgba(fill.solidColor, fill.opacity)} 52%, ${hexToRgba(fill.solidColor, fill.opacity)} 100%)`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
      };
    }
    return {
      color: hexToRgba(fill.solidColor, fill.opacity),
    };
  }

  let bgImg = buildFillCss(fill);
  if (hasGlossy && !isTrueShineBevel && fill.mode === 'linear') {
    bgImg = `linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.65) 40%, rgba(255,255,255,0.08) 46%, transparent 52%), ${bgImg}`;
  }

  const isFlowing = !!fill.animated;
  const flowDur = Math.max(1.2, 4.0 / Math.max(0.25, (fill.flowSpeed || 1) * Math.max(0.25, motionSpeed)));

  return {
    backgroundImage: bgImg,
    backgroundSize: isFlowing ? '280% 280%' : `${fill.scale}% ${fill.scale}%`,
    backgroundPosition: isFlowing ? '0% 50%' : `${50 + fill.offsetX}% ${50 + fill.offsetY}%`,
    animation: isFlowing && !isStaticPreview ? `emp-gradient-flow ${flowDur.toFixed(2)}s ease-in-out infinite` : undefined,
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
  };
}

function applyTextCase(text: string, c: CaptionLine['textCase']): string {
  if (c === 'uppercase') return text.toUpperCase();
  if (c === 'lowercase') return text.toLowerCase();
  if (c === 'capitalize') return text.replace(/\b\w/g, (ch) => ch.toUpperCase());
  return text;
}

export const CaptionRenderer: React.FC<CaptionRendererProps> = ({
  preset,
  frame = 36,
  scale = 1,
  isStaticPreview = false,
  interactive = false,
  selectedScope = 'group',
  selectedLineIndex = 0,
  selectedWordIndex = 0,
  selectedLetterKey = '0:0',
  wordTimings,
  clipStartSec = 0,
  onSelectLine,
  onSelectWord,
  onSelectLetter,
}) => {
  const uid = useId().replace(/:/g, '');
  const activeEffects = preset.effects.filter((e) => e.enabled);
  const hasLightSweep = activeEffects.some((e) => e.type === 'lightSweep') || preset.glow.animation === 'slide-glow';
  const gradientShineFx = activeEffects.find((e) => e.type === 'gradientShine');
  const hasReflection = activeEffects.find((e) => e.type === 'reflection');
  const hasGlitch = activeEffects.find((e) => e.type === 'glitch');
  const hasDistortion = activeEffects.find((e) => e.type === 'distortion');
  const hasBlurFx = activeEffects.find((e) => e.type === 'blur');
  const hasShineBevel =
    activeEffects.some((e) => e.type === 'glossy') && activeEffects.some((e) => e.type === 'bevel');
  const bevelFxLayer = activeEffects.find((e) => e.type === 'bevel');
  const glossyFxLayer = activeEffects.find((e) => e.type === 'glossy');
  const glassFxLayer = activeEffects.find((e) => e.type === 'glass');
  const isLiquidGlassPill = Boolean(preset.background.enabled && glassFxLayer);
  const isLiquidGlassType = Boolean(!preset.background.enabled && glassFxLayer && (glassFxLayer.strength ?? 0) >= 80);

  const isThumb = scale < 0.6;
  const primaryStroke = preset.strokes.find((s) => s.enabled && s.width > 0);
  const granularity = preset.motion.granularity || 'line';
  const unitStagger = preset.motion.unitStaggerFrames ?? (granularity === 'letter' ? 1.8 : 4);

  const safeSpeed = Math.max(0.1, preset.motion.speed || 1);
  const glowAnimStyle: React.CSSProperties = {};
  if (!isStaticPreview && preset.glow.enabled) {
    if (preset.glow.animation === 'flicker') {
      glowAnimStyle.animation = `emp-neon-flicker ${(Math.max(1.0, 3.0 - preset.glow.neonFlicker / 45) / safeSpeed).toFixed(2)}s linear infinite`;
    } else if (preset.glow.animation === 'pulse') {
      glowAnimStyle.animation = `emp-glow-pulse ${(2.2 / safeSpeed).toFixed(2)}s ease-in-out infinite`;
    } else if (preset.glow.animation === 'breathe') {
      glowAnimStyle.animation = `emp-glow-breathe ${(3 / safeSpeed).toFixed(2)}s ease-in-out infinite`;
    }
  }

  const fxFilterParts: string[] = [];
  if (hasBlurFx) fxFilterParts.push(`blur(${((hasBlurFx.intensity / 100) * 3).toFixed(1)}px)`);

  const glassTintColor = glassFxLayer?.color || '#BAE6FD';
  const liquidGlassPlan = isLiquidGlassPill
    ? buildLiquidGlassContainerPlan(preset.background, glassTintColor, isThumb)
    : null;
  const bgStyle: React.CSSProperties = preset.background.enabled
    ? liquidGlassPlan
      ? liquidGlassPlan.outerStyle
      : {
          background: preset.background.useGradient
            ? `linear-gradient(${preset.background.gradientAngle}deg, ${hexToRgba(preset.background.color, preset.background.opacity)}, ${hexToRgba(preset.background.gradientColorEnd, preset.background.opacity)})`
            : hexToRgba(preset.background.color, preset.background.opacity),
          padding: `${preset.background.paddingY}px ${preset.background.paddingX}px`,
          borderRadius: `${preset.background.cornerRadius}px`,
          border:
            preset.background.borderThickness > 0
              ? `${preset.background.borderThickness}px solid ${preset.background.borderColor}`
              : 'none',
        }
    : { background: 'transparent', border: 'none' };

  const rotateX = preset.threeD.enabled ? preset.threeD.rotateX : 0;
  const rotateY = preset.threeD.enabled ? preset.threeD.rotateY : 0;
  const rotateZ = (preset.threeD.enabled ? preset.threeD.rotateZ : 0) + preset.transform.rotation;
  const totalScaleX = preset.transform.scaleX * (preset.transform.flipH ? -1 : 1);
  const totalScaleY = preset.transform.scaleY * (preset.transform.flipV ? -1 : 1);
  const needs3d = preset.threeD.enabled;

  const transX = isThumb ? 0 : preset.transform.x;
  const transY = isThumb ? 0 : preset.transform.y;

  const transformString = `${needs3d ? `perspective(${preset.threeD.perspective || 900}px) ` : ''}scale(${scale}) translate(${transX}px, ${transY}px) scale(${totalScaleX}, ${totalScaleY})${needs3d ? ` rotateX(${rotateX}deg) rotateY(${rotateY}deg)` : ''} rotate(${rotateZ}deg) skew(${preset.transform.skewX}deg, ${preset.transform.skewY}deg)`;

  const alignClass =
    preset.align === 'left' ? 'items-start text-left' : preset.align === 'right' ? 'items-end text-right' : 'items-center text-center';

  const captionMode = preset.motion.captionMode || 'full-sentence';
  const isChunkedMode = !isStaticPreview && (captionMode === 'single-word' || captionMode === 'multi-word');
  const chunkSize = captionMode === 'single-word' ? 1 : Math.max(2, Math.min(4, preset.motion.captionChunkSize || 2));

  // Build flat global word index map across all lines for sequential Single Word / Multiple Words mode
  const lineWordStarts: number[] = [];
  let totalGlobalWords = 0;
  for (const l of preset.lines) {
    lineWordStarts.push(totalGlobalWords);
    const wc = applyTextCase(l.text, l.textCase).split(/\s+/).filter(Boolean).length;
    totalGlobalWords += wc;
  }

  const totalChunks = Math.max(1, Math.ceil(Math.max(1, totalGlobalWords) / chunkSize));
  const chunkDuration = Math.max(10, (preset.motion.totalFrames || 90) / totalChunks);
  const activeChunkIdx = isChunkedMode
    ? Math.min(totalChunks - 1, Math.floor(Math.max(0, frame) / chunkDuration))
    : 0;
  const chunkStartWord = activeChunkIdx * chunkSize;
  const chunkEndWord = chunkStartWord + chunkSize;
  const chunkLocalFrame = isChunkedMode ? Math.max(0, frame - activeChunkIdx * chunkDuration) : frame;
  const chunkMotion = isChunkedMode
    ? {
        ...preset.motion,
        entryFrames: Math.min(preset.motion.entryFrames, Math.max(6, Math.round(chunkDuration * 0.42))),
        holdFrames: Math.max(4, Math.round(chunkDuration * 0.42)),
        exitFrames: Math.max(4, Math.round(chunkDuration * 0.16)),
        totalFrames: Math.max(12, Math.round(chunkDuration)),
        lineStaggerFrames: 0,
      }
    : preset.motion;

  // Build SVG directional blur filters when lines or words are moving horizontally or vertically
  const lineSolves = preset.lines.map((line, lineIdx) =>
    granularity === 'line'
      ? solveMotionFrame(chunkMotion, chunkLocalFrame, isChunkedMode ? 0 : lineIdx, isStaticPreview, line.entryAnimation, line.exitAnimation)
      : IDENTITY_SOLVE
  );
  const wordDirBlurs: Array<{ id: string; bx: number; by: number }> = [];
  const hasLineDirBlur = !isStaticPreview && lineSolves.some((ls) => ls.blurX > 0.35 || ls.blurY > 0.35);

  const renderLinesContent = (isMirror = false) => (
    <div
      className={`relative flex flex-col ${alignClass}`}
      style={{
        gap: `${preset.lineGap}px`,
        whiteSpace: preset.wrap ? 'normal' : 'nowrap',
        maxWidth: preset.transform.width > 0 ? `${preset.transform.width}px` : undefined,
        minHeight: preset.transform.height > 0 ? `${preset.transform.height}px` : undefined,
      }}
    >
      {preset.lines.map((line, lineIdx) => {
        const lineSolve = lineSolves[lineIdx];
        const lineFill = line.useGroupFill ? preset.fill : line.fill;
        const shadowStack = buildTextShadowStack(preset, line, isMirror ? 0.45 : lineSolve.glowMult, isThumb);
        const cased = applyTextCase(line.text, line.textCase);
        const words = cased.split(/\s+/).filter(Boolean);
        const lineStartGlobal = lineWordStarts[lineIdx] || 0;
        const hasChunkWord =
          !isChunkedMode ||
          words.some((_, wi) => {
            const g = lineStartGlobal + wi;
            return g >= chunkStartWord && g < chunkEndWord;
          });
        if (!hasChunkWord) return null;

        const maxVisible = lineSolve.charRatio >= 0.999 ? Infinity : Math.floor(cased.length * lineSolve.charRatio);
        const isLineSelected = !isMirror && interactive && selectedScope === 'line' && selectedLineIndex === lineIdx;

        const filterId = `mblur-${uid}-${lineIdx}`;
        const useDirBlur = !isMirror && !isStaticPreview && (lineSolve.blurX > 0.35 || lineSolve.blurY > 0.35);
        const lineFilter = useDirBlur
          ? `url(#${filterId})`
          : lineSolve.blur > 0.25
          ? `blur(${lineSolve.blur.toFixed(1)}px)`
          : undefined;

        let cursor = 0;
        let runningLetterIdx = 0;

        return (
          <div
            key={line.id}
            onClick={(e) => {
              if (!interactive || isMirror) return;
              e.stopPropagation();
              onSelectLine?.(lineIdx);
            }}
            className={`relative flex ${preset.wrap ? 'flex-wrap' : 'flex-nowrap'} items-baseline`}
            style={{
              justifyContent: isChunkedMode ? 'center' : line.align === 'left' ? 'flex-start' : line.align === 'right' ? 'flex-end' : 'center',
              fontSize: `${isChunkedMode && captionMode === 'single-word' ? Math.max(line.fontSize, 52) : line.fontSize}px`,
              lineHeight: line.lineHeight,
              letterSpacing: `${line.letterSpacing + (lineSolve.letterSpacingDelta || 0)}px`,
              columnGap: `${Math.max(0.22, 0.26 + line.wordSpacing * 0.02)}em`,
              transform: `translate(${(isChunkedMode ? 0 : line.offsetX) + lineSolve.tx}px, ${line.offsetY + lineSolve.ty}px) scale(${line.scale * lineSolve.scaleX}, ${line.scale * lineSolve.scaleY})${Math.abs(lineSolve.rotateX) > 0.2 || Math.abs(lineSolve.rotateY) > 0.2 ? ` perspective(800px) rotateX(${lineSolve.rotateX}deg) rotateY(${lineSolve.rotateY}deg)` : ''} rotate(${line.rotation + lineSolve.rotate}deg)${Math.abs(lineSolve.skewX) > 0.1 ? ` skewX(${lineSolve.skewX}deg)` : ''}`,
              opacity: isMirror ? 1 : lineSolve.opacity,
              filter: lineFilter,
              clipPath: !isMirror && !isStaticPreview ? lineSolve.clipPath : undefined,
              outline: isLineSelected ? '1px dashed rgba(59,130,246,0.9)' : undefined,
              outlineOffset: isLineSelected ? '4px' : undefined,
              cursor: interactive && !isMirror ? 'pointer' : undefined,
              zIndex: 2,
            }}
          >
            {words.map((word, wordIdx) => {
              const globalWordIdx = lineStartGlobal + wordIdx;
              const start = cursor;
              cursor += word.length + 1;
              if (isChunkedMode && (globalWordIdx < chunkStartWord || globalWordIdx >= chunkEndWord)) {
                return null;
              }
              const visibleWord =
                isChunkedMode && !line.entryAnimation?.startsWith('typewriter') && !preset.motion.entryAnimation.startsWith('typewriter')
                  ? word
                  : maxVisible === Infinity
                  ? word
                  : word.slice(0, Math.max(0, maxVisible - start));
              if (!visibleWord) return null;

              const wordOv: StyleOverride = line.wordOverrides?.[wordIdx] || {};
              const isWordSelected = !isMirror && interactive && selectedScope === 'word' && selectedLineIndex === lineIdx && selectedWordIndex === wordIdx;

              const isShineHeroLine = hasShineBevel && (line.glowStrength ?? 0) > 0;
              const chunkLocalWordIdx = isChunkedMode ? Math.max(0, globalWordIdx - chunkStartWord) : wordIdx;
              const effectiveWordDelay = isShineHeroLine ? 0 : chunkLocalWordIdx * unitStagger;
              const hasWordMotionOv = Boolean(wordOv.entryAnimation || wordOv.exitAnimation);
              const wordSolve =
                !isMirror && !isStaticPreview && (granularity === 'word' || hasWordMotionOv)
                  ? solveMotionFrame(
                      chunkMotion,
                      chunkLocalFrame,
                      isChunkedMode ? 0 : lineIdx,
                      false,
                      wordOv.entryAnimation || line.entryAnimation,
                      wordOv.exitAnimation || line.exitAnimation,
                      chunkLocalWordIdx,
                      effectiveWordDelay
                    )
                  : IDENTITY_SOLVE;

              const isKaraokeMode = captionMode === 'karaoke' && !isStaticPreview && !isMirror;
              let isKaraokeWordActive = wordSolve.karaokeActive;
              let isKaraokeWordSpoken = false;
              if (isKaraokeMode) {
                const fps = preset.motion.fps || 30;
                const absSec = clipStartSec + frame / fps;
                if (wordTimings && wordTimings.length > 0 && wordTimings[globalWordIdx]) {
                  const wt = wordTimings[globalWordIdx];
                  isKaraokeWordActive = absSec >= wt.startSec && absSec <= wt.endSec + 0.08;
                  isKaraokeWordSpoken = absSec > wt.endSec + 0.08;
                } else {
                  const progress = Math.max(0, Math.min(1, frame / Math.max(1, preset.motion.totalFrames || 90)));
                  const activePos = Math.floor(progress * Math.max(1, totalGlobalWords));
                  isKaraokeWordActive = globalWordIdx === activePos;
                  isKaraokeWordSpoken = globalWordIdx < activePos;
                }
              }

              const karaokeTint = isKaraokeWordActive
                ? preset.glow.color || '#FACC15'
                : wordSolve.karaokeActive
                ? preset.glow.color || '#38BDF8'
                : undefined;
              const effectiveWordFill = wordOv.fill ? { ...lineFill, ...wordOv.fill } : lineFill;
              const wordFillStyle =
                wordOv.fill
                  ? getEffectiveFillStyle(
                      effectiveWordFill,
                      activeEffects,
                      false,
                      wordOv.strokeColor || line.strokeColor || primaryStroke?.color,
                      wordOv.strokeWidth ?? line.strokeWidth ?? primaryStroke?.width,
                      isStaticPreview,
                      safeSpeed,
                      isLiquidGlassPill,
                      isLiquidGlassType
                    )
                  : wordOv.color || karaokeTint
                  ? { color: wordOv.color || karaokeTint, backgroundImage: 'none', WebkitTextFillColor: wordOv.color || karaokeTint }
                  : getEffectiveFillStyle(
                      lineFill,
                      activeEffects,
                      line.isOutlineOnly,
                      wordOv.strokeColor || line.strokeColor || primaryStroke?.color,
                      wordOv.strokeWidth ?? line.strokeWidth ?? primaryStroke?.width,
                      isStaticPreview,
                      safeSpeed,
                      isLiquidGlassPill,
                      isLiquidGlassType
                    );

              const strokeStyle: React.CSSProperties =
                primaryStroke && !line.isOutlineOnly
                  ? {
                      WebkitTextStroke: `${primaryStroke.width}px ${hexToRgba(primaryStroke.color, primaryStroke.opacity)}`,
                      paintOrder: primaryStroke.position === 'outside' ? 'stroke fill' : 'fill stroke',
                    }
                  : {};

              const hasLetterOverrides = Object.keys(line.letterOverrides || {}).some((k) => k.startsWith(`${wordIdx}:`));
              const splitLetters =
                hasLetterOverrides ||
                (!isMirror && !isStaticPreview && granularity === 'letter') ||
                (interactive && selectedScope === 'letter' && selectedLineIndex === lineIdx);

              const wordTransformParts: string[] = [];
              const tx = (wordOv.offsetX || 0) + wordSolve.tx;
              const ty = (wordOv.offsetY || 0) + wordSolve.ty + (isKaraokeWordActive ? -2 : 0);
              if (tx || ty) wordTransformParts.push(`translate(${tx}px, ${ty}px)`);
              if (Math.abs(wordSolve.rotateX) > 0.2 || Math.abs(wordSolve.rotateY) > 0.2) {
                wordTransformParts.push(`perspective(700px) rotateX(${wordSolve.rotateX}deg) rotateY(${wordSolve.rotateY}deg)`);
              }
              const sx = (wordOv.scale || 1) * wordSolve.scaleX * (isKaraokeWordActive ? 1.07 : 1);
              const sy = (wordOv.scale || 1) * wordSolve.scaleY * (isKaraokeWordActive ? 1.07 : 1);
              if (Math.abs(sx - 1) > 0.005 || Math.abs(sy - 1) > 0.005) wordTransformParts.push(`scale(${sx}, ${sy})`);
              const rot = (wordOv.rotation || 0) + wordSolve.rotate;
              if (Math.abs(rot) > 0.1) wordTransformParts.push(`rotate(${rot}deg)`);
              if (Math.abs(wordSolve.skewX) > 0.1) wordTransformParts.push(`skewX(${wordSolve.skewX}deg)`);

              const wordUseDirBlur = !isMirror && !isStaticPreview && (wordSolve.blurX > 0.35 || wordSolve.blurY > 0.35);
              const wordFilterId = `mblur-w-${uid}-${lineIdx}-${wordIdx}`;
              if (wordUseDirBlur) {
                wordDirBlurs.push({ id: wordFilterId, bx: wordSolve.blurX, by: wordSolve.blurY });
              }
              const wordBlur = Math.max(wordSolve.blur, Math.max(wordSolve.blurX, wordSolve.blurY) * 0.65);

              const wordStyle: React.CSSProperties = {
                fontFamily: wordOv.fontFamily || line.fontFamily,
                fontWeight: wordOv.bold ? 900 : wordOv.fontWeight || line.fontWeight,
                fontStyle: wordOv.italic !== undefined ? (wordOv.italic ? 'italic' : 'normal') : line.italic ? 'italic' : 'normal',
                textDecoration:
                  [wordOv.underline ?? line.underline ? 'underline' : '', wordOv.strikethrough ?? line.strikethrough ? 'line-through' : '']
                    .filter(Boolean)
                    .join(' ') || undefined,
                fontSize: wordOv.fontSizeScale ? `${line.fontSize * wordOv.fontSizeScale}px` : undefined,
                letterSpacing:
                  wordOv.letterSpacing !== undefined || wordSolve.letterSpacingDelta
                    ? `${(wordOv.letterSpacing ?? line.letterSpacing) + (wordSolve.letterSpacingDelta || 0)}px`
                    : undefined,
                opacity:
                  (wordOv.opacity !== undefined ? wordOv.opacity / 100 : 1) *
                  wordSolve.opacity *
                  (isKaraokeMode && !isKaraokeWordActive && !isKaraokeWordSpoken ? 0.62 : 1),
                transform: wordTransformParts.length ? wordTransformParts.join(' ') : undefined,
                filter: wordUseDirBlur
                  ? `url(#${wordFilterId})`
                  : wordBlur > 0.3
                  ? `blur(${Math.min(18, wordBlur).toFixed(1)}px)`
                  : undefined,
                clipPath: wordSolve.clipPath,
                display: 'inline-block',
                position: 'relative',
                cursor: interactive && !isMirror ? 'pointer' : undefined,
                outline: isWordSelected ? '1px dashed rgba(59,130,246,0.9)' : undefined,
                outlineOffset: isWordSelected ? '3px' : undefined,
              };

              const shineBevelFilterId = `shine-bevel-${uid}-${lineIdx}`;
              const liquidGlassFilterId = `liquid-glass-${uid}-${lineIdx}`;
              const applyShineBevelToWord = isShineHeroLine && !isMirror;
              const applyLiquidGlassToWord = isLiquidGlassType && !isMirror;
              const glyphSvgFilter = applyShineBevelToWord
                ? `url(#${shineBevelFilterId})`
                : applyLiquidGlassToWord
                ? `url(#${liquidGlassFilterId})`
                : undefined;

              if (!splitLetters) {
                return (
                  <span
                    key={wordIdx}
                    style={wordStyle}
                    onClick={(e) => {
                      if (!interactive || isMirror) return;
                      e.stopPropagation();
                      if (selectedScope === 'letter') onSelectLetter?.(lineIdx, `${wordIdx}:0`);
                      else if (selectedScope === 'word') onSelectWord?.(lineIdx, wordIdx);
                      else onSelectLine?.(lineIdx);
                    }}
                  >
                    {shadowStack && !applyShineBevelToWord && !applyLiquidGlassToWord && (
                      <span aria-hidden="true" className="pointer-events-none select-none absolute inset-0" style={{ color: 'transparent', textShadow: shadowStack, zIndex: 0 }}>
                        {visibleWord}
                      </span>
                    )}
                    <span
                      className="relative z-10 inline-block"
                      style={glyphSvgFilter ? { filter: glyphSvgFilter } : undefined}
                    >
                      <span className="inline-block" style={{ ...wordFillStyle, ...strokeStyle }}>
                        {visibleWord}
                      </span>
                    </span>
                    {gradientShineFx && !line.isOutlineOnly && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none select-none absolute inset-0 z-15 inline-block"
                        style={{
                          backgroundImage: `linear-gradient(${gradientShineFx.direction || 118}deg, transparent 22%, rgba(255,255,255,${(0.24 * (gradientShineFx.opacity / 100)).toFixed(2)}) 38%, rgba(255,255,255,${Math.min(0.96, 0.92 * (gradientShineFx.intensity / 85)).toFixed(2)}) 50%, rgba(255,255,255,${(0.24 * (gradientShineFx.opacity / 100)).toFixed(2)}) 62%, transparent 78%)`,
                          WebkitBackgroundClip: 'text',
                          backgroundClip: 'text',
                          color: 'transparent',
                          mixBlendMode: 'screen',
                        }}
                      >
                        {visibleWord}
                      </span>
                    )}
                    {hasLightSweep && !isStaticPreview && (
                      <span
                        aria-hidden="true"
                        className="emp-glyph-sweep pointer-events-none select-none absolute inset-0 z-20 inline-block"
                        style={{
                          backgroundImage:
                            'linear-gradient(115deg, transparent 18%, rgba(255,255,255,0.25) 36%, rgba(255,255,255,0.98) 50%, rgba(255,255,255,0.35) 64%, transparent 82%)',
                          backgroundSize: '260% 100%',
                          WebkitBackgroundClip: 'text',
                          backgroundClip: 'text',
                          color: 'transparent',
                          mixBlendMode: 'screen',
                          animationDuration: `${(2.0 / safeSpeed).toFixed(2)}s`,
                        }}
                      >
                        {visibleWord}
                      </span>
                    )}
                  </span>
                );
              }

              return (
                <span key={wordIdx} style={wordStyle}>
                  {visibleWord.split('').map((char, charIdx) => {
                    const globalCharIdx = runningLetterIdx++;
                    const lKey = `${wordIdx}:${charIdx}`;
                    const lOv: StyleOverride = line.letterOverrides?.[lKey] || {};
                    const isLetterSelected = !isMirror && interactive && selectedScope === 'letter' && selectedLineIndex === lineIdx && selectedLetterKey === lKey;

                    const letterSolve =
                      !isMirror && !isStaticPreview && granularity === 'letter'
                        ? solveMotionFrame(
                            chunkMotion,
                            chunkLocalFrame,
                            isChunkedMode ? 0 : lineIdx,
                            false,
                            line.entryAnimation,
                            line.exitAnimation,
                            globalCharIdx,
                            globalCharIdx * unitStagger
                          )
                        : IDENTITY_SOLVE;

                    const ltParts: string[] = [];
                    const ltx = (lOv.offsetX || 0) + letterSolve.tx;
                    const lty = (lOv.offsetY || 0) + letterSolve.ty;
                    if (ltx || lty) ltParts.push(`translate(${ltx}px, ${lty}px)`);
                    const lsx = (lOv.scale || 1) * letterSolve.scaleX;
                    const lsy = (lOv.scale || 1) * letterSolve.scaleY;
                    if (Math.abs(lsx - 1) > 0.005 || Math.abs(lsy - 1) > 0.005) ltParts.push(`scale(${lsx}, ${lsy})`);
                    const lrot = (lOv.rotation || 0) + letterSolve.rotate;
                    if (Math.abs(lrot) > 0.1) ltParts.push(`rotate(${lrot}deg)`);
                    if (Math.abs(letterSolve.skewX) > 0.1) ltParts.push(`skewX(${letterSolve.skewX}deg)`);
                    if (Math.abs(letterSolve.rotateX) > 0.2 || Math.abs(letterSolve.rotateY) > 0.2) {
                      ltParts.push(`perspective(600px) rotateX(${letterSolve.rotateX}deg) rotateY(${letterSolve.rotateY}deg)`);
                    }

                    const charFillStyle = lOv.fill
                      ? getEffectiveFillStyle(
                          { ...effectiveWordFill, ...lOv.fill },
                          activeEffects,
                          false,
                          lOv.strokeColor || line.strokeColor || primaryStroke?.color,
                          lOv.strokeWidth ?? line.strokeWidth ?? primaryStroke?.width,
                          isStaticPreview,
                          safeSpeed,
                          isLiquidGlassPill,
                          isLiquidGlassType
                        )
                      : lOv.color
                      ? { color: lOv.color, backgroundImage: 'none', WebkitTextFillColor: lOv.color }
                      : wordFillStyle;

                    const charBlur = Math.max(letterSolve.blur, Math.max(letterSolve.blurX, letterSolve.blurY) * 0.65);
                    const flashBoost = !isMirror && !isStaticPreview && letterSolve.glowMult > 1.05 ? letterSolve.glowMult - 1 : 0;
                    const flashColor = line.glowColor || preset.glow.color || '#FFFFFF';

                    const charGlowRadius = Math.max(4, Math.min(22, lOv.glowIntensity ?? 12));
                    const baseCharShadow = lOv.glowColor
                      ? [
                          `0 0 ${Math.round(charGlowRadius * 0.45)}px ${hexToRgba(lOv.glowColor, 85)}`,
                          `0 0 ${Math.round(charGlowRadius * 1.15)}px ${hexToRgba(lOv.glowColor, 55)}`,
                          shadowStack,
                        ]
                          .filter(Boolean)
                          .join(', ')
                      : shadowStack;
                    const charShadowStack =
                      flashBoost > 0.05
                        ? [
                            `0 0 ${Math.round(10 + flashBoost * 16)}px ${hexToRgba(flashColor, Math.min(95, 55 + flashBoost * 45))}`,
                            `0 0 ${Math.round(4 + flashBoost * 6)}px rgba(255,255,255,${Math.min(0.85, flashBoost * 0.7).toFixed(2)})`,
                            baseCharShadow,
                          ]
                            .filter(Boolean)
                            .join(', ')
                        : baseCharShadow;

                    const charFilterParts: string[] = [];
                    if (charBlur > 0.3) charFilterParts.push(`blur(${Math.min(18, charBlur).toFixed(1)}px)`);
                    if (flashBoost > 0.08) charFilterParts.push(`brightness(${(1 + flashBoost * 0.42).toFixed(2)})`);
                    const wordLen = visibleWord.length;

                    return (
                      <span
                        key={charIdx}
                        onClick={(e) => {
                          if (!interactive || isMirror) return;
                          e.stopPropagation();
                          onSelectLetter?.(lineIdx, lKey);
                        }}
                        className="relative inline-block"
                        style={{
                          fontFamily: lOv.fontFamily || undefined,
                          fontWeight: lOv.bold ? 900 : lOv.fontWeight || undefined,
                          fontStyle: lOv.italic !== undefined ? (lOv.italic ? 'italic' : 'normal') : undefined,
                          fontSize: lOv.fontSizeScale ? `${line.fontSize * lOv.fontSizeScale}px` : undefined,
                          opacity: (lOv.opacity !== undefined ? lOv.opacity / 100 : 1) * letterSolve.opacity,
                          transform: ltParts.length ? ltParts.join(' ') : undefined,
                          filter: charFilterParts.length ? charFilterParts.join(' ') : undefined,
                          clipPath: letterSolve.clipPath,
                          outline: isLetterSelected ? '1px solid #3B82F6' : undefined,
                          outlineOffset: isLetterSelected ? '2px' : undefined,
                          cursor: interactive && !isMirror ? 'pointer' : undefined,
                        }}
                      >
                        {charShadowStack && !applyShineBevelToWord && !applyLiquidGlassToWord && (
                          <span aria-hidden="true" className="pointer-events-none select-none absolute inset-0" style={{ color: 'transparent', textShadow: charShadowStack }}>
                            {char}
                          </span>
                        )}
                        <span
                          className="relative z-10 inline-block"
                          style={glyphSvgFilter ? { filter: glyphSvgFilter } : undefined}
                        >
                          <span className="inline-block" style={{ ...charFillStyle, ...strokeStyle }}>
                            {char}
                          </span>
                        </span>
                        {gradientShineFx && !line.isOutlineOnly && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none select-none absolute inset-0 z-15 inline-block"
                            style={{
                              backgroundImage: `linear-gradient(${gradientShineFx.direction || 118}deg, transparent 22%, rgba(255,255,255,${(0.24 * (gradientShineFx.opacity / 100)).toFixed(2)}) 38%, rgba(255,255,255,${Math.min(0.96, 0.92 * (gradientShineFx.intensity / 85)).toFixed(2)}) 50%, rgba(255,255,255,${(0.24 * (gradientShineFx.opacity / 100)).toFixed(2)}) 62%, transparent 78%)`,
                              backgroundSize: `${Math.max(100, wordLen * 100)}% 100%`,
                              backgroundPosition: `${wordLen > 1 ? (charIdx / (wordLen - 1)) * 100 : 50}% 50%`,
                              WebkitBackgroundClip: 'text',
                              backgroundClip: 'text',
                              color: 'transparent',
                              mixBlendMode: 'screen',
                            }}
                          >
                            {char}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </span>
              );
            })}
            {!isMirror &&
              !isStaticPreview &&
              (line.entryAnimation === 'typewriter-cursor' ||
                line.entryAnimation === 'typewriter-smooth' ||
                line.entryAnimation === 'typewriter-bold' ||
                preset.motion.entryAnimation === 'typewriter-cursor') &&
              lineSolve.opacity > 0.05 && (
                <span
                  aria-hidden="true"
                  className="emp-caret inline-block align-baseline shrink-0"
                  style={{
                    width: `${Math.max(2, Math.round(line.fontSize * 0.065))}px`,
                    height: `${Math.round(line.fontSize * 0.86)}px`,
                    backgroundColor: line.glowColor || preset.glow.color || '#38BDF8',
                    marginLeft: `${Math.max(2, Math.round(line.fontSize * 0.06))}px`,
                    borderRadius: '1px',
                    transform: 'translateY(8%)',
                    animationDuration: `${(0.85 / safeSpeed).toFixed(2)}s`,
                  }}
                />
              )}
          </div>
        );
      })}
    </div>
  );

  const linesNode = renderLinesContent(false);
  const mirrorNode = hasReflection ? renderLinesContent(true) : null;
  const hasDirBlur = hasLineDirBlur || wordDirBlurs.length > 0;
  const shineHeroLines = hasShineBevel
    ? preset.lines
        .map((line, idx) => ({ line, idx }))
        .filter(({ line }) => (line.glowStrength ?? 0) > 0)
    : [];
  const liquidGlassTypeLines = isLiquidGlassType
    ? preset.lines.map((line, idx) => ({ line, idx }))
    : [];
  const needsSvgDefs = hasDirBlur || shineHeroLines.length > 0 || liquidGlassTypeLines.length > 0;

  return (
    <div
      className="relative select-none flex items-center justify-center emp-crisp-text"
      style={{
        transform: transformString,
        transformOrigin: `${preset.transform.anchorX}% ${preset.transform.anchorY}%`,
        opacity: preset.transform.opacity / 100,
        filter: fxFilterParts.length > 0 ? fxFilterParts.join(' ') : undefined,
        transformStyle: needs3d ? 'preserve-3d' : undefined,
        background: 'transparent',
        ...glowAnimStyle,
      }}
    >
      {needsSvgDefs && (
        <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
          <defs>
            {lineSolves.map((ls, idx) =>
              ls.blurX > 0.35 || ls.blurY > 0.35 ? (
                <filter key={`l-${idx}`} id={`mblur-${uid}-${idx}`} x="-45%" y="-45%" width="190%" height="190%">
                  <feGaussianBlur
                    in="SourceGraphic"
                    stdDeviation={`${Math.min(16, ls.blurX).toFixed(2)} ${Math.min(16, ls.blurY).toFixed(2)}`}
                  />
                </filter>
              ) : null
            )}
            {wordDirBlurs.map((wb) => (
              <filter key={wb.id} id={wb.id} x="-45%" y="-45%" width="190%" height="190%">
                <feGaussianBlur
                  in="SourceGraphic"
                  stdDeviation={`${Math.min(16, wb.bx).toFixed(2)} ${Math.min(16, wb.by).toFixed(2)}`}
                />
              </filter>
            ))}
            {shineHeroLines.map(({ line, idx }) => {
              const gColor = line.glowColor || preset.glow.color || '#EC4899';
              const gRadius = Math.max(6, Math.min(28, line.glowStrength ?? preset.glow.radius ?? 20));
              const gIntensity = Math.max(0.25, Math.min(1.4, (preset.glow.intensity || 85) / 85));
              const bevelScale = Math.max(3.0, Math.min(6.4, (line.fontSize / 76) * 4.8));
              const bevelBlur = Math.max(1.4, Math.min(2.9, (line.fontSize / 84) * 2.25));
              const specWeight = Math.max(0.45, Math.min(1.25, ((glossyFxLayer?.intensity ?? 90) / 90) * 1.05));
              const azimuth = bevelFxLayer?.direction ?? 32;
              const innerGlowStd = Math.max(3.2, gRadius * 0.3);
              const outerGlowStd = Math.max(8, gRadius * 0.76);

              return (
                <filter
                  key={`sb-${idx}`}
                  id={`shine-bevel-${uid}-${idx}`}
                  x="-40%"
                  y="-40%"
                  width="180%"
                  height="180%"
                  colorInterpolationFilters="sRGB"
                >
                  <feGaussianBlur in="SourceAlpha" stdDeviation={bevelBlur.toFixed(2)} result="sbAlpha" />

                  <feSpecularLighting
                    in="sbAlpha"
                    surfaceScale={bevelScale.toFixed(2)}
                    specularConstant={(1.6 * specWeight).toFixed(2)}
                    specularExponent="34"
                    lightingColor="#FFFFFF"
                    result="sbSpec1"
                  >
                    <feDistantLight azimuth={azimuth} elevation="34" />
                  </feSpecularLighting>
                  <feComposite in="sbSpec1" in2="SourceAlpha" operator="in" result="sbRim1" />

                  {!isThumb && (
                    <>
                      <feSpecularLighting
                        in="sbAlpha"
                        surfaceScale={(bevelScale * 0.55).toFixed(2)}
                        specularConstant={(0.42 * specWeight).toFixed(2)}
                        specularExponent="28"
                        lightingColor="#FFFFFF"
                        result="sbSpec2"
                      >
                        <feDistantLight azimuth={(azimuth + 195) % 360} elevation="42" />
                      </feSpecularLighting>
                      <feComposite in="sbSpec2" in2="SourceAlpha" operator="in" result="sbRim2" />
                    </>
                  )}

                  <feComposite
                    in="SourceGraphic"
                    in2="sbRim1"
                    operator="arithmetic"
                    k1="0"
                    k2="1"
                    k3="0.88"
                    k4="0"
                    result="sbBevel1"
                  />
                  {!isThumb ? (
                    <feComposite
                      in="sbBevel1"
                      in2="sbRim2"
                      operator="arithmetic"
                      k1="0"
                      k2="1"
                      k3="0.22"
                      k4="0"
                      result="sbBeveled"
                    />
                  ) : (
                    <feOffset in="sbBevel1" dx="0" dy="0" result="sbBeveled" />
                  )}

                  <feGaussianBlur in="SourceAlpha" stdDeviation={(innerGlowStd * 0.65).toFixed(1)} result="sbDarkBlur" />
                  <feOffset in="sbDarkBlur" dx="0" dy="2.5" result="sbDarkOff" />
                  <feFlood floodColor="#000000" floodOpacity="0.42" result="sbDarkFlood" />
                  <feComposite in="sbDarkFlood" in2="sbDarkOff" operator="in" result="sbDark" />

                  <feGaussianBlur in="SourceAlpha" stdDeviation={innerGlowStd.toFixed(1)} result="sbGlowB1" />
                  <feFlood
                    floodColor={gColor}
                    floodOpacity={Math.min(0.88, 0.64 * gIntensity).toFixed(2)}
                    result="sbGlowF1"
                  />
                  <feComposite in="sbGlowF1" in2="sbGlowB1" operator="in" result="sbGlow1" />

                  {!isThumb && (
                    <>
                      <feGaussianBlur in="SourceAlpha" stdDeviation={outerGlowStd.toFixed(1)} result="sbGlowB2" />
                      <feFlood
                        floodColor={gColor}
                        floodOpacity={Math.min(0.55, 0.38 * gIntensity).toFixed(2)}
                        result="sbGlowF2"
                      />
                      <feComposite in="sbGlowF2" in2="sbGlowB2" operator="in" result="sbGlow2" />
                    </>
                  )}

                  <feMerge>
                    <feMergeNode in="sbDark" />
                    {!isThumb && <feMergeNode in="sbGlow2" />}
                    <feMergeNode in="sbGlow1" />
                    <feMergeNode in="sbBeveled" />
                  </feMerge>
                </filter>
              );
            })}
            {liquidGlassTypeLines.map(({ line, idx }) => {
              const tintColor = glassFxLayer?.color || line.glowColor || '#E0F2FE';
              // Scale bevel softness smoothly to font size and thumbnail scale
              const s = isThumb ? 0.56 : Math.max(0.75, Math.min(1.45, line.fontSize / 84));
              const bevelOff = (1.85 * s).toFixed(2);
              const oppOff = (1.45 * s).toFixed(2);
              const bevelBlur = (1.35 * s).toFixed(2);
              const rimErode = Math.max(0.95, 2.15 * s).toFixed(2);
              const rimBlur = (1.25 * s).toFixed(2);
              const dropBlur = (3.8 * s).toFixed(2);
              const dropDx = (2.1 * s).toFixed(2);
              const dropDy = (4.4 * s).toFixed(2);

              return (
                <filter
                  key={`lg-${idx}`}
                  id={`liquid-glass-${uid}-${idx}`}
                  x="-35%"
                  y="-35%"
                  width="170%"
                  height="170%"
                  colorInterpolationFilters="sRGB"
                >
                  {/* 0. Normalize translucent text alpha to a clean 1.0 glyph silhouette */}
                  <feComponentTransfer in="SourceAlpha" result="lgSolid">
                    <feFuncA type="linear" slope="14" intercept="0" />
                  </feComponentTransfer>

                  {/* 1. Soft top-left pearlescent frosted glass edge highlight (exact 9:41 calm upper-left light catch) */}
                  <feOffset in="lgSolid" dx={bevelOff} dy={bevelOff} result="lgShiftTL" />
                  <feGaussianBlur in="lgShiftTL" stdDeviation={bevelBlur} result="lgBlurTL" />
                  <feComposite in="lgSolid" in2="lgBlurTL" operator="out" result="lgMaskTL" />
                  <feFlood floodColor="#FFFFFF" floodOpacity="0.68" result="lgColorTL" />
                  <feComposite in="lgColorTL" in2="lgMaskTL" operator="in" result="lgBevelTL" />

                  {/* 2. Soft bottom-right caustic edge rebound (calm lower-curve bounce light like 9:41) */}
                  <feOffset in="lgSolid" dx={`-${oppOff}`} dy={`-${oppOff}`} result="lgShiftBR" />
                  <feGaussianBlur in="lgShiftBR" stdDeviation={(1.5 * s).toFixed(2)} result="lgBlurBR" />
                  <feComposite in="lgSolid" in2="lgBlurBR" operator="out" result="lgMaskBR" />
                  <feFlood floodColor={tintColor} floodOpacity="0.38" result="lgColorBR" />
                  <feComposite in="lgColorBR" in2="lgMaskBR" operator="in" result="lgBevelBR" />

                  {/* 3. Subtle silky frosted inner edge thickness (smooth continuous glass curve, zero harsh outline) */}
                  <feMorphology in="lgSolid" operator="erode" radius={rimErode} result="lgInnerCore" />
                  <feComposite in="lgSolid" in2="lgInnerCore" operator="out" result="lgRimBand" />
                  <feGaussianBlur in="lgRimBand" stdDeviation={rimBlur} result="lgRimSoft" />
                  <feComposite in="lgRimSoft" in2="lgSolid" operator="in" result="lgRimClipped" />
                  <feFlood floodColor="#FFFFFF" floodOpacity="0.28" result="lgRimWhite" />
                  <feComposite in="lgRimWhite" in2="lgRimClipped" operator="in" result="lgSoftRim" />

                  {/* 4. Whisper-soft inner glass depth shading (gives physical 3D glass thickness on bottom-right edge) */}
                  <feOffset in="lgSolid" dx={`-${(1.1 * s).toFixed(2)}`} dy={`-${(1.3 * s).toFixed(2)}`} result="lgInShShift" />
                  <feGaussianBlur in="lgInShShift" stdDeviation={(2.5 * s).toFixed(2)} result="lgInShBlur" />
                  <feComposite in="lgSolid" in2="lgInShBlur" operator="out" result="lgInShMask" />
                  <feFlood floodColor="#0A245E" floodOpacity="0.16" result="lgInShColor" />
                  <feComposite in="lgInShColor" in2="lgInShMask" operator="in" result="lgInnerShadow" />

                  {/* 5. Calm matte atmospheric drop shadow (floats gently over the background like 9:41) */}
                  <feGaussianBlur in="lgSolid" stdDeviation={dropBlur} result="lgDropBlur" />
                  <feOffset in="lgDropBlur" dx={dropDx} dy={dropDy} result="lgDropOff" />
                  <feFlood floodColor="#071B4A" floodOpacity="0.30" result="lgDropColor" />
                  <feComposite in="lgDropColor" in2="lgDropOff" operator="in" result="lgDropShadow" />

                  {/* Clean, calm, pure Apple 9:41 Liquid Glass composition — zero harsh rims or chrome glare */}
                  <feMerge>
                    <feMergeNode in="lgDropShadow" />
                    <feMergeNode in="SourceGraphic" />
                    <feMergeNode in="lgInnerShadow" />
                    <feMergeNode in="lgSoftRim" />
                    <feMergeNode in="lgBevelBR" />
                    <feMergeNode in="lgBevelTL" />
                  </feMerge>
                </filter>
              );
            })}
          </defs>
        </svg>
      )}

      <div
        className="relative overflow-visible"
        style={{
          ...bgStyle,
          animation:
            !isStaticPreview && hasGlitch
              ? `emp-glitch-shift ${(Math.max(0.6, 2.2 / hasGlitch.keyframeSpeed) / safeSpeed).toFixed(2)}s steps(2, end) infinite`
              : !isStaticPreview && hasDistortion
              ? `emp-wave-distort ${(Math.max(1.2, 2.8 / hasDistortion.keyframeSpeed) / safeSpeed).toFixed(2)}s ease-in-out infinite`
              : undefined,
        }}
      >
        {/* Recessed stacked notification card depth lip (iOS 26 Notification Centre signature) */}
        {liquidGlassPlan?.hasStackedDepthLip && (
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute left-4 right-4"
            style={{
              bottom: isThumb ? '-6px' : '-9px',
              height: isThumb ? '12px' : '18px',
              borderRadius: '0 0 24px 24px',
              background: liquidGlassPlan.isDarkMaterial
                ? 'rgba(15, 23, 42, 0.34)'
                : 'rgba(255, 255, 255, 0.14)',
              borderLeft: '1px solid rgba(255,255,255,0.34)',
              borderRight: '1px solid rgba(255,255,255,0.34)',
              borderBottom: '1px solid rgba(255,255,255,0.44)',
              backdropFilter: `blur(${isThumb ? 6 : 12}px)`,
              WebkitBackdropFilter: `blur(${isThumb ? 6 : 12}px)`,
              zIndex: -1,
            }}
          />
        )}

        {liquidGlassPlan && (
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 overflow-hidden"
            style={{
              borderRadius: liquidGlassPlan.borderRadiusCss,
              clipPath: liquidGlassPlan.clipPathCss,
              zIndex: 1,
            }}
          >
            {/* Curved top specular meniscus gloss */}
            <div
              className="absolute inset-x-0 top-0"
              style={{
                height: liquidGlassPlan.isConvexDome ? '56%' : '46%',
                background: liquidGlassPlan.isConvexDome
                  ? 'radial-gradient(ellipse 72% 54% at 42% 16%, rgba(255,255,255,0.52) 0%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0) 100%)'
                  : 'linear-gradient(180deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.08) 46%, rgba(255,255,255,0) 100%)',
              }}
            />

            {/* Delicate crystalline refractive caustic streaks inside Readability Pill & Crystal Facet */}
            {liquidGlassPlan.hasCrystallineStreaks && (
              <svg
                className="absolute inset-0 w-full h-full opacity-55"
                viewBox="0 0 400 120"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id={`lg-streak-a-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
                    <stop offset="50%" stopColor="#E0F2FE" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id={`lg-streak-b-${uid}`} x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                    <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.58" />
                  </linearGradient>
                </defs>
                <path
                  d="M28 0 L96 120 M52 0 L12 88 M118 0 L164 120 M242 0 L194 120 M292 0 L348 120"
                  stroke={`url(#lg-streak-a-${uid})`}
                  strokeWidth="1.2"
                  fill="none"
                />
                <path
                  d="M0 32 L145 120 M215 0 L398 92"
                  stroke={`url(#lg-streak-b-${uid})`}
                  strokeWidth="0.9"
                  fill="none"
                />
              </svg>
            )}

            {/* Concentric optical refraction inner ring (iOS 26 Control Orb / Squircle / Liquid Lens) */}
            {liquidGlassPlan.hasDoubleWallRim && (
              <div
                className="absolute"
                style={{
                  inset: isThumb ? '2.5px' : '4px',
                  borderRadius:
                    liquidGlassPlan.shape === 'orb'
                      ? '9999px'
                      : liquidGlassPlan.shape === 'droplet'
                        ? '47% 53% 45% 55% / 55% 45% 55% 45%'
                        : `${Math.max(18, (preset.background.cornerRadius || 34) - 4)}px`,
                  border: `1px solid rgba(255,255,255,${(0.28 * liquidGlassPlan.refractionStrength).toFixed(2)})`,
                  boxShadow: [
                    `inset 0 1.5px 3px rgba(255,255,255,${(0.46 * liquidGlassPlan.refractionStrength).toFixed(2)})`,
                    `inset 0 -2px 4px rgba(255,255,255,${(0.32 * liquidGlassPlan.refractionStrength).toFixed(2)})`,
                  ].join(', '),
                }}
              />
            )}

            {/* Directional 135° Apple iOS 26 corner specular catchlight wash (bright top-left & bottom-right arc) */}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(135deg, rgba(255,255,255,0.34) 0%, transparent 24%, transparent 74%, ${hexToRgba(liquidGlassPlan.causticA, 18)} 90%, rgba(255,255,255,0.38) 100%)`,
              }}
            />

            {/* Floating iOS 26 Glass Dock nested inner translucent capsule */}
            {liquidGlassPlan.hasInnerDockPill && (
              <div
                className="absolute"
                style={{
                  inset: isThumb ? '4px 12px' : '5px 16px',
                  borderRadius: '9999px',
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 100%)',
                  border: '1px solid rgba(255,255,255,0.44)',
                  boxShadow:
                    'inset 0 1px 1.5px rgba(255,255,255,0.78), 0 2px 8px rgba(4,18,48,0.16)',
                }}
              />
            )}

            {/* iOS 26 "While in Work Focus" circular frosted glass icon orb badge on the left */}
            {liquidGlassPlan.hasSplitLensAccent && (
              <div
                className="absolute top-1/2 -translate-y-1/2 flex items-center justify-center"
                style={{
                  left: isThumb ? '11px' : '16px',
                  width: isThumb ? '34px' : '52px',
                  height: isThumb ? '34px' : '52px',
                  borderRadius: '9999px',
                  background: `radial-gradient(circle at 34% 28%, rgba(255,255,255,0.48) 0%, ${hexToRgba(liquidGlassPlan.causticA, 34)} 58%, rgba(255,255,255,0.16) 100%)`,
                  border: '1px solid rgba(255,255,255,0.68)',
                  boxShadow:
                    'inset 0 1.5px 2px rgba(255,255,255,0.88), inset 0 -1.5px 2px rgba(255,255,255,0.36), 0 4px 12px rgba(4,18,48,0.20)',
                }}
              >
                <div
                  style={{
                    width: isThumb ? '13px' : '19px',
                    height: isThumb ? '18px' : '26px',
                    borderRadius: '4px',
                    border: '1.5px solid rgba(255,255,255,0.92)',
                    background: 'rgba(255,255,255,0.22)',
                  }}
                />
              </div>
            )}

            {/* Cut-crystal chamfered prism inner bevel lines */}
            {liquidGlassPlan.isChamfered && (
              <div
                className="absolute inset-[3px]"
                style={{
                  clipPath: liquidGlassPlan.clipPathCss,
                  border: '1px solid rgba(255,255,255,0.42)',
                  background:
                    'linear-gradient(128deg, rgba(255,255,255,0.26) 0%, transparent 32%, transparent 68%, rgba(255,255,255,0.24) 100%)',
                }}
              />
            )}

            {/* Bottom razor pearlescent glass caustic light edge */}
            <div
              className="absolute inset-x-5 bottom-0"
              style={{
                height: '1.25px',
                background: `linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.64) 24%, rgba(255,255,255,0.92) 50%, ${hexToRgba(liquidGlassPlan.causticA, 58)} 76%, transparent 100%)`,
              }}
            />
          </div>
        )}
        <DecorationSvg decoration={preset.decoration} />
        <div
          className="relative z-10"
          style={
            liquidGlassPlan
              ? {
                  ...liquidGlassPlan.innerContentStyle,
                  ...(liquidGlassPlan.hasSplitLensAccent
                    ? { paddingLeft: isThumb ? '42px' : '64px' }
                    : {}),
                }
              : undefined
          }
        >
          {linesNode}
        </div>

        {hasReflection && (
          <div
            aria-hidden="true"
            className="pointer-events-none relative mt-1"
            style={{
              transform: 'scaleY(-0.5)',
              transformOrigin: 'top center',
              opacity: (hasReflection.intensity / 100) * 0.35,
              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 92%)',
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 92%)',
              filter: 'blur(0.7px)',
            }}
          >
            {mirrorNode}
          </div>
        )}
      </div>
    </div>
  );
};
