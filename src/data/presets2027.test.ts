import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRESETS_2027,
  PRESETS_2027_SINGLE_LINE,
  PRESETS_2027_VIRAL_PHOTO,
  VIDEO_MOTION_RECIPES_2027,
} from './presets2027';
import { solveMotionFrame } from '../utils/motion';

test('2027 catalog contains 100 unique presets: 50 viral 3-line + 50 single-line bold single-color', () => {
  assert.equal(PRESETS_2027.length, 100);
  assert.equal(PRESETS_2027_VIRAL_PHOTO.length, 50);
  assert.equal(PRESETS_2027_SINGLE_LINE.length, 50);

  const ids = new Set(PRESETS_2027.map((p) => p.id));
  const names = new Set(PRESETS_2027.map((p) => p.name));
  assert.equal(ids.size, 100);
  assert.equal(names.size, 100);
  for (const p of PRESETS_2027) {
    assert.equal(p.category, '2027');
  }
});

test('Viral photo 50 presets match VIRAL / caption / effect composition with diagonal sheen', () => {
  const first = PRESETS_2027_VIRAL_PHOTO[0];
  assert.deepEqual(
    first.lines.map((l) => l.text),
    ['VIRAL', 'caption', 'effect']
  );
  assert.equal(first.lines[0].textCase, 'uppercase');
  assert.ok(first.lines[0].fontFamily.includes('Anton'));
  assert.ok(first.lines[2].fontFamily.includes('Satisfy'));

  for (const p of PRESETS_2027_VIRAL_PHOTO) {
    assert.equal(p.lines.length, 3, `${p.id} must have 3 photo-style lines`);
    assert.equal(p.wrap, false, `${p.id} must not wrap`);
    assert.equal(p.strokes.length, 0, `${p.id} must have zero hard black borders`);
    assert.equal(p.motion.shakeStrength, 0, `${p.id} must have zero jitter shake`);
    assert.equal(
      p.effects.some((e) => e.enabled && e.type === 'gradientShine'),
      true,
      `${p.id} must enable diagonal gradientShine sheen`
    );
  }
});

test('Single-line 50 presets are bold, simple, solid single-color, single-line with all 14 video motions', () => {
  assert.equal(PRESETS_2027_SINGLE_LINE[0].lines[0].text, 'Motion.');
  assert.equal(PRESETS_2027_SINGLE_LINE[1].lines[0].text, 'Creative.');

  const expectedAnims = VIDEO_MOTION_RECIPES_2027.map((r) => r.entry);
  const slAnims = new Set(PRESETS_2027_SINGLE_LINE.map((p) => p.motion.entryAnimation));
  for (const anim of expectedAnims) {
    assert.equal(slAnims.has(anim), true, `Single-line pack missing video motion: ${anim}`);
  }

  for (const p of PRESETS_2027_SINGLE_LINE) {
    assert.equal(p.lines.length, 1, `${p.id} must be single-line`);
    assert.equal(p.wrap, false, `${p.id} must not wrap`);
    assert.equal(p.fill.mode, 'solid', `${p.id} must be solid single color`);
    assert.equal(p.lines[0].fill.mode, 'solid', `${p.id} line fill must be solid single color`);
    assert.ok(p.lines[0].fontWeight >= 800, `${p.id} must be bold`);
    assert.equal(p.strokes.length, 0, `${p.id} must have zero borders`);
    assert.equal(p.effects.length, 0, `${p.id} must stay clean and simple without sheen/fx clutter`);
    assert.equal(p.glow.enabled, false, `${p.id} must have clean flat single-color finish without static glow haze`);
    assert.equal(p.motion.shakeStrength, 0, `${p.id} must have zero shake`);
    assert.equal(p.tags.includes('single-line'), true);
  }

  const v1 = PRESETS_2027_SINGLE_LINE.filter((p) => p.tags.includes('video-1')).length;
  const v2 = PRESETS_2027_SINGLE_LINE.filter((p) => p.tags.includes('video-2')).length;
  const v3 = PRESETS_2027_SINGLE_LINE.filter((p) => p.tags.includes('video-3')).length;
  assert.equal(v1, 6);
  assert.equal(v2, 16);
  assert.equal(v3, 28);
});

test('Every one of the 14 video motions animates smoothly from entry to razor-sharp settled state', () => {
  for (const preset of PRESETS_2027_SINGLE_LINE.slice(0, 14)) {
    const start = solveMotionFrame(preset.motion, 0, 0, false, undefined, undefined, 0, 0);
    const mid = solveMotionFrame(preset.motion, 6, 0, false, undefined, undefined, 0, 0);
    const settled = solveMotionFrame(preset.motion, 55, 0, false, undefined, undefined, 0, 0);

    assert.equal(settled.opacity, 1, `${preset.motion.entryAnimation} must settle to opacity 1`);
    assert.equal(settled.blur, 0, `${preset.motion.entryAnimation} must settle to blur 0`);
    assert.equal(settled.blurX, 0, `${preset.motion.entryAnimation} must settle to blurX 0`);
    assert.equal(settled.blurY, 0, `${preset.motion.entryAnimation} must settle to blurY 0`);
    assert.equal(settled.skewX, 0, `${preset.motion.entryAnimation} must settle to skewX 0`);

    const isAnimating =
      mid.opacity < 0.99 ||
      mid.blur > 0.2 ||
      mid.blurX > 0.2 ||
      mid.blurY > 0.2 ||
      Math.abs(mid.tx) > 0.2 ||
      Math.abs(mid.ty) > 0.2 ||
      Math.abs(mid.skewX) > 0.2 ||
      mid.charRatio < 0.99 ||
      start.opacity < 0.5;
    assert.equal(isAnimating, true, `${preset.motion.entryAnimation} should visibly animate during entry`);
  }
});
