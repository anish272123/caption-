import test from 'node:test';
import assert from 'node:assert/strict';
import { CURATED_5000_PRESETS } from './curated5000';
import { VIDEO_MOTION_RECIPES_2027 } from './presets2027';
import { solveMotionFrame } from '../utils/motion';

test('Gradient category has exactly 200 unique presets with zero duplicate (motion, font) pairs and zero consecutive repeats', () => {
  const grads = CURATED_5000_PRESETS.filter((p) => p.category === 'Gradient');
  assert.equal(grads.length, 200, 'Gradient must contain exactly 200 presets');

  const ids = new Set(grads.map((p) => p.id));
  assert.equal(ids.size, 200);

  const motionFontPairs = new Set<string>();
  const usedAnims = new Set<string>();

  for (let i = 0; i < grads.length; i++) {
    const p = grads[i];
    const mainLine = p.lines[p.lines.length - 1];
    const key = `${p.motion.entryAnimation}|${mainLine.fontFamily}`;
    assert.ok(!motionFontPairs.has(key), `Duplicate (motion, font) in Gradient: ${key}`);
    motionFontPairs.add(key);
    usedAnims.add(p.motion.entryAnimation);

    if (i > 0) {
      assert.notEqual(
        p.motion.entryAnimation,
        grads[i - 1].motion.entryAnimation,
        `Consecutive duplicate motion at Gradient index ${i}`
      );
    }

    const settled = solveMotionFrame(p.motion, 50, 0, false, mainLine.entryAnimation, mainLine.exitAnimation, 0, 0);
    assert.ok(settled.opacity > 0.95, `${p.id} did not settle to full opacity`);
  }

  // Must include all 14 smooth 2027 motions plus additional clean motions (25 total)
  assert.equal(usedAnims.size, 25);
  for (const recipe of VIDEO_MOTION_RECIPES_2027) {
    assert.ok(usedAnims.has(recipe.entry), `Missing 2027 motion ${recipe.entry} in Gradient`);
  }
});

test('RGB Trendy category has exactly 500 unique presets with all 14 2027 motions and zero duplicate (layout, motion) pairs', () => {
  const rgb = CURATED_5000_PRESETS.filter((p) => p.category === 'RGB Trendy');
  assert.equal(rgb.length, 500, 'RGB Trendy must contain exactly 500 presets');

  const ids = new Set(rgb.map((p) => p.id));
  assert.equal(ids.size, 500);

  const layoutMotionPairs = new Set<string>();
  const usedAnims = new Set<string>();
  let count2027 = 0;
  let countFlowing = 0;

  for (let i = 0; i < rgb.length; i++) {
    const p = rgb[i];
    const layoutText = p.lines.map((l) => l.text).join(' / ');
    const motionSig = `${p.motion.entryAnimation}:${p.motion.granularity}:${p.lines.map((l) => l.entryAnimation).join(',')}`;
    const pairKey = `${layoutText}||${motionSig}`;
    assert.ok(!layoutMotionPairs.has(pairKey), `Duplicate (layout, motion) pair in RGB Trendy: ${pairKey}`);
    layoutMotionPairs.add(pairKey);
    usedAnims.add(p.motion.entryAnimation);

    if (p.tags.includes('2027-motion')) count2027++;
    if (p.tags.includes('flowing')) countFlowing++;

    if (i > 0) {
      assert.notEqual(
        p.motion.entryAnimation,
        rgb[i - 1].motion.entryAnimation,
        `Consecutive duplicate motion at RGB Trendy index ${i}`
      );
    }
  }

  assert.equal(count2027, 280, 'All 14 2027 motions x 20 layouts = 280 presets');
  assert.equal(countFlowing, 80, '80 flowing RGB presets');
  for (const recipe of VIDEO_MOTION_RECIPES_2027) {
    assert.ok(usedAnims.has(recipe.entry), `Missing 2027 motion ${recipe.entry} in RGB Trendy`);
  }
});
