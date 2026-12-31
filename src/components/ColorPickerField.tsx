import React, { useState } from 'react';
import { Pipette } from 'lucide-react';
import { clamp, hexToRgb, hsvToRgb, normalizeHex, pickScreenColor, rgbToHex, rgbToHsv } from '../utils/color';

interface ColorPickerFieldProps {
  label: string;
  color: string;
  onChange: (hex: string) => void;
  compact?: boolean;
}

const SWATCHES = ['#FFFFFF', '#FDE047', '#F97316', '#EF4444', '#EC4899', '#A855F7', '#3B82F6', '#06B6D4', '#22C55E', '#84CC16', '#000000'];

export const ColorPickerField: React.FC<ColorPickerFieldProps> = ({ label, color, onChange, compact = false }) => {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'HEX' | 'RGB' | 'HSV'>('HEX');

  const safeHex = normalizeHex(color);
  const rgb = hexToRgb(safeHex);
  const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);

  const handleEyeDropper = async () => {
    const picked = await pickScreenColor();
    if (picked) onChange(picked);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-[#98A2B3] truncate">{label}</span>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-1.5 h-7 px-2 rounded bg-[#1E222A] border border-[#2C323E] hover:border-[#3B82F6] transition-colors cursor-pointer"
            title="Edit color (HEX / RGB / HSV)"
          >
            <span className="w-3.5 h-3.5 rounded-sm border border-white/20 shrink-0" style={{ backgroundColor: safeHex }} />
            <span className="font-mono tabular-nums text-[11px] text-[#EDF1F6]">{safeHex}</span>
          </button>
          <input
            type="color"
            value={safeHex}
            onChange={(e) => onChange(normalizeHex(e.target.value))}
            className="w-7 h-7 rounded bg-transparent border border-[#2C323E] cursor-pointer p-0.5"
            aria-label={`${label} native color`}
          />
          <button
            type="button"
            onClick={handleEyeDropper}
            className="h-7 w-7 flex items-center justify-center rounded bg-[#1E222A] border border-[#2C323E] text-[#98A2B3] hover:text-white hover:border-[#3B82F6] transition-colors cursor-pointer"
            title="Eyedropper"
          >
            <Pipette className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {open && !compact && (
        <div className="p-2.5 rounded-md bg-[#111317] border border-[#2A303B] space-y-2.5">
          <div className="flex items-center gap-1 bg-[#181B21] p-0.5 rounded">
            {(['HEX', 'RGB', 'HSV'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex-1 py-1 text-[10px] font-semibold rounded transition-colors cursor-pointer ${
                  mode === m ? 'bg-[#3B82F6] text-white' : 'text-[#98A2B3] hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {mode === 'HEX' && (
            <input
              type="text"
              value={safeHex}
              onChange={(e) => {
                const v = e.target.value;
                if (/^#?[0-9a-fA-F]{0,6}$/.test(v)) {
                  if (v.replace('#', '').length === 6) onChange(normalizeHex(v));
                }
              }}
              className="w-full h-7 px-2 rounded bg-[#1E222A] border border-[#2C323E] font-mono text-[11px] text-[#EDF1F6] focus:outline-none focus:border-[#3B82F6]"
            />
          )}

          {mode === 'RGB' && (
            <div className="grid grid-cols-3 gap-1.5">
              {(['r', 'g', 'b'] as const).map((ch) => (
                <label key={ch} className="space-y-0.5">
                  <span className="text-[10px] uppercase text-[#667085]">{ch}</span>
                  <input
                    type="number"
                    min={0}
                    max={255}
                    value={rgb[ch]}
                    onChange={(e) => {
                      const next = { ...rgb, [ch]: clamp(Number(e.target.value) || 0, 0, 255) };
                      onChange(rgbToHex(next.r, next.g, next.b));
                    }}
                    className="w-full h-6 px-1.5 rounded bg-[#1E222A] border border-[#2C323E] font-mono tabular-nums text-[11px] text-[#EDF1F6]"
                  />
                </label>
              ))}
            </div>
          )}

          {mode === 'HSV' && (
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { key: 'h', max: 360, label: 'H°' },
                { key: 's', max: 100, label: 'S%' },
                { key: 'v', max: 100, label: 'V%' },
              ] as const).map((ch) => (
                <label key={ch.key} className="space-y-0.5">
                  <span className="text-[10px] text-[#667085]">{ch.label}</span>
                  <input
                    type="number"
                    min={0}
                    max={ch.max}
                    value={hsv[ch.key]}
                    onChange={(e) => {
                      const next = { ...hsv, [ch.key]: clamp(Number(e.target.value) || 0, 0, ch.max) };
                      const out = hsvToRgb(next.h, next.s, next.v);
                      onChange(rgbToHex(out.r, out.g, out.b));
                    }}
                    className="w-full h-6 px-1.5 rounded bg-[#1E222A] border border-[#2C323E] font-mono tabular-nums text-[11px] text-[#EDF1F6]"
                  />
                </label>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-1 pt-0.5">
            {SWATCHES.map((sw) => (
              <button
                key={sw}
                type="button"
                onClick={() => onChange(sw)}
                className="w-5 h-5 rounded-sm border border-white/15 hover:scale-110 transition-transform cursor-pointer"
                style={{ backgroundColor: sw }}
                title={sw}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
