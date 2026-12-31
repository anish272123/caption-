import React, { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ClipboardCopy,
  ClipboardPaste,
  Copy,
  Eye,
  EyeOff,
  Film,
  FlipHorizontal,
  FlipVertical,
  FolderOpen,
  Italic,
  Link2,
  Music,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Strikethrough,
  Trash2,
  Underline,
  Unlink2,
  Upload,
  Volume2,
  Wind,
} from 'lucide-react';
import type {
  AnimationType,
  BlendModeOption,
  CaptionDisplayMode,
  CaptionLine,
  CaptionPreset,
  DecorationShape,
  EditScope,
  EffectLayer,
  GlowAnimMode,
  MotionGranularity,
  ShadowLayer,
  SoundFxType,
  SpecialEffectType,
  StrokeLayer,
  StyleOverride,
} from '../types/caption';
import { FONT_OPTIONS, MOTION_CATALOG, SPECIAL_EFFECT_CATALOG } from '../types/caption';
import { makeId } from '../utils/color';
import {
  addCustomSoundFile,
  getAllFolderSounds,
  playSoundFx,
  playSoundSample,
  removeCustomSound,
  type SoundFolderItem,
} from '../utils/audio';
import { solidFill } from '../data/presets';
import { ColorPickerField } from './ColorPickerField';
import { GradientEditor } from './GradientEditor';
import { GradientSwatchDrawer } from './GradientSwatchDrawer';
import { PresetDrawer } from './PresetDrawer';
import { MotionDrawer, type SavedMotionPreset } from './MotionDrawer';
import { BezierCurveEditor } from './BezierCurveEditor';

interface PropertyInspectorProps {
  preset: CaptionPreset;
  onChange: (updater: (draft: CaptionPreset) => CaptionPreset) => void;
  selectedScope: EditScope;
  onScopeChange: (scope: EditScope) => void;
  selectedLineIndex: number;
  onSelectLine: (idx: number) => void;
  selectedWordIndex: number;
  onSelectWord: (idx: number) => void;
  selectedLetterKey: string;
  onSelectLetter: (key: string) => void;
  currentFrame: number;
  customPresets?: CaptionPreset[];
  onSaveCustomPreset?: (name: string) => void;
  onSelectPreset?: (p: CaptionPreset) => void;
  onDeleteCustomPreset?: (id: string) => void;
  onAddToTimeline?: () => void;
  onOpenGenerateCaptions?: () => void;
  timelineClipCount?: number;
  selectedClipCount?: number;
  onApplyPresetToSelected?: () => void;
  onApplyPresetToAll?: () => void;
  moveScope?: 'separate' | 'all';
  onMoveScopeChange?: (scope: 'separate' | 'all') => void;
  onUpdatePosition?: (patch: { x?: number; y?: number }, forceScope?: 'separate' | 'all') => void;
  onApplyMoveToAll?: () => void;
}

type InspectorTab = 'text' | 'style' | 'fx' | 'motion' | 'audio';

function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-[#98A2B3] truncate">{label}</span>
        <div className="flex items-center gap-1 shrink-0">
          <input
            type="number"
            value={Number.isFinite(value) ? Number(value.toFixed(step < 1 ? 2 : 0)) : 0}
            min={min}
            max={max}
            step={step}
            onChange={(e) => {
              const parsed = parseFloat(e.target.value);
              if (!Number.isNaN(parsed)) onChange(Math.max(min, Math.min(max, parsed)));
            }}
            className="w-14 h-6 px-1.5 rounded bg-[#1A1E25] border border-[#2A303C] text-right font-mono tabular-nums text-[11px] text-[#EDF1F6] focus:outline-none focus:border-[#3B82F6]"
          />
          {unit && <span className="text-[10px] text-[#667085] w-4">{unit}</span>}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="studio-slider w-full"
      />
    </div>
  );
}

function Section({
  title,
  defaultOpen = true,
  action,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#20242D]">
      <div className="flex items-center justify-between px-3 py-2.5 hover:bg-[#171A21] transition-colors">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-1.5 text-left flex-1 cursor-pointer min-w-0"
        >
          {open ? (
            <ChevronDown className="w-3.5 h-3.5 text-[#667085] shrink-0" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-[#667085] shrink-0" />
          )}
          <span className="text-[11px] font-semibold tracking-wide text-[#DCE2EC] truncate">{title}</span>
        </button>
        {action && <div className="shrink-0 ml-2">{action}</div>}
      </div>
      {open && <div className="px-3 pb-3.5 space-y-3">{children}</div>}
    </div>
  );
}

const MOTION_FAMILIES = ['Typewriter', 'Pop', 'Bounce', 'Zoom', 'Shake', 'Slide', 'Rotation', 'Stretch', 'Reveal', 'Dynamic', 'Kinetic'] as const;

function GroupedMotionOptions() {
  return (
    <>
      <option value="none">None</option>
      <option value="fade">Smooth Fade</option>
      {MOTION_FAMILIES.map((family) => (
        <optgroup key={family} label={`${family} Motion`}>
          {MOTION_CATALOG.filter((m) => m.family === family).map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
}

const BLEND_MODES: BlendModeOption[] = [
  'normal',
  'screen',
  'overlay',
  'multiply',
  'lighten',
  'color-dodge',
  'soft-light',
  'hard-light',
];

const DEC_SHAPES: Array<{ value: DecorationShape; label: string }> = [
  { value: 'none', label: 'None' },
  { value: 'underline', label: 'Clean Underline' },
  { value: 'brush-underline', label: 'Brush Underline' },
  { value: 'double-line', label: 'Side Accent Lines' },
  { value: 'light-streak', label: 'Light Streak' },
  { value: 'arc-flare', label: 'Arc Flare' },
  { value: 'arrow-curve', label: 'Rising Arrow' },
  { value: 'pulse-wave', label: 'Pulse Wave' },
  { value: 'starburst', label: 'Starburst Curve' },
  { value: 'frame-box', label: 'Frame Box' },
  { value: 'ghost-currency', label: 'Ghost Outline Text' },
];

export const PropertyInspector: React.FC<PropertyInspectorProps> = ({
  preset,
  onChange,
  selectedScope,
  onScopeChange,
  selectedLineIndex,
  onSelectLine,
  selectedWordIndex,
  onSelectWord,
  selectedLetterKey,
  onSelectLetter,
  currentFrame,
  customPresets = [],
  onSaveCustomPreset,
  onSelectPreset,
  onDeleteCustomPreset,
  onAddToTimeline,
  onOpenGenerateCaptions,
  timelineClipCount = 0,
  selectedClipCount = 0,
  onApplyPresetToSelected,
  onApplyPresetToAll,
  moveScope = 'all',
  onMoveScopeChange,
  onUpdatePosition,
  onApplyMoveToAll,
}) => {
  const [tab, setTab] = useState<InspectorTab>('text');
  const [addEffectType, setAddEffectType] = useState<SpecialEffectType>('lightSweep');
  const [effectClipboard, setEffectClipboard] = useState<Omit<EffectLayer, 'id'> | null>(null);
  const [capScript, setCapScript] = useState('Watch how every word pops smoothly');
  const [capWordsPerLine, setCapWordsPerLine] = useState<number>(2);
  const [capStyle, setCapStyle] = useState<'RGB Trendy' | 'Gradient' | 'Bold' | 'Transparent' | 'Bounce' | 'Typewriter' | 'Dynamic' | 'Zoom' | 'Slide' | 'Pop'>('RGB Trendy');
  const [capGran, setCapGran] = useState<MotionGranularity>('word');
  const [capPos, setCapPos] = useState<'top' | 'center' | 'bottom'>('center');
  const [quickDrawer, setQuickDrawer] = useState<'grad' | 'presets' | 'motion' | null>(null);
  const [folderSounds, setFolderSounds] = useState<SoundFolderItem[]>(() => getAllFolderSounds());
  const [soundNotice, setSoundNotice] = useState<string | null>(null);

  const generateWordByWordCaptions = () => {
    const rawWords = capScript.trim().split(/\s+/).filter(Boolean);
    if (rawWords.length === 0) return;

    const chunks: string[] = [];
    for (let i = 0; i < rawWords.length; i += capWordsPerLine) {
      chunks.push(rawWords.slice(i, i + capWordsPerLine).join(' '));
      if (chunks.length >= 6) break;
    }

    const distinctFonts = [
      '"Inter", sans-serif',
      '"Montserrat", sans-serif',
      '"Roboto", sans-serif',
      '"Playfair Display", serif',
      '"Anton", sans-serif',
      '"Dancing Script", cursive',
    ];

    const styleMap: Record<typeof capStyle, { anim: AnimationType; sound: SoundFxType; opacity: number; useGrad: boolean; c1: string; c2: string }> = {
      'RGB Trendy': { anim: 'slide-up', sound: 'whoosh', opacity: 100, useGrad: false, c1: '#38BDF8', c2: '#F472B6' },
      Gradient: { anim: 'smooth-slide', sound: 'whoosh', opacity: 100, useGrad: true, c1: '#FACC15', c2: '#F43F5E' },
      Bold: { anim: 'punch-pop', sound: 'pop', opacity: 100, useGrad: false, c1: '#FFFFFF', c2: '#F59E0B' },
      Transparent: { anim: 'smooth-slide', sound: 'whoosh', opacity: 56, useGrad: false, c1: '#FFFFFF', c2: '#93C5FD' },
      Bounce: { anim: 'elastic-bounce', sound: 'whoosh', opacity: 100, useGrad: false, c1: '#4ADE80', c2: '#22D3EE' },
      Typewriter: { anim: 'typewriter-cursor', sound: 'click', opacity: 100, useGrad: false, c1: '#F8FAFC', c2: '#38BDF8' },
      Dynamic: { anim: 'wave', sound: 'whoosh', opacity: 100, useGrad: true, c1: '#A78BFA', c2: '#38BDF8' },
      Zoom: { anim: 'punch-zoom', sound: 'whoosh', opacity: 100, useGrad: false, c1: '#FB923C', c2: '#F43F5E' },
      Slide: { anim: 'slide-right', sound: 'whoosh', opacity: 100, useGrad: false, c1: '#2DD4BF', c2: '#60A5FA' },
      Pop: { anim: 'elastic-pop', sound: 'pop', opacity: 100, useGrad: false, c1: '#E879F9', c2: '#FACC15' },
    };

    const st = styleMap[capStyle];
    const targetY = capPos === 'top' ? -125 : capPos === 'bottom' ? 120 : 0;
    const currentCaptionMode: CaptionDisplayMode = preset.motion.captionMode || 'full-sentence';

    onChange((draft) => {
      draft.lines = chunks.map((text, idx) => {
        const lineFont = distinctFonts[idx % distinctFonts.length];
        const isAccent = idx % 2 === 1;
        const baseColor = isAccent ? st.c2 : st.c1;
        const lineFill = st.useGrad
          ? {
              mode: 'linear' as const,
              solidColor: st.c1,
              stops: [
                { id: makeId('s'), color: st.c1, position: 0, opacity: 100 },
                { id: makeId('s'), color: st.c2, position: 100, opacity: 100 },
              ],
              angle: 110,
              direction: 'custom' as const,
              scale: 100,
              offsetX: 0,
              offsetY: 0,
              opacity: st.opacity,
              reversed: false,
            }
          : solidFill(baseColor, st.opacity);

        return {
          id: makeId('cap'),
          text,
          fontFamily: lineFont,
          fontSize: chunks.length >= 4 ? 36 : chunks.length === 3 ? 42 : 48,
          fontWeight: lineFont.includes('Anton') ? 400 : 900,
          italic: lineFont.includes('Playfair'),
          underline: false,
          strikethrough: false,
          letterSpacing: lineFont.includes('Anton') ? 1.2 : -0.6,
          wordSpacing: 2,
          lineHeight: 0.96,
          textCase: capStyle === 'Bold' || capStyle === 'Zoom' ? 'uppercase' : 'none',
          align: draft.align,
          offsetX: chunks.length >= 3 ? (idx % 2 === 0 ? -12 : 12) : 0,
          offsetY: 0,
          scale: 1,
          rotation: 0,
          fill: lineFill,
          useGroupFill: false,
          isOutlineOnly: false,
          glowColor: baseColor,
          glowStrength: capStyle === 'Transparent' ? 0 : 8,
          entryAnimation: capStyle === 'RGB Trendy' && idx % 2 === 1 ? 'slide-right' : st.anim,
          exitAnimation: 'fade',
          wordOverrides: {},
          letterOverrides: {},
        };
      });
      draft.lineGap = chunks.length >= 3 ? -4 : 4;
      draft.transform.y = targetY;
      draft.transform.x = 0;
      draft.motion.entryAnimation = st.anim;
      draft.motion.granularity = capGran;
      draft.motion.captionMode = currentCaptionMode;
      draft.motion.captionChunkSize = capWordsPerLine;
      draft.motion.unitStaggerFrames = capGran === 'letter' ? 1.6 : capGran === 'word' ? 4 : 0;
      draft.motion.independentLines = true;
      draft.motion.motionBlur = Math.max(9, draft.motion.motionBlur || 0);
      draft.soundFx.masterEnabled = true;
      (['pop', 'whoosh', 'glitch', 'click'] as SoundFxType[]).forEach((k) => {
        draft.soundFx[k].enabled = k === st.sound;
      });
      return draft;
    });
    onSelectLine(0);
    onScopeChange('group');
  };

  const applyAudioPreset = (mode: 'soft' | 'punchy' | 'click' | 'mute' | 'sync') => {
    onChange((d) => {
      if (mode === 'mute') {
        d.soundFx.masterEnabled = false;
        return d;
      }
      d.soundFx.masterEnabled = true;
      if (mode === 'soft') {
        d.soundFx.masterVolume = 42;
        d.soundFx.pop.volume = 55;
        d.soundFx.whoosh.volume = 48;
        d.soundFx.glitch.volume = 35;
        d.soundFx.click.volume = 40;
      } else if (mode === 'punchy') {
        d.soundFx.masterVolume = 78;
        d.soundFx.pop.volume = 82;
        d.soundFx.whoosh.volume = 72;
        d.soundFx.glitch.volume = 55;
        d.soundFx.click.volume = 65;
      } else if (mode === 'click') {
        d.soundFx.masterVolume = 58;
        d.soundFx.pop.enabled = false;
        d.soundFx.whoosh.enabled = false;
        d.soundFx.glitch.enabled = false;
        d.soundFx.click.enabled = true;
        d.soundFx.click.volume = 60;
      } else if (mode === 'sync') {
        const entry = d.motion.entryAnimation;
        const target: SoundFxType = entry.startsWith('typewriter')
          ? 'click'
          : entry.includes('pop') || entry.includes('beat')
          ? 'pop'
          : entry.includes('glitch') || entry.includes('flicker')
          ? 'glitch'
          : 'whoosh';
        d.soundFx.masterVolume = 60;
        (['pop', 'whoosh', 'glitch', 'click'] as SoundFxType[]).forEach((k) => {
          d.soundFx[k].enabled = k === target;
          d.soundFx[k].offsetFrame = 0;
        });
      }
      return d;
    });
  };

  const safeLineIdx = Math.min(Math.max(0, selectedLineIndex), Math.max(0, preset.lines.length - 1));
  const activeLine = preset.lines[safeLineIdx];
  const words = activeLine ? activeLine.text.split(/\s+/).filter(Boolean) : [];
  const safeWordIdx = Math.min(Math.max(0, selectedWordIndex), Math.max(0, words.length - 1));

  const updateLine = (idx: number, patch: Partial<CaptionLine>) => {
    onChange((draft) => {
      draft.lines[idx] = { ...draft.lines[idx], ...patch };
      return draft;
    });
  };

  const updateWordOverride = (patch: Partial<StyleOverride>) => {
    onChange((draft) => {
      const line = draft.lines[safeLineIdx];
      if (!line) return draft;
      line.wordOverrides = {
        ...line.wordOverrides,
        [safeWordIdx]: { ...(line.wordOverrides?.[safeWordIdx] || {}), ...patch },
      };
      return draft;
    });
  };

  const updateLetterOverride = (patch: Partial<StyleOverride>) => {
    onChange((draft) => {
      const line = draft.lines[safeLineIdx];
      if (!line) return draft;
      line.letterOverrides = {
        ...line.letterOverrides,
        [selectedLetterKey]: { ...(line.letterOverrides?.[selectedLetterKey] || {}), ...patch },
      };
      return draft;
    });
  };

  const addLine = () => {
    onChange((draft) => {
      draft.lines.push({
        id: makeId('line'),
        text: 'New line',
        fontFamily: draft.lines[0]?.fontFamily || '"Montserrat", sans-serif',
        fontSize: 42,
        fontWeight: 700,
        italic: false,
        underline: false,
        strikethrough: false,
        letterSpacing: 0,
        wordSpacing: 0,
        lineHeight: 1.0,
        textCase: 'none',
        align: draft.align,
        offsetX: 0,
        offsetY: 0,
        scale: 1,
        rotation: 0,
        fill: solidFill('#FFFFFF'),
        useGroupFill: false,
        wordOverrides: {},
        letterOverrides: {},
      });
      return draft;
    });
    onSelectLine(preset.lines.length);
  };

  const removeLine = (idx: number) => {
    if (preset.lines.length <= 1) return;
    onChange((draft) => {
      draft.lines.splice(idx, 1);
      return draft;
    });
    onSelectLine(Math.max(0, idx - 1));
  };

  const addEffect = (type: SpecialEffectType) => {
    const info = SPECIAL_EFFECT_CATALOG.find((e) => e.type === type)!;
    onChange((draft) => {
      draft.effects.push({
        id: makeId('fx'),
        type,
        label: info.label,
        enabled: true,
        color: info.defaultColor,
        intensity: 70,
        strength: 60,
        size: 50,
        direction: 135,
        opacity: 90,
        blendMode: 'normal',
        animated: type === 'lightSweep' || type === 'glitch' || type === 'distortion',
        keyframeSpeed: 1,
      });
      return draft;
    });
  };

  const updateEffect = (id: string, patch: Partial<EffectLayer>) => {
    onChange((draft) => {
      draft.effects = draft.effects.map((e) => (e.id === id ? { ...e, ...patch } : e));
      return draft;
    });
  };

  const moveEffect = (idx: number, dir: -1 | 1) => {
    onChange((draft) => {
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= draft.effects.length) return draft;
      const arr = [...draft.effects];
      const [item] = arr.splice(idx, 1);
      arr.splice(nextIdx, 0, item);
      draft.effects = arr;
      return draft;
    });
  };

  const activeWordOv: StyleOverride = activeLine?.wordOverrides?.[safeWordIdx] || {};
  const activeLetterOv: StyleOverride = activeLine?.letterOverrides?.[selectedLetterKey] || {};

  return (
    <aside className="flex flex-col h-full bg-[#111317] border-l border-[#232832] overflow-hidden">
      {/* Target Scope Selector: Group / Line / Word / Letter */}
      <div className="px-3 pt-2.5 pb-2 border-b border-[#20242D] space-y-2 shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-[#EDF1F6]">Edit Target</span>
          <span className="text-[10px] font-mono text-[#667085]">
            {selectedScope === 'group'
              ? 'All layers'
              : selectedScope === 'line'
              ? `Line ${safeLineIdx + 1}`
              : selectedScope === 'word'
              ? `L${safeLineIdx + 1} · W${safeWordIdx + 1}`
              : `L${safeLineIdx + 1} · Char ${selectedLetterKey}`}
          </span>
        </div>
        <div className="space-y-1">
          <div className="grid grid-cols-4 gap-1 p-0.5 rounded bg-[#181B21]">
            {(['group', 'line', 'word', 'letter'] as EditScope[]).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => onScopeChange(sc)}
                className={`py-1 text-[10px] font-semibold capitalize rounded transition-colors cursor-pointer ${
                  selectedScope === sc ? 'bg-[#3B82F6] text-white' : 'text-[#98A2B3] hover:text-white'
                }`}
              >
                {sc}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-1 p-0.5 rounded bg-[#151820] border border-[#222733]">
            <button
              type="button"
              onClick={() => setQuickDrawer((d) => (d === 'grad' ? null : 'grad'))}
              className={`py-1 px-1.5 text-[10px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-1 ${
                quickDrawer === 'grad'
                  ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-400 text-white'
                  : 'text-cyan-300 bg-[#1B2332] hover:text-white'
              }`}
              title="1,000 Gradients, Word/Letter Colors & Photoshop .grd Import"
            >
              Grad
            </button>
            <button
              type="button"
              onClick={() => setQuickDrawer((d) => (d === 'presets' ? null : 'presets'))}
              className={`py-1 px-1.5 text-[10px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-1 ${
                quickDrawer === 'presets'
                  ? 'bg-amber-600 text-white'
                  : 'text-amber-300 bg-[#231F16] hover:text-white'
              }`}
              title="Save & apply custom Letter Styles & Full Presets"
            >
              <Sparkles className="w-3 h-3 shrink-0" /> Presets
            </button>
            <button
              type="button"
              onClick={() => setQuickDrawer((d) => (d === 'motion' ? null : 'motion'))}
              className={`py-1 px-1.5 text-[10px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-1 ${
                quickDrawer === 'motion'
                  ? 'bg-emerald-600 text-white'
                  : 'text-emerald-300 bg-[#152420] hover:text-white'
              }`}
              title="Save & apply standalone Motion animations (keeps colors & fonts)"
            >
              <Wind className="w-3 h-3 shrink-0" /> Motion
            </button>
          </div>
        </div>

        {quickDrawer === 'grad' && (
          <GradientSwatchDrawer
            lines={preset.lines}
            selectedScope={selectedScope}
            selectedLineIndex={safeLineIdx}
            selectedWordIndex={safeWordIdx}
            selectedLetterKey={selectedLetterKey}
            onScopeChange={onScopeChange}
            onSelectLine={onSelectLine}
            onSelectWord={onSelectWord}
            onSelectLetter={onSelectLetter}
            onResetWordFill={() => {
              onChange((draft) => {
                const targetLine = draft.lines[safeLineIdx];
                if (!targetLine?.wordOverrides?.[safeWordIdx]) return draft;
                const next = { ...targetLine.wordOverrides[safeWordIdx] };
                delete next.fill;
                targetLine.wordOverrides = { ...targetLine.wordOverrides, [safeWordIdx]: next };
                return draft;
              });
            }}
            onResetLetterFill={() => {
              onChange((draft) => {
                const targetLine = draft.lines[safeLineIdx];
                if (!targetLine?.letterOverrides?.[selectedLetterKey]) return draft;
                const next = { ...targetLine.letterOverrides[selectedLetterKey] };
                delete next.fill;
                targetLine.letterOverrides = { ...targetLine.letterOverrides, [selectedLetterKey]: next };
                return draft;
              });
            }}
            currentOpacity={activeLine?.fill.opacity ?? preset.fill.opacity ?? 100}
            baseFill={activeLine?.fill || preset.fill}
            targetLabel={
              selectedScope === 'group'
                ? 'All'
                : selectedScope === 'line'
                ? `L${safeLineIdx + 1}`
                : selectedScope === 'word'
                ? `L${safeLineIdx + 1}·W${safeWordIdx + 1}`
                : `Char ${selectedLetterKey}`
            }
            onApplyFill={(nextFill) => {
              onChange((draft) => {
                if (selectedScope === 'group') {
                  draft.fill = nextFill;
                  draft.lines.forEach((l) => {
                    l.fill = { ...nextFill, stops: nextFill.stops.map((s) => ({ ...s })) };
                    l.isOutlineOnly = false;
                  });
                } else if (selectedScope === 'line' && draft.lines[safeLineIdx]) {
                  draft.lines[safeLineIdx].fill = nextFill;
                  draft.lines[safeLineIdx].isOutlineOnly = false;
                } else if (selectedScope === 'word' && draft.lines[safeLineIdx]) {
                  draft.lines[safeLineIdx].wordOverrides = {
                    ...draft.lines[safeLineIdx].wordOverrides,
                    [safeWordIdx]: {
                      ...(draft.lines[safeLineIdx].wordOverrides?.[safeWordIdx] || {}),
                      color: undefined,
                      fill: nextFill,
                    },
                  };
                } else if (selectedScope === 'letter' && draft.lines[safeLineIdx]) {
                  draft.lines[safeLineIdx].letterOverrides = {
                    ...draft.lines[safeLineIdx].letterOverrides,
                    [selectedLetterKey]: {
                      ...(draft.lines[safeLineIdx].letterOverrides?.[selectedLetterKey] || {}),
                      color: undefined,
                      fill: nextFill,
                    },
                  };
                }
                return draft;
              });
            }}
            onClose={() => setQuickDrawer(null)}
          />
        )}

        {quickDrawer === 'presets' && (
          <PresetDrawer
            preset={preset}
            activeLine={activeLine}
            selectedScope={selectedScope}
            selectedLineIndex={safeLineIdx}
            selectedWordIndex={safeWordIdx}
            selectedLetterKey={selectedLetterKey}
            customPresets={customPresets}
            onSaveCustomPreset={(name) => onSaveCustomPreset?.(name)}
            onSelectPreset={(p) => onSelectPreset?.(p)}
            onDeleteCustomPreset={(id) => onDeleteCustomPreset?.(id)}
            onApplyLetterStyle={(st) => {
              onChange((draft) => {
                const line = draft.lines[safeLineIdx];
                if (!line) return draft;
                if (selectedScope === 'letter') {
                  line.letterOverrides = {
                    ...line.letterOverrides,
                    [selectedLetterKey]: {
                      ...(line.letterOverrides?.[selectedLetterKey] || {}),
                      ...JSON.parse(JSON.stringify(st)),
                    },
                  };
                } else if (selectedScope === 'word') {
                  line.wordOverrides = {
                    ...line.wordOverrides,
                    [safeWordIdx]: {
                      ...(line.wordOverrides?.[safeWordIdx] || {}),
                      ...JSON.parse(JSON.stringify(st)),
                    },
                  };
                } else {
                  if (st.fontFamily) line.fontFamily = st.fontFamily;
                  if (st.fontWeight) line.fontWeight = st.fontWeight;
                  if (st.italic !== undefined) line.italic = st.italic;
                  if (st.fill?.stops?.length) {
                    line.fill = {
                      ...line.fill,
                      ...JSON.parse(JSON.stringify(st.fill)),
                    };
                    line.isOutlineOnly = false;
                  } else if (st.color) {
                    line.fill = solidFill(st.color, line.fill.opacity);
                    line.isOutlineOnly = false;
                  }
                  if (st.glowColor) line.glowColor = st.glowColor;
                }
                return draft;
              });
            }}
            onClose={() => setQuickDrawer(null)}
          />
        )}

        {quickDrawer === 'motion' && (
          <MotionDrawer
            preset={preset}
            lines={preset.lines}
            selectedScope={selectedScope}
            selectedLineIndex={safeLineIdx}
            selectedWordIndex={safeWordIdx}
            onScopeChange={onScopeChange}
            onSelectLine={onSelectLine}
            onSelectWord={onSelectWord}
            onSetSpeed={(spd) => onChange((d) => { d.motion.speed = spd; return d; })}
            onSetMotionBlur={(blur) => onChange((d) => { d.motion.motionBlur = blur; return d; })}
            onApplyWordMotion={(entry, exit) => {
              onChange((draft) => {
                const targetLine = draft.lines[safeLineIdx];
                if (!targetLine) return draft;
                draft.motion.motionBlur = Math.max(9, draft.motion.motionBlur || 0);
                targetLine.wordOverrides = {
                  ...targetLine.wordOverrides,
                  [safeWordIdx]: {
                    ...(targetLine.wordOverrides?.[safeWordIdx] || {}),
                    entryAnimation: entry,
                    exitAnimation: exit,
                  },
                };
                return draft;
              });
            }}
            onResetWordMotion={() => {
              onChange((draft) => {
                const targetLine = draft.lines[safeLineIdx];
                if (!targetLine?.wordOverrides?.[safeWordIdx]) return draft;
                const next = { ...targetLine.wordOverrides[safeWordIdx] };
                delete next.entryAnimation;
                delete next.exitAnimation;
                targetLine.wordOverrides = { ...targetLine.wordOverrides, [safeWordIdx]: next };
                return draft;
              });
            }}
            onApplyMotion={(m: SavedMotionPreset) => {
              onChange((draft) => {
                if (selectedScope === 'line' && draft.lines[safeLineIdx]) {
                  draft.lines[safeLineIdx].entryAnimation = m.entryAnimation;
                  draft.lines[safeLineIdx].exitAnimation = m.exitAnimation;
                  draft.motion.speed = m.speed;
                  return draft;
                }
                draft.motion.entryAnimation = m.entryAnimation;
                draft.motion.exitAnimation = m.exitAnimation;
                draft.motion.granularity = m.granularity;
                draft.motion.unitStaggerFrames = m.unitStaggerFrames;
                draft.motion.entryFrames = m.entryFrames;
                draft.motion.holdFrames = m.holdFrames;
                draft.motion.exitFrames = m.exitFrames;
                draft.motion.totalFrames = m.entryFrames + m.holdFrames + m.exitFrames;
                draft.motion.speed = m.speed;
                draft.motion.easing = m.easing;
                draft.motion.motionBlur = m.motionBlur;
                draft.motion.bounceStrength = m.bounceStrength;
                draft.motion.shakeStrength = m.shakeStrength;
                draft.motion.independentLines = m.independentLines;
                draft.motion.lineStaggerFrames = m.lineStaggerFrames;
                draft.lines.forEach((ln, idx) => {
                  const perLine = m.lineAnimations?.[idx];
                  ln.entryAnimation = perLine ? perLine.entry : m.entryAnimation;
                  ln.exitAnimation = perLine ? perLine.exit : m.exitAnimation;
                });
                return draft;
              });
            }}
            onClose={() => setQuickDrawer(null)}
          />
        )}

        {/* Always-Visible Quick Controls: Color, Neon/Glow, Word/Letter, 1L–4L Lines */}
        <div className="pt-2 border-t border-[#1F242E] space-y-2">
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 flex-1 min-w-0 cursor-pointer" title="Change text color immediately">
              <input
                type="color"
                value={activeLine?.fill.solidColor || preset.fill.solidColor || '#FFFFFF'}
                onChange={(e) => {
                  const hex = e.target.value;
                  onChange((draft) => {
                    if (selectedScope === 'group') {
                      draft.fill = solidFill(hex);
                      draft.lines.forEach((l) => { l.fill = solidFill(hex); l.isOutlineOnly = false; });
                    } else if (selectedScope === 'word' && draft.lines[safeLineIdx]) {
                      draft.lines[safeLineIdx].wordOverrides = {
                        ...draft.lines[safeLineIdx].wordOverrides,
                        [safeWordIdx]: { ...(draft.lines[safeLineIdx].wordOverrides?.[safeWordIdx] || {}), color: hex },
                      };
                    } else if (draft.lines[safeLineIdx]) {
                      draft.lines[safeLineIdx].fill = solidFill(hex);
                      draft.lines[safeLineIdx].isOutlineOnly = false;
                    }
                    return draft;
                  });
                }}
                className="w-6 h-5 rounded border border-[#303744] bg-transparent cursor-pointer shrink-0 p-0"
              />
              <span className="text-[10px] text-[#DCE2EC] truncate">Color</span>
            </label>

            <label className="flex items-center gap-1.5 flex-1 min-w-0 cursor-pointer" title="Change Neon / Glow color">
              <input
                type="color"
                value={preset.glow.color || '#38BDF8'}
                onChange={(e) => {
                  const hex = e.target.value;
                  onChange((draft) => {
                    draft.glow.enabled = true;
                    draft.glow.color = hex;
                    draft.lines.forEach((l) => { l.glowColor = hex; });
                    return draft;
                  });
                }}
                className="w-6 h-5 rounded border border-[#303744] bg-transparent cursor-pointer shrink-0 p-0"
              />
              <span className="text-[10px] text-[#DCE2EC] truncate">Neon</span>
            </label>

            <button
              type="button"
              onClick={() => onChange((d) => { d.glow.enabled = !d.glow.enabled; return d; })}
              className={`h-5 px-2 rounded text-[9px] font-mono font-semibold border cursor-pointer shrink-0 ${
                preset.glow.enabled
                  ? 'bg-[#1D283A] border-blue-500/60 text-blue-300'
                  : 'bg-[#181B21] border-[#282E3A] text-[#667085]'
              }`}
              title="Toggle Neon / Glow ON or OFF"
            >
              {preset.glow.enabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[#98A2B3] w-9 shrink-0">Neon</span>
            <input
              type="range"
              min={0}
              max={200}
              step={2}
              value={preset.glow.enabled ? preset.glow.intensity : 0}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                onChange((d) => {
                  d.glow.enabled = v > 0;
                  d.glow.intensity = v;
                  d.glow.radius = Math.max(4, Math.min(24, Math.round(v / 7)));
                  return d;
                });
              }}
              className="studio-slider flex-1"
            />
            <span className="font-mono tabular-nums text-[10px] text-[#DCE2EC] w-8 text-right">
              {preset.glow.enabled ? preset.glow.intensity : 0}%
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-0.5 p-0.5 rounded bg-[#181B21] border border-[#252A34]">
              {([
                { v: 'line', label: 'Line' },
                { v: 'word', label: 'Word' },
                { v: 'letter', label: 'Letter' },
              ] as Array<{ v: MotionGranularity; label: string }>).map((u) => (
                <button
                  key={u.v}
                  type="button"
                  onClick={() => onChange((d) => { d.motion.granularity = u.v; return d; })}
                  className={`px-2 py-0.5 text-[9px] font-medium rounded cursor-pointer ${
                    (preset.motion.granularity || 'line') === u.v
                      ? 'bg-[#3B82F6] text-white'
                      : 'text-[#8B95A5] hover:text-white'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-0.5 p-0.5 rounded bg-[#181B21] border border-[#252A34]" title="Quick 1, 2, 3, or 4 line layout with clean spacing">
              {[1, 2, 3, 4].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() =>
                    onChange((d) => {
                      const defaults = ['made', 'by', 'everest', 'motion'];
                      if (count === 1) {
                        const base = d.lines[0];
                        d.lines = [{ ...base, text: 'made by everestmotion', fontSize: Math.min(44, base.fontSize) }];
                        d.lineGap = 0;
                      } else if (count === 2) {
                        const base = d.lines[0];
                        const l2 = d.lines[1] || { ...base, id: makeId('line') };
                        d.lines = [
                          { ...base, text: base.text === 'made by everestmotion' ? 'made by' : base.text, fontSize: 22 },
                          { ...l2, text: l2.text === base.text ? 'everestmotion' : l2.text, fontSize: 50 },
                        ];
                        d.lineGap = 4;
                      } else {
                        while (d.lines.length < count) {
                          const template = d.lines[d.lines.length - 1] || d.lines[0];
                          d.lines.push({
                            ...template,
                            id: makeId('line'),
                            text: defaults[d.lines.length] || `line ${d.lines.length + 1}`,
                            fontSize: d.lines.length === 2 ? 46 : 30,
                            entryAnimation: d.lines.length % 2 === 0 ? 'slide-right' : 'slide-left',
                          });
                        }
                        if (d.lines.length > count) d.lines = d.lines.slice(0, count);
                        d.lineGap = -4;
                        d.motion.independentLines = true;
                      }
                      return d;
                    })
                  }
                  className={`px-1.5 py-0.5 font-mono text-[9px] font-semibold rounded cursor-pointer ${
                    preset.lines.length === count
                      ? 'bg-[#3B82F6] text-white'
                      : 'text-[#8B95A5] hover:text-white'
                  }`}
                >
                  {count}L
                </button>
              ))}
            </div>
          </div>

          {/* Quick Fill Opacity (See-Through Text) + Position Presets */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[#98A2B3] w-9 shrink-0">Opac</span>
            <input
              type="range"
              min={10}
              max={100}
              step={1}
              value={activeLine?.fill.opacity ?? preset.fill.opacity ?? 100}
              onChange={(e) => {
                const op = parseFloat(e.target.value);
                onChange((d) => {
                  d.fill.opacity = op;
                  d.lines.forEach((l) => {
                    l.fill.opacity = op;
                    l.isOutlineOnly = false;
                  });
                  return d;
                });
              }}
              className="studio-slider flex-1"
            />
            <span className="font-mono tabular-nums text-[10px] text-[#DCE2EC] w-8 text-right">
              {activeLine?.fill.opacity ?? preset.fill.opacity ?? 100}%
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[10px] text-[#98A2B3] shrink-0">Move</span>
                {timelineClipCount > 0 && onMoveScopeChange && (
                  <div
                    className="flex items-center gap-0.5 p-0.5 rounded bg-[#151820] border border-[#242934]"
                    title="Separate: move active clip only · All: move all footage clips together"
                  >
                    <button
                      type="button"
                      onClick={() => onMoveScopeChange('separate')}
                      className={`px-1.5 py-0.5 text-[9px] font-medium rounded cursor-pointer ${
                        moveScope === 'separate' ? 'bg-[#3B82F6] text-white' : 'text-[#8B95A5] hover:text-white'
                      }`}
                    >
                      Sep
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveScopeChange('all')}
                      className={`px-1.5 py-0.5 text-[9px] font-medium rounded cursor-pointer ${
                        moveScope === 'all' ? 'bg-emerald-600 text-white' : 'text-[#8B95A5] hover:text-white'
                      }`}
                    >
                      All
                    </button>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-0.5 p-0.5 rounded bg-[#181B21] border border-[#252A34]">
                {([
                  { label: 'Top', y: -125 },
                  { label: 'Mid', y: 0 },
                  { label: 'Bot', y: 120 },
                ]).map((pos) => (
                  <button
                    key={pos.label}
                    type="button"
                    onClick={() =>
                      onUpdatePosition
                        ? onUpdatePosition({ y: pos.y })
                        : onChange((d) => {
                            d.transform.y = pos.y;
                            return d;
                          })
                    }
                    className={`px-2 py-0.5 text-[9px] font-medium rounded cursor-pointer ${
                      Math.abs(preset.transform.y - pos.y) <= 12
                        ? 'bg-[#3B82F6] text-white'
                        : 'text-[#8B95A5] hover:text-white'
                    }`}
                  >
                    {pos.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePosition
                      ? onUpdatePosition({ x: 0, y: 0 })
                      : onChange((d) => {
                          d.transform.x = 0;
                          d.transform.y = 0;
                          return d;
                        })
                  }
                  className="px-1.5 py-0.5 text-[9px] text-[#98A2B3] hover:text-white rounded cursor-pointer"
                  title="Reset X/Y position (or drag directly on preview)"
                >
                  0,0
                </button>
              </div>
              <span className="font-mono tabular-nums text-[9px] text-[#667085] shrink-0">
                {preset.transform.x},{preset.transform.y}
              </span>
            </div>
            {timelineClipCount > 1 && moveScope === 'separate' && onApplyMoveToAll && (
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={onApplyMoveToAll}
                  className="px-2 py-0.5 rounded bg-[#162328] border border-[#29505C] hover:border-cyan-400 text-[9px] text-cyan-200 cursor-pointer"
                >
                  Sync this X,Y to All {timelineClipCount} Clips
                </button>
              </div>
            )}
          </div>

          {/* Caption Mode: Single Word / Multiple Words / Full Sentence */}
          <div className="space-y-1 pt-1 border-t border-[#1F242E]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-medium text-[#B5BEC9]">Caption Mode</span>
              {(preset.motion.captionMode || 'full-sentence') === 'multi-word' && (
                <div className="flex items-center gap-0.5">
                  {[2, 3, 4].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setCapWordsPerLine(n);
                        onChange((d) => { d.motion.captionChunkSize = n; return d; });
                      }}
                      className={`px-1.5 py-0.5 rounded font-mono text-[9px] cursor-pointer ${
                        (preset.motion.captionChunkSize || 2) === n
                          ? 'bg-[#3B82F6] text-white'
                          : 'bg-[#181B21] text-[#8B95A5] hover:text-white'
                      }`}
                    >
                      {n}W
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="grid grid-cols-4 gap-0.5 p-0.5 rounded bg-[#181B21] border border-[#252A34]">
              {([
                { v: 'single-word', label: '1 Word' },
                { v: 'multi-word', label: 'Multi-Word' },
                { v: 'full-sentence', label: 'Sentence' },
                { v: 'karaoke', label: 'Karaoke' },
              ] as Array<{ v: CaptionDisplayMode; label: string }>).map((m) => (
                <button
                  key={m.v}
                  type="button"
                  onClick={() =>
                    onChange((d) => {
                      d.motion.captionMode = m.v;
                      if (m.v === 'multi-word' && !d.motion.captionChunkSize) {
                        d.motion.captionChunkSize = capWordsPerLine >= 2 ? capWordsPerLine : 2;
                      }
                      return d;
                    })
                  }
                  className={`py-1 px-1 text-[9px] font-medium rounded whitespace-nowrap cursor-pointer ${
                    (preset.motion.captionMode || 'full-sentence') === m.v
                      ? 'bg-[#3B82F6] text-white'
                      : 'text-[#8B95A5] hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Always-Visible Per-Word Size (Big / Small) Controls */}
          {activeLine && words.length > 0 && (
            <div className="space-y-1.5 pt-1.5 border-t border-[#1F242E]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-medium text-[#B5BEC9]">Word Size</span>
                {preset.lines.length > 1 && (
                  <div className="flex items-center gap-0.5">
                    {preset.lines.map((ln, idx) => (
                      <button
                        key={ln.id}
                        type="button"
                        onClick={() => {
                          onSelectLine(idx);
                          onSelectWord(0);
                          onScopeChange('word');
                        }}
                        className={`px-1.5 py-0.5 rounded font-mono text-[9px] cursor-pointer ${
                          safeLineIdx === idx
                            ? 'bg-[#2A3242] text-blue-300 border border-blue-500/50'
                            : 'bg-[#181B21] text-[#7D8796] hover:text-white'
                        }`}
                      >
                        L{idx + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-1">
                {words.map((w, wi) => {
                  const isSel = selectedScope === 'word' && safeWordIdx === wi;
                  const ovScale = activeLine.wordOverrides?.[wi]?.fontSizeScale;
                  return (
                    <button
                      key={`${activeLine.id}-qw-${wi}`}
                      type="button"
                      onClick={() => {
                        onSelectWord(wi);
                        onScopeChange('word');
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] border cursor-pointer transition-colors ${
                        isSel
                          ? 'bg-[#3B82F6] border-[#3B82F6] text-white font-semibold'
                          : 'bg-[#181B21] border-[#262B35] text-[#DCE2EC] hover:border-[#3B82F6]/60'
                      }`}
                    >
                      {w}
                      {ovScale !== undefined && Math.abs(ovScale - 1) > 0.02 && (
                        <span className="ml-1 font-mono text-[8px] opacity-80">{ovScale.toFixed(1)}×</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  type="range"
                  min={0.4}
                  max={2.6}
                  step={0.05}
                  value={activeWordOv.fontSizeScale ?? 1}
                  onChange={(e) => {
                    if (selectedScope !== 'word') onScopeChange('word');
                    updateWordOverride({ fontSizeScale: parseFloat(e.target.value) });
                  }}
                  className="studio-slider flex-1"
                />
                <span className="font-mono tabular-nums text-[10px] text-[#DCE2EC] w-8 text-right shrink-0">
                  {(activeWordOv.fontSizeScale ?? 1).toFixed(2)}×
                </span>
                <div className="flex items-center gap-0.5 shrink-0">
                  {([
                    { label: 'S', val: 0.68, title: 'Small word (0.68×)' },
                    { label: 'M', val: 1, title: 'Normal word (1×)' },
                    { label: 'L', val: 1.55, title: 'Big word (1.55×)' },
                  ]).map((b) => (
                    <button
                      key={b.label}
                      type="button"
                      title={b.title}
                      onClick={() => {
                        if (selectedScope !== 'word') onScopeChange('word');
                        updateWordOverride({ fontSizeScale: b.val });
                      }}
                      className={`w-5 h-5 rounded font-mono text-[9px] font-semibold cursor-pointer ${
                        Math.abs((activeWordOv.fontSizeScale ?? 1) - b.val) < 0.04
                          ? 'bg-[#3B82F6] text-white'
                          : 'bg-[#181B21] text-[#98A2B3] hover:text-white border border-[#262B35]'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="grid grid-cols-5 border-b border-[#20242D] bg-[#0F1115] shrink-0">
        {([
          { id: 'text', label: 'Text' },
          { id: 'style', label: 'Style' },
          { id: 'fx', label: 'FX / 3D' },
          { id: 'motion', label: 'Motion' },
          { id: 'audio', label: 'Sound' },
        ] as Array<{ id: InspectorTab; label: string }>).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`py-2 text-[11px] font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === t.id
                ? 'border-[#3B82F6] text-[#EDF1F6] bg-[#14171D]'
                : 'border-transparent text-[#7D8796] hover:text-[#DCE2EC]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto">
        {/* ================= TAB 1: TEXT & FONT ================= */}
        {tab === 'text' && (
          <>
            <Section title="Auto Word-by-Word Captions" defaultOpen={false}>
              <div className="space-y-2">
                <textarea
                  rows={2}
                  value={capScript}
                  onChange={(e) => setCapScript(e.target.value)}
                  placeholder="Paste script or dialogue to split word-by-word..."
                  className="w-full p-2 rounded bg-[#1A1E25] border border-[#2C323E] text-[11px] text-[#EDF1F6] placeholder:text-[#5E6778] focus:outline-none focus:border-[#3B82F6] resize-none"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <label className="space-y-1">
                    <span className="text-[10px] text-[#98A2B3]">Trendy Style</span>
                    <select
                      value={capStyle}
                      onChange={(e) => setCapStyle(e.target.value as typeof capStyle)}
                      className="w-full h-7 px-1.5 rounded bg-[#1A1E25] border border-[#2C323E] text-[10px] text-[#EDF1F6]"
                    >
                      {(['RGB Trendy', 'Gradient', 'Bold', 'Transparent', 'Bounce', 'Typewriter', 'Dynamic', 'Zoom', 'Slide', 'Pop'] as const).map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[10px] text-[#98A2B3]">Reveal Unit</span>
                    <select
                      value={capGran}
                      onChange={(e) => setCapGran(e.target.value as MotionGranularity)}
                      className="w-full h-7 px-1.5 rounded bg-[#1A1E25] border border-[#2C323E] text-[10px] text-[#EDF1F6]"
                    >
                      <option value="word">Word by Word</option>
                      <option value="line">Line by Line</option>
                      <option value="letter">Letter by Letter</option>
                    </select>
                  </label>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-[#98A2B3]">Words/line</span>
                    {[1, 2, 3, 4].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setCapWordsPerLine(n)}
                        className={`w-6 h-6 rounded text-[10px] font-mono cursor-pointer ${
                          capWordsPerLine === n ? 'bg-[#3B82F6] text-white' : 'bg-[#1A1E25] text-[#8B95A5] hover:text-white'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-0.5 p-0.5 rounded bg-[#181B21]">
                    {(['top', 'center', 'bottom'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setCapPos(p)}
                        className={`px-1.5 py-0.5 text-[9px] capitalize rounded cursor-pointer ${
                          capPos === p ? 'bg-[#2A3242] text-white' : 'text-[#7D8796] hover:text-white'
                        }`}
                      >
                        {p === 'center' ? 'Mid' : p}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={generateWordByWordCaptions}
                  className="w-full h-7 rounded bg-[#3B82F6] hover:bg-blue-500 text-[11px] font-semibold text-white cursor-pointer"
                >
                  Generate Captions
                </button>
              </div>
            </Section>

            <Section
              title="Caption Layers"
              action={
                <button
                  type="button"
                  onClick={addLine}
                  className="h-6 px-2 rounded bg-[#1E222A] border border-[#2C323E] text-[10px] text-[#EDF1F6] hover:border-[#3B82F6] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Line
                </button>
              }
            >
              <div className="space-y-1.5">
                {preset.lines.map((line, idx) => (
                  <div
                    key={line.id}
                    onClick={() => onSelectLine(idx)}
                    className={`flex items-center gap-1.5 p-1.5 rounded border cursor-pointer transition-colors ${
                      idx === safeLineIdx
                        ? 'bg-[#1A2233] border-[#3B82F6]/70'
                        : 'bg-[#161920] border-[#252A34] hover:border-[#384050]'
                    }`}
                  >
                    <span className="font-mono text-[10px] text-[#667085] w-4 text-center shrink-0">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={line.text}
                      onChange={(e) => updateLine(idx, { text: e.target.value })}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 min-w-0 bg-transparent text-[12px] text-[#EDF1F6] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeLine(idx);
                      }}
                      disabled={preset.lines.length <= 1}
                      className="p-1 text-[#667085] hover:text-red-400 disabled:opacity-25 cursor-pointer"
                      title="Delete line"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </Section>

            {/* Word / Letter quick selector when in those scopes */}
            {(selectedScope === 'word' || selectedScope === 'letter') && activeLine && (
              <Section title={selectedScope === 'word' ? 'Select Word to Override' : 'Select Letter to Override'}>
                {selectedScope === 'word' ? (
                  <div className="flex flex-wrap gap-1.5">
                    {words.map((w, wi) => (
                      <button
                        key={wi}
                        type="button"
                        onClick={() => onSelectWord(wi)}
                        className={`px-2 py-1 text-[11px] rounded border cursor-pointer ${
                          wi === safeWordIdx
                            ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                            : 'bg-[#1A1E25] border-[#2A303C] text-[#DCE2EC]'
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {words.map((w, wi) =>
                      w.split('').map((ch, ci) => {
                        const key = `${wi}:${ci}`;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => onSelectLetter(key)}
                            className={`w-6 h-6 text-[11px] font-mono rounded border cursor-pointer ${
                              selectedLetterKey === key
                                ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                                : 'bg-[#1A1E25] border-[#2A303C] text-[#DCE2EC]'
                            }`}
                          >
                            {ch}
                          </button>
                        );
                      })
                    )}
                  </div>
                )}

                {selectedScope === 'word' && (
                  <div className="space-y-2.5 pt-2 border-t border-[#232832]">
                    <ColorPickerField
                      label="Word Color"
                      color={activeWordOv.color || activeLine.fill.solidColor}
                      onChange={(hex) => updateWordOverride({ color: hex })}
                      compact
                    />
                    <SliderRow
                      label="Scale Multiplier"
                      value={activeWordOv.fontSizeScale ?? 1}
                      min={0.5}
                      max={2.2}
                      step={0.05}
                      unit="×"
                      onChange={(v) => updateWordOverride({ fontSizeScale: v })}
                    />
                    <SliderRow
                      label="Offset Y"
                      value={activeWordOv.offsetY ?? 0}
                      min={-60}
                      max={60}
                      unit="px"
                      onChange={(v) => updateWordOverride({ offsetY: v })}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChange((draft) => {
                          delete draft.lines[safeLineIdx].wordOverrides[safeWordIdx];
                          return draft;
                        })
                      }
                      className="w-full py-1 text-[10px] rounded bg-[#1E222A] text-[#98A2B3] hover:text-white cursor-pointer"
                    >
                      Clear Word Override
                    </button>
                  </div>
                )}

                {selectedScope === 'letter' && (
                  <div className="space-y-2.5 pt-2 border-t border-[#232832]">
                    <ColorPickerField
                      label="Letter Color"
                      color={activeLetterOv.color || activeLine.fill.solidColor}
                      onChange={(hex) => updateLetterOverride({ color: hex })}
                      compact
                    />
                    <SliderRow
                      label="Scale"
                      value={activeLetterOv.fontSizeScale ?? 1}
                      min={0.5}
                      max={2.4}
                      step={0.05}
                      unit="×"
                      onChange={(v) => updateLetterOverride({ fontSizeScale: v })}
                    />
                    <SliderRow
                      label="Rotation"
                      value={activeLetterOv.rotation ?? 0}
                      min={-45}
                      max={45}
                      unit="°"
                      onChange={(v) => updateLetterOverride({ rotation: v })}
                    />
                    <SliderRow
                      label="Offset Y"
                      value={activeLetterOv.offsetY ?? 0}
                      min={-40}
                      max={40}
                      unit="px"
                      onChange={(v) => updateLetterOverride({ offsetY: v })}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChange((draft) => {
                          delete draft.lines[safeLineIdx].letterOverrides[selectedLetterKey];
                          return draft;
                        })
                      }
                      className="w-full py-1 text-[10px] rounded bg-[#1E222A] text-[#98A2B3] hover:text-white cursor-pointer"
                    >
                      Clear Letter Override
                    </button>
                  </div>
                )}
              </Section>
            )}

            {activeLine && (
              <Section title={`1. Text & Font · Line ${safeLineIdx + 1}`}>
                <label className="space-y-1 block">
                  <span className="text-[11px] text-[#98A2B3]">Font Family</span>
                  <select
                    value={activeLine.fontFamily}
                    onChange={(e) => updateLine(safeLineIdx, { fontFamily: e.target.value })}
                    className="w-full h-8 px-2 rounded bg-[#1A1E25] border border-[#2A303C] text-[12px] text-[#EDF1F6]"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label} — {f.category}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span className="text-[11px] text-[#98A2B3]">Weight</span>
                    <select
                      value={activeLine.fontWeight}
                      onChange={(e) => updateLine(safeLineIdx, { fontWeight: Number(e.target.value) })}
                      className="w-full h-7 px-2 rounded bg-[#1A1E25] border border-[#2A303C] text-[11px] text-[#EDF1F6]"
                    >
                      {[400, 500, 600, 700, 800, 900].map((w) => (
                        <option key={w} value={w}>{w}</option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-[#98A2B3]">Case</span>
                    <select
                      value={activeLine.textCase}
                      onChange={(e) => updateLine(safeLineIdx, { textCase: e.target.value as CaptionLine['textCase'] })}
                      className="w-full h-7 px-2 rounded bg-[#1A1E25] border border-[#2A303C] text-[11px] text-[#EDF1F6]"
                    >
                      <option value="none">As Typed</option>
                      <option value="uppercase">UPPERCASE</option>
                      <option value="lowercase">lowercase</option>
                      <option value="capitalize">Title Case</option>
                    </select>
                  </label>
                </div>

                {/* Quick Style Toggle Bar */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateLine(safeLineIdx, { fontWeight: activeLine.fontWeight >= 800 ? 500 : 900 })}
                    className={`flex-1 h-7 flex items-center justify-center rounded border cursor-pointer ${
                      activeLine.fontWeight >= 800 ? 'bg-[#3B82F6] border-[#3B82F6] text-white' : 'bg-[#1A1E25] border-[#2A303C] text-[#98A2B3]'
                    }`}
                    title="Bold"
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateLine(safeLineIdx, { italic: !activeLine.italic })}
                    className={`flex-1 h-7 flex items-center justify-center rounded border cursor-pointer ${
                      activeLine.italic ? 'bg-[#3B82F6] border-[#3B82F6] text-white' : 'bg-[#1A1E25] border-[#2A303C] text-[#98A2B3]'
                    }`}
                    title="Italic"
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateLine(safeLineIdx, { underline: !activeLine.underline })}
                    className={`flex-1 h-7 flex items-center justify-center rounded border cursor-pointer ${
                      activeLine.underline ? 'bg-[#3B82F6] border-[#3B82F6] text-white' : 'bg-[#1A1E25] border-[#2A303C] text-[#98A2B3]'
                    }`}
                    title="Underline"
                  >
                    <Underline className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateLine(safeLineIdx, { strikethrough: !activeLine.strikethrough })}
                    className={`flex-1 h-7 flex items-center justify-center rounded border cursor-pointer ${
                      activeLine.strikethrough ? 'bg-[#3B82F6] border-[#3B82F6] text-white' : 'bg-[#1A1E25] border-[#2A303C] text-[#98A2B3]'
                    }`}
                    title="Strikethrough"
                  >
                    <Strikethrough className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Alignment + Wrap */}
                <div className="flex items-center gap-1.5">
                  <div className="flex flex-1 p-0.5 rounded bg-[#181B21]">
                    {([
                      { id: 'left', icon: AlignLeft },
                      { id: 'center', icon: AlignCenter },
                      { id: 'right', icon: AlignRight },
                    ] as const).map(({ id, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          onChange((d) => {
                            d.align = id;
                            d.lines[safeLineIdx].align = id;
                            return d;
                          });
                        }}
                        className={`flex-1 h-6 flex items-center justify-center rounded cursor-pointer ${
                          activeLine.align === id ? 'bg-[#3B82F6] text-white' : 'text-[#98A2B3]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center gap-1.5 text-[11px] text-[#98A2B3] cursor-pointer px-1">
                    <input
                      type="checkbox"
                      checked={preset.wrap}
                      onChange={(e) => onChange((d) => ({ ...d, wrap: e.target.checked }))}
                      className="accent-blue-500"
                    />
                    Wrap
                  </label>
                </div>

                <SliderRow label="Font Size" value={activeLine.fontSize} min={14} max={140} unit="px" onChange={(v) => updateLine(safeLineIdx, { fontSize: v })} />
                <SliderRow label="Letter Spacing" value={activeLine.letterSpacing} min={-8} max={24} step={0.5} unit="px" onChange={(v) => updateLine(safeLineIdx, { letterSpacing: v })} />
                <SliderRow label="Word Spacing" value={activeLine.wordSpacing} min={-10} max={40} unit="px" onChange={(v) => updateLine(safeLineIdx, { wordSpacing: v })} />
                <SliderRow label="Line Height" value={activeLine.lineHeight} min={0.7} max={2} step={0.02} onChange={(v) => updateLine(safeLineIdx, { lineHeight: v })} />
                <SliderRow label="Group Line Gap" value={preset.lineGap} min={-32} max={48} unit="px" onChange={(v) => onChange((d) => ({ ...d, lineGap: v }))} />

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-1.5 text-[11px] text-[#98A2B3] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!activeLine.isOutlineOnly}
                      onChange={(e) => updateLine(safeLineIdx, { isOutlineOnly: e.target.checked })}
                      className="accent-blue-500"
                    />
                    Hollow Outline Text
                  </label>
                  <button
                    type="button"
                    onClick={() => updateLine(safeLineIdx, { offsetX: 0, offsetY: 0, rotation: 0 })}
                    className="text-[10px] text-[#7D8796] hover:text-white cursor-pointer"
                  >
                    Reset Pos
                  </button>
                </div>
                <SliderRow label="Line Offset X" value={activeLine.offsetX} min={-240} max={240} unit="px" onChange={(v) => updateLine(safeLineIdx, { offsetX: v })} />
                <SliderRow label="Line Offset Y" value={activeLine.offsetY} min={-160} max={160} unit="px" onChange={(v) => updateLine(safeLineIdx, { offsetY: v })} />
              </Section>
            )}

            <Section title="9. Transform" defaultOpen={false}>
              {timelineClipCount > 0 && onMoveScopeChange && (
                <div className="p-2 rounded bg-[#151820] border border-[#232936] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-medium text-[#B5BEC9]">Move Target</span>
                    <div className="flex items-center gap-0.5 p-0.5 rounded bg-[#10131A] border border-[#242A36]">
                      <button
                        type="button"
                        onClick={() => onMoveScopeChange('separate')}
                        className={`px-2 py-0.5 rounded text-[9px] font-medium cursor-pointer ${
                          moveScope === 'separate' ? 'bg-[#3B82F6] text-white' : 'text-[#8B95A5] hover:text-white'
                        }`}
                      >
                        Separate Clip
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveScopeChange('all')}
                        className={`px-2 py-0.5 rounded text-[9px] font-medium cursor-pointer ${
                          moveScope === 'all' ? 'bg-emerald-600 text-white' : 'text-[#8B95A5] hover:text-white'
                        }`}
                      >
                        All Footage ({timelineClipCount})
                      </button>
                    </div>
                  </div>
                  {timelineClipCount > 1 && onApplyMoveToAll && (
                    <button
                      type="button"
                      onClick={onApplyMoveToAll}
                      className="w-full h-6 rounded bg-[#162328] border border-[#29505C] hover:border-cyan-400 text-[10px] font-medium text-cyan-200 cursor-pointer"
                    >
                      Apply Current Position ({preset.transform.x}, {preset.transform.y}) to All Footage
                    </button>
                  )}
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <SliderRow
                  label="Pos X"
                  value={preset.transform.x}
                  min={-400}
                  max={400}
                  unit="px"
                  onChange={(v) =>
                    onUpdatePosition
                      ? onUpdatePosition({ x: v })
                      : onChange((d) => {
                          d.transform.x = v;
                          return d;
                        })
                  }
                />
                <SliderRow
                  label="Pos Y"
                  value={preset.transform.y}
                  min={-300}
                  max={300}
                  unit="px"
                  onChange={(v) =>
                    onUpdatePosition
                      ? onUpdatePosition({ y: v })
                      : onChange((d) => {
                          d.transform.y = v;
                          return d;
                        })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#98A2B3]">Uniform Scale</span>
                <button
                  type="button"
                  onClick={() => onChange((d) => { d.transform.uniformScale = !d.transform.uniformScale; return d; })}
                  className="h-6 px-2 rounded bg-[#1A1E25] border border-[#2A303C] text-[10px] text-[#EDF1F6] flex items-center gap-1 cursor-pointer"
                >
                  {preset.transform.uniformScale ? <Link2 className="w-3 h-3 text-blue-400" /> : <Unlink2 className="w-3 h-3" />}
                  {preset.transform.uniformScale ? 'Locked' : 'Free'}
                </button>
              </div>
              <SliderRow
                label="Scale X"
                value={preset.transform.scaleX}
                min={0.25}
                max={2.4}
                step={0.02}
                unit="×"
                onChange={(v) =>
                  onChange((d) => {
                    d.transform.scaleX = v;
                    if (d.transform.uniformScale) d.transform.scaleY = v;
                    return d;
                  })
                }
              />
              <SliderRow
                label="Scale Y"
                value={preset.transform.scaleY}
                min={0.25}
                max={2.4}
                step={0.02}
                unit="×"
                onChange={(v) =>
                  onChange((d) => {
                    d.transform.scaleY = v;
                    if (d.transform.uniformScale) d.transform.scaleX = v;
                    return d;
                  })
                }
              />
              <SliderRow label="Rotation" value={preset.transform.rotation} min={-180} max={180} unit="°" onChange={(v) => onChange((d) => { d.transform.rotation = v; return d; })} />
              <div className="grid grid-cols-2 gap-2">
                <SliderRow label="Skew X" value={preset.transform.skewX} min={-45} max={45} unit="°" onChange={(v) => onChange((d) => { d.transform.skewX = v; return d; })} />
                <SliderRow label="Skew Y" value={preset.transform.skewY} min={-45} max={45} unit="°" onChange={(v) => onChange((d) => { d.transform.skewY = v; return d; })} />
              </div>
              <SliderRow label="Opacity" value={preset.transform.opacity} min={0} max={100} unit="%" onChange={(v) => onChange((d) => { d.transform.opacity = v; return d; })} />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onChange((d) => { d.transform.flipH = !d.transform.flipH; return d; })}
                  className={`h-7 flex items-center justify-center gap-1.5 rounded border text-[11px] cursor-pointer ${
                    preset.transform.flipH ? 'bg-[#3B82F6] border-[#3B82F6] text-white' : 'bg-[#1A1E25] border-[#2A303C] text-[#98A2B3]'
                  }`}
                >
                  <FlipHorizontal className="w-3.5 h-3.5" /> Flip H
                </button>
                <button
                  type="button"
                  onClick={() => onChange((d) => { d.transform.flipV = !d.transform.flipV; return d; })}
                  className={`h-7 flex items-center justify-center gap-1.5 rounded border text-[11px] cursor-pointer ${
                    preset.transform.flipV ? 'bg-[#3B82F6] border-[#3B82F6] text-white' : 'bg-[#1A1E25] border-[#2A303C] text-[#98A2B3]'
                  }`}
                >
                  <FlipVertical className="w-3.5 h-3.5" /> Flip V
                </button>
              </div>
              <div className="space-y-1">
                <span className="text-[11px] text-[#98A2B3]">Anchor Point</span>
                <div className="grid grid-cols-3 gap-1 w-24">
                  {[0, 50, 100].map((ay) =>
                    [0, 50, 100].map((ax) => {
                      const active = preset.transform.anchorX === ax && preset.transform.anchorY === ay;
                      return (
                        <button
                          key={`${ax}-${ay}`}
                          type="button"
                          onClick={() => onChange((d) => { d.transform.anchorX = ax; d.transform.anchorY = ay; return d; })}
                          className={`h-5 rounded border cursor-pointer ${
                            active ? 'bg-[#3B82F6] border-[#3B82F6]' : 'bg-[#1A1E25] border-[#2A303C] hover:border-[#64748B]'
                          }`}
                          title={`Anchor ${ax}% / ${ay}%`}
                        />
                      );
                    })
                  )}
                </div>
              </div>
            </Section>

            <div className="px-3 py-3 border-b border-[#20242D] bg-[#0F1218] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wide text-[#DCE2EC]">
                  Timeline & Batch Captions
                </span>
                {timelineClipCount > 0 && (
                  <span className="font-mono text-[10px] text-blue-300">
                    {timelineClipCount} {timelineClipCount === 1 ? 'clip' : 'clips'} on track
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onAddToTimeline}
                  className="h-9 px-2.5 rounded bg-[#181D27] border border-[#2D3647] hover:border-[#3B82F6] hover:bg-[#1E2635] text-[11px] font-semibold text-[#EDF1F6] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  title="Insert editable native graphics clip at current playhead position"
                >
                  <Film className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">Add to Timeline</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenGenerateCaptions}
                  className="h-9 px-2.5 rounded bg-[#3B82F6] hover:bg-blue-500 text-[11px] font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  title="Open multilingual speech & 4,950+ preset caption generator"
                >
                  <CheckSquare className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Generate Captions</span>
                </button>
              </div>
              {timelineClipCount > 0 && (
                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={onApplyPresetToSelected}
                    className="h-7 px-2 rounded bg-[#172133] border border-[#2A4169] hover:border-[#3B82F6] text-[10px] font-medium text-blue-200 cursor-pointer truncate"
                  >
                    Apply to Selected ({selectedClipCount})
                  </button>
                  <button
                    type="button"
                    onClick={onApplyPresetToAll}
                    className="h-7 px-2 rounded bg-[#162328] border border-[#29505C] hover:border-cyan-400 text-[10px] font-medium text-cyan-200 cursor-pointer truncate"
                  >
                    Apply to All ({timelineClipCount})
                  </button>
                </div>
              )}
              <p className="text-[10px] text-[#7D8796] leading-snug">
                Add to Timeline inserts a native graphics clip at the playhead. Double-click any clip to reopen Caption Studio.
              </p>
            </div>
          </>
        )}

        {/* ================= TAB 2: FILL, STROKE, SHADOW, GLOW ================= */}
        {tab === 'style' && (
          <>
            <Section title={`2. Fill & Gradient · ${selectedScope === 'group' ? 'Group' : `Line ${safeLineIdx + 1}`}`}>
              {selectedScope === 'line' && activeLine ? (
                <GradientEditor
                  fill={activeLine.useGroupFill ? preset.fill : activeLine.fill}
                  onChange={(nextFill) =>
                    updateLine(safeLineIdx, { fill: nextFill, useGroupFill: false })
                  }
                />
              ) : (
                <GradientEditor
                  fill={preset.fill}
                  onChange={(nextFill) =>
                    onChange((draft) => {
                      draft.fill = nextFill;
                      draft.lines[safeLineIdx].fill = nextFill;
                      return draft;
                    })
                  }
                />
              )}
            </Section>

            <Section
              title="3. Stroke & Outline"
              action={
                <button
                  type="button"
                  onClick={() =>
                    onChange((draft) => {
                      const st: StrokeLayer = {
                        id: makeId('st'),
                        enabled: true,
                        useGradient: false,
                        color: '#FFFFFF',
                        gradientEndColor: '#3B82F6',
                        gradientAngle: 90,
                        width: 2,
                        opacity: 100,
                        position: 'outside',
                        join: 'round',
                        softness: 0,
                      };
                      draft.strokes.push(st);
                      return draft;
                    })
                  }
                  className="h-6 px-2 rounded bg-[#1E222A] border border-[#2C323E] text-[10px] text-[#EDF1F6] hover:border-[#3B82F6] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add
                </button>
              }
            >
              <div className="space-y-3">
                {preset.strokes.map((st, idx) => (
                  <div key={st.id} className="p-2.5 rounded bg-[#161920] border border-[#242934] space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#DCE2EC] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={st.enabled}
                          onChange={(e) =>
                            onChange((d) => { d.strokes[idx].enabled = e.target.checked; return d; })
                          }
                          className="accent-blue-500"
                        />
                        Stroke {idx + 1}
                      </label>
                      {preset.strokes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onChange((d) => { d.strokes.splice(idx, 1); return d; })}
                          className="text-[#667085] hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <ColorPickerField
                      label="Color"
                      color={st.color}
                      onChange={(hex) => onChange((d) => { d.strokes[idx].color = hex; return d; })}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-0.5">
                        <span className="text-[10px] text-[#98A2B3]">Position</span>
                        <select
                          value={st.position}
                          onChange={(e) => onChange((d) => { d.strokes[idx].position = e.target.value as StrokeLayer['position']; return d; })}
                          className="w-full h-6 px-1.5 rounded bg-[#1E222A] border border-[#2C323E] text-[10px]"
                        >
                          <option value="outside">Outside</option>
                          <option value="center">Center</option>
                          <option value="inside">Inside</option>
                        </select>
                      </label>
                      <label className="space-y-0.5">
                        <span className="text-[10px] text-[#98A2B3]">Join</span>
                        <select
                          value={st.join}
                          onChange={(e) => onChange((d) => { d.strokes[idx].join = e.target.value as StrokeLayer['join']; return d; })}
                          className="w-full h-6 px-1.5 rounded bg-[#1E222A] border border-[#2C323E] text-[10px]"
                        >
                          <option value="round">Round</option>
                          <option value="miter">Miter</option>
                          <option value="bevel">Bevel</option>
                        </select>
                      </label>
                    </div>
                    <SliderRow label="Width" value={st.width} min={0} max={18} step={0.5} unit="px" onChange={(v) => onChange((d) => { d.strokes[idx].width = v; return d; })} />
                    <SliderRow label="Opacity" value={st.opacity} min={0} max={100} unit="%" onChange={(v) => onChange((d) => { d.strokes[idx].opacity = v; return d; })} />
                    <SliderRow label="Softness" value={st.softness} min={0} max={12} step={0.5} unit="px" onChange={(v) => onChange((d) => { d.strokes[idx].softness = v; return d; })} />
                  </div>
                ))}
              </div>
            </Section>

            <Section
              title="4. Shadow"
              action={
                <button
                  type="button"
                  onClick={() =>
                    onChange((draft) => {
                      const sh: ShadowLayer = {
                        id: makeId('sh'),
                        enabled: true,
                        type: 'drop',
                        color: '#000000',
                        opacity: 60,
                        angle: 135,
                        distance: 10,
                        offsetX: 6,
                        offsetY: 10,
                        blur: 18,
                        softness: 40,
                        spread: 0,
                      };
                      draft.shadows.push(sh);
                      return draft;
                    })
                  }
                  className="h-6 px-2 rounded bg-[#1E222A] border border-[#2C323E] text-[10px] text-[#EDF1F6] hover:border-[#3B82F6] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add
                </button>
              }
            >
              <div className="space-y-3">
                {preset.shadows.map((sh, idx) => (
                  <div key={sh.id} className="p-2.5 rounded bg-[#161920] border border-[#242934] space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#DCE2EC] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sh.enabled}
                          onChange={(e) => onChange((d) => { d.shadows[idx].enabled = e.target.checked; return d; })}
                          className="accent-blue-500"
                        />
                        Shadow {idx + 1} ({sh.type})
                      </label>
                      {preset.shadows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onChange((d) => { d.shadows.splice(idx, 1); return d; })}
                          className="text-[#667085] hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <ColorPickerField label="Color" color={sh.color} onChange={(hex) => onChange((d) => { d.shadows[idx].color = hex; return d; })} />
                    <div className="grid grid-cols-2 gap-2">
                      <SliderRow label="Offset X" value={sh.offsetX} min={-60} max={60} unit="px" onChange={(v) => onChange((d) => { d.shadows[idx].offsetX = v; return d; })} />
                      <SliderRow label="Offset Y" value={sh.offsetY} min={-60} max={60} unit="px" onChange={(v) => onChange((d) => { d.shadows[idx].offsetY = v; return d; })} />
                    </div>
                    <SliderRow label="Blur" value={sh.blur} min={0} max={70} unit="px" onChange={(v) => onChange((d) => { d.shadows[idx].blur = v; return d; })} />
                    <SliderRow label="Opacity" value={sh.opacity} min={0} max={100} unit="%" onChange={(v) => onChange((d) => { d.shadows[idx].opacity = v; return d; })} />
                    <SliderRow label="Angle" value={sh.angle} min={0} max={360} unit="°" onChange={(v) => {
                      const rad = (v * Math.PI) / 180;
                      onChange((d) => {
                        d.shadows[idx].angle = v;
                        d.shadows[idx].offsetX = Math.round(Math.cos(rad) * d.shadows[idx].distance);
                        d.shadows[idx].offsetY = Math.round(Math.sin(rad) * d.shadows[idx].distance);
                        return d;
                      });
                    }} />
                  </div>
                ))}
              </div>
            </Section>

            <Section title="5. Glow & Neon">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#DCE2EC] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preset.glow.enabled}
                    onChange={(e) => onChange((d) => { d.glow.enabled = e.target.checked; return d; })}
                    className="accent-blue-500"
                  />
                  Enable Glow
                </label>
                <div className="flex items-center gap-2 text-[10px] text-[#98A2B3]">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preset.glow.outerGlow}
                      onChange={(e) => onChange((d) => { d.glow.outerGlow = e.target.checked; return d; })}
                      className="accent-blue-500"
                    />
                    Outer
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preset.glow.innerGlow}
                      onChange={(e) => onChange((d) => { d.glow.innerGlow = e.target.checked; return d; })}
                      className="accent-blue-500"
                    />
                    Inner
                  </label>
                </div>
              </div>
              <ColorPickerField
                label="Primary Glow"
                color={preset.glow.color}
                onChange={(hex) =>
                  onChange((d) => {
                    d.glow.color = hex;
                    d.lines.forEach((l) => {
                      if (l.glowColor) l.glowColor = hex;
                    });
                    return d;
                  })
                }
              />
              <ColorPickerField
                label="Secondary Glow"
                color={preset.glow.secondaryColor}
                onChange={(hex) => onChange((d) => { d.glow.secondaryColor = hex; return d; })}
              />
              <SliderRow label="Intensity" value={preset.glow.intensity} min={0} max={200} unit="%" onChange={(v) => onChange((d) => { d.glow.intensity = v; return d; })} />
              <SliderRow label="Radius" value={preset.glow.radius} min={0} max={100} unit="px" onChange={(v) => {
                onChange((d) => {
                  d.glow.radius = v;
                  d.lines.forEach((l) => { if (l.glowStrength !== undefined) l.glowStrength = v; });
                  return d;
                });
              }} />
              <SliderRow label="Spread" value={preset.glow.spread} min={0} max={60} unit="%" onChange={(v) => onChange((d) => { d.glow.spread = v; return d; })} />
              <SliderRow label="Opacity" value={preset.glow.opacity} min={0} max={100} unit="%" onChange={(v) => onChange((d) => { d.glow.opacity = v; return d; })} />
              <SliderRow label="Neon Intensity" value={preset.glow.neonIntensity} min={0} max={100} unit="%" onChange={(v) => onChange((d) => { d.glow.neonIntensity = v; return d; })} />
              <SliderRow label="Neon Flicker" value={preset.glow.neonFlicker} min={0} max={100} unit="%" onChange={(v) => onChange((d) => { d.glow.neonFlicker = v; return d; })} />
              <label className="space-y-1 block">
                <span className="text-[11px] text-[#98A2B3]">Glow Animation</span>
                <select
                  value={preset.glow.animation}
                  onChange={(e) => onChange((d) => { d.glow.animation = e.target.value as GlowAnimMode; return d; })}
                  className="w-full h-7 px-2 rounded bg-[#1A1E25] border border-[#2A303C] text-[11px]"
                >
                  <option value="none">Static</option>
                  <option value="slide-glow">Slide Glow Sweep</option>
                  <option value="pulse">Soft Pulse</option>
                  <option value="breathe">Calm Breathe</option>
                  <option value="flicker">Subtle Flicker</option>
                  <option value="wave">Wave Glow</option>
                </select>
              </label>
            </Section>
          </>
        )}

        {/* ================= TAB 3: SPECIAL FX, 3D, DECORATIONS ================= */}
        {tab === 'fx' && (
          <>
            <Section title="6 & 12. Effect Layer Stack">
              <div className="flex items-center gap-1.5">
                <select
                  value={addEffectType}
                  onChange={(e) => setAddEffectType(e.target.value as SpecialEffectType)}
                  className="flex-1 min-w-0 h-7 px-2 rounded bg-[#1A1E25] border border-[#2A303C] text-[11px]"
                >
                  {SPECIAL_EFFECT_CATALOG.map((item) => (
                    <option key={item.type} value={item.type}>{item.label}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => addEffect(addEffectType)}
                  className="h-7 px-2.5 rounded bg-[#3B82F6] hover:bg-blue-500 text-white text-[11px] font-medium flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add
                </button>
              </div>

              {effectClipboard && (
                <button
                  type="button"
                  onClick={() => onChange((d) => { d.effects.push({ ...effectClipboard, id: makeId('fx') }); return d; })}
                  className="w-full h-7 rounded bg-[#1A2233] border border-[#3B82F6]/50 text-blue-300 text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ClipboardPaste className="w-3 h-3" /> Paste "{effectClipboard.label}"
                </button>
              )}

              {preset.effects.length === 0 ? (
                <div className="py-4 text-center text-[11px] text-[#667085] border border-dashed border-[#272D38] rounded">
                  No special effects applied. Add metallic, chrome, light sweep, glitch, or blur above.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {preset.effects.map((fx, idx) => (
                    <div key={fx.id} className="p-2.5 rounded bg-[#161920] border border-[#252A34] space-y-2">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => updateEffect(fx.id, { enabled: !fx.enabled })}
                            className="text-[#98A2B3] hover:text-white cursor-pointer"
                            title="Toggle effect"
                          >
                            {fx.enabled ? <Eye className="w-3.5 h-3.5 text-blue-400" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>
                          <span className={`text-[11px] font-semibold truncate ${fx.enabled ? 'text-[#EDF1F6]' : 'text-[#667085]'}`}>
                            {fx.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button type="button" onClick={() => moveEffect(idx, -1)} className="p-1 text-[#667085] hover:text-white cursor-pointer" title="Move up"><ArrowUp className="w-3 h-3" /></button>
                          <button type="button" onClick={() => moveEffect(idx, 1)} className="p-1 text-[#667085] hover:text-white cursor-pointer" title="Move down"><ArrowDown className="w-3 h-3" /></button>
                          <button type="button" onClick={() => setEffectClipboard({ type: fx.type, label: fx.label, enabled: fx.enabled, color: fx.color, intensity: fx.intensity, strength: fx.strength, size: fx.size, direction: fx.direction, opacity: fx.opacity, blendMode: fx.blendMode, animated: fx.animated, keyframeSpeed: fx.keyframeSpeed })} className="p-1 text-[#667085] hover:text-white cursor-pointer" title="Copy settings"><ClipboardCopy className="w-3 h-3" /></button>
                          <button type="button" onClick={() => onChange((d) => { d.effects.splice(idx + 1, 0, { ...fx, id: makeId('fx') }); return d; })} className="p-1 text-[#667085] hover:text-white cursor-pointer" title="Duplicate"><Copy className="w-3 h-3" /></button>
                          <button type="button" onClick={() => updateEffect(fx.id, { intensity: 65, strength: 55, size: 45, opacity: 90, direction: 135, blendMode: 'normal' })} className="p-1 text-[#667085] hover:text-white cursor-pointer" title="Reset"><RotateCcw className="w-3 h-3" /></button>
                          <button type="button" onClick={() => onChange((d) => { d.effects = d.effects.filter((e) => e.id !== fx.id); return d; })} className="p-1 text-[#667085] hover:text-red-400 cursor-pointer" title="Remove"><Trash2 className="w-3 h-3" /></button>
                        </div>
                      </div>

                      <ColorPickerField label="Color" color={fx.color} onChange={(hex) => updateEffect(fx.id, { color: hex })} compact />
                      <div className="grid grid-cols-2 gap-2">
                        <SliderRow label="Intensity" value={fx.intensity} min={0} max={100} unit="%" onChange={(v) => updateEffect(fx.id, { intensity: v })} />
                        <SliderRow label="Strength" value={fx.strength} min={0} max={100} unit="%" onChange={(v) => updateEffect(fx.id, { strength: v })} />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <SliderRow label="Size" value={fx.size} min={0} max={100} unit="%" onChange={(v) => updateEffect(fx.id, { size: v })} />
                        <SliderRow label="Opacity" value={fx.opacity} min={0} max={100} unit="%" onChange={(v) => updateEffect(fx.id, { opacity: v })} />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="space-y-0.5">
                          <span className="text-[10px] text-[#98A2B3]">Blend Mode</span>
                          <select
                            value={fx.blendMode}
                            onChange={(e) => updateEffect(fx.id, { blendMode: e.target.value as BlendModeOption })}
                            className="w-full h-6 px-1.5 rounded bg-[#1E222A] border border-[#2C323E] text-[10px]"
                          >
                            {BLEND_MODES.map((bm) => (
                              <option key={bm} value={bm}>{bm}</option>
                            ))}
                          </select>
                        </label>
                        <SliderRow label="Direction" value={fx.direction} min={0} max={360} unit="°" onChange={(v) => updateEffect(fx.id, { direction: v })} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Section>

            <Section title="7. 3D & Metallic Properties">
              <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#DCE2EC] cursor-pointer">
                <input
                  type="checkbox"
                  checked={preset.threeD.enabled}
                  onChange={(e) => onChange((d) => { d.threeD.enabled = e.target.checked; return d; })}
                  className="accent-blue-500"
                />
                Enable 3D Depth & Perspective
              </label>
              <SliderRow label="Extrusion Depth" value={preset.threeD.extrusionDepth} min={0} max={24} unit="px" onChange={(v) => onChange((d) => { d.threeD.enabled = true; d.threeD.extrusionDepth = v; return d; })} />
              <ColorPickerField label="Extrusion Color" color={preset.threeD.extrusionColor} onChange={(hex) => onChange((d) => { d.threeD.extrusionColor = hex; return d; })} />
              <SliderRow label="Bevel Size" value={preset.threeD.bevelSize} min={0} max={10} step={0.5} unit="px" onChange={(v) => onChange((d) => { d.threeD.bevelSize = v; return d; })} />
              <ColorPickerField label="Highlight Color" color={preset.threeD.highlightColor} onChange={(hex) => onChange((d) => { d.threeD.highlightColor = hex; return d; })} />
              <SliderRow label="Metallic Intensity" value={preset.threeD.metallicIntensity} min={0} max={100} unit="%" onChange={(v) => onChange((d) => { d.threeD.metallicIntensity = v; return d; })} />
              <SliderRow label="Reflection" value={preset.threeD.reflectionIntensity} min={0} max={100} unit="%" onChange={(v) => onChange((d) => { d.threeD.reflectionIntensity = v; return d; })} />
              <SliderRow label="Light Direction" value={preset.threeD.lightDirection} min={0} max={360} unit="°" onChange={(v) => onChange((d) => { d.threeD.lightDirection = v; return d; })} />
              <SliderRow label="Perspective" value={preset.threeD.perspective} min={300} max={1800} unit="px" onChange={(v) => onChange((d) => { d.threeD.perspective = v; return d; })} />
              <div className="grid grid-cols-3 gap-2">
                <SliderRow label="Rot X" value={preset.threeD.rotateX} min={-45} max={45} unit="°" onChange={(v) => onChange((d) => { d.threeD.enabled = true; d.threeD.rotateX = v; return d; })} />
                <SliderRow label="Rot Y" value={preset.threeD.rotateY} min={-45} max={45} unit="°" onChange={(v) => onChange((d) => { d.threeD.enabled = true; d.threeD.rotateY = v; return d; })} />
                <SliderRow label="Rot Z" value={preset.threeD.rotateZ} min={-45} max={45} unit="°" onChange={(v) => onChange((d) => { d.threeD.enabled = true; d.threeD.rotateZ = v; return d; })} />
              </div>
            </Section>

            <Section title="8. Background & Decorations">
              <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#DCE2EC] cursor-pointer">
                <input
                  type="checkbox"
                  checked={preset.background.enabled}
                  onChange={(e) => onChange((d) => { d.background.enabled = e.target.checked; return d; })}
                  className="accent-blue-500"
                />
                Caption Backdrop Card
              </label>
              {preset.background.enabled && (
                <div className="space-y-2 pl-2 border-l border-[#2B3140]">
                  <ColorPickerField label="BG Color" color={preset.background.color} onChange={(hex) => onChange((d) => { d.background.color = hex; return d; })} compact />
                  <SliderRow label="Opacity" value={preset.background.opacity} min={0} max={100} unit="%" onChange={(v) => onChange((d) => { d.background.opacity = v; return d; })} />
                  <div className="grid grid-cols-2 gap-2">
                    <SliderRow label="Pad X" value={preset.background.paddingX} min={0} max={64} unit="px" onChange={(v) => onChange((d) => { d.background.paddingX = v; return d; })} />
                    <SliderRow label="Pad Y" value={preset.background.paddingY} min={0} max={48} unit="px" onChange={(v) => onChange((d) => { d.background.paddingY = v; return d; })} />
                  </div>
                  <SliderRow label="Radius" value={preset.background.cornerRadius} min={0} max={48} unit="px" onChange={(v) => onChange((d) => { d.background.cornerRadius = v; return d; })} />
                  <SliderRow label="Border Width" value={preset.background.borderThickness} min={0} max={10} unit="px" onChange={(v) => onChange((d) => { d.background.borderThickness = v; return d; })} />
                </div>
              )}

              <div className="pt-2 border-t border-[#232832] space-y-2">
                <label className="space-y-1 block">
                  <span className="text-[11px] text-[#98A2B3]">Vector Decoration Shape</span>
                  <select
                    value={preset.decoration.shape}
                    onChange={(e) =>
                      onChange((d) => {
                        const shape = e.target.value as DecorationShape;
                        d.decoration.shape = shape;
                        d.decoration.enabled = shape !== 'none';
                        return d;
                      })
                    }
                    className="w-full h-7 px-2 rounded bg-[#1A1E25] border border-[#2A303C] text-[11px]"
                  >
                    {DEC_SHAPES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </label>

                {preset.decoration.enabled && preset.decoration.shape !== 'none' && (
                  <>
                    <ColorPickerField label="Accent Color" color={preset.decoration.color} onChange={(hex) => onChange((d) => { d.decoration.color = hex; return d; })} compact />
                    {preset.decoration.shape === 'ghost-currency' && (
                      <label className="space-y-1 block">
                        <span className="text-[11px] text-[#98A2B3]">Ghost Outline Text</span>
                        <input
                          type="text"
                          value={preset.decoration.ghostText || '$500'}
                          onChange={(e) => onChange((d) => { d.decoration.ghostText = e.target.value; return d; })}
                          className="w-full h-7 px-2 rounded bg-[#1A1E25] border border-[#2A303C] text-[11px]"
                        />
                      </label>
                    )}
                    <SliderRow label="Size" value={preset.decoration.size} min={40} max={200} unit="%" onChange={(v) => onChange((d) => { d.decoration.size = v; return d; })} />
                    <div className="grid grid-cols-2 gap-2">
                      <SliderRow label="Offset X" value={preset.decoration.offsetX} min={-160} max={160} unit="px" onChange={(v) => onChange((d) => { d.decoration.offsetX = v; return d; })} />
                      <SliderRow label="Offset Y" value={preset.decoration.offsetY} min={-120} max={120} unit="px" onChange={(v) => onChange((d) => { d.decoration.offsetY = v; return d; })} />
                    </div>
                    <SliderRow label="Thickness" value={preset.decoration.thickness} min={1} max={12} step={0.5} unit="px" onChange={(v) => onChange((d) => { d.decoration.thickness = v; return d; })} />
                    <SliderRow label="Opacity" value={preset.decoration.opacity} min={10} max={100} unit="%" onChange={(v) => onChange((d) => { d.decoration.opacity = v; return d; })} />
                  </>
                )}
              </div>
            </Section>
          </>
        )}

        {/* ================= TAB 4: MOTION & KEYFRAMES ================= */}
        {tab === 'motion' && (
          <>
            <Section title="10. Entry & Exit Animation (100+)">
              <div className="space-y-1">
                <span className="text-[11px] text-[#98A2B3]">Motion Unit</span>
                <div className="grid grid-cols-3 gap-1 p-0.5 rounded bg-[#181B21]">
                  {([
                    { value: 'line', label: 'Line' },
                    { value: 'word', label: 'Word-by-Word' },
                    { value: 'letter', label: 'Letter-by-Letter' },
                  ] as Array<{ value: MotionGranularity; label: string }>).map((u) => (
                    <button
                      key={u.value}
                      type="button"
                      onClick={() => onChange((d) => { d.motion.granularity = u.value; return d; })}
                      className={`py-1 text-[10px] font-medium rounded cursor-pointer transition-colors whitespace-nowrap ${
                        (preset.motion.granularity || 'line') === u.value
                          ? 'bg-[#3B82F6] text-white'
                          : 'text-[#98A2B3] hover:text-white'
                      }`}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>

              {(preset.motion.granularity === 'word' || preset.motion.granularity === 'letter') && (
                <SliderRow
                  label={preset.motion.granularity === 'word' ? 'Word Stagger' : 'Letter Stagger'}
                  value={preset.motion.unitStaggerFrames ?? (preset.motion.granularity === 'letter' ? 1.6 : 4)}
                  min={0.5}
                  max={18}
                  step={0.5}
                  unit="f"
                  onChange={(v) => onChange((d) => { d.motion.unitStaggerFrames = v; return d; })}
                />
              )}

              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="text-[11px] text-[#98A2B3]">Entry</span>
                  <select
                    value={preset.motion.entryAnimation}
                    onChange={(e) => {
                      const val = e.target.value as AnimationType;
                      onChange((d) => {
                        d.motion.entryAnimation = val;
                        d.lines.forEach((l) => { l.entryAnimation = val; });
                        return d;
                      });
                    }}
                    className="w-full h-7 px-1.5 rounded bg-[#1A1E25] border border-[#2A303C] text-[11px]"
                  >
                    <GroupedMotionOptions />
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-[#98A2B3]">Exit</span>
                  <select
                    value={preset.motion.exitAnimation}
                    onChange={(e) => {
                      const val = e.target.value as AnimationType;
                      onChange((d) => {
                        d.motion.exitAnimation = val;
                        d.lines.forEach((l) => { l.exitAnimation = val; });
                        return d;
                      });
                    }}
                    className="w-full h-7 px-1.5 rounded bg-[#1A1E25] border border-[#2A303C] text-[11px]"
                  >
                    <GroupedMotionOptions />
                  </select>
                </label>
              </div>
              <div className="space-y-2 p-2.5 rounded bg-[#161920] border border-[#242934]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-[#DCE2EC]">Animation Speed (Slow-Mo)</span>
                  <span className="font-mono tabular-nums text-[11px] text-blue-400">
                    {preset.motion.speed.toFixed(2)}×
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {[0.15, 0.25, 0.5, 0.75, 1, 1.5, 2].map((spd) => {
                    const active = Math.abs(preset.motion.speed - spd) < 0.02;
                    return (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => onChange((d) => { d.motion.speed = spd; return d; })}
                        className={`h-6 rounded font-mono tabular-nums text-[10px] border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#3B82F6] border-[#3B82F6] text-white font-semibold'
                            : 'bg-[#1A1E25] border-[#2A303C] text-[#98A2B3] hover:text-white'
                        }`}
                      >
                        {spd}×
                      </button>
                    );
                  })}
                </div>
                <SliderRow label="Fine Speed" value={preset.motion.speed} min={0.1} max={2.5} step={0.05} unit="×" onChange={(v) => onChange((d) => { d.motion.speed = v; return d; })} />
              </div>

              <SliderRow
                label="Entry Duration"
                value={preset.motion.entryFrames}
                min={6}
                max={90}
                unit="f"
                onChange={(v) => onChange((d) => {
                  d.motion.entryFrames = v;
                  d.motion.totalFrames = Math.max(40, v + d.motion.holdFrames + d.motion.exitFrames);
                  return d;
                })}
              />
              <SliderRow
                label="Hold Duration"
                value={preset.motion.holdFrames}
                min={10}
                max={180}
                unit="f"
                onChange={(v) => onChange((d) => {
                  d.motion.holdFrames = v;
                  d.motion.totalFrames = Math.max(40, d.motion.entryFrames + v + d.motion.exitFrames);
                  return d;
                })}
              />
              <SliderRow
                label="Exit Duration"
                value={preset.motion.exitFrames}
                min={6}
                max={90}
                unit="f"
                onChange={(v) => onChange((d) => {
                  d.motion.exitFrames = v;
                  d.motion.totalFrames = Math.max(40, d.motion.entryFrames + d.motion.holdFrames + v);
                  return d;
                })}
              />
              <SliderRow label="Intensity" value={preset.motion.intensity} min={0} max={100} unit="%" onChange={(v) => onChange((d) => { d.motion.intensity = v; return d; })} />
              <SliderRow label="Bounce Strength" value={preset.motion.bounceStrength} min={0} max={100} unit="%" onChange={(v) => onChange((d) => { d.motion.bounceStrength = v; return d; })} />
              <SliderRow label="Shake Strength" value={preset.motion.shakeStrength} min={0} max={100} unit="%" onChange={(v) => onChange((d) => { d.motion.shakeStrength = v; return d; })} />
              <SliderRow label="Motion Blur" value={preset.motion.motionBlur} min={0} max={20} unit="px" onChange={(v) => onChange((d) => { d.motion.motionBlur = v; return d; })} />
              <div className="pt-1 border-t border-[#232832] space-y-2">
                <label className="flex items-center gap-1.5 text-[11px] text-[#DCE2EC] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preset.motion.independentLines}
                    onChange={(e) => onChange((d) => { d.motion.independentLines = e.target.checked; return d; })}
                    className="accent-blue-500"
                  />
                  Independent Line Animation
                </label>
                {preset.motion.independentLines && (
                  <div className="space-y-2 pt-1">
                    <SliderRow label="Line Stagger" value={preset.motion.lineStaggerFrames} min={0} max={24} unit="f" onChange={(v) => onChange((d) => { d.motion.lineStaggerFrames = v; return d; })} />
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] font-medium text-[#98A2B3] block">Per-Line Animation Choreography</span>
                      {preset.lines.map((ln, idx) => (
                        <div key={ln.id} className="grid grid-cols-[1fr_1fr_1fr] items-center gap-1.5 bg-[#161920] p-1.5 rounded border border-[#242934]">
                          <span className="text-[10px] text-[#DCE2EC] truncate">
                            L{idx + 1}: {ln.text}
                          </span>
                          <select
                            value={ln.entryAnimation || preset.motion.entryAnimation}
                            onChange={(e) => updateLine(idx, { entryAnimation: e.target.value as AnimationType })}
                            className="h-6 px-1 rounded bg-[#1E222A] border border-[#2C323E] text-[10px]"
                            title={`Line ${idx + 1} entry`}
                          >
                            <GroupedMotionOptions />
                          </select>
                          <select
                            value={ln.exitAnimation || preset.motion.exitAnimation}
                            onChange={(e) => updateLine(idx, { exitAnimation: e.target.value as AnimationType })}
                            className="h-6 px-1 rounded bg-[#1E222A] border border-[#2C323E] text-[10px]"
                            title={`Line ${idx + 1} exit`}
                          >
                            <GroupedMotionOptions />
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Section>

            <Section title="Bezier Curve & Easing">
              <BezierCurveEditor
                bezier={preset.motion.bezier}
                easing={preset.motion.easing}
                onChange={(bezier, easing) =>
                  onChange((d) => {
                    d.motion.bezier = bezier;
                    d.motion.easing = easing;
                    return d;
                  })
                }
              />
            </Section>

            <Section
              title={`Keyframes (${preset.motion.keyframes.length})`}
              action={
                <button
                  type="button"
                  onClick={() =>
                    onChange((d) => {
                      d.motion.keyframes.push({
                        id: makeId('kf'),
                        frame: Math.round(currentFrame),
                        property: 'scale',
                        value: 1.12,
                        easing: d.motion.easing,
                      });
                      return d;
                    })
                  }
                  className="h-6 px-2 rounded bg-[#1E222A] border border-[#2C323E] text-[10px] text-[#EDF1F6] hover:border-[#3B82F6] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> @f{Math.round(currentFrame)}
                </button>
              }
            >
              {preset.motion.keyframes.length === 0 ? (
                <div className="text-[11px] text-[#667085] py-2">
                  Add keyframes at the current playhead frame to animate scale, opacity, X/Y, rotation, blur, or glow.
                </div>
              ) : (
                <div className="space-y-2">
                  {preset.motion.keyframes.map((kf, idx) => (
                    <div key={kf.id} className="flex items-center gap-1.5 bg-[#161920] p-1.5 rounded border border-[#252A34]">
                      <span className="font-mono tabular-nums text-[10px] text-blue-400 w-9 shrink-0">f{kf.frame}</span>
                      <select
                        value={kf.property}
                        onChange={(e) => onChange((d) => { d.motion.keyframes[idx].property = e.target.value as typeof kf.property; return d; })}
                        className="h-6 px-1 rounded bg-[#1E222A] border border-[#2C323E] text-[10px] flex-1"
                      >
                        <option value="scale">Scale</option>
                        <option value="opacity">Opacity</option>
                        <option value="x">Pos X</option>
                        <option value="y">Pos Y</option>
                        <option value="rotation">Rotate</option>
                        <option value="blur">Blur</option>
                        <option value="glow">Glow</option>
                      </select>
                      <input
                        type="number"
                        step="0.1"
                        value={kf.value}
                        onChange={(e) => onChange((d) => { d.motion.keyframes[idx].value = parseFloat(e.target.value) || 0; return d; })}
                        className="w-12 h-6 px-1 rounded bg-[#1E222A] border border-[#2C323E] font-mono tabular-nums text-[10px] text-right"
                      />
                      <button
                        type="button"
                        onClick={() => onChange((d) => { d.motion.keyframes.splice(idx, 1); return d; })}
                        className="p-0.5 text-[#667085] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Section>
          </>
        )}

        {/* ================= TAB 5: SOUND FX & SOUND FOLDER ================= */}
        {tab === 'audio' && (
          <>
            <Section
              title={`Sound Folder (${folderSounds.length})`}
              action={
                <label className="h-6 px-2 rounded bg-[#1E2534] border border-blue-500/50 hover:border-blue-400 text-[10px] font-medium text-blue-300 flex items-center gap-1 cursor-pointer whitespace-nowrap">
                  <Upload className="w-3 h-3" /> Add Sound
                  <input
                    type="file"
                    accept="audio/*,.wav,.mp3,.ogg,.m4a"
                    multiple
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      e.target.value = '';
                      if (files.length === 0) return;
                      for (const file of files) {
                        try {
                          const added = await addCustomSoundFile(file, 'pop');
                          setSoundNotice(`Added "${added.name}" to Sound Folder`);
                        } catch {
                          setSoundNotice('Could not read audio file');
                        }
                      }
                      setFolderSounds(getAllFolderSounds());
                      window.setTimeout(() => setSoundNotice(null), 2400);
                    }}
                    className="hidden"
                  />
                </label>
              }
            >
              <div className="flex items-center gap-1.5 text-[10px] text-[#98A2B3]">
                <FolderOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Studio SFX + your added audio folder (.wav / .mp3)</span>
              </div>
              {soundNotice && <div className="text-[10px] text-emerald-400">{soundNotice}</div>}

              <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-0.5">
                {folderSounds.map((sfx) => {
                  const isAssignedChannel = (['pop', 'whoosh', 'glitch', 'click'] as SoundFxType[]).find(
                    (c) => preset.soundFx[c].soundId === sfx.id
                  );
                  return (
                    <div
                      key={sfx.id}
                      className={`p-2 rounded border space-y-1.5 ${
                        isAssignedChannel
                          ? 'bg-[#152033] border-blue-500/60'
                          : 'bg-[#161920] border-[#242934]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Music className="w-3 h-3 text-blue-400 shrink-0" />
                          <span className="text-[11px] font-medium text-[#EDF1F6] truncate">{sfx.name}</span>
                          {!sfx.builtIn && (
                            <span className="text-[8.5px] px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-300 shrink-0">
                              Custom
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => playSoundSample(sfx.id, preset.soundFx.masterVolume || 80, true)}
                            className="h-5 px-1.5 rounded bg-[#1E2534] border border-blue-500/40 text-[9px] text-blue-300 hover:text-white flex items-center gap-1 cursor-pointer"
                            title="Play sound"
                          >
                            <Play className="w-2.5 h-2.5" /> Play
                          </button>
                          {!sfx.builtIn && (
                            <button
                              type="button"
                              onClick={() => {
                                removeCustomSound(sfx.id);
                                setFolderSounds(getAllFolderSounds());
                              }}
                              className="p-0.5 text-[#667085] hover:text-rose-400 cursor-pointer"
                              title="Delete custom sound"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 flex-wrap">
                        <span className="text-[9px] text-[#7D8796] mr-0.5">Assign:</span>
                        {(['pop', 'whoosh', 'glitch', 'click'] as SoundFxType[]).map((targetCh) => {
                          const assigned =
                            preset.soundFx[targetCh].soundId === sfx.id && preset.soundFx[targetCh].enabled;
                          return (
                            <button
                              key={targetCh}
                              type="button"
                              onClick={() => {
                                playSoundSample(sfx.id, preset.soundFx.masterVolume || 80, true);
                                onChange((d) => {
                                  d.soundFx.masterEnabled = true;
                                  d.soundFx[targetCh].enabled = true;
                                  d.soundFx[targetCh].soundId = sfx.id;
                                  return d;
                                });
                              }}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-medium capitalize cursor-pointer ${
                                assigned
                                  ? 'bg-[#3B82F6] text-white'
                                  : 'bg-[#1D222D] text-[#98A2B3] hover:text-white'
                              }`}
                            >
                              {targetCh}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Section>

            <Section title="11. Web Audio Sound FX">
              <div className="flex items-center justify-between pb-1">
                <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#EDF1F6] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preset.soundFx.masterEnabled}
                    onChange={(e) => onChange((d) => { d.soundFx.masterEnabled = e.target.checked; return d; })}
                    className="accent-blue-500"
                  />
                  Master Sound Sync
                </label>
                <span className="font-mono tabular-nums text-[10px] text-[#98A2B3]">{preset.soundFx.masterVolume}%</span>
              </div>
              <SliderRow
                label="Master Volume"
                value={preset.soundFx.masterVolume}
                min={0}
                max={100}
                unit="%"
                onChange={(v) => onChange((d) => { d.soundFx.masterVolume = v; return d; })}
              />

              <div className="flex flex-wrap gap-1.5 pb-2 border-b border-[#232832]">
                <button
                  type="button"
                  onClick={() => applyAudioPreset('sync')}
                  className="h-6 px-2 rounded bg-[#1E2534] border border-blue-500/50 text-[10px] text-blue-300 hover:border-blue-400 cursor-pointer"
                >
                  Auto-Sync
                </button>
                <button
                  type="button"
                  onClick={() => applyAudioPreset('soft')}
                  className="h-6 px-2 rounded bg-[#181B21] border border-[#2A303C] text-[10px] text-[#DCE2EC] hover:text-white cursor-pointer"
                >
                  Soft Studio
                </button>
                <button
                  type="button"
                  onClick={() => applyAudioPreset('punchy')}
                  className="h-6 px-2 rounded bg-[#181B21] border border-[#2A303C] text-[10px] text-[#DCE2EC] hover:text-white cursor-pointer"
                >
                  Punchy
                </button>
                <button
                  type="button"
                  onClick={() => applyAudioPreset('click')}
                  className="h-6 px-2 rounded bg-[#181B21] border border-[#2A303C] text-[10px] text-[#DCE2EC] hover:text-white cursor-pointer"
                >
                  Click Only
                </button>
                <button
                  type="button"
                  onClick={() => applyAudioPreset('mute')}
                  className="h-6 px-2 rounded bg-[#181B21] border border-[#2A303C] text-[10px] text-rose-300 hover:border-rose-400 cursor-pointer"
                >
                  Mute All
                </button>
              </div>

              <div className="space-y-2.5 pt-2">
                {(['pop', 'whoosh', 'glitch', 'click'] as SoundFxType[]).map((type) => {
                  const ch = preset.soundFx[type];
                  return (
                    <div key={type} className="p-2.5 rounded bg-[#161920] border border-[#242934] space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-1.5 text-[11px] font-semibold capitalize text-[#EDF1F6] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={ch.enabled}
                            onChange={(e) => onChange((d) => { d.soundFx[type].enabled = e.target.checked; return d; })}
                            className="accent-blue-500"
                          />
                          {type}
                        </label>
                        <button
                          type="button"
                          onClick={() => playSoundFx(type, (ch.volume * preset.soundFx.masterVolume) / 100, true, ch.soundId)}
                          className="h-6 px-2 rounded bg-[#1E222A] border border-[#2C323E] text-[10px] text-blue-300 hover:border-[#3B82F6] flex items-center gap-1 cursor-pointer"
                        >
                          <Volume2 className="w-3 h-3" /> Test
                        </button>
                      </div>
                      <label className="space-y-1 block">
                        <span className="text-[10px] text-[#98A2B3]">Sound Sample</span>
                        <select
                          value={ch.soundId || 'synth'}
                          onChange={(e) => {
                            const val = e.target.value;
                            onChange((d) => {
                              d.soundFx[type].soundId = val === 'synth' ? undefined : val;
                              return d;
                            });
                            if (val !== 'synth') {
                              playSoundSample(val, (ch.volume * preset.soundFx.masterVolume) / 100, true);
                            }
                          }}
                          className="w-full h-6 px-1.5 rounded bg-[#1E222A] border border-[#2C323E] text-[10px] text-[#EDF1F6]"
                        >
                          <option value="synth">Built-in Synth ({type})</option>
                          {folderSounds.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <SliderRow label="Volume" value={ch.volume} min={0} max={100} unit="%" onChange={(v) => onChange((d) => { d.soundFx[type].volume = v; return d; })} />
                      <SliderRow label="Trigger Frame" value={ch.offsetFrame} min={0} max={Math.max(30, preset.motion.totalFrames - 1)} unit="f" onChange={(v) => onChange((d) => { d.soundFx[type].offsetFrame = v; return d; })} />
                    </div>
                  );
                })}
              </div>
            </Section>
          </>
        )}
      </div>
    </aside>
  );
};
