import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LIQUID_GLASS_100_PRESETS,
  LIQUID_GLASS_120_PRESETS,
  LIQUID_GLASS_BOLD_TYPE_20,
  LIQUID_GLASS_MATERIALS_10,
  LIQUID_GLASS_SHAPES_10,
} from './liquidGlass50';
import { BUILT_IN_PRESETS, PRESET_CATEGORIES } from './presets';
import { VIDEO_MOTION_RECIPES_2027 } from './presets2027';
import { buildLiquidGlassContainerPlan } from '../utils/liquidGlass';
import { solveMotionFrame } from '../utils/motion';

test('Apple Liquid Glass collection provides exactly 100 unique presets (10 shapes × 10 optical materials)', () => {
  assert.equal(LIQUID_GLASS_SHAPES_10.length, 10);
  assert.equal(LIQUID_GLASS_MATERIALS_10.length, 10);
  assert.equal(LIQUID_GLASS_100_PRESETS.length, 100);

  const ids = new Set(LIQUID_GLASS_100_PRESETS.map((p) => p.id));
  assert.equal(ids.size, 100, 'All 100 Liquid Glass preset IDs must be unique');

  const shapeMaterialPairs = new Set<string>();
  const shapeCounts = new Map<string, number>();

  for (const p of LIQUID_GLASS_100_PRESETS) {
    assert.equal(p.category, 'Liquid Glass');
    assert.equal(p.wrap, false, `${p.id} must not wrap`);
    assert.equal(p.motion.shakeStrength, 0, `${p.id} must have zero shake`);
    assert.ok(
      p.effects.some((e) => e.enabled && e.type === 'glass'),
      `${p.id} must enable glass effect`
    );

    const shapeTag = p.tags.find((t) => t.startsWith('shape-'));
    const matTag = p.tags.find((t) => t.startsWith('material-'));
    assert.ok(shapeTag, `${p.id} missing shape-* tag`);
    assert.ok(matTag, `${p.id} missing material-* tag`);

    const pair = `${shapeTag}|${matTag}`;
    assert.ok(!shapeMaterialPairs.has(pair), `Duplicate (shape, material) pair: ${pair}`);
    shapeMaterialPairs.add(pair);
    shapeCounts.set(shapeTag!, (shapeCounts.get(shapeTag!) || 0) + 1);
  }

  for (const shape of LIQUID_GLASS_SHAPES_10) {
    assert.equal(
      shapeCounts.get(shape.tag),
      10,
      `Expected exactly 10 presets for shape ${shape.label}`
    );
  }
});

test('First 10 Liquid Glass presets showcase all 10 distinct shapes and all 10 distinct optical materials', () => {
  const firstTen = LIQUID_GLASS_100_PRESETS.slice(0, 10);
  const shapes = new Set(firstTen.map((p) => p.tags.find((t) => t.startsWith('shape-'))));
  const materials = new Set(firstTen.map((p) => p.tags.find((t) => t.startsWith('material-'))));
  assert.equal(shapes.size, 10, 'First 10 cards must cover all 10 shapes');
  assert.equal(materials.size, 10, 'First 10 cards must cover all 10 optical materials');
});

test('Liquid Glass optical container geometry generates distinct shapes, meniscus rims, and clip paths', () => {
  const containerPresets = LIQUID_GLASS_100_PRESETS.filter((p) => !p.tags.includes('shape-glyph'));
  const glyphPresets = LIQUID_GLASS_100_PRESETS.filter((p) => p.tags.includes('shape-glyph'));

  assert.equal(containerPresets.length, 90);
  assert.equal(glyphPresets.length, 10);

  for (const p of containerPresets) {
    assert.equal(p.background.enabled, true, `${p.id} container shape must enable background`);
    assert.ok(p.background.glassShape, `${p.id} must declare background.glassShape`);
    const plan = buildLiquidGlassContainerPlan(p.background, '#38BDF8', false);
    assert.equal(plan.shape, p.background.glassShape);
    assert.ok(plan.outerStyle.backdropFilter, `${p.id} must apply optical backdropFilter blur`);
    if (plan.shape === 'chamfer') {
      assert.ok(plan.clipPathCss?.startsWith('polygon('), 'chamfer shape must have octagonal polygon clipPath');
    }
    if (plan.shape === 'ribbon') {
      assert.ok(plan.innerContentStyle?.transform?.includes('skewX'), 'ribbon shape must counter-skew inner content');
    }
    if (plan.shape === 'dock') {
      assert.equal(plan.hasInnerDockPill, true, 'dock shape must enable inner nested glass pill');
    }
    if (plan.shape === 'split-bar') {
      assert.equal(plan.hasSplitLensAccent, true, 'split-bar shape must enable left refractive lens chamber');
    }
  }

  for (const p of glyphPresets) {
    assert.equal(p.background.enabled, false, `${p.id} glass-type must have transparent no-box background`);
    const glassFx = p.effects.find((e) => e.enabled && e.type === 'glass');
    assert.ok(glassFx && glassFx.strength >= 80, `${p.id} glass-type must have refractive glass strength >= 80`);
  }
});

test('Liquid Glass covers all 14 smooth 2027 motions with zero consecutive repeats and clean settle on hold', () => {
  const usedEntries = new Set(LIQUID_GLASS_100_PRESETS.map((p) => p.motion.entryAnimation));
  for (const recipe of VIDEO_MOTION_RECIPES_2027) {
    assert.ok(usedEntries.has(recipe.entry), `Missing 2027 motion ${recipe.entry} in Liquid Glass`);
  }

  for (let i = 0; i < LIQUID_GLASS_100_PRESETS.length; i++) {
    const p = LIQUID_GLASS_100_PRESETS[i];
    if (i > 0) {
      assert.notEqual(
        p.motion.entryAnimation,
        LIQUID_GLASS_100_PRESETS[i - 1].motion.entryAnimation,
        `Consecutive duplicate motion at Liquid Glass index ${i}`
      );
    }

    const settled = solveMotionFrame(
      p.motion,
      50,
      0,
      false,
      p.lines[0].entryAnimation,
      p.lines[0].exitAnimation,
      0,
      0
    );
    assert.ok(settled.opacity > 0.95, `${p.id} did not settle to full opacity on hold`);
    assert.ok(Math.abs(settled.tx) < 1 && Math.abs(settled.ty) < 1, `${p.id} drifted from rest position`);
  }

  // Every single shape tab (10 presets) must contain 10 distinct motions
  for (const shape of LIQUID_GLASS_SHAPES_10) {
    const items = LIQUID_GLASS_100_PRESETS.filter((p) => p.tags.includes(shape.tag));
    const distinct = new Set(items.map((p) => p.motion.entryAnimation));
    assert.equal(distinct.size, 10, `Shape ${shape.label} should have 10 distinct motions`);
  }
});

test('Bold Apple Liquid Glass Type adds 20 unique bold presets in 20 distinct colors', () => {
  assert.equal(LIQUID_GLASS_BOLD_TYPE_20.length, 20);
  assert.equal(LIQUID_GLASS_120_PRESETS.length, 120);

  const ids = new Set(LIQUID_GLASS_120_PRESETS.map((p) => p.id));
  assert.equal(ids.size, 120, 'All 120 Liquid Glass IDs must be unique');

  const distinctEndColors = new Set<string>();
  const usedMotions = new Set<string>();

  for (let i = 0; i < LIQUID_GLASS_BOLD_TYPE_20.length; i++) {
    const p = LIQUID_GLASS_BOLD_TYPE_20[i];
    assert.equal(p.category, 'Liquid Glass');
    assert.equal(p.lines.length, 1, `${p.id} must be bold single-line type`);
    assert.ok(p.lines[0].fontWeight >= 800, `${p.id} must use bold font weight >= 800`);
    assert.equal(p.background.enabled, false, `${p.id} bold glass type must be pure no-box typography`);
    assert.ok(p.tags.includes('shape-bold-type'), `${p.id} missing shape-bold-type tag`);
    const glassFx = p.effects.find((e) => e.enabled && e.type === 'glass');
    assert.ok(glassFx && glassFx.strength >= 90, `${p.id} must enable high-strength refractive glass`);

    const endStop = p.lines[0].fill.stops[1]?.color;
    assert.ok(endStop, `${p.id} missing color stop`);
    distinctEndColors.add(endStop);
    usedMotions.add(p.motion.entryAnimation);

    if (i > 0) {
      assert.notEqual(
        p.motion.entryAnimation,
        LIQUID_GLASS_BOLD_TYPE_20[i - 1].motion.entryAnimation,
        `Consecutive duplicate motion at Bold Glass index ${i}`
      );
    }

    const settled = solveMotionFrame(
      p.motion,
      50,
      0,
      false,
      p.lines[0].entryAnimation,
      p.lines[0].exitAnimation,
      0,
      0
    );
    assert.ok(settled.opacity > 0.95, `${p.id} did not settle to full opacity`);
  }

  assert.equal(distinctEndColors.size, 20, 'All 20 Bold Liquid Glass presets must have 20 different colors');
  for (const recipe of VIDEO_MOTION_RECIPES_2027) {
    assert.ok(usedMotions.has(recipe.entry), `Missing 2027 motion ${recipe.entry} in Bold Glass 20`);
  }
});

test('Liquid Glass category and all 120 presets are wired into BUILT_IN_PRESETS and PRESET_CATEGORIES', () => {
  assert.ok(PRESET_CATEGORIES.includes('Liquid Glass'));
  const lgInBuiltIn = BUILT_IN_PRESETS.filter((p) => p.category === 'Liquid Glass');
  assert.equal(lgInBuiltIn.length, 120);
});
