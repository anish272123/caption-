import React, { useState } from 'react';
import { ArrowLeftRight, FileUp, Plus, Trash2 } from 'lucide-react';
import type { FillConfig, FillMode, GradientStop } from '../types/caption';
import { buildFillCss, makeId } from '../utils/color';
import {
  applyImportedGradient,
  parseCssOrHexGradient,
  parsePhotoshopGrd,
  type ImportedGradient,
} from '../utils/gradientImport';
import { ColorPickerField } from './ColorPickerField';

interface GradientEditorProps {
  fill: FillConfig;
  onChange: (next: FillConfig) => void;
}

export const GradientEditor: React.FC<GradientEditorProps> = ({ fill, onChange }) => {
  const [cssInput, setCssInput] = useState('');
  const [importedPack, setImportedPack] = useState<ImportedGradient[]>([]);
  const [importMsg, setImportMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  const modes: Array<{ label: string; value: FillMode }> = [
    { label: 'Solid', value: 'solid' },
    { label: 'Linear', value: 'linear' },
    { label: 'Radial', value: 'radial' },
    { label: 'Conical', value: 'conical' },
  ];

  const updateStop = (id: string, patch: Partial<GradientStop>) => {
    onChange({
      ...fill,
      stops: fill.stops.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  };

  const addStop = () => {
    const newStop: GradientStop = {
      id: makeId('stop'),
      color: '#3B82F6',
      position: 50,
      opacity: 100,
    };
    onChange({ ...fill, stops: [...fill.stops, newStop] });
  };

  const removeStop = (id: string) => {
    if (fill.stops.length <= 2) return;
    onChange({ ...fill, stops: fill.stops.filter((s) => s.id !== id) });
  };

  const handleGrdFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const parsed = parsePhotoshopGrd(buf);
      if (parsed.length === 0) {
        setImportMsg({ text: 'No readable gradients found in file.', isError: true });
        return;
      }
      setImportedPack(parsed);
      onChange(applyImportedGradient(fill, parsed[0]));
      setImportMsg({ text: `Imported ${parsed.length} gradient${parsed.length > 1 ? 's' : ''} from ${file.name}` });
    } catch {
      setImportMsg({ text: 'Invalid Photoshop .grd file.', isError: true });
    }
  };

  const handleApplyCss = () => {
    const parsed = parseCssOrHexGradient(cssInput);
    if (!parsed) {
      setImportMsg({ text: 'Paste a CSS gradient or 2+ hex colors (e.g. #FF0080, #00DFD8).', isError: true });
      return;
    }
    onChange(applyImportedGradient(fill, parsed));
    setImportMsg({ text: `Applied ${parsed.stops.length}-stop gradient` });
    setCssInput('');
  };

  return (
    <div className="space-y-3">
      {/* Fill Mode Segmented Bar */}
      <div className="flex items-center gap-1 p-0.5 rounded bg-[#181B21]">
        {modes.map((m) => (
          <button
            key={m.value}
            type="button"
            onClick={() => onChange({ ...fill, mode: m.value })}
            className={`flex-1 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
              fill.mode === m.value ? 'bg-[#3B82F6] text-white' : 'text-[#98A2B3] hover:text-white'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Direct Photoshop .grd / CSS Gradient Import */}
      <div className="p-2 rounded bg-[#151820] border border-[#242934] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold text-[#B5BEC9]">Import Gradient</span>
          <label className="h-6 px-2 rounded bg-[#1E2534] border border-[#3B82F6]/50 hover:border-[#3B82F6] text-[10px] text-blue-300 flex items-center gap-1 cursor-pointer whitespace-nowrap">
            <FileUp className="w-3 h-3" /> Photoshop .grd
            <input type="file" accept=".grd" onChange={handleGrdFile} className="hidden" />
          </label>
        </div>
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={cssInput}
            onChange={(e) => setCssInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleApplyCss()}
            placeholder="Paste CSS gradient or #FF0080, #00DFD8"
            className="flex-1 min-w-0 h-6 px-2 rounded bg-[#1B1F27] border border-[#2C323E] text-[10px] text-[#EDF1F6] placeholder:text-[#5B6475] focus:outline-none focus:border-[#3B82F6]"
          />
          <button
            type="button"
            onClick={handleApplyCss}
            className="h-6 px-2 rounded bg-[#262C37] hover:bg-[#3B82F6] text-[10px] font-medium text-white cursor-pointer shrink-0"
          >
            Apply
          </button>
        </div>
        {importMsg && (
          <div className={`text-[10px] ${importMsg.isError ? 'text-rose-400' : 'text-emerald-400'}`}>
            {importMsg.text}
          </div>
        )}
        {importedPack.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-0.5 max-h-16 overflow-y-auto">
            {importedPack.map((g, idx) => {
              const previewCss = `linear-gradient(90deg, ${g.stops.map((s) => `${s.color} ${s.position}%`).join(', ')})`;
              return (
                <button
                  key={`${g.name}-${idx}`}
                  type="button"
                  title={g.name}
                  onClick={() => onChange(applyImportedGradient(fill, g))}
                  className="w-8 h-4 rounded border border-white/20 hover:border-blue-400 cursor-pointer shrink-0"
                  style={{ background: previewCss }}
                />
              );
            })}
          </div>
        )}
      </div>

      {fill.mode === 'solid' ? (
        <ColorPickerField
          label="Fill Color"
          color={fill.solidColor}
          onChange={(hex) => onChange({ ...fill, solidColor: hex })}
        />
      ) : (
        <div className="space-y-3">
          {/* Live Gradient Bar Preview */}
          <div className="flex items-center gap-2">
            <div
              className="flex-1 h-7 rounded border border-[#2C323E]"
              style={{ background: buildFillCss({ ...fill, opacity: 100 }) }}
            />
            <button
              type="button"
              onClick={() => onChange({ ...fill, reversed: !fill.reversed })}
              className="h-7 px-2 rounded bg-[#1E222A] border border-[#2C323E] text-[#98A2B3] hover:text-white flex items-center gap-1 text-[11px] cursor-pointer whitespace-nowrap"
              title="Reverse gradient"
            >
              <ArrowLeftRight className="w-3 h-3" />
              Flip
            </button>
          </div>

          {/* Flowing Animated Gradient Toggle */}
          <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded bg-[#151820] border border-[#242934]">
            <label className="flex items-center gap-1.5 text-[10px] font-medium text-[#DCE2EC] cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={!!fill.animated}
                onChange={(e) => onChange({ ...fill, animated: e.target.checked, flowSpeed: fill.flowSpeed ?? 1 })}
                className="accent-blue-500"
              />
              Flow Gradient (Animate)
            </label>
            {fill.animated && (
              <div className="flex items-center gap-1.5">
                <input
                  type="range"
                  min={0.3}
                  max={2.5}
                  step={0.1}
                  value={fill.flowSpeed ?? 1}
                  onChange={(e) => onChange({ ...fill, flowSpeed: parseFloat(e.target.value) })}
                  className="studio-slider w-16"
                />
                <span className="font-mono tabular-nums text-[10px] text-blue-300 w-7 text-right">
                  {(fill.flowSpeed ?? 1).toFixed(1)}×
                </span>
              </div>
            )}
          </div>

          {/* Direction & Angle */}
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-[11px] text-[#98A2B3]">Direction</span>
              <select
                value={fill.direction}
                onChange={(e) =>
                  onChange({ ...fill, direction: e.target.value as FillConfig['direction'] })
                }
                className="w-full h-7 px-2 rounded bg-[#1E222A] border border-[#2C323E] text-[11px] text-[#EDF1F6]"
              >
                <option value="custom">Custom Angle</option>
                <option value="horizontal">Horizontal</option>
                <option value="vertical">Vertical</option>
                <option value="diagonal">Diagonal</option>
              </select>
            </label>
            <label className="space-y-1">
              <div className="flex justify-between text-[11px] text-[#98A2B3]">
                <span>Angle</span>
                <span className="font-mono tabular-nums text-[#EDF1F6]">{fill.angle}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={fill.angle}
                onChange={(e) => onChange({ ...fill, direction: 'custom', angle: Number(e.target.value) })}
                className="studio-slider w-full mt-1.5"
              />
            </label>
          </div>

          {/* Scale & Offset Sliders */}
          <div className="grid grid-cols-3 gap-2">
            <label className="space-y-1">
              <span className="text-[10px] text-[#98A2B3]">Scale %</span>
              <input
                type="number"
                min={50}
                max={250}
                value={fill.scale}
                onChange={(e) => onChange({ ...fill, scale: Number(e.target.value) || 100 })}
                className="w-full h-7 px-1.5 rounded bg-[#1E222A] border border-[#2C323E] font-mono tabular-nums text-[11px]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-[#98A2B3]">Offset X</span>
              <input
                type="number"
                min={-100}
                max={100}
                value={fill.offsetX}
                onChange={(e) => onChange({ ...fill, offsetX: Number(e.target.value) || 0 })}
                className="w-full h-7 px-1.5 rounded bg-[#1E222A] border border-[#2C323E] font-mono tabular-nums text-[11px]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-[#98A2B3]">Offset Y</span>
              <input
                type="number"
                min={-100}
                max={100}
                value={fill.offsetY}
                onChange={(e) => onChange({ ...fill, offsetY: Number(e.target.value) || 0 })}
                className="w-full h-7 px-1.5 rounded bg-[#1E222A] border border-[#2C323E] font-mono tabular-nums text-[11px]"
              />
            </label>
          </div>

          {/* Gradient Stops */}
          <div className="space-y-2 pt-1 border-t border-[#232832]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#98A2B3]">
                Stops ({fill.stops.length})
              </span>
              <button
                type="button"
                onClick={addStop}
                className="h-6 px-2 rounded bg-[#1E222A] border border-[#2C323E] text-[10px] text-[#EDF1F6] hover:border-[#3B82F6] flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Stop
              </button>
            </div>
            {fill.stops.map((stop, idx) => (
              <div key={stop.id} className="flex items-center gap-2">
                <input
                  type="color"
                  value={stop.color}
                  onChange={(e) => updateStop(stop.id, { color: e.target.value.toUpperCase() })}
                  className="w-6 h-6 rounded bg-transparent border border-[#2C323E] cursor-pointer p-0.5 shrink-0"
                />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={stop.position}
                  onChange={(e) => updateStop(stop.id, { position: Number(e.target.value) })}
                  className="studio-slider flex-1"
                />
                <span className="font-mono tabular-nums text-[10px] text-[#98A2B3] w-8 text-right shrink-0">
                  {stop.position}%
                </span>
                <button
                  type="button"
                  onClick={() => removeStop(stop.id)}
                  disabled={fill.stops.length <= 2}
                  className="p-1 text-[#667085] hover:text-red-400 disabled:opacity-30 cursor-pointer"
                  title={`Remove stop ${idx + 1}`}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Overall Fill Opacity */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] text-[#98A2B3]">
          <span>Fill Opacity (Transparent Text)</span>
          <span className="font-mono tabular-nums text-[#EDF1F6]">{fill.opacity}%</span>
        </div>
        <input
          type="range"
          min={5}
          max={100}
          value={fill.opacity}
          onChange={(e) => onChange({ ...fill, opacity: Number(e.target.value) })}
          className="studio-slider w-full"
        />
      </div>
    </div>
  );
};
