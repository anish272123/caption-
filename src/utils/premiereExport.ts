import JSZip from 'jszip';
import type { CaptionPreset, TimelineCaptionClip } from '../types/caption';

export type PremiereAspect = '16:9' | '9:16' | '1:1';

export function getExportDimensions(aspect: PremiereAspect, scale: 1 | 2 | 4 = 1): { width: number; height: number } {
  const baseW = aspect === '9:16' ? 1080 : aspect === '1:1' ? 1080 : 1920;
  const baseH = aspect === '9:16' ? 1920 : aspect === '1:1' ? 1080 : 1080;
  return { width: baseW * scale, height: baseH * scale };
}

function hexToRgb01(hex: string): [number, number, number] {
  const clean = (hex || '#FFFFFF').replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, 'F').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [1, 1, 1];
  return [
    Number((((num >> 16) & 255) / 255).toFixed(4)),
    Number((((num >> 8) & 255) / 255).toFixed(4)),
    Number(((num & 255) / 255).toFixed(4)),
  ];
}

function escapeEs3String(str: string): string {
  return String(str ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r/g, '')
    .replace(/\n/g, '\\r');
}

function sanitizeFileBase(name: string): string {
  return (name || 'everest-preset')
    .replace(/[^a-zA-Z0-9._ -]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 64) || 'everest-preset';
}

function primaryFontName(fontFamily: string): string {
  return (fontFamily || 'Inter').replace(/['"]/g, '').split(',')[0].trim() || 'Inter';
}

function buildPresetSpecForAe(preset: CaptionPreset, aspect: PremiereAspect) {
  const dims = getExportDimensions(aspect, 1);
  const isLiquidGlass =
    preset.category === 'Liquid Glass' ||
    preset.effects.some((e) => e.enabled && e.type === 'glass') ||
    Boolean(preset.background.glassMaterial);

  const primaryShadow = preset.shadows.find((s) => s.enabled && s.type !== 'inner');
  const primaryStroke = preset.strokes.find((s) => s.enabled && s.width > 0);

  const lines = preset.lines.map((line) => {
    const f = line.useGroupFill ? preset.fill : line.fill;
    const rawText =
      line.textCase === 'uppercase'
        ? line.text.toUpperCase()
        : line.textCase === 'lowercase'
        ? line.text.toLowerCase()
        : line.textCase === 'capitalize'
        ? line.text.replace(/\b\w/g, (c) => c.toUpperCase())
        : line.text;

    const sortedStops = [...(f.stops || [])].sort((a, b) => a.position - b.position);
    const startHex = f.mode === 'solid' || sortedStops.length < 2 ? f.solidColor : sortedStops[0].color;
    const endHex = f.mode === 'solid' || sortedStops.length < 2 ? f.solidColor : sortedStops[sortedStops.length - 1].color;

    return {
      text: rawText,
      fontFamily: primaryFontName(line.fontFamily),
      fontSize: Math.round(line.fontSize * 1.45),
      fontWeight: line.fontWeight,
      italic: Boolean(line.italic),
      tracking: Math.round((line.letterSpacing || 0) * 18),
      align: line.align || preset.align || 'center',
      offsetX: Math.round(line.offsetX * 1.5),
      offsetY: Math.round(line.offsetY * 1.5),
      scale: line.scale || 1,
      useGradient: f.mode !== 'solid' && sortedStops.length >= 2,
      colorStart: hexToRgb01(startHex),
      colorEnd: hexToRgb01(endHex),
      fillOpacity: Math.round(f.opacity ?? 100),
      isOutlineOnly: Boolean(line.isOutlineOnly),
      strokeWidth: line.strokeWidth ?? (primaryStroke ? primaryStroke.width : 0),
      strokeColor: hexToRgb01(line.strokeColor || primaryStroke?.color || '#FFFFFF'),
    };
  });

  const fps = preset.motion.fps || 30;
  const totalFrames = Math.max(30, preset.motion.totalFrames || 90);
  const entryFrames = Math.max(6, Math.min(totalFrames - 10, preset.motion.entryFrames || 18));
  const exitFrames = Math.max(6, Math.min(totalFrames - entryFrames, preset.motion.exitFrames || 14));

  return {
    name: sanitizeFileBase(preset.name),
    category: preset.category,
    width: dims.width,
    height: dims.height,
    fps,
    durationSec: Number((totalFrames / fps).toFixed(3)),
    entrySec: Number((entryFrames / fps).toFixed(3)),
    exitSec: Number((exitFrames / fps).toFixed(3)),
    lineGap: Math.round((preset.lineGap || 12) * 1.45),
    entryAnim: preset.motion.entryAnimation || 'pop-in',
    exitAnim: preset.motion.exitAnimation || 'fade',
    lineStaggerSec: Number(((preset.motion.lineStaggerFrames || 4) / fps).toFixed(3)),
    transform: {
      x: Math.round((preset.transform.x || 0) * 1.5),
      y: Math.round((preset.transform.y || 0) * 1.5),
      scaleX: Math.round((preset.transform.scaleX || 1) * 100),
      scaleY: Math.round((preset.transform.scaleY || 1) * 100),
      rotation: preset.transform.rotation || 0,
      opacity: preset.transform.opacity ?? 100,
    },
    isLiquidGlass,
    glass: {
      enabled: Boolean(preset.background.enabled),
      shape: preset.background.glassShape || 'capsule',
      color: hexToRgb01(preset.background.color || '#E8F4FF'),
      colorEnd: hexToRgb01(preset.background.gradientColorEnd || '#8CC8FF'),
      borderColor: hexToRgb01(preset.background.borderColor || '#FFFFFF'),
      borderWidth: Math.max(1, preset.background.borderThickness || 1.5),
      opacity: Math.max(14, Math.min(68, Math.round(preset.background.opacity || 26))),
      paddingX: Math.round((preset.background.paddingX || 36) * 1.6),
      paddingY: Math.round((preset.background.paddingY || 18) * 1.6),
      cornerRadius: Math.round((preset.background.cornerRadius || 28) * 1.4),
    },
    shadow: primaryShadow
      ? {
          enabled: true,
          color: hexToRgb01(primaryShadow.color),
          opacity: Math.round((primaryShadow.opacity / 100) * 255),
          distance: Math.round(Math.hypot(primaryShadow.offsetX, primaryShadow.offsetY) * 1.4),
          softness: Math.round((primaryShadow.blur || 16) * 1.5),
        }
      : { enabled: false, color: [0.03, 0.1, 0.29], opacity: 76, distance: 10, softness: 24 },
    glow: {
      enabled: Boolean(preset.glow.enabled && !isLiquidGlass),
      color: hexToRgb01(preset.glow.color || '#38BDF8'),
      radius: Math.round(preset.glow.radius || 24),
      intensity: Number(((preset.glow.intensity || 60) / 100).toFixed(2)),
    },
    lines,
  };
}

/**
 * Generates a pure ES3 Adobe ExtendScript (.jsx) that runs inside Adobe After Effects
 * to compile 100% genuine, native Premiere Pro Essential Graphics (.mogrt) templates
 * and automatically installs them into Premiere Pro's Local Motion Graphics Templates folder.
 */
export function generatePremiereMogrtBuilderJsx(
  presets: CaptionPreset[],
  aspect: PremiereAspect = '16:9',
  packLabel = 'Everest Motion Pro'
): string {
  const specs = presets.map((p) => buildPresetSpecForAe(p, aspect));
  const jsonPayload = JSON.stringify(specs, null, 2);

  return `/*
 * Everest Motion Pro — Native Adobe Premiere Pro Graphics Template (.mogrt) Builder
 * Pack: ${escapeEs3String(packLabel)} (${specs.length} template${specs.length === 1 ? '' : 's'})
 *
 * HOW TO OPEN IN PREMIERE PRO GRAPHICS PANEL:
 * 1. Open Adobe After Effects (CC 2019 or newer).
 * 2. Go to File > Scripts > Run Script File... and choose this .jsx file.
 * 3. Every preset is compiled into a native .mogrt file inside Premiere Pro's
 *    Motion Graphics Templates folder automatically.
 * 4. Open Adobe Premiere Pro > Window > Graphics Templates (Essential Graphics)
 *    and search "Everest Motion Pro" — drag straight onto your timeline!
 */
(function () {
  var PACK_NAME = "${escapeEs3String(sanitizeFileBase(packLabel))}";
  var PRESETS = ${jsonPayload};

  function getPremiereMogrtFolder() {
    var base = Folder.userData.fsName;
    var sep = ($.os.indexOf("Windows") !== -1) ? "\\\\" : "/";
    var mogrtRoot = new Folder(base + sep + "Adobe" + sep + "Common" + sep + "Motion Graphics Templates");
    if (!mogrtRoot.exists) {
      mogrtRoot.create();
    }
    var packFolder = new Folder(mogrtRoot.fsName + sep + "Everest Motion Pro");
    if (!packFolder.exists) {
      packFolder.create();
    }
    return packFolder;
  }

  function applyEasyEase(prop) {
    try {
      var easeIn = new KeyframeEase(0, 75);
      var easeOut = new KeyframeEase(0, 35);
      var dims = 1;
      if (prop.propertyValueType === PropertyValueType.TwoD || prop.propertyValueType === PropertyValueType.TwoD_SPATIAL) {
        dims = 2;
      } else if (prop.propertyValueType === PropertyValueType.ThreeD || prop.propertyValueType === PropertyValueType.ThreeD_SPATIAL) {
        dims = 3;
      }
      var inArr = [];
      var outArr = [];
      for (var d = 0; d < dims; d++) {
        inArr.push(easeIn);
        outArr.push(easeOut);
      }
      for (var k = 1; k <= prop.numKeys; k++) {
        prop.setTemporalEaseAtKey(k, inArr, outArr);
      }
    } catch (e) {}
  }

  function applyMotionKeyframes(layer, spec, lineIndex) {
    var startT = Math.min(spec.durationSec * 0.45, lineIndex * spec.lineStaggerSec);
    var inEndT = Math.min(spec.durationSec * 0.7, startT + spec.entrySec);
    var outStartT = Math.max(inEndT + 0.15, spec.durationSec - spec.exitSec);
    var endT = spec.durationSec;

    var tr = layer.property("ADBE Transform Group");
    var pos = tr.property("ADBE Position");
    var scl = tr.property("ADBE Scale");
    var opa = tr.property("ADBE Opacity");
    var rot = tr.property("ADBE Rotate Z");
    var basePos = pos.value;
    var baseScale = scl.value;
    var baseOpacity = opa.value;
    var anim = String(spec.entryAnim || "pop-in").toLowerCase();

    // Opacity entrance & exit
    opa.setValueAtTime(startT, 0);
    opa.setValueAtTime(Math.min(inEndT, startT + spec.entrySec * 0.55), baseOpacity);
    opa.setValueAtTime(outStartT, baseOpacity);
    opa.setValueAtTime(endT, 0);
    applyEasyEase(opa);

    if (anim.indexOf("slide-left") !== -1) {
      pos.setValueAtTime(startT, [basePos[0] + 120, basePos[1]]);
      pos.setValueAtTime(inEndT, basePos);
      applyEasyEase(pos);
    } else if (anim.indexOf("slide-right") !== -1) {
      pos.setValueAtTime(startT, [basePos[0] - 120, basePos[1]]);
      pos.setValueAtTime(inEndT, basePos);
      applyEasyEase(pos);
    } else if (anim.indexOf("slide-down") !== -1 || anim.indexOf("drop") !== -1) {
      pos.setValueAtTime(startT, [basePos[0], basePos[1] - 72]);
      pos.setValueAtTime(inEndT, basePos);
      applyEasyEase(pos);
    } else if (anim.indexOf("slide") !== -1 || anim.indexOf("rise") !== -1 || anim.indexOf("bounce") !== -1) {
      pos.setValueAtTime(startT, [basePos[0], basePos[1] + 68]);
      pos.setValueAtTime(inEndT, basePos);
      applyEasyEase(pos);
    }

    if (anim.indexOf("pop") !== -1 || anim.indexOf("zoom") !== -1 || anim.indexOf("scale") !== -1 || anim.indexOf("bounce") !== -1) {
      scl.setValueAtTime(startT, [baseScale[0] * 0.72, baseScale[1] * 0.72]);
      if (anim.indexOf("bounce") !== -1 || anim.indexOf("elastic") !== -1 || anim.indexOf("pop") !== -1) {
        scl.setValueAtTime(startT + (inEndT - startT) * 0.68, [baseScale[0] * 1.06, baseScale[1] * 1.06]);
      }
      scl.setValueAtTime(inEndT, baseScale);
      scl.setValueAtTime(outStartT, baseScale);
      scl.setValueAtTime(endT, [baseScale[0] * 0.92, baseScale[1] * 0.92]);
      applyEasyEase(scl);
    }

    if (anim.indexOf("tilt") !== -1 || anim.indexOf("spin") !== -1 || anim.indexOf("swing") !== -1) {
      rot.setValueAtTime(startT, -8);
      rot.setValueAtTime(inEndT, 0);
      applyEasyEase(rot);
    }

    if (anim.indexOf("blur") !== -1 || anim.indexOf("focus") !== -1 || anim.indexOf("silky") !== -1 || spec.isLiquidGlass) {
      try {
        var blurFx = layer.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
        var blurProp = blurFx.property("ADBE Gaussian Blur 2-0001");
        blurProp.setValueAtTime(startT, 22);
        blurProp.setValueAtTime(inEndT, 0);
        blurProp.setValueAtTime(outStartT, 0);
        blurProp.setValueAtTime(endT, 14);
        applyEasyEase(blurProp);
      } catch (e) {}
    }
  }

  function buildCompAndExport(spec, outFolder) {
    var compName = "EMP - " + spec.name;
    var comp = app.project.items.addComp(compName, spec.width, spec.height, 1.0, spec.durationSec, spec.fps);
    comp.motionGraphicsTemplateName = compName;
    comp.motionBlur = true;

    var centerX = spec.width / 2 + spec.transform.x;
    var centerY = spec.height / 2 + spec.transform.y;

    // 1. Optional Liquid Glass / Frosted Container Plate (Shape Layer)
    if (spec.glass && spec.glass.enabled) {
      var shapeLayer = comp.layers.addShape();
      shapeLayer.name = "Liquid Glass Plate";
      var contents = shapeLayer.property("ADBE Root Vectors Group");
      var group = contents.addProperty("ADBE Vector Group");
      var rect = group.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");

      var estW = Math.min(spec.width * 0.82, Math.max(440, (spec.lines[0] ? spec.lines[0].text.length : 8) * 52 + spec.glass.paddingX * 2));
      var estH = Math.max(120, spec.lines.length * 104 + spec.glass.paddingY * 2);
      if (spec.glass.shape === "orb") {
        var d = Math.max(estW, estH, 240);
        estW = d;
        estH = d;
      }
      rect.property("ADBE Vector Rect Size").setValue([estW, estH]);
      rect.property("ADBE Vector Rect Roundness").setValue(
        spec.glass.shape === "capsule" || spec.glass.shape === "orb" ? Math.round(estH / 2) : spec.glass.cornerRadius
      );

      var fill = group.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
      fill.property("ADBE Vector Fill Color").setValue(spec.glass.color);
      fill.property("ADBE Vector Fill Opacity").setValue(spec.glass.opacity);

      var stroke = group.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Stroke");
      stroke.property("ADBE Vector Stroke Color").setValue(spec.glass.borderColor);
      stroke.property("ADBE Vector Stroke Width").setValue(spec.glass.borderWidth);
      stroke.property("ADBE Vector Stroke Opacity").setValue(46);

      shapeLayer.property("ADBE Transform Group").property("ADBE Position").setValue([centerX, centerY]);
      try {
        var plateShadow = shapeLayer.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
        plateShadow.property("ADBE Drop Shadow-0001").setValue([0.03, 0.1, 0.29]);
        plateShadow.property("ADBE Drop Shadow-0002").setValue(76);
        plateShadow.property("ADBE Drop Shadow-0004").setValue(14);
        plateShadow.property("ADBE Drop Shadow-0005").setValue(36);
      } catch (e) {}

      try {
        fill.property("ADBE Vector Fill Color").addToMotionGraphicsTemplateAs(comp, "Glass Plate Tint");
        fill.property("ADBE Vector Fill Opacity").addToMotionGraphicsTemplateAs(comp, "Glass Plate Opacity");
      } catch (e) {}

      applyMotionKeyframes(shapeLayer, spec, 0);
    }

    // 2. Editable Multi-Line Text Layers
    var totalH = 0;
    for (var m = 0; m < spec.lines.length; m++) {
      totalH += spec.lines[m].fontSize * 1.08 + (m > 0 ? spec.lineGap : 0);
    }
    var curY = centerY - totalH / 2;

    for (var i = 0; i < spec.lines.length; i++) {
      var ln = spec.lines[i];
      var textLayer = comp.layers.addText(ln.text);
      textLayer.name = "Line " + (i + 1) + " - " + ln.text.slice(0, 24);
      textLayer.motionBlur = true;

      var textProp = textLayer.property("ADBE Text Properties").property("ADBE Text Document");
      var doc = textProp.value;
      doc.text = ln.text;
      doc.fontSize = ln.fontSize;
      doc.tracking = ln.tracking;
      doc.applyFill = !ln.isOutlineOnly;
      doc.fillColor = ln.colorStart;
      if (ln.isOutlineOnly || ln.strokeWidth > 0) {
        doc.applyStroke = true;
        doc.strokeColor = ln.strokeColor;
        doc.strokeWidth = Math.max(1, ln.strokeWidth * 1.4);
      } else {
        doc.applyStroke = false;
      }
      if (ln.align === "left") {
        doc.justification = ParagraphJustification.LEFT_JUSTIFY;
      } else if (ln.align === "right") {
        doc.justification = ParagraphJustification.RIGHT_JUSTIFY;
      } else {
        doc.justification = ParagraphJustification.CENTER_JUSTIFY;
      }
      try {
        doc.font = ln.fontFamily;
      } catch (fontErr) {}
      textProp.setValue(doc);

      var lineCenterY = curY + (ln.fontSize * 0.54) + ln.offsetY;
      curY += ln.fontSize * 1.08 + spec.lineGap;

      var tr = textLayer.property("ADBE Transform Group");
      tr.property("ADBE Position").setValue([centerX + ln.offsetX, lineCenterY]);
      tr.property("ADBE Scale").setValue([
        Math.round(spec.transform.scaleX * ln.scale),
        Math.round(spec.transform.scaleY * ln.scale)
      ]);
      tr.property("ADBE Rotate Z").setValue(spec.transform.rotation);

      // Calm 9:41 Frosted Water-Glass treatment for Liquid Glass letters
      if (spec.isLiquidGlass) {
        var glassAlpha = Math.max(36, Math.min(72, ln.fillOpacity || 48));
        tr.property("ADBE Opacity").setValue(glassAlpha);
        try {
          var bevel = textLayer.property("ADBE Effect Parade").addProperty("ADBE Bevel Alpha");
          bevel.property("ADBE Bevel Alpha-0001").setValue(3.2);
          bevel.property("ADBE Bevel Alpha-0002").setValue(-42);
          bevel.property("ADBE Bevel Alpha-0003").setValue([1, 1, 1]);
          bevel.property("ADBE Bevel Alpha-0004").setValue(0.48);
        } catch (e) {}
      } else {
        tr.property("ADBE Opacity").setValue(Math.round((spec.transform.opacity * ln.fillOpacity) / 100));
        if (ln.useGradient) {
          try {
            var ramp = textLayer.property("ADBE Effect Parade").addProperty("ADBE Ramp");
            ramp.property("ADBE Ramp-0001").setValue([centerX - 320, lineCenterY - ln.fontSize * 0.5]);
            ramp.property("ADBE Ramp-0002").setValue(ln.colorStart);
            ramp.property("ADBE Ramp-0003").setValue([centerX + 320, lineCenterY + ln.fontSize * 0.5]);
            ramp.property("ADBE Ramp-0004").setValue(ln.colorEnd);
          } catch (e) {}
        }
      }

      if (spec.shadow && spec.shadow.enabled) {
        try {
          var ds = textLayer.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
          ds.property("ADBE Drop Shadow-0001").setValue(spec.shadow.color);
          ds.property("ADBE Drop Shadow-0002").setValue(spec.shadow.opacity);
          ds.property("ADBE Drop Shadow-0003").setValue(135);
          ds.property("ADBE Drop Shadow-0004").setValue(spec.shadow.distance);
          ds.property("ADBE Drop Shadow-0005").setValue(spec.shadow.softness);
        } catch (e) {}
      }

      if (spec.glow && spec.glow.enabled) {
        try {
          var gl = textLayer.property("ADBE Effect Parade").addProperty("ADBE Glo2");
          gl.property("ADBE Glo2-0002").setValue(60);
          gl.property("ADBE Glo2-0003").setValue(spec.glow.radius);
          gl.property("ADBE Glo2-0004").setValue(spec.glow.intensity);
        } catch (e) {}
      }

      // Expose directly to Premiere Pro Essential Graphics / Properties Panel
      try {
        textProp.addToMotionGraphicsTemplateAs(comp, "Line " + (i + 1) + " Text");
      } catch (e) {}
      if (i === 0) {
        try {
          tr.property("ADBE Position").addToMotionGraphicsTemplateAs(comp, "Title Position");
          tr.property("ADBE Scale").addToMotionGraphicsTemplateAs(comp, "Title Scale");
        } catch (e) {}
      }

      applyMotionKeyframes(textLayer, spec, i);
    }

    // Move playhead to hero preview frame so Premiere Pro's Graphics thumbnail looks crisp
    comp.time = Math.min(spec.durationSec * 0.45, spec.entrySec + 0.15);

    var sep = ($.os.indexOf("Windows") !== -1) ? "\\\\" : "/";
    var outFile = new File(outFolder.fsName + sep + compName + ".mogrt");
    var exported = false;
    try {
      exported = comp.exportAsMotionGraphicsTemplate(true, outFile.fsName);
    } catch (exportErr) {
      try {
        exported = comp.exportAsMotionGraphicsTemplate(true);
      } catch (e2) {
        exported = false;
      }
    }
    return { exported: exported, path: outFile.fsName };
  }

  app.beginUndoGroup("Everest Motion Pro - Build Premiere Pro MOGRTs");
  try {
    var outFolder = getPremiereMogrtFolder();
    var okCount = 0;
    for (var p = 0; p < PRESETS.length; p++) {
      var res = buildCompAndExport(PRESETS[p], outFolder);
      if (res.exported) okCount++;
    }
    alert(
      "Everest Motion Pro (" + PACK_NAME + ")\\n\\n" +
      "Built " + okCount + " of " + PRESETS.length + " native Premiere Pro .mogrt template(s)!\\n\\n" +
      "Installed into:\\n" + outFolder.fsName + "\\n\\n" +
      "Open Adobe Premiere Pro > Window > Graphics Templates (Essential Graphics) and search \\"EMP\\" to drag them onto your timeline."
    );
  } finally {
    app.endUndoGroup();
  }
})();
`;
}

/**
 * Generates standard SubRip (.srt) captions for Premiere Pro's Text / Captions panel.
 */
export function generatePremiereSrt(
  preset: CaptionPreset,
  timelineClips: TimelineCaptionClip[]
): string {
  const formatSrtTime = (totalSec: number) => {
    const safe = Math.max(0, totalSec);
    const hrs = Math.floor(safe / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    const secs = Math.floor(safe % 60);
    const ms = Math.round((safe - Math.floor(safe)) * 1000);
    const pad = (n: number, len = 2) => String(n).padStart(len, '0');
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)},${pad(ms, 3)}`;
  };

  if (timelineClips.length > 0) {
    const fps = preset.motion.fps || 30;
    return timelineClips
      .map((clip, idx) => {
        const startSec = clip.startFrame / fps;
        const endSec = (clip.startFrame + Math.max(12, clip.durationFrames)) / fps;
        const body = clip.preset.lines.map((l) => l.text).filter(Boolean).join('\n') || clip.label;
        return `${idx + 1}\n${formatSrtTime(startSec)} --> ${formatSrtTime(endSec)}\n${body}\n`;
      })
      .join('\n');
  }

  const fps = preset.motion.fps || 30;
  const durationSec = Math.max(1.5, (preset.motion.totalFrames || 90) / fps);
  const body = preset.lines.map((l) => l.text).filter(Boolean).join('\n') || preset.name;
  return `1\n${formatSrtTime(0)} --> ${formatSrtTime(durationSec)}\n${body}\n`;
}

/**
 * Builds an installable Adobe Premiere Pro CEP Graphics Extension Panel (.zip)
 * that opens inside Premiere Pro: Window > Extensions > Everest Motion Pro.
 */
export async function buildPremiereCepPanelZip(
  studioUrl: string,
  activePreset: CaptionPreset,
  aspect: PremiereAspect
): Promise<Blob> {
  const zip = new JSZip();
  const root = zip.folder('EverestMotionPro');
  if (!root) throw new Error('Could not create extension zip folder.');

  const safeStudioUrl = studioUrl && /^https?:\/\//i.test(studioUrl)
    ? studioUrl
    : 'https://everest-motion-pro.local';

  const manifestXml = `<?xml version="1.0" encoding="UTF-8"?>
<ExtensionManifest Version="7.0" ExtensionBundleId="com.everestmotion.premiere.graphics" ExtensionBundleVersion="2.0.0" ExtensionBundleName="Everest Motion Pro Graphics" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <ExtensionList>
    <Extension Id="com.everestmotion.premiere.graphics.panel" Version="2.0.0" />
  </ExtensionList>
  <ExecutionEnvironment>
    <HostList>
      <Host Name="PPRO" Version="[14.0,99.9]" />
      <Host Name="AEFT" Version="[17.0,99.9]" />
    </HostList>
    <LocaleList>
      <Locale Code="All" />
    </LocaleList>
    <RequiredRuntimeList>
      <RequiredRuntime Name="CSXS" Version="9.0" />
    </RequiredRuntimeList>
  </ExecutionEnvironment>
  <DispatchInfoList>
    <Extension Id="com.everestmotion.premiere.graphics.panel">
      <DispatchInfo>
        <Resources>
          <MainPath>./index.html</MainPath>
          <ScriptPath>./jsx/host.jsx</ScriptPath>
          <CEFCommandLine>
            <Parameter>--enable-nodejs</Parameter>
            <Parameter>--mixed-context</Parameter>
          </CEFCommandLine>
        </Resources>
        <Lifecycle>
          <AutoVisible>true</AutoVisible>
        </Lifecycle>
        <UI>
          <Type>Panel</Type>
          <Menu>Everest Motion Pro</Menu>
          <Geometry>
            <Size>
              <Height>760</Height>
              <Width>420</Width>
            </Size>
            <MinSize>
              <Height>480</Height>
              <Width>320</Width>
            </MinSize>
          </Geometry>
        </UI>
      </DispatchInfo>
    </Extension>
  </DispatchInfoList>
</ExtensionManifest>
`;

  const hostJsx = `// Adobe Premiere Pro ExtendScript Host Bridge for Everest Motion Pro
function empImportFileToPlayhead(filePath) {
  if (!app.project || !app.project.activeSequence) {
    return "ERR: Open a Premiere Pro sequence first.";
  }
  var seq = app.project.activeSequence;
  var playhead = seq.getPlayerPosition();
  var lower = String(filePath || "").toLowerCase();
  try {
    if (lower.indexOf(".mogrt") !== -1) {
      var trackOffset = Math.max(0, seq.videoTracks.numTracks - 1);
      var item = seq.importMGT(filePath, playhead.ticks, trackOffset, 0);
      return item ? "OK: Inserted MOGRT at playhead." : "ERR: Could not import MOGRT.";
    } else {
      app.project.importFiles([filePath], true, app.project.rootItem, false);
      var root = app.project.rootItem;
      if (root.children.numItems > 0) {
        var imported = root.children[root.children.numItems - 1];
        var vTrack = seq.videoTracks[Math.max(0, seq.videoTracks.numTracks - 1)];
        vTrack.overwriteClip(imported, playhead.seconds);
        return "OK: Placed transparent graphic at playhead.";
      }
      return "OK: Imported into Project Bin.";
    }
  } catch (err) {
    return "ERR: " + err.toString();
  }
}

function empPickAndImportAsset() {
  var f = File.openDialog("Select Everest Motion Pro (.mogrt, .mov, or .png)", "*", false);
  if (!f) return "CANCELLED";
  return empImportFileToPlayhead(f.fsName);
}
`;

  const panelHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Everest Motion Pro — Premiere Pro Graphics Panel</title>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; height: 100%; background: #14161A; color: #EDF1F6; font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif; display: flex; flex-direction: column; }
    .bar { display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; background: #1B1F27; border-bottom: 1px solid #2A303C; gap: 8px; }
    .title { font-size: 12px; font-weight: 600; letter-spacing: 0.01em; }
    .btn { background: #3B82F6; color: #fff; border: 0; border-radius: 5px; padding: 5px 10px; font-size: 11px; font-weight: 600; cursor: pointer; }
    .btn:hover { background: #2563EB; }
    .status { font-size: 11px; color: #98A2B3; padding: 5px 10px; background: #101216; border-bottom: 1px solid #222730; }
    iframe { flex: 1; width: 100%; border: 0; background: #0D0F12; }
  </style>
</head>
<body>
  <div class="bar">
    <span class="title">Everest Motion Pro</span>
    <button class="btn" id="importBtn">+ Insert .MOGRT / .MOV to Timeline</button>
  </div>
  <div class="status" id="status">Docked in Premiere Pro · Click any preset below or insert exported .mogrt / .mov directly at playhead.</div>
  <iframe src="${safeStudioUrl}" allow="clipboard-read; clipboard-write"></iframe>
  <script>
    (function () {
      var btn = document.getElementById('importBtn');
      var st = document.getElementById('status');
      btn.addEventListener('click', function () {
        if (window.__adobe_cep__) {
          window.__adobe_cep__.evalScript('empPickAndImportAsset()', function (res) {
            st.textContent = res || 'Done.';
          });
        } else {
          st.textContent = 'Open this panel inside Adobe Premiere Pro (Window > Extensions > Everest Motion Pro).';
        }
      });
    })();
  </script>
</body>
</html>
`;

  const installGuide = `EVEREST MOTION PRO — ADOBE PREMIERE PRO GRAPHICS PANEL INSTALL GUIDE
======================================================================

1. EXTRACT THIS ZIP
   Unzip so you have the folder named "EverestMotionPro".

2. COPY INTO PREMIERE PRO EXTENSIONS FOLDER
   - macOS:
     /Library/Application Support/Adobe/CEP/extensions/EverestMotionPro
     (or ~/Library/Application Support/Adobe/CEP/extensions/EverestMotionPro)

   - Windows:
     C:\\Program Files (x86)\\Common Files\\Adobe\\CEP\\extensions\\EverestMotionPro

3. ENABLE UNSIGNED CEP EXTENSIONS (ONE-TIME)
   - macOS (run in Terminal):
     defaults write com.adobe.CSXS.11 PlayerDebugMode 1
     defaults write com.adobe.CSXS.12 PlayerDebugMode 1
     defaults write com.adobe.CSXS.13 PlayerDebugMode 1

   - Windows (Registry Editor):
     HKEY_CURRENT_USER\\Software\\Adobe\\CSXS.11 (and CSXS.12)
     Create String Value: PlayerDebugMode = 1

4. OPEN INSIDE PREMIERE PRO
   Restart Premiere Pro -> Window > Extensions > Everest Motion Pro.
   Dock it inside your "Captions and Graphics" workspace right beside
   Graphics Templates (Essential Graphics)!

INCLUDED IN THIS PACKAGE:
- CSXS/manifest.xml (Adobe Premiere Pro & After Effects CEP panel manifest)
- index.html (Docked Everest Motion Pro studio panel)
- jsx/host.jsx (Premiere Pro playhead .mogrt / .mov importer)
- preset-mogrt-builder.jsx (Run in After Effects to compile "${activePreset.name}" into a native .mogrt)
`;

  root.file('CSXS/manifest.xml', manifestXml);
  root.file('index.html', panelHtml);
  root.file('jsx/host.jsx', hostJsx);
  root.file('preset-mogrt-builder.jsx', generatePremiereMogrtBuilderJsx([activePreset], aspect, activePreset.name));
  root.file('INSTALL_MAC_WINDOWS.txt', installGuide);

  return zip.generateAsync({ type: 'blob' });
}
