import type { CaptionPreset } from '../types/caption';
import { buildFillCss, hexToRgba } from './color';
import { solveMotionFrame } from './motion';

export function generatePresetCss(preset: CaptionPreset): string {
  const shadows: string[] = [];
  if (preset.glow.enabled && preset.glow.outerGlow) {
    const r = preset.glow.radius;
    const inten = preset.glow.intensity / 100;
    const c1 = hexToRgba(preset.glow.color, preset.glow.opacity * Math.min(1, inten));
    const c2 = hexToRgba(preset.glow.secondaryColor || preset.glow.color, preset.glow.opacity * 0.7 * Math.min(1, inten));
    shadows.push(`0 0 ${Math.round(r * 0.25)}px ${c1}`);
    shadows.push(`0 0 ${Math.round(r * 0.6)}px ${c2}`);
  }
  preset.shadows.forEach((s) => {
    if (!s.enabled || s.type === 'inner') return;
    shadows.push(`${s.offsetX}px ${s.offsetY}px ${s.blur}px ${hexToRgba(s.color, s.opacity)}`);
  });

  const fillCss = buildFillCss(preset.fill);
  const primaryStroke = preset.strokes.find((s) => s.enabled);

  return `/* Everest Motion Pro — ${preset.name} */
.caption-everest-${preset.id.replace(/[^a-z0-9]/gi, '-').toLowerCase()} {
  display: inline-flex;
  flex-direction: column;
  align-items: ${preset.align === 'left' ? 'flex-start' : preset.align === 'right' ? 'flex-end' : 'center'};
  gap: ${preset.lineGap}px;
  transform: translate(${preset.transform.x}px, ${preset.transform.y}px)
    scale(${preset.transform.scaleX * (preset.transform.flipH ? -1 : 1)}, ${preset.transform.scaleY * (preset.transform.flipV ? -1 : 1)})
    rotate(${preset.transform.rotation}deg)
    skew(${preset.transform.skewX}deg, ${preset.transform.skewY}deg);
  opacity: ${(preset.transform.opacity / 100).toFixed(2)};
}
.caption-everest-primary-line {
  background: ${fillCss};
  -webkit-background-clip: text;
  background-clip: text;
  color: ${preset.fill.mode === 'solid' ? preset.fill.solidColor : 'transparent'};
  ${primaryStroke ? `-webkit-text-stroke: ${primaryStroke.width}px ${hexToRgba(primaryStroke.color, primaryStroke.opacity)};` : ''}
  ${shadows.length ? `text-shadow: ${shadows.join(', ')};` : ''}
}`;
}

export function downloadTextFile(filename: string, content: string, mime = 'application/json'): void {
  const blob = new Blob([content], { type: mime });
  downloadBlob(filename, blob);
}

export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export type ExportResolution = '1080p' | '4k' | '8k';

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function renderCaptionFrameToCanvas(
  ctx: CanvasRenderingContext2D,
  preset: CaptionPreset,
  width: number,
  height: number,
  mult: number,
  transparent: boolean,
  frame: number | null = null
): void {
  ctx.clearRect(0, 0, width, height);

  if (!transparent) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);
  }

  const isLiquidGlass =
    preset.category === 'Liquid Glass' ||
    preset.effects.some((e) => e.enabled && e.type === 'glass') ||
    Boolean(preset.background.glassMaterial);

  const isStatic = frame === null;
  const activeFrame = frame ?? Math.round((preset.motion.totalFrames || 90) * 0.45);
  const groupMotion = solveMotionFrame(preset.motion, activeFrame, 0, isStatic);

  ctx.save();
  ctx.translate(
    width / 2 + (preset.transform.x + (isStatic ? 0 : groupMotion.tx)) * 1.5 * mult,
    height / 2 + (preset.transform.y + (isStatic ? 0 : groupMotion.ty)) * 1.5 * mult
  );
  ctx.rotate(((preset.transform.rotation + (isStatic ? 0 : groupMotion.rotate)) * Math.PI) / 180);
  ctx.scale(
    preset.transform.scaleX * (preset.transform.flipH ? -1 : 1) * (isStatic ? 1 : groupMotion.scaleX) * 1.65 * mult,
    preset.transform.scaleY * (preset.transform.flipV ? -1 : 1) * (isStatic ? 1 : groupMotion.scaleY) * 1.65 * mult
  );
  ctx.globalAlpha = Math.max(0, Math.min(1, (preset.transform.opacity / 100) * (isStatic ? 1 : groupMotion.opacity)));

  const totalHeight =
    preset.lines.reduce((acc, l) => acc + l.fontSize * l.lineHeight, 0) +
    Math.max(0, preset.lines.length - 1) * preset.lineGap;

  // Measure maximum line width for glass/background container plates
  let maxLineW = 0;
  preset.lines.forEach((line) => {
    const cleanFamily = line.fontFamily.replace(/"/g, '').split(',')[0];
    ctx.font = `${line.italic ? 'italic ' : ''}${line.fontWeight} ${line.fontSize}px "${cleanFamily}", sans-serif`;
    const m = ctx.measureText(line.text);
    maxLineW = Math.max(maxLineW, m.width);
  });

  // Optional Liquid Glass / Background Container Plate
  if (preset.background.enabled) {
    const padX = preset.background.paddingX || 32;
    const padY = preset.background.paddingY || 18;
    let boxW = maxLineW + padX * 2;
    let boxH = totalHeight + padY * 2;
    if (preset.background.glassShape === 'orb') {
      const d = Math.max(boxW, boxH, 140);
      boxW = d;
      boxH = d;
    }
    const radius =
      preset.background.glassShape === 'capsule' || preset.background.glassShape === 'orb'
        ? boxH / 2
        : preset.background.cornerRadius || 24;

    ctx.save();
    ctx.shadowColor = 'rgba(7, 27, 74, 0.34)';
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 10;
    ctx.shadowBlur = 24;

    drawRoundedRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, radius);
    const bgGrad = ctx.createLinearGradient(-boxW / 2, -boxH / 2, boxW / 2, boxH / 2);
    const baseOpacity = Math.max(16, Math.min(82, preset.background.opacity || 28));
    bgGrad.addColorStop(0, hexToRgba(preset.background.color || '#FFFFFF', baseOpacity));
    bgGrad.addColorStop(
      1,
      hexToRgba(preset.background.gradientColorEnd || preset.background.color || '#B8E0FF', baseOpacity * 0.72)
    );
    ctx.fillStyle = bgGrad;
    ctx.fill();
    ctx.restore();

    // Soft glass edge highlight
    ctx.save();
    drawRoundedRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, radius);
    ctx.lineWidth = Math.max(1, preset.background.borderThickness || 1.25);
    ctx.strokeStyle = hexToRgba(preset.background.borderColor || '#FFFFFF', 46);
    ctx.stroke();
    ctx.restore();
  }

  let y = -totalHeight / 2;

  preset.lines.forEach((line, idx) => {
    const lineMotion = isStatic
      ? groupMotion
      : solveMotionFrame(
          preset.motion,
          activeFrame,
          idx,
          false,
          line.entryAnimation,
          line.exitAnimation
        );

    const cleanFamily = line.fontFamily.replace(/"/g, '').split(',')[0];
    ctx.save();
    ctx.font = `${line.italic ? 'italic ' : ''}${line.fontWeight} ${line.fontSize}px "${cleanFamily}", sans-serif`;
    ctx.textAlign = line.align === 'left' ? 'left' : line.align === 'right' ? 'right' : 'center';
    ctx.textBaseline = 'middle';

    const rawText =
      line.textCase === 'uppercase'
        ? line.text.toUpperCase()
        : line.textCase === 'lowercase'
        ? line.text.toLowerCase()
        : line.textCase === 'capitalize'
        ? line.text.replace(/\b\w/g, (ch) => ch.toUpperCase())
        : line.text;

    const charCount = Math.max(0, Math.round(rawText.length * (lineMotion.charRatio ?? 1)));
    const text = isStatic ? rawText : rawText.slice(0, charCount);

    const lineY = y + (line.fontSize * line.lineHeight) / 2 + line.offsetY;
    const lineX = line.offsetX;

    if (!isStatic) {
      const blurPx = Math.min(18, (lineMotion.blur || 0) + (lineMotion.blurX || 0) * 0.5 + (lineMotion.blurY || 0) * 0.5);
      if (blurPx > 0.25) {
        ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
      }
      if (preset.motion.independentLines) {
        ctx.globalAlpha *= Math.max(0, Math.min(1, lineMotion.opacity));
      }
    }

    // Outer Glow (disabled on calm 9:41 Liquid Glass letters)
    if (preset.glow.enabled && preset.glow.outerGlow && !isLiquidGlass) {
      ctx.save();
      ctx.shadowColor = hexToRgba(line.glowColor || preset.glow.color, preset.glow.opacity * 0.55);
      ctx.shadowBlur = Math.min(22, Math.max(4, preset.glow.radius * (preset.glow.intensity / 130)));
      ctx.fillStyle = line.fill.solidColor;
      ctx.fillText(text, lineX, lineY);
      ctx.restore();
    }

    // Drop Shadows
    preset.shadows.forEach((s) => {
      if (!s.enabled || s.type === 'inner') return;
      ctx.save();
      ctx.shadowColor = hexToRgba(s.color, s.opacity);
      ctx.shadowOffsetX = s.offsetX;
      ctx.shadowOffsetY = s.offsetY;
      ctx.shadowBlur = s.blur;
      ctx.fillStyle = 'rgba(0,0,0,0.01)';
      ctx.fillText(text, lineX, lineY);
      ctx.restore();
    });

    // Strokes
    preset.strokes.forEach((st) => {
      if (!st.enabled || st.width <= 0) return;
      ctx.save();
      ctx.lineWidth = st.width * 2;
      ctx.lineJoin = st.join;
      ctx.strokeStyle = hexToRgba(st.color, st.opacity);
      ctx.strokeText(text, lineX, lineY);
      ctx.restore();
    });

    // Fill (including calm 9:41 frosted glass top-left highlight bevel for Liquid Glass)
    const f = line.useGroupFill ? preset.fill : line.fill;
    if (f.mode === 'solid' || f.stops.length < 2) {
      ctx.fillStyle = hexToRgba(f.solidColor, f.opacity);
    } else {
      const grad = ctx.createLinearGradient(-220, lineY - line.fontSize / 2, 220, lineY + line.fontSize / 2);
      const sorted = [...f.stops].sort((a, b) => a.position - b.position);
      sorted.forEach((stop) => {
        grad.addColorStop(stop.position / 100, hexToRgba(stop.color, stop.opacity * (f.opacity / 100)));
      });
      ctx.fillStyle = grad;
    }

    if (line.isOutlineOnly) {
      ctx.lineWidth = Math.max(1.5, line.strokeWidth || 2);
      ctx.strokeStyle = line.strokeColor || f.solidColor;
      ctx.strokeText(text, lineX, lineY);
    } else {
      ctx.fillText(text, lineX, lineY);
      if (isLiquidGlass) {
        // Calm 9:41 Apple frosted water-glass soft top-left bevel sheen
        ctx.save();
        ctx.lineWidth = Math.max(1, line.fontSize * 0.018);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
        ctx.shadowColor = 'rgba(255, 255, 255, 0.45)';
        ctx.shadowOffsetX = -1.2;
        ctx.shadowOffsetY = -1.4;
        ctx.shadowBlur = 2.6;
        ctx.strokeText(text, lineX, lineY);
        ctx.restore();
      }
    }

    ctx.restore();
    y += line.fontSize * line.lineHeight + preset.lineGap;
  });

  ctx.restore();
}

export function exportCaptionSnapshotPng(
  preset: CaptionPreset,
  aspect: '16:9' | '9:16' | '1:1' = '16:9',
  transparent = true,
  resolution: ExportResolution = '4k'
): void {
  const mult = resolution === '8k' ? 4 : resolution === '4k' ? 2 : 1;
  const baseW = aspect === '9:16' ? 1080 : aspect === '1:1' ? 1080 : 1920;
  const baseH = aspect === '9:16' ? 1920 : aspect === '1:1' ? 1080 : 1080;
  const width = baseW * mult;
  const height = baseH * mult;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  renderCaptionFrameToCanvas(ctx, preset, width, height, mult, transparent, null);

  canvas.toBlob((blob) => {
    if (!blob) return;
    downloadBlob(`${preset.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`, blob);
  }, 'image/png');
}

export async function exportPremiereProResMov(
  preset: CaptionPreset,
  aspect: '16:9' | '9:16' | '1:1' = '16:9',
  onProgress?: (pct: number, stage: string) => void
): Promise<void> {
  const width = aspect === '9:16' ? 720 : aspect === '1:1' ? 720 : 1280;
  const height = aspect === '9:16' ? 1280 : aspect === '1:1' ? 720 : 720;
  const mult = width / (aspect === '9:16' ? 1080 : aspect === '1:1' ? 1080 : 1920);
  const fps = 30;
  const totalFrames = Math.max(45, Math.min(90, preset.motion.totalFrames || 75));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize 2D canvas.');

  const frames: string[] = [];
  for (let f = 0; f < totalFrames; f++) {
    renderCaptionFrameToCanvas(ctx, preset, width, height, mult, true, f);
    frames.push(canvas.toDataURL('image/png'));
    if (f % 6 === 0 || f === totalFrames - 1) {
      onProgress?.(Math.round(((f + 1) / totalFrames) * 65), `Rendering alpha frame ${f + 1}/${totalFrames}...`);
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  onProgress?.(78, 'Encoding Apple ProRes 4444 (.mov) with alpha channel...');

  const safeSlug = preset.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'everest-graphic';
  const res = await fetch('/api/export/prores-mov', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      frames,
      fps,
      filename: `${safeSlug}-prores4444.mov`,
    }),
  });

  if (!res.ok) {
    const errPayload = await res.json().catch(() => ({ error: 'ProRes export failed.' }));
    throw new Error(errPayload.error || 'ProRes 4444 export failed.');
  }

  onProgress?.(95, 'Preparing download...');
  const blob = await res.blob();
  downloadBlob(`${safeSlug}-prores4444.mov`, blob);
  onProgress?.(100, 'Downloaded ProRes 4444 (.mov)!');
}
