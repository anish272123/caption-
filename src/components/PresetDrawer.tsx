import React, { useMemo, useState } from 'react';
import { BookmarkPlus, Search, Sparkles, Trash2, X } from 'lucide-react';
import type { CaptionLine, CaptionPreset, EditScope, StyleOverride } from '../types/caption';
import { BUILT_IN_PRESETS } from '../data/presets';
import { LETTER_PRESET_LIBRARY_1000, type LetterPresetGroup } from '../data/letterPresetLibrary1000';
import { buildFillCss } from '../utils/color';

export interface SavedLetterStylePreset {
  id: string;
  name: string;
  builtIn?: boolean;
  style: StyleOverride;
}

const LETTER_STYLE_STORAGE_KEY = 'everest_motion_letter_presets_v1';

function loadSavedLetterPresets(): SavedLetterStylePreset[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LETTER_STYLE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedLetterStylePreset[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLetterPresets(list: SavedLetterStylePreset[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LETTER_STYLE_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore quota error
  }
}

interface PresetDrawerProps {
  preset: CaptionPreset;
  activeLine?: CaptionLine;
  selectedScope: EditScope;
  selectedLineIndex: number;
  selectedWordIndex: number;
  selectedLetterKey: string;
  customPresets: CaptionPreset[];
  onSaveCustomPreset: (name: string) => void;
  onSelectPreset: (p: CaptionPreset) => void;
  onDeleteCustomPreset: (id: string) => void;
  onApplyLetterStyle: (style: StyleOverride) => void;
  onClose: () => void;
}

type PresetDrawerTab = 'letter' | 'custom' | 'citygate' | 'all';
const LETTER_GROUPS: LetterPresetGroup[] = ['All', 'My Saved', 'Bold', 'Gradient', 'Neon', 'Serif / Script', 'Minimal'];
const PAGE_SIZE = 60;

export const PresetDrawer: React.FC<PresetDrawerProps> = ({
  preset,
  activeLine,
  selectedScope,
  selectedLineIndex,
  selectedWordIndex,
  selectedLetterKey,
  customPresets,
  onSaveCustomPreset,
  onSelectPreset,
  onDeleteCustomPreset,
  onApplyLetterStyle,
  onClose,
}) => {
  const [drawerTab, setDrawerTab] = useState<PresetDrawerTab>('letter');
  const [letterGroup, setLetterGroup] = useState<LetterPresetGroup>('All');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [newName, setNewName] = useState('');
  const [search, setSearch] = useState('');
  const [userLetterPresets, setUserLetterPresets] = useState<SavedLetterStylePreset[]>(loadSavedLetterPresets);
  const [notice, setNotice] = useState<string | null>(null);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 2000);
  };

  const captureCurrentLetterOrWordStyle = (): StyleOverride => {
    const line = activeLine || preset.lines[0];
    const wordOv = line?.wordOverrides?.[selectedWordIndex] || {};
    const letterOv = line?.letterOverrides?.[selectedLetterKey] || {};
    const source = selectedScope === 'letter' ? { ...wordOv, ...letterOv } : wordOv;
    return {
      fontFamily: source.fontFamily || line?.fontFamily,
      fontSizeScale: source.fontSizeScale ?? 1,
      fontWeight: source.fontWeight || line?.fontWeight,
      italic: source.italic ?? line?.italic,
      bold: source.bold,
      color: source.color,
      fill: source.fill
        ? JSON.parse(JSON.stringify(source.fill))
        : line?.fill
          ? JSON.parse(JSON.stringify(line.fill))
          : undefined,
      glowColor: source.glowColor || line?.glowColor,
      glowIntensity: source.glowIntensity ?? line?.glowStrength,
      strokeColor: source.strokeColor || line?.strokeColor,
      strokeWidth: source.strokeWidth ?? line?.strokeWidth,
      letterSpacing: source.letterSpacing,
    };
  };

  const handleSaveLetterPreset = () => {
    const clean = newName.trim() || `Letter Style ${userLetterPresets.length + 1}`;
    const item: SavedLetterStylePreset = {
      id: `lp-${Date.now()}`,
      name: clean,
      builtIn: false,
      style: captureCurrentLetterOrWordStyle(),
    };
    const next = [item, ...userLetterPresets];
    setUserLetterPresets(next);
    saveLetterPresets(next);
    setNewName('');
    setDrawerTab('letter');
    setLetterGroup('My Saved');
    flashNotice(`Saved "${clean}" letter style`);
  };

  const handleSaveFullPreset = () => {
    const clean = newName.trim() || `${preset.name} Custom`;
    onSaveCustomPreset(clean);
    setNewName('');
    setDrawerTab('custom');
    flashNotice(`Saved "${clean}" to My Presets`);
  };

  const handleDeleteLetterPreset = (id: string) => {
    const next = userLetterPresets.filter((item) => item.id !== id);
    setUserLetterPresets(next);
    saveLetterPresets(next);
  };

  const combinedLetters = useMemo(() => {
    const userMapped = userLetterPresets.map((u) => {
      const swBg = u.style.fill?.stops?.length
        ? buildFillCss({
            mode: u.style.fill.mode || 'linear',
            solidColor: u.style.fill.solidColor || '#38BDF8',
            stops: u.style.fill.stops,
            angle: u.style.fill.angle ?? 90,
            direction: 'custom',
            scale: 100,
            offsetX: 0,
            offsetY: 0,
            opacity: 100,
            reversed: false,
          })
        : u.style.color || '#FFFFFF';
      return {
        id: u.id,
        name: u.name,
        group: 'My Saved' as const,
        previewBg: swBg,
        style: u.style,
        isCustom: true,
      };
    });
    const builtInMapped = LETTER_PRESET_LIBRARY_1000.map((item) => ({
      ...item,
      isCustom: false,
    }));
    return [...userMapped, ...builtInMapped];
  }, [userLetterPresets]);

  const filteredLetters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return combinedLetters.filter((lp) => {
      if (letterGroup === 'My Saved' && !lp.isCustom) return false;
      if (letterGroup !== 'All' && letterGroup !== 'My Saved' && lp.group !== letterGroup) return false;
      if (!q) return true;
      return lp.name.toLowerCase().includes(q) || lp.group.toLowerCase().includes(q);
    });
  }, [combinedLetters, letterGroup, search]);

  const cityGateQuick = useMemo(
    () => BUILT_IN_PRESETS.filter((p) => p.category === 'City Gate'),
    []
  );

  const filteredPresets = useMemo(() => {
    const q = search.trim().toLowerCase();
    const pool =
      drawerTab === 'custom'
        ? customPresets
        : drawerTab === 'citygate'
          ? cityGateQuick
          : BUILT_IN_PRESETS;
    if (!q) return pool.slice(0, limit);
    return pool
      .filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
      .slice(0, limit);
  }, [drawerTab, search, customPresets, cityGateQuick, limit]);

  const targetHint =
    selectedScope === 'letter'
      ? `Char ${selectedLetterKey}`
      : selectedScope === 'word'
        ? `L${selectedLineIndex + 1}·W${selectedWordIndex + 1}`
        : `L${selectedLineIndex + 1}`;

  return (
    <div className="p-2.5 bg-[#0E1015] border-b border-[#252B36] space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="text-[11px] font-semibold text-white truncate">1,000 Letter Presets &amp; Custom</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-0.5 text-[#7D8796] hover:text-white cursor-pointer"
          title="Close Presets drawer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Save Your Own Letter Style or Full Preset */}
      <div className="p-1.5 rounded bg-[#14171F] border border-[#242A36] space-y-1.5">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Name your preset or letter style..."
          className="w-full h-6 px-2 rounded bg-[#181B21] border border-[#2A303C] text-[10px] text-[#EDF1F6] placeholder:text-[#5C6575] focus:outline-none focus:border-[#3B82F6]"
        />
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleSaveLetterPreset}
            className="h-6 px-2 rounded bg-[#1D283A] border border-amber-500/40 hover:border-amber-400 text-[9px] font-semibold text-amber-200 flex items-center justify-center gap-1 cursor-pointer"
            title={`Save current ${targetHint} font/color/gradient as reusable Letter Preset`}
          >
            <BookmarkPlus className="w-3 h-3" /> Save Letter Style
          </button>
          <button
            type="button"
            onClick={handleSaveFullPreset}
            className="h-6 px-2 rounded bg-[#1E2534] border border-blue-500/50 hover:border-blue-400 text-[9px] font-semibold text-blue-200 flex items-center justify-center gap-1 cursor-pointer"
            title="Save complete caption as a Custom Preset"
          >
            <BookmarkPlus className="w-3 h-3" /> Save Full Preset
          </button>
        </div>
        {notice && <div className="text-[9px] text-emerald-400">{notice}</div>}
      </div>

      {/* Drawer Tabs */}
      <div className="grid grid-cols-4 gap-1 p-0.5 rounded bg-[#171A21]">
        {(
          [
            ['letter', `Letter 1K`],
            ['custom', `My (${customPresets.length})`],
            ['citygate', 'City Gate'],
            ['all', `All ${BUILT_IN_PRESETS.length}`],
          ] as Array<[PresetDrawerTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setDrawerTab(id);
              setLimit(PAGE_SIZE);
            }}
            className={`py-1 rounded text-[9px] font-medium cursor-pointer truncate ${
              drawerTab === id ? 'bg-[#3B82F6] text-white' : 'text-[#8B95A5] hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="relative">
        <Search className="w-3 h-3 text-[#667085] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setLimit(PAGE_SIZE);
          }}
          placeholder="Search bold, neon, gradient, script, preset..."
          className="w-full h-6 pl-6 pr-2 rounded bg-[#181B21] border border-[#262B35] text-[10px] text-[#EDF1F6] placeholder:text-[#5C6575] focus:outline-none focus:border-[#3B82F6]"
        />
      </div>

      {drawerTab === 'letter' ? (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {LETTER_GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setLetterGroup(g);
                  setLimit(PAGE_SIZE);
                }}
                className={`px-2 py-0.5 rounded text-[9px] font-medium whitespace-nowrap cursor-pointer shrink-0 ${
                  letterGroup === g ? 'bg-amber-600 text-white' : 'bg-[#181B21] text-[#8B95A5] hover:text-white'
                }`}
              >
                {g === 'My Saved' ? `My (${userLetterPresets.length})` : g}
              </button>
            ))}
          </div>

          <div className="text-[9px] text-[#7D8796]">
            Target: <span className="text-amber-300 font-mono">{targetHint}</span> ({filteredLetters.length} presets)
          </div>

          <div className="grid grid-cols-2 gap-1.5 max-h-[200px] overflow-y-auto pr-0.5">
            {filteredLetters.slice(0, limit).map((lp) => (
              <div
                key={lp.id}
                onClick={() => onApplyLetterStyle(lp.style)}
                className="group flex items-center justify-between gap-1.5 px-2 py-1.5 rounded bg-[#161920] border border-[#252B36] hover:border-amber-400/80 cursor-pointer"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-3.5 h-3.5 rounded-sm border border-white/25 shrink-0"
                    style={{ background: lp.previewBg }}
                  />
                  <span className="text-[10px] text-[#EDF1F6] truncate">{lp.name}</span>
                </div>
                {lp.isCustom && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteLetterPreset(lp.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-[#667085] hover:text-rose-400 cursor-pointer"
                    title="Delete saved letter style"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {filteredLetters.length > limit && (
            <button
              type="button"
              onClick={() => setLimit((n) => n + PAGE_SIZE)}
              className="w-full py-1 rounded bg-[#181B21] border border-[#262B35] text-[10px] text-[#B5BEC9] hover:text-white cursor-pointer"
            >
              Load more ({filteredLetters.length - limit} left)
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-1 max-h-[210px] overflow-y-auto pr-0.5">
          {filteredPresets.length === 0 ? (
            <div className="py-5 text-center text-[10px] text-[#667085] border border-dashed border-[#242934] rounded">
              {drawerTab === 'custom'
                ? 'No saved custom presets yet. Enter a name above and click "Save Full Preset".'
                : 'No presets match this search.'}
            </div>
          ) : (
            filteredPresets.map((p) => {
              const pBg = p.fill.mode === 'solid' ? p.fill.solidColor : buildFillCss(p.fill);
              const isCurr = p.id === preset.id;
              return (
                <div
                  key={p.id}
                  onClick={() => onSelectPreset(p)}
                  className={`group flex items-center justify-between gap-2 px-2 py-1.5 rounded border cursor-pointer ${
                    isCurr
                      ? 'bg-[#1A2538] border-[#3B82F6] text-white'
                      : 'bg-[#161920] border-[#242934] hover:border-[#4A5568] text-[#DCE2EC]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-4 h-3 rounded-sm border border-white/20 shrink-0"
                      style={{ background: pBg }}
                    />
                    <span className="text-[10px] font-medium truncate">{p.name}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[9px] text-[#667085]">{p.category}</span>
                    {p.lineage === 'custom' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCustomPreset(p.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 text-[#667085] hover:text-rose-400 cursor-pointer"
                        title="Delete preset"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
          {filteredPresets.length >= limit && (
            <button
              type="button"
              onClick={() => setLimit((n) => n + PAGE_SIZE)}
              className="w-full py-1 rounded bg-[#181B21] border border-[#262B35] text-[10px] text-[#B5BEC9] hover:text-white cursor-pointer"
            >
              Load more presets
            </button>
          )}
        </div>
      )}
    </div>
  );
};
