import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { LIQUID_GLASS_120_PRESETS, LIQUID_GLASS_BOLD_TYPE_20 } from '../data/liquidGlass50';
import {
  buildPremiereCepPanelZip,
  generatePremiereMogrtBuilderJsx,
  generatePremiereSrt,
  getExportDimensions,
} from './premiereExport';

test('getExportDimensions returns standard 16:9, 9:16, and 1:1 dimensions', () => {
  assert.deepEqual(getExportDimensions('16:9', 1), { width: 1920, height: 1080 });
  assert.deepEqual(getExportDimensions('9:16', 1), { width: 1080, height: 1920 });
  assert.deepEqual(getExportDimensions('1:1', 2), { width: 2160, height: 2160 });
});

test('generatePremiereMogrtBuilderJsx generates valid ES3 After Effects script for Liquid Glass 9:41 preset', () => {
  const glass941 = LIQUID_GLASS_120_PRESETS.find((p) => p.lines.some((l) => l.text.includes('9:41'))) || LIQUID_GLASS_120_PRESETS[0];
  const jsx = generatePremiereMogrtBuilderJsx([glass941], '9:16', 'Liquid Glass 9:41');

  assert.ok(jsx.includes('exportAsMotionGraphicsTemplate'), 'must export native .mogrt template');
  assert.ok(jsx.includes('addToMotionGraphicsTemplateAs'), 'must register Essential Graphics controls');
  assert.ok(jsx.includes('Motion Graphics Templates'), 'must target Premiere Pro local MOGRT directory');
  assert.ok(jsx.includes('ADBE Bevel Alpha'), 'must apply frosted glass bevel effect');
  assert.ok(jsx.includes('"width": 1080'), 'must use 9:16 width');
  assert.ok(jsx.includes('"height": 1920'), 'must use 9:16 height');
  // Ensure pure ES3 ExtendScript outside JSON payload (no arrow functions or const/let keywords in code body)
  const codeWithoutPayload = jsx.replace(/var PRESETS = \[[\s\S]*?\n\];/, 'var PRESETS = [];');
  assert.equal(/\b(const|let)\b/.test(codeWithoutPayload), false, 'ExtendScript must use ES3 var only');
  assert.equal(codeWithoutPayload.includes('=>'), false, 'ExtendScript must not contain ES6 arrow functions');
});

test('generatePremiereMogrtBuilderJsx handles batch export of all 20 Bold Glass presets cleanly', () => {
  const jsx = generatePremiereMogrtBuilderJsx(LIQUID_GLASS_BOLD_TYPE_20, '16:9', 'Bold Glass 20');
  assert.equal(LIQUID_GLASS_BOLD_TYPE_20.length, 20);
  const match = jsx.match(/var PRESETS = (\[[\s\S]*?\n\]);/);
  assert.ok(match, 'should embed parseable JSON array payload');
  const parsed = JSON.parse(match[1]);
  assert.equal(parsed.length, 20);
  assert.ok(parsed.every((item: { isLiquidGlass: boolean }) => item.isLiquidGlass === true));
});

test('buildPremiereCepPanelZip creates valid Premiere Pro CEP extension archive', async () => {
  const preset = LIQUID_GLASS_120_PRESETS[0];
  const blob = await buildPremiereCepPanelZip('https://example.com', preset, '16:9');
  const buf = await blob.arrayBuffer();
  const zip = await JSZip.loadAsync(buf);

  const manifest = await zip.file('EverestMotionPro/CSXS/manifest.xml')?.async('string');
  const hostJsx = await zip.file('EverestMotionPro/jsx/host.jsx')?.async('string');
  const indexHtml = await zip.file('EverestMotionPro/index.html')?.async('string');
  const guide = await zip.file('EverestMotionPro/INSTALL_MAC_WINDOWS.txt')?.async('string');

  assert.ok(manifest && manifest.includes('<Host Name="PPRO"'), 'manifest must target Premiere Pro (PPRO)');
  assert.ok(hostJsx && hostJsx.includes('importMGT'), 'host script must support Premiere Pro MOGRT playhead import');
  assert.ok(indexHtml && indexHtml.includes('https://example.com'), 'panel HTML must point to studio URL');
  assert.ok(guide && guide.includes('PlayerDebugMode'), 'install guide must include CEP PlayerDebugMode instructions');
});

test('generatePremiereSrt formats valid SubRip timecodes for active preset and timeline clips', () => {
  const preset = LIQUID_GLASS_120_PRESETS[0];
  const singleSrt = generatePremiereSrt(preset, []);
  assert.ok(singleSrt.startsWith('1\n00:00:00,000 --> '));

  const multiSrt = generatePremiereSrt(preset, [
    {
      id: 'c1',
      label: 'First line',
      startFrame: 0,
      durationFrames: 30,
      preset: { ...preset, lines: [{ ...preset.lines[0], text: 'Hello Premiere' }] },
    },
    {
      id: 'c2',
      label: 'Second line',
      startFrame: 45,
      durationFrames: 60,
      preset: { ...preset, lines: [{ ...preset.lines[0], text: 'Liquid Glass' }] },
    },
  ]);
  assert.ok(multiSrt.includes('00:00:00,000 --> 00:00:01,000\nHello Premiere'));
  assert.ok(multiSrt.includes('00:00:01,500 --> 00:00:03,500\nLiquid Glass'));
});
