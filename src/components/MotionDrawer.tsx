import React, { useMemo, useState } from 'react';
import { BookmarkPlus, RotateCcw, Search, Trash2, Wind, X } from 'lucide-react';
import type {
  AnimationType,
  CaptionLine,
  CaptionPreset,
  EditScope,
  MotionConfig,
  MotionGranularity,
} from '../types/caption';
import { MOTION_CATALOG } from '../types/caption';

export type MotionPresetGroup =
  | 'All'
  | '2027'
  | 'My Motions'
  | 'Slide'
  | 'Pop'
  | 'Bounce'
  | 'Zoom'
  | 'Rotation'
  | 'Stretch'
  | 'Reveal / Type'
  | 'Dynamic / Kinetic';

export interface SavedMotionPreset {
  id: string;
  name: string;
  group: Exclude<MotionPresetGroup, 'All'>;
  builtIn?: boolean;
  entryAnimation: AnimationType;
  exitAnimation: AnimationType;
  granularity: MotionGranularity;
  unitStaggerFrames: number;
  entryFrames: number;
  holdFrames: number;
  exitFrames: number;
  speed: number;
  easing: MotionConfig['easing'];
  motionBlur: number;
  bounceStrength: number;
  shakeStrength: number;
  independentLines: boolean;
  lineStaggerFrames: number;
  lineAnimations?: Array<{ entry: AnimationType; exit: AnimationType }>;
}

const MOTION_STORAGE_KEY = 'everest_motion_custom_motions_v1';

// =========================================================================
// GENERATE 120 DISTINCT MOTION PRESETS (HEAVY ON SLIDES + EVERY MOTION FAMILY)
// =========================================================================
function buildMotionLibrary120(): SavedMotionPreset[] {
  const list: SavedMotionPreset[] = [];

  // 1. 34 Dedicated Slide Motions (up, down, left, right, elastic, overshoot, rolling, cross-stack, per-word)
  const slideEntries: Array<{ entry: AnimationType; exit: AnimationType; label: string }> = [
    { entry: 'slide-up', exit: 'slide-down', label: 'Slide Up Clean' },
    { entry: 'slide-down', exit: 'slide-up', label: 'Slide Down Drop' },
    { entry: 'slide-left', exit: 'slide-right', label: 'Slide Left Whip' },
    { entry: 'slide-right', exit: 'slide-left', label: 'Slide Right Glide' },
    { entry: 'elastic-slide', exit: 'fade', label: 'Elastic Slide' },
    { entry: 'smooth-slide', exit: 'fade', label: 'Silk Smooth Slide' },
    { entry: 'snap-slide', exit: 'slide-right', label: 'Snap Fast Slide' },
    { entry: 'overshoot-slide', exit: 'slide-down', label: 'Overshoot Slide' },
    { entry: 'staggered-slide', exit: 'slide-left', label: 'Staggered Slide' },
    { entry: 'rolling-slide', exit: 'fade', label: 'Rolling Word Slide' },
  ];

  const slideTimings: Array<{ tag: string; gran: MotionGranularity; spd: number; entryF: number; blur: number; stagger: number }> = [
    { tag: 'Word Whip', gran: 'word', spd: 1, entryF: 16, blur: 11, stagger: 4 },
    { tag: 'Slow Silk', gran: 'word', spd: 0.6, entryF: 26, blur: 9, stagger: 5 },
    { tag: 'Letter Flow', gran: 'letter', spd: 1, entryF: 18, blur: 8, stagger: 1.5 },
  ];

  for (let i = 0; i < 30; i++) {
    const base = slideEntries[i % slideEntries.length];
    const tm = slideTimings[Math.floor(i / slideEntries.length) % slideTimings.length];
    list.push({
      id: `mo-slide-${i + 1}`,
      name: `${base.label} · ${tm.tag}`,
      group: 'Slide',
      builtIn: true,
      entryAnimation: base.entry,
      exitAnimation: base.exit,
      granularity: tm.gran,
      unitStaggerFrames: tm.stagger,
      entryFrames: tm.entryF,
      holdFrames: 68,
      exitFrames: 18,
      speed: tm.spd,
      easing: i % 2 === 0 ? 'expoOut' : 'springPop',
      motionBlur: tm.blur,
      bounceStrength: base.entry.includes('elastic') || base.entry.includes('overshoot') ? 68 : 26,
      shakeStrength: 0,
      independentLines: true,
      lineStaggerFrames: 5,
    });
  }

  // 4 Multi-Line Cross-Slide Choreographies
  const crossSlides: Array<{ name: string; lines: Array<{ entry: AnimationType; exit: AnimationType }> }> = [
    { name: 'RGB Cross Left/Right', lines: [{ entry: 'slide-left', exit: 'slide-left' }, { entry: 'slide-right', exit: 'slide-right' }, { entry: 'slide-up', exit: 'fade' }, { entry: 'slide-down', exit: 'slide-down' }] },
    { name: 'Opposite Whip Cascade', lines: [{ entry: 'slide-right', exit: 'slide-left' }, { entry: 'slide-left', exit: 'slide-right' }, { entry: 'elastic-slide', exit: 'fade' }, { entry: 'smooth-slide', exit: 'fade' }] },
    { name: 'Vertical Sandwich Slide', lines: [{ entry: 'slide-down', exit: 'slide-up' }, { entry: 'overshoot-slide', exit: 'fade' }, { entry: 'slide-up', exit: 'slide-down' }, { entry: 'slide-right', exit: 'slide-right' }] },
    { name: 'Ultra Slow Editorial Slide', lines: [{ entry: 'smooth-slide', exit: 'fade' }, { entry: 'slide-left', exit: 'fade' }, { entry: 'slide-right', exit: 'fade' }, { entry: 'slide-up', exit: 'fade' }] },
  ];
  crossSlides.forEach((cs, idx) => {
    list.push({
      id: `mo-xslide-${idx + 1}`,
      name: cs.name,
      group: 'Slide',
      builtIn: true,
      entryAnimation: cs.lines[0].entry,
      exitAnimation: cs.lines[0].exit,
      granularity: 'line',
      unitStaggerFrames: 0,
      entryFrames: idx === 3 ? 28 : 20,
      holdFrames: 70,
      exitFrames: 18,
      speed: idx === 3 ? 0.65 : 1,
      easing: 'expoOut',
      motionBlur: 10,
      bounceStrength: 34,
      shakeStrength: 0,
      independentLines: true,
      lineStaggerFrames: 5,
      lineAnimations: cs.lines,
    });
  });

  // 2. All remaining 90+ MOTION_CATALOG entries expanded into distinct Speed/Granularity variants = 120+ total!
  const mapGroup = (fam: string): Exclude<MotionPresetGroup, 'All' | 'My Motions'> => {
    if (fam === '2027') return '2027';
    if (fam === 'Slide') return 'Slide';
    if (fam === 'Pop') return 'Pop';
    if (fam === 'Bounce') return 'Bounce';
    if (fam === 'Zoom') return 'Zoom';
    if (fam === 'Rotation') return 'Rotation';
    if (fam === 'Stretch' || fam === 'Shake') return 'Stretch';
    if (fam === 'Reveal' || fam === 'Typewriter') return 'Reveal / Type';
    return 'Dynamic / Kinetic';
  };

  for (const cat of MOTION_CATALOG) {
    if (cat.family === 'Slide') continue; // Already added 34 rich slide presets above
    const grp = mapGroup(cat.family);
    const isType = cat.value.startsWith('typewriter');
    list.push({
      id: `mo-cat-${cat.value}`,
      name: cat.label,
      group: grp,
      builtIn: true,
      entryAnimation: cat.value,
      exitAnimation: cat.family === 'Zoom' ? 'zoom-out' : cat.family === 'Pop' ? 'pop-out' : 'fade',
      granularity: cat.granularity,
      unitStaggerFrames: cat.granularity === 'letter' ? 1.6 : cat.granularity === 'word' ? 4 : 0,
      entryFrames: isType ? 38 : 20,
      holdFrames: 68,
      exitFrames: 18,
      speed: 1,
      easing: cat.family === 'Pop' || cat.family === 'Bounce' ? 'springPop' : isType ? 'linear' : 'expoOut',
      motionBlur: isType ? 8 : 9,
      bounceStrength: cat.family === 'Pop' || cat.family === 'Bounce' ? 74 : 34,
      shakeStrength: cat.family === 'Shake' ? 45 : 0,
      independentLines: true,
      lineStaggerFrames: 5,
    });
  }

  // Add curated Slow-Mo & Snappy variations for top Pop/Zoom/Dynamic favorites to exceed 120 cleanly
  const bonusFlavors: Array<{ base: AnimationType; name: string; grp: Exclude<MotionPresetGroup, 'All' | 'My Motions'>; gran: MotionGranularity; spd: number; entryF: number }> = [
    { base: 'elastic-pop', name: 'Slow Elastic Pop', grp: 'Pop', gran: 'word', spd: 0.65, entryF: 24 },
    { base: 'punch-pop', name: 'Fast Beat Punch Pop', grp: 'Pop', gran: 'word', spd: 1.25, entryF: 14 },
    { base: 'letter-pop', name: 'Rapid Letter Pop', grp: 'Pop', gran: 'letter', spd: 1.1, entryF: 16 },
    { base: 'spring-bounce', name: 'Cinematic Slow Bounce', grp: 'Bounce', gran: 'word', spd: 0.7, entryF: 26 },
    { base: 'drop-bounce', name: 'Word Gravity Drop', grp: 'Bounce', gran: 'word', spd: 1, entryF: 22 },
    { base: 'punch-zoom', name: 'Snap Punch Zoom Slow', grp: 'Zoom', gran: 'word', spd: 0.75, entryF: 22 },
    { base: 'crash-zoom', name: 'Viral Crash Zoom In', grp: 'Zoom', gran: 'line', spd: 1.15, entryF: 16 },
    { base: 'flip-y', name: '3D Slow Card Flip', grp: 'Rotation', gran: 'word', spd: 0.75, entryF: 26 },
    { base: 'wave', name: 'Calm Liquid Wave', grp: 'Dynamic / Kinetic', gran: 'letter', spd: 0.7, entryF: 24 },
    { base: 'blur-reveal', name: 'Dreamy Slow Blur', grp: 'Reveal / Type', gran: 'word', spd: 0.65, entryF: 28 },
  ];

  bonusFlavors.forEach((b, idx) => {
    list.push({
      id: `mo-bonus-${idx + 1}`,
      name: b.name,
      group: b.grp,
      builtIn: true,
      entryAnimation: b.base,
      exitAnimation: 'fade',
      granularity: b.gran,
      unitStaggerFrames: b.gran === 'letter' ? 1.6 : b.gran === 'word' ? 4 : 0,
      entryFrames: b.entryF,
      holdFrames: 68,
      exitFrames: 18,
      speed: b.spd,
      easing: 'springPop',
      motionBlur: 9,
      bounceStrength: 62,
      shakeStrength: 0,
      independentLines: true,
      lineStaggerFrames: 5,
    });
  });

  return list;
}

export const MOTION_PRESET_LIBRARY_120: SavedMotionPreset[] = buildMotionLibrary120();

const GROUPS: MotionPresetGroup[] = [
  'All',
  '2027',
  'Slide',
  'Pop',
  'Bounce',
  'Zoom',
  'Reveal / Type',
  'Dynamic / Kinetic',
  'Rotation',
  'Stretch',
  'My Motions',
];

function loadSavedMotions(): SavedMotionPreset[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(MOTION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedMotionPreset[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((m) => ({
      ...m,
      motionBlur: m.motionBlur && m.motionBlur > 0 ? m.motionBlur : 8,
    }));
  } catch {
    return [];
  }
}

function saveMotions(list: SavedMotionPreset[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(MOTION_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage limit
  }
}

interface MotionDrawerProps {
  preset: CaptionPreset;
  lines: CaptionLine[];
  selectedScope: EditScope;
  selectedLineIndex: number;
  selectedWordIndex: number;
  onScopeChange: (scope: EditScope) => void;
  onSelectLine: (idx: number) => void;
  onSelectWord: (idx: number) => void;
  onApplyMotion: (m: SavedMotionPreset) => void;
  onApplyWordMotion: (entry: AnimationType, exit: AnimationType) => void;
  onResetWordMotion: () => void;
  onSetSpeed: (spd: number) => void;
  onSetMotionBlur: (blur: number) => void;
  onClose: () => void;
}

export const MotionDrawer: React.FC<MotionDrawerProps> = ({
  preset,
  lines,
  selectedScope,
  selectedLineIndex,
  selectedWordIndex,
  onScopeChange,
  onSelectLine,
  onSelectWord,
  onApplyMotion,
  onApplyWordMotion,
  onResetWordMotion,
  onSetSpeed,
  onSetMotionBlur,
  onClose,
}) => {
  const [group, setGroup] = useState<MotionPresetGroup>('All');
  const [search, setSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [autoNextWord, setAutoNextWord] = useState(false);
  const [userMotions, setUserMotions] = useState<SavedMotionPreset[]>(loadSavedMotions);
  const [notice, setNotice] = useState<string | null>(null);

  const activeLine = lines[selectedLineIndex] || lines[0];
  const activeWords = useMemo(() => {
    if (!activeLine) return [];
    return activeLine.text.trim().split(/\s+/).filter(Boolean);
  }, [activeLine]);

  const activeWordText = activeWords[selectedWordIndex] || activeWords[0] || '';
  const hasWordCustomMotion = Boolean(activeLine?.wordOverrides?.[selectedWordIndex]?.entryAnimation);

  const handleSaveCurrentMotion = () => {
    const clean = newName.trim() || `Custom Motion ${userMotions.length + 1}`;
    const item: SavedMotionPreset = {
      id: `um-${Date.now()}`,
      name: clean,
      group: 'My Motions',
      builtIn: false,
      entryAnimation: preset.motion.entryAnimation,
      exitAnimation: preset.motion.exitAnimation,
      granularity: preset.motion.granularity,
      unitStaggerFrames: preset.motion.unitStaggerFrames,
      entryFrames: preset.motion.entryFrames,
      holdFrames: preset.motion.holdFrames,
      exitFrames: preset.motion.exitFrames,
      speed: preset.motion.speed,
      easing: preset.motion.easing,
      motionBlur: preset.motion.motionBlur,
      bounceStrength: preset.motion.bounceStrength,
      shakeStrength: preset.motion.shakeStrength,
      independentLines: preset.motion.independentLines,
      lineStaggerFrames: preset.motion.lineStaggerFrames,
      lineAnimations: preset.lines.map((l) => ({
        entry: l.entryAnimation || preset.motion.entryAnimation,
        exit: l.exitAnimation || preset.motion.exitAnimation,
      })),
    };
    const next = [item, ...userMotions];
    setUserMotions(next);
    saveMotions(next);
    setNewName('');
    setGroup('My Motions');
    setNotice(`Saved motion "${clean}"`);
    window.setTimeout(() => setNotice(null), 2000);
  };

  const handleDeleteUserMotion = (id: string) => {
    const next = userMotions.filter((m) => m.id !== id);
    setUserMotions(next);
    saveMotions(next);
  };

  const allMotions = useMemo(() => [...userMotions, ...MOTION_PRESET_LIBRARY_120], [userMotions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allMotions.filter((m) => {
      if (group !== 'All' && m.group !== group) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.group.toLowerCase().includes(q) ||
        m.entryAnimation.toLowerCase().includes(q)
      );
    });
  }, [allMotions, group, search]);

  const handlePickMotion = (m: SavedMotionPreset) => {
    if (selectedScope === 'word') {
      onApplyWordMotion(m.entryAnimation, m.exitAnimation);
      if (autoNextWord && activeWords.length > 1) {
        window.setTimeout(() => {
          onSelectWord((selectedWordIndex + 1) % activeWords.length);
        }, 0);
      }
      return;
    }
    onApplyMotion(m);
  };

  return (
    <div className="p-2.5 bg-[#0E1015] border-b border-[#252B36] space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Wind className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="text-[11px] font-semibold text-white truncate">
            {allMotions.length} Motions
          </span>
          <span className="text-[9px] font-mono text-emerald-300 truncate">
            → {selectedScope === 'word' ? `"${activeWordText}"` : selectedScope === 'line' ? `Line ${selectedLineIndex + 1}` : 'All Text'}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-0.5 text-[#7D8796] hover:text-white cursor-pointer"
          title="Close Motion drawer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Per-Word Motion Selector Strip */}
      <div className="p-1.5 rounded bg-[#14171F] border border-[#242A36] space-y-1.5">
        <div className="flex items-center justify-between gap-1 flex-wrap">
          <div className="flex items-center gap-1 flex-wrap">
            <button
              type="button"
              onClick={() => onScopeChange('group')}
              className={`px-1.5 py-0.5 rounded text-[9px] font-semibold cursor-pointer ${
                selectedScope === 'group' ? 'bg-emerald-600 text-white' : 'bg-[#1D222D] text-[#98A2B3] hover:text-white'
              }`}
            >
              All
            </button>
            {lines.map((l, idx) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  onSelectLine(idx);
                  onScopeChange('line');
                }}
                className={`px-1.5 py-0.5 rounded text-[9px] font-semibold cursor-pointer ${
                  selectedScope === 'line' && selectedLineIndex === idx
                    ? 'bg-emerald-600 text-white'
                    : selectedLineIndex === idx
                      ? 'bg-[#16302B] text-emerald-200 border border-emerald-500/40'
                      : 'bg-[#1D222D] text-[#98A2B3] hover:text-white'
                }`}
              >
                L{idx + 1}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {selectedScope === 'word' && hasWordCustomMotion && (
              <button
                type="button"
                onClick={onResetWordMotion}
                className="flex items-center gap-0.5 px-1 py-0.5 rounded bg-[#1D222D] text-[9px] text-[#98A2B3] hover:text-rose-300 cursor-pointer"
                title="Reset word motion"
              >
                <RotateCcw className="w-2.5 h-2.5" /> Reset
              </button>
            )}
            <label
              className="flex items-center gap-1 text-[9px] text-[#98A2B3] cursor-pointer whitespace-nowrap"
              title="Automatically select next word after assigning a motion"
            >
              <input
                type="checkbox"
                checked={autoNextWord}
                onChange={(e) => setAutoNextWord(e.target.checked)}
                className="accent-emerald-400"
              />
              Next
            </label>
          </div>
        </div>

        {activeWords.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {activeWords.map((word, wi) => {
              const isSelectedWord = selectedScope === 'word' && selectedWordIndex === wi;
              const wordAnim = activeLine?.wordOverrides?.[wi]?.entryAnimation;
              return (
                <button
                  key={`${selectedLineIndex}-mw-${wi}`}
                  type="button"
                  onClick={() => {
                    onSelectLine(selectedLineIndex);
                    onSelectWord(wi);
                    onScopeChange('word');
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium cursor-pointer border flex items-center gap-1 ${
                    isSelectedWord
                      ? 'bg-[#16332D] text-white border-emerald-400 ring-1 ring-emerald-400/50'
                      : wordAnim
                        ? 'bg-[#1B2229] text-emerald-200 border-emerald-500/40'
                        : 'bg-[#1A1E26] text-[#B5BEC9] border-[#2A303D] hover:text-white'
                  }`}
                >
                  <span>{word}</span>
                  {wordAnim && <span className="text-[8px] font-mono text-emerald-300 opacity-85">{wordAnim.split('-')[0]}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Save Current Motion */}
      <div className="p-1.5 rounded bg-[#14171F] border border-[#242A36] space-y-1">
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSaveCurrentMotion()}
            placeholder="Name & save current motion..."
            className="flex-1 min-w-0 h-6 px-2 rounded bg-[#181B21] border border-[#2A303C] text-[10px] text-[#EDF1F6] placeholder:text-[#5C6575] focus:outline-none focus:border-emerald-400"
          />
          <button
            type="button"
            onClick={handleSaveCurrentMotion}
            className="h-6 px-2 rounded bg-[#162C29] border border-emerald-500/50 hover:border-emerald-400 text-[9px] font-semibold text-emerald-200 flex items-center gap-1 cursor-pointer shrink-0"
          >
            <BookmarkPlus className="w-3 h-3" /> Save Motion
          </button>
        </div>
        {notice && <div className="text-[9px] text-emerald-400">{notice}</div>}
      </div>

      {/* Speed & Motion Blur Quick Controls */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[9px] text-[#7D8796]">Speed</span>
          <div className="flex items-center gap-1">
            {[0.25, 0.5, 0.75, 1, 1.5].map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onSetSpeed(spd)}
                className={`px-1.5 py-0.5 rounded font-mono text-[9px] cursor-pointer ${
                  Math.abs(preset.motion.speed - spd) < 0.03
                    ? 'bg-emerald-500 text-white font-semibold'
                    : 'bg-[#181B21] text-[#98A2B3] hover:text-white'
                }`}
              >
                {spd}×
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[9px] text-[#7D8796] shrink-0">Blur</span>
          <input
            type="range"
            min={0}
            max={20}
            step={1}
            value={preset.motion.motionBlur}
            onChange={(e) => onSetMotionBlur(parseFloat(e.target.value))}
            className="studio-slider flex-1"
          />
          <span className="font-mono tabular-nums text-[9px] text-emerald-300 w-7 text-right shrink-0">
            {preset.motion.motionBlur}px
          </span>
        </div>
      </div>

      {/* Search & Groups */}
      <div className="relative">
        <Search className="w-3 h-3 text-[#667085] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search 120 motions (slide, pop, zoom, flip...)"
          className="w-full h-6 pl-6 pr-2 rounded bg-[#181B21] border border-[#262B35] text-[10px] text-[#EDF1F6] placeholder:text-[#5C6575] focus:outline-none focus:border-emerald-400"
        />
      </div>

      <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
        {GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroup(g)}
            className={`px-2 py-0.5 rounded text-[9px] font-medium whitespace-nowrap cursor-pointer shrink-0 ${
              group === g ? 'bg-emerald-600 text-white' : 'bg-[#181B21] text-[#8B95A5] hover:text-white'
            }`}
          >
            {g === 'My Motions' ? `My (${userMotions.length})` : g}
          </button>
        ))}
      </div>

      {/* Motion List */}
      <div className="space-y-1 max-h-[210px] overflow-y-auto pr-0.5">
        {filtered.length === 0 ? (
          <div className="py-5 text-center text-[10px] text-[#667085] border border-dashed border-[#242934] rounded">
            {group === 'My Motions'
              ? 'No custom motions saved yet. Configure Motion & Save above.'
              : 'No matching motions.'}
          </div>
        ) : (
          filtered.map((m) => {
            const wordEntry = activeLine?.wordOverrides?.[selectedWordIndex]?.entryAnimation;
            const isCurrent =
              selectedScope === 'word'
                ? wordEntry === m.entryAnimation
                : preset.motion.entryAnimation === m.entryAnimation &&
                  preset.motion.granularity === m.granularity;
            return (
              <div
                key={m.id}
                onClick={() => handlePickMotion(m)}
                className={`group flex items-center justify-between gap-2 px-2 py-1.5 rounded border cursor-pointer ${
                  isCurrent
                    ? 'bg-[#132926] border-emerald-500 text-white'
                    : 'bg-[#161920] border-[#242934] hover:border-emerald-400/70 text-[#DCE2EC]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-medium truncate">{m.name}</div>
                  <div className="text-[8.5px] font-mono text-[#7D8796]">
                    {m.group} · {m.granularity} · {m.entryAnimation} · {m.speed}×
                  </div>
                </div>
                {!m.builtIn && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteUserMotion(m.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-[#667085] hover:text-rose-400 cursor-pointer shrink-0"
                    title="Delete custom motion"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
