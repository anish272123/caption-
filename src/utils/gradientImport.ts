import type { FillConfig, FillMode, GradientStop } from '../types/caption';
import { clamp, hsvToRgb, makeId, normalizeHex, rgbToHex } from './color';

export interface ImportedGradient {
  name: string;
  mode: FillMode;
  angle: number;
  stops: GradientStop[];
}

function readAscii(view: DataView, offset: number, len: number): string {
  let out = '';
  for (let i = 0; i < len && offset + i < view.byteLength; i++) {
    out += String.fromCharCode(view.getUint8(offset + i));
  }
  return out;
}

function readUnicodeString(view: DataView, offset: number): { value: string; nextOffset: number } {
  if (offset + 4 > view.byteLength) return { value: '', nextOffset: offset };
  const charCount = view.getUint32(offset, false);
  let pos = offset + 4;
  let value = '';
  const safeCount = Math.min(charCount, 256);
  for (let i = 0; i < safeCount && pos + 2 <= view.byteLength; i++) {
    const code = view.getUint16(pos, false);
    if (code !== 0) value += String.fromCharCode(code);
    pos += 2;
  }
  return { value, nextOffset: offset + 4 + charCount * 2 };
}

function readKey(view: DataView, offset: number): { key: string; nextOffset: number } {
  if (offset + 4 > view.byteLength) return { key: '', nextOffset: offset };
  let len = view.getUint32(offset, false);
  const start = offset + 4;
  if (len === 0) len = 4;
  return { key: readAscii(view, start, len), nextOffset: start + len };
}

function parseDescriptorColor(view: DataView, start: number, limit: number): { hex: string | null; nextOffset: number } {
  let pos = start;
  if (pos + 4 > limit) return { hex: null, nextOffset: pos };
  // Skip classID name + classID key
  const clsName = readUnicodeString(view, pos);
  pos = clsName.nextOffset;
  const clsKey = readKey(view, pos);
  pos = clsKey.nextOffset;
  if (pos + 4 > limit) return { hex: null, nextOffset: pos };
  const itemCount = view.getUint32(pos, false);
  pos += 4;

  const nums: Record<string, number> = {};
  for (let i = 0; i < Math.min(itemCount, 8) && pos + 8 <= limit; i++) {
    const k = readKey(view, pos);
    pos = k.nextOffset;
    const type = readAscii(view, pos, 4);
    pos += 4;
    if (type === 'doub' && pos + 8 <= limit) {
      nums[k.key.trim()] = view.getFloat64(pos, false);
      pos += 8;
    } else if (type === 'UntF' && pos + 12 <= limit) {
      pos += 4; // unit key
      nums[k.key.trim()] = view.getFloat64(pos, false);
      pos += 8;
    } else if (type === 'long' && pos + 4 <= limit) {
      nums[k.key.trim()] = view.getInt32(pos, false);
      pos += 4;
    } else if (type === 'enum' && pos + 8 <= limit) {
      const eType = readKey(view, pos);
      const eVal = readKey(view, eType.nextOffset);
      pos = eVal.nextOffset;
    } else {
      break;
    }
  }

  const space = clsKey.key.trim();
  if (space === 'RGBC' || ('Rd' in nums && 'Grn' in nums && 'Bl' in nums)) {
    const r = nums.Rd ?? 255;
    const g = nums.Grn ?? 255;
    const b = nums.Bl ?? 255;
    return { hex: rgbToHex(r, g, b), nextOffset: pos };
  }
  if (space === 'HSBC' || ('H' in nums && 'Strt' in nums && 'Brgh' in nums)) {
    const rgb = hsvToRgb(nums.H ?? 0, nums.Strt ?? 100, nums.Brgh ?? 100);
    return { hex: rgbToHex(rgb.r, rgb.g, rgb.b), nextOffset: pos };
  }
  if (space === 'CMYC' || ('Cyn' in nums && 'Mgnt' in nums && 'Ylw' in nums)) {
    const c = clamp((nums.Cyn ?? 0) / 100, 0, 1);
    const m = clamp((nums.Mgnt ?? 0) / 100, 0, 1);
    const y = clamp((nums.Ylw ?? 0) / 100, 0, 1);
    const k = clamp((nums.Blck ?? 0) / 100, 0, 1);
    const r = 255 * (1 - c) * (1 - k);
    const g = 255 * (1 - m) * (1 - k);
    const b = 255 * (1 - y) * (1 - k);
    return { hex: rgbToHex(r, g, b), nextOffset: pos };
  }
  if (space === 'Grsc' || 'Gry' in nums) {
    const v = Math.round(clamp(100 - (nums.Gry ?? 0), 0, 100) * 2.55);
    return { hex: rgbToHex(v, v, v), nextOffset: pos };
  }
  return { hex: null, nextOffset: pos };
}

/**
 * Parse binary Adobe Photoshop `.grd` gradient files (v3 & v5 descriptor format).
 * Extracts gradient names and RGB / HSB / CMYK / Grayscale stops cleanly in-browser.
 */
export function parsePhotoshopGrd(buffer: ArrayBuffer): ImportedGradient[] {
  const view = new DataView(buffer);
  if (view.byteLength < 12) return [];
  const sig = readAscii(view, 0, 4);
  if (sig !== '8BGR') {
    throw new Error('Invalid Photoshop .grd file signature (expected 8BGR).');
  }

  const results: ImportedGradient[] = [];
  const len = view.byteLength;

  // Scan descriptor chunks for "Grad" objects containing "Nm  " and "Clrs"
  for (let i = 4; i < len - 16; i++) {
    // Match 4-char key 'Clrs' followed by 'VlLs'
    if (
      view.getUint8(i) === 0x43 && // C
      view.getUint8(i + 1) === 0x6c && // l
      view.getUint8(i + 2) === 0x72 && // r
      view.getUint8(i + 3) === 0x73 && // s
      readAscii(view, i + 4, 4) === 'VlLs'
    ) {
      const stopCount = view.getUint32(i + 8, false);
      if (stopCount < 2 || stopCount > 64) continue;

      // Try reading gradient name backwards if nearby 'Nm  TEXT' exists
      let gradName = `Photoshop Gradient ${results.length + 1}`;
      for (let b = Math.max(0, i - 180); b < i - 10; b++) {
        if (
          view.getUint8(b) === 0x4e && // N
          view.getUint8(b + 1) === 0x6d && // m
          view.getUint8(b + 2) === 0x20 &&
          view.getUint8(b + 3) === 0x20 &&
          readAscii(view, b + 4, 4) === 'TEXT'
        ) {
          const nm = readUnicodeString(view, b + 8).value.trim();
          if (nm.length > 0 && nm.length < 60) {
            gradName = nm.replace(/[^\x20-\x7E]/g, '').trim() || gradName;
          }
        }
      }

      // Parse each stop inside Clrs list by scanning for 'Clr ' + 'Objc' and 'Lctn' + 'long'
      const stops: GradientStop[] = [];
      let scan = i + 12;
      const scanLimit = Math.min(len, i + 12 + stopCount * 220);
      for (let s = 0; s < stopCount && scan < scanLimit - 12; s++) {
        // Find next 'Clr Objc'
        let clrPos = -1;
        for (let k = scan; k < Math.min(scanLimit, scan + 120); k++) {
          if (
            view.getUint8(k) === 0x43 && // C
            view.getUint8(k + 1) === 0x6c && // l
            view.getUint8(k + 2) === 0x72 && // r
            view.getUint8(k + 3) === 0x20 &&
            readAscii(view, k + 4, 4) === 'Objc'
          ) {
            clrPos = k + 8;
            break;
          }
        }
        if (clrPos === -1) break;
        const parsedColor = parseDescriptorColor(view, clrPos, scanLimit);
        let position = Math.round((s / Math.max(1, stopCount - 1)) * 100);
        // Find 'Lctnlong' near parsedColor.nextOffset
        for (let k = parsedColor.nextOffset; k < Math.min(scanLimit - 12, parsedColor.nextOffset + 90); k++) {
          if (
            view.getUint8(k) === 0x4c && // L
            view.getUint8(k + 1) === 0x63 && // c
            view.getUint8(k + 2) === 0x74 && // t
            view.getUint8(k + 3) === 0x6e && // n
            readAscii(view, k + 4, 4) === 'long'
          ) {
            const rawLoc = view.getInt32(k + 8, false);
            position = clamp(Math.round((rawLoc / 4096) * 100), 0, 100);
            scan = k + 12;
            break;
          }
        }
        if (scan <= clrPos) scan = parsedColor.nextOffset + 12;
        if (parsedColor.hex) {
          stops.push({
            id: makeId('ps'),
            color: parsedColor.hex,
            position,
            opacity: 100,
          });
        }
      }

      if (stops.length >= 2) {
        stops.sort((a, b) => a.position - b.position);
        results.push({
          name: gradName,
          mode: 'linear',
          angle: 110,
          stops,
        });
      }
      i = scan;
    }
  }

  // Fallback v3 raw 8BGR (older Photoshop format)
  if (results.length === 0 && view.byteLength >= 32) {
    const version = view.getUint16(4, false);
    if (version === 3) {
      let pos = 6;
      const count = view.getUint16(pos, false);
      pos += 2;
      for (let g = 0; g < Math.min(count, 40) && pos + 8 < len; g++) {
        const nameLen = view.getUint8(pos);
        pos += 1;
        const name = readAscii(view, pos, nameLen) || `Photoshop Gradient ${g + 1}`;
        pos += nameLen;
        if (pos + 2 > len) break;
        const cStops = view.getUint16(pos, false);
        pos += 2;
        const stops: GradientStop[] = [];
        for (let s = 0; s < cStops && pos + 14 <= len; s++) {
          const loc = view.getUint32(pos, false);
          pos += 4;
          pos += 4; // midpoint
          const mode = view.getUint16(pos, false);
          pos += 2;
          const c0 = view.getUint16(pos, false);
          const c1 = view.getUint16(pos + 2, false);
          const c2 = view.getUint16(pos + 4, false);
          pos += 8; // 4 channels * 2 bytes
          let hex = '#FFFFFF';
          if (mode === 0) {
            hex = rgbToHex(Math.round(c0 / 257), Math.round(c1 / 257), Math.round(c2 / 257));
          } else if (mode === 1) {
            const rgb = hsvToRgb(Math.round((c0 / 65535) * 360), Math.round((c1 / 65535) * 100), Math.round((c2 / 65535) * 100));
            hex = rgbToHex(rgb.r, rgb.g, rgb.b);
          }
          stops.push({
            id: makeId('ps3'),
            color: hex,
            position: clamp(Math.round((loc / 4096) * 100), 0, 100),
            opacity: 100,
          });
        }
        if (stops.length >= 2) {
          stops.sort((a, b) => a.position - b.position);
          results.push({ name, mode: 'linear', angle: 110, stops });
        }
        // Skip transparency stops & expansion
        if (pos + 2 > len) break;
        const tStops = view.getUint16(pos, false);
        pos += 2 + tStops * 10;
        if (pos + 2 <= len) pos += 2; // expansion
        if (pos + 2 <= len) pos += 2; // interpolation
        if (pos + 2 <= len) pos += 2; // length
        if (pos + 2 <= len) pos += 2; // mode
      }
    }
  }

  return results;
}

/**
 * Parse pasted CSS gradient strings OR plain comma/space separated hex lists:
 * e.g. "linear-gradient(135deg, #FF0080 0%, #7928CA 50%, #00DFD8 100%)"
 * e.g. "#FF4D4D, #F9CB28"
 */
export function parseCssOrHexGradient(raw: string): ImportedGradient | null {
  const input = raw.trim();
  if (!input) return null;

  let mode: FillMode = 'linear';
  if (/radial-gradient/i.test(input)) mode = 'radial';
  else if (/conic-gradient/i.test(input)) mode = 'conical';

  let angle = 110;
  const degMatch = input.match(/(-?\d+(?:\.\d+)?)\s*deg/i);
  if (degMatch) {
    angle = ((Math.round(parseFloat(degMatch[1])) % 360) + 360) % 360;
  } else if (/to\s+right/i.test(input)) angle = 90;
  else if (/to\s+left/i.test(input)) angle = 270;
  else if (/to\s+bottom\s+right/i.test(input)) angle = 135;
  else if (/to\s+bottom/i.test(input)) angle = 180;
  else if (/to\s+top/i.test(input)) angle = 0;

  const stops: GradientStop[] = [];
  const tokenRegex = /(#[0-9a-fA-F]{3,6}|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*[\d.]+)?\s*\))(?:\s+(\d+(?:\.\d+)?)\s*%)?/gi;
  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(input)) !== null) {
    const colorToken = match[1];
    let hex = '#FFFFFF';
    let opacity = 100;
    if (colorToken.startsWith('#')) {
      hex = normalizeHex(colorToken);
    } else {
      const nums = colorToken.match(/[\d.]+/g);
      if (nums && nums.length >= 3) {
        hex = rgbToHex(Number(nums[0]), Number(nums[1]), Number(nums[2]));
        if (nums[3] !== undefined) opacity = clamp(Math.round(Number(nums[3]) * 100), 0, 100);
      }
    }
    const pos = match[2] !== undefined ? clamp(Math.round(parseFloat(match[2])), 0, 100) : -1;
    stops.push({ id: makeId('imp'), color: hex, position: pos, opacity });
  }

  if (stops.length < 2) return null;

  // Fill in evenly spaced positions where omitted
  stops.forEach((s, idx) => {
    if (s.position < 0) {
      s.position = Math.round((idx / Math.max(1, stops.length - 1)) * 100);
    }
  });
  stops.sort((a, b) => a.position - b.position);

  return {
    name: 'Imported Gradient',
    mode,
    angle,
    stops,
  };
}

export function applyImportedGradient(base: FillConfig, imported: ImportedGradient): FillConfig {
  return {
    ...base,
    mode: imported.mode,
    solidColor: imported.stops[0]?.color || base.solidColor,
    angle: imported.angle,
    direction: 'custom',
    stops: imported.stops.map((s) => ({ ...s, id: makeId('st') })),
    reversed: false,
  };
}
