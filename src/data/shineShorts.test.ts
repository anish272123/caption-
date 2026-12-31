import test from 'node:test';
import assert from 'node:assert/strict';
import { SHINE_SHORTS_FONT, SHINE_SHORTS_PRESETS } from './shineShorts50';
import { solveMotionFrame } from '../utils/motion';

test('Shine Shorts catalog contains exactly 100 unique presets in the Shine Shorts category', () => {
  assert.equal(SHINE_SHORTS_PRESETS.length, 100);
  const ids = new Set(SHINE_SHORTS_PRESETS.map((p) => p.id));
  const names = new Set(SHINE_SHORTS_PRESETS.map((p) => p.name));
  assert.equal(ids.size, 100);
  assert.equal(names.size, 100);
  for (const p of SHINE_SHORTS_PRESETS) {
    assert.equal(p.category, 'Shine Shorts');
  }
});

test('Shine Shorts presets cover the exact 3 reference layout types with consistent typography and glossy bevel setup', () => {
  let t1 = 0;
  let t2 = 0;
  let t3 = 0;

  for (const p of SHINE_SHORTS_PRESETS) {
    if (p.tags.includes('type-1')) t1++;
    if (p.tags.includes('type-2')) t2++;
    if (p.tags.includes('type-3')) t3++;

    // Same geometric bold font, natural mixed case, zero black outlines or 3D extrusion blocks
    assert.equal(p.strokes.length, 0);
    assert.equal(p.threeD.enabled, false);
    assert.equal(p.decoration.enabled, false);
    assert.equal(p.motion.shakeStrength, 0);
    assert.equal(p.motion.bounceStrength, 0);
    assert.equal(p.motion.entryAnimation, 'blur-reveal');
    assert.equal(p.motion.granularity, 'word');

    // Must enable glossy + bevel (SVG 3D specular bevel) and zero permanent blur effect
    assert.ok(p.effects.some((e) => e.enabled && e.type === 'glossy'));
    assert.ok(p.effects.some((e) => e.enabled && e.type === 'bevel'));
    assert.ok(!p.effects.some((e) => e.enabled && e.type === 'blur'));

    // Every line uses the exact same font and natural mixed case
    let heroCount = 0;
    for (const line of p.lines) {
      assert.equal(line.fontFamily, SHINE_SHORTS_FONT);
      assert.equal(line.textCase, 'none');
      if ((line.glowStrength ?? 0) > 0) heroCount++;
    }
    assert.equal(heroCount, 1, `Expected exactly 1 glossy hero line in ${p.id}`);
  }

  assert.equal(t1, 34);
  assert.equal(t2, 33);
  assert.equal(t3, 33);
});

test('First 3 Shine Shorts presets match the 3 reference compositions', () => {
  assert.deepEqual(
    SHINE_SHORTS_PRESETS[0].lines.map((l) => l.text),
    ['Premiere Pro', "won't even"]
  );
  assert.deepEqual(
    SHINE_SHORTS_PRESETS[1].lines.map((l) => l.text),
    ['create', 'This', 'text effect.']
  );
  assert.deepEqual(
    SHINE_SHORTS_PRESETS[2].lines.map((l) => l.text),
    ['So I', 'Forced it']
  );
});

test('Shine Shorts optical blur-focus motion transitions cleanly from blurred hidden to razor-sharp settled', () => {
  const p = SHINE_SHORTS_PRESETS[1]; // 3-line Type 2
  const m = p.motion;

  // Line 0 at frame 0 starts blurred and low opacity
  const l0Start = solveMotionFrame(m, 0, 0, false, 'blur-reveal', 'fade', 0, 0);
  assert.ok(l0Start.blur >= 10, `Expected initial optical blur >= 10, got ${l0Start.blur}`);
  assert.ok(l0Start.opacity <= 0.05);

  // Line 1 is hidden before its stagger onset (lineStaggerFrames = 10)
  const l1Early = solveMotionFrame(m, 4, 1, false, 'blur-reveal', 'fade', 0, 0);
  assert.equal(l1Early.opacity, 0);

  // Line 1 mid-focus has partial blur and partial opacity
  const l1Mid = solveMotionFrame(m, 14, 1, false, 'blur-reveal', 'fade', 0, 0);
  assert.ok(l1Mid.blur > 2 && l1Mid.blur < 14);
  assert.ok(l1Mid.opacity > 0.25 && l1Mid.opacity < 1);

  // All lines at hold frame 40 are crystal-sharp (blur === 0, opacity === 1, scale === 1)
  const l2Settled = solveMotionFrame(m, 40, 2, false, 'blur-reveal', 'fade', 1, 5);
  assert.equal(l2Settled.blur, 0);
  assert.equal(l2Settled.opacity, 1);
  assert.equal(l2Settled.scaleX, 1);
  assert.equal(l2Settled.scaleY, 1);
});
