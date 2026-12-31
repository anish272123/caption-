import React, { useMemo, useState } from 'react';
import { FileUp, RotateCcw, Search, X } from 'lucide-react';
import type { CaptionLine, EditScope, FillConfig } from '../types/caption';
import { buildFillCss } from '../utils/color';
import {
  GRADIENT_LIBRARY_1000,
  swatchToFillConfig,
  type GradientSwatch,
  type GradientSwatchGroup,
} from '../data/gradientLibrary1000';
import {
  applyImportedGradient,
  parseCssOrHexGradient,
  parsePhotoshopGrd,
  type ImportedGradient,
} from '../utils/gradientImport';

interface GradientSwatchDrawerProps {
  lines: CaptionLine[];
  selectedScope: EditScope;
  selectedLineIndex: number;
  selectedWordIndex: number;
  selectedLetterKey: string;
  onScopeChange: (scope: EditScope) => void;
  onSelectLine: (idx: number) => void;
  onSelectWord: (idx: number) => void;
  onSelectLetter: (key: string) => void;
  onResetWordFill?: () => void;
  onResetLetterFill?: () => void;
  currentOpacity: number;
  baseFill: FillConfig;
  targetLabel: string;
  onApplyFill: (next: FillConfig) => void;
  onClose: () => void;
}

const GROUPS: GradientSwatchGroup[] = ['All', 'Vivid', 'Warm', 'Cool', 'Neon', 'Metal', 'Flowing'];
const PAGE_SIZE = 72;

export const GradientSwatchDrawer: React.FC<GradientSwatchDrawerProps> = ({
  lines,
  selectedScope,
  selectedLineIndex,
  selectedWordIndex,
  selectedLetterKey,
  onScopeChange,
  onSelectLine,
  onSelectWord,
  onSelectLetter,
  onResetWordFill,
  onResetLetterFill,
  currentOpacity,
  baseFill,
  targetLabel,
  onApplyFill,
  onClose,
}) => {
  const [group, setGroup] = useState<GradientSwatchGroup>('All');
  const [search, setSearch] = useState('');
  const [flowMode, setFlowMode] = useState(false);
  const [autoNextWord, setAutoNextWord] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [importedList, setImportedList] = useState<ImportedGradient[]>([]);
  const [cssInput, setCssInput] = useState('');
  const [msg, setMsg] = useState<{ text: string; err?: boolean } | null>(null);

  const activeLine = lines[selectedLineIndex] || lines[0];
  const activeWords = useMemo(() => {
    if (!activeLine) return [];
    return activeLine.text.trim().split(/\s+/).filter(Boolean);
  }, [activeLine]);

  const activeWordText = activeWords[selectedWordIndex] || activeWords[0] || '';
  const activeLetters = useMemo(() => activeWordText.split(''), [activeWordText]);
  const hasWordCustomFill = Boolean(activeLine?.wordOverrides?.[selectedWordIndex]?.fill);
  const hasLetterCustomFill = Boolean(activeLine?.letterOverrides?.[selectedLetterKey]?.fill);

  const getWordPreviewBackground = (idx: number): string => {
    const ov = activeLine?.wordOverrides?.[idx];
    if (ov?.fill) {
      const merged: FillConfig = { ...baseFill, ...ov.fill };
      return merged.mode === 'solid' ? merged.solidColor : buildFillCss(merged);
    }
    if (ov?.color) return ov.color;
    return baseFill.mode === 'solid' ? baseFill.solidColor : buildFillCss(baseFill);
  };

  const getLetterPreviewBackground = (wordIdx: number, charIdx: number): string => {
    const lKey = `${wordIdx}:${charIdx}`;
    const lOv = activeLine?.letterOverrides?.[lKey];
    if (lOv?.fill) {
      const merged: FillConfig = { ...baseFill, ...lOv.fill };
      return merged.mode === 'solid' ? merged.solidColor : buildFillCss(merged);
    }
    if (lOv?.color) return lOv.color;
    return getWordPreviewBackground(wordIdx);
  };

  const applyAndMaybeAdvance = (nextFill: FillConfig) => {
    onApplyFill(nextFill);
    if (!autoNextWord) return;
    if (selectedScope === 'word' && activeWords.length > 1) {
      window.setTimeout(() => {
        onSelectWord((selectedWordIndex + 1) % activeWords.length);
      }, 0);
    } else if (selectedScope === 'letter' && activeLetters.length > 1) {
      const [, charPart] = selectedLetterKey.split(':');
      const curCharIdx = Number(charPart);
      if (Number.isFinite(curCharIdx)) {
        const nextCharIdx = (curCharIdx + 1) % activeLetters.length;
        window.setTimeout(() => {
          onSelectLetter(`${selectedWordIndex}:${nextCharIdx}`);
        }, 0);
      }
    }
  };

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: GRADIENT_LIBRARY_1000.length };
    for (const s of GRADIENT_LIBRARY_1000) {
      map[s.group] = (map[s.group] || 0) + 1;
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GRADIENT_LIBRARY_1000.filter((sw) => {
      if (group !== 'All' && sw.group !== group) return false;
      if (!q) return true;
      return sw.name.toLowerCase().includes(q) || sw.group.toLowerCase().includes(q);
    });
  }, [group, search]);

  const handleGrdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const parsed = parsePhotoshopGrd(buf);
      if (parsed.length === 0) {
        setMsg({ text: 'No gradients found in file.', err: true });
        return;
      }
      setImportedList(parsed);
      applyAndMaybeAdvance(applyImportedGradient({ ...baseFill, animated: flowMode, opacity: currentOpacity }, parsed[0]));
      setMsg({ text: `Loaded ${parsed.length} Photoshop gradient${parsed.length > 1 ? 's' : ''}` });
    } catch {
      setMsg({ text: 'Invalid Photoshop .grd file.', err: true });
    }
  };

  const handleCssApply = () => {
    const parsed = parseCssOrHexGradient(cssInput);
    if (!parsed) {
      setMsg({ text: 'Paste CSS gradient or #hex1, #hex2', err: true });
      return;
    }
    applyAndMaybeAdvance(applyImportedGradient({ ...baseFill, animated: flowMode, opacity: currentOpacity }, parsed));
    setMsg({ text: `Applied ${parsed.stops.length}-stop gradient` });
    setCssInput('');
  };

  const handleSelectSwatch = (sw: GradientSwatch) => {
    setActiveId(sw.id);
    applyAndMaybeAdvance(swatchToFillConfig(sw, currentOpacity, flowMode ? true : sw.animated));
  };

  const activeLetterParts = selectedLetterKey.split(':');
  const activeLetterChar =
    activeLetterParts.length === 2 && Number(activeLetterParts[0]) === selectedWordIndex
      ? activeLetters[Number(activeLetterParts[1])] || ''
      : '';

  const liveTargetSummary =
    selectedScope === 'group'
      ? 'All text'
      : selectedScope === 'line'
        ? `Line ${selectedLineIndex + 1}`
        : selectedScope === 'word'
          ? `"${activeWordText}" (L${selectedLineIndex + 1}·W${selectedWordIndex + 1})`
          : activeLetterChar
            ? `'${activeLetterChar}' in "${activeWordText}"`
            : `Char ${selectedLetterKey}`;

  return (
    <div className="p-2.5 bg-[#0E1015] border-b border-[#252B36] space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[11px] font-semibold text-white truncate">1,000 Gradients</span>
          <span className="text-[9px] font-mono text-cyan-300 truncate" title={liveTargetSummary || targetLabel}>
            → {liveTargetSummary}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <label className="flex items-center gap-1 text-[9px] text-[#DCE2EC] cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={flowMode}
              onChange={(e) => setFlowMode(e.target.checked)}
              className="accent-blue-500"
            />
            Flow
          </label>
          <button
            type="button"
            onClick={onClose}
            className="p-0.5 text-[#7D8796] hover:text-white cursor-pointer"
            title="Close gradient library"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Direct Word-by-Word / Line / All Picker inside Grad Drawer */}
      <div className="p-1.5 rounded bg-[#14171F] border border-[#242A36] space-y-1.5">
        <div className="flex items-center justify-between gap-1 flex-wrap">
          <div className="flex items-center gap-1 flex-wrap">
            <button
              type="button"
              onClick={() => onScopeChange('group')}
              className={`px-1.5 py-0.5 rounded text-[9px] font-semibold cursor-pointer ${
                selectedScope === 'group' ? 'bg-[#3B82F6] text-white' : 'bg-[#1D222D] text-[#98A2B3] hover:text-white'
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
                    ? 'bg-[#3B82F6] text-white'
                    : selectedLineIndex === idx
                      ? 'bg-[#26324A] text-blue-200 border border-blue-500/40'
                      : 'bg-[#1D222D] text-[#98A2B3] hover:text-white'
                }`}
              >
                L{idx + 1}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {selectedScope === 'word' && hasWordCustomFill && onResetWordFill && (
              <button
                type="button"
                onClick={onResetWordFill}
                className="flex items-center gap-0.5 px-1 py-0.5 rounded bg-[#1D222D] text-[9px] text-[#98A2B3] hover:text-rose-300 cursor-pointer"
                title="Reset selected word gradient"
              >
                <RotateCcw className="w-2.5 h-2.5" /> Reset
              </button>
            )}
            {selectedScope === 'letter' && hasLetterCustomFill && onResetLetterFill && (
              <button
                type="button"
                onClick={onResetLetterFill}
                className="flex items-center gap-0.5 px-1 py-0.5 rounded bg-[#1D222D] text-[9px] text-[#98A2B3] hover:text-rose-300 cursor-pointer"
                title="Reset selected letter gradient"
              >
                <RotateCcw className="w-2.5 h-2.5" /> Reset
              </button>
            )}
            <label
              className="flex items-center gap-1 text-[9px] text-[#98A2B3] cursor-pointer whitespace-nowrap"
              title="Automatically jump to next word or letter after picking a gradient"
            >
              <input
                type="checkbox"
                checked={autoNextWord}
                onChange={(e) => setAutoNextWord(e.target.checked)}
                className="accent-cyan-400"
              />
              Next
            </label>
          </div>
        </div>

        {/* Clickable Word-by-Word Chips */}
        {activeWords.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {activeWords.map((word, wi) => {
              const isSelectedWord =
                (selectedScope === 'word' || selectedScope === 'letter') && selectedWordIndex === wi;
              const wordBg = getWordPreviewBackground(wi);
              const isCustom = Boolean(activeLine?.wordOverrides?.[wi]?.fill);
              return (
                <button
                  key={`${selectedLineIndex}-${wi}-${word}`}
                  type="button"
                  onClick={() => {
                    onSelectLine(selectedLineIndex);
                    onSelectWord(wi);
                    onScopeChange('word');
                  }}
                  className={`relative px-2 pt-1 pb-1.5 rounded text-[10px] font-medium cursor-pointer transition-all overflow-hidden border ${
                    isSelectedWord
                      ? 'bg-[#1D2A44] text-white border-cyan-400 ring-1 ring-cyan-400/50'
                      : isCustom
                        ? 'bg-[#1B202B] text-[#EDF1F6] border-white/25 hover:border-cyan-400/70'
                        : 'bg-[#1A1E26] text-[#B5BEC9] border-[#2A303D] hover:text-white hover:border-[#4B5565]'
                  }`}
                >
                  <span>{word}</span>
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-[3px]"
                    style={{ background: wordBg }}
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Clickable Letter-by-Letter Chips for the Active Word */}
        {activeLetters.length > 0 && (
          <div className="pt-1.5 border-t border-[#222834] space-y-1">
            <span className="text-[9px] text-[#7D8796] block">
              Letters in <span className="text-[#DCE2EC] font-medium">"{activeWordText}"</span>
            </span>
            <div className="flex flex-wrap gap-1">
              {activeLetters.map((char, ci) => {
                const lKey = `${selectedWordIndex}:${ci}`;
                const isSelectedLetter = selectedScope === 'letter' && selectedLetterKey === lKey;
                const letterBg = getLetterPreviewBackground(selectedWordIndex, ci);
                const isCustomLetter = Boolean(activeLine?.letterOverrides?.[lKey]?.fill);
                return (
                  <button
                    key={`${selectedLineIndex}-${lKey}-${char}`}
                    type="button"
                    onClick={() => {
                      onSelectLine(selectedLineIndex);
                      onSelectWord(selectedWordIndex);
                      onSelectLetter(lKey);
                      onScopeChange('letter');
                    }}
                    className={`relative min-w-[22px] px-1.5 pt-0.5 pb-1.5 rounded text-[11px] font-bold font-mono cursor-pointer transition-all overflow-hidden border ${
                      isSelectedLetter
                        ? 'bg-[#213358] text-white border-amber-400 ring-1 ring-amber-400/60'
                        : isCustomLetter
                          ? 'bg-[#1B202B] text-white border-white/30 hover:border-amber-400/70'
                          : 'bg-[#171A22] text-[#B5BEC9] border-[#29303D] hover:text-white hover:border-[#4B5565]'
                    }`}
                  >
                    <span>{char}</span>
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-0 h-[3px]"
                      style={{ background: letterBg }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Photoshop .grd + CSS Import */}
      <div className="flex items-center gap-1.5">
        <label className="h-6 px-2 rounded bg-[#1E2534] border border-blue-500/50 hover:border-blue-400 text-[9px] font-medium text-blue-300 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0">
          <FileUp className="w-3 h-3" /> .grd
          <input type="file" accept=".grd" onChange={handleGrdUpload} className="hidden" />
        </label>
        <input
          type="text"
          value={cssInput}
          onChange={(e) => setCssInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCssApply()}
          placeholder="Paste CSS or #FF0080, #00DFD8"
          className="flex-1 min-w-0 h-6 px-2 rounded bg-[#181B21] border border-[#2A303C] text-[10px] text-[#EDF1F6] placeholder:text-[#5C6575] focus:outline-none focus:border-[#3B82F6]"
        />
        <button
          type="button"
          onClick={handleCssApply}
          className="h-6 px-2 rounded bg-[#262C37] hover:bg-[#3B82F6] text-[9px] font-medium text-white cursor-pointer shrink-0"
        >
          Apply
        </button>
      </div>

      {msg && (
        <div className={`text-[9px] ${msg.err ? 'text-rose-400' : 'text-emerald-400'}`}>{msg.text}</div>
      )}

      {importedList.length > 0 && (
        <div className="flex flex-wrap gap-1 max-h-14 overflow-y-auto pb-1 border-b border-[#202530]">
          {importedList.map((g, i) => (
            <button
              key={`${g.name}-${i}`}
              type="button"
              title={g.name}
              onClick={() =>
                applyAndMaybeAdvance(applyImportedGradient({ ...baseFill, animated: flowMode, opacity: currentOpacity }, g))
              }
              className="w-8 h-4 rounded border border-white/25 hover:border-blue-400 cursor-pointer"
              style={{
                background: `linear-gradient(90deg, ${g.stops.map((s) => `${s.color} ${s.position}%`).join(', ')})`,
              }}
            />
          ))}
        </div>
      )}

      {/* Search + Group Filters */}
      <div className="relative">
        <Search className="w-3 h-3 text-[#667085] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setLimit(PAGE_SIZE);
          }}
          placeholder="Search ruby, neon, gold, cyan..."
          className="w-full h-6 pl-6 pr-2 rounded bg-[#181B21] border border-[#262B35] text-[10px] text-[#EDF1F6] placeholder:text-[#5C6575] focus:outline-none focus:border-[#3B82F6]"
        />
      </div>

      <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
        {GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => {
              setGroup(g);
              setLimit(PAGE_SIZE);
            }}
            className={`px-2 py-0.5 rounded text-[9px] font-medium whitespace-nowrap cursor-pointer shrink-0 ${
              group === g ? 'bg-[#3B82F6] text-white' : 'bg-[#181B21] text-[#8B95A5] hover:text-white'
            }`}
          >
            {g} <span className="font-mono opacity-75">{counts[g]}</span>
          </button>
        ))}
      </div>

      {/* Swatch Grid */}
      <div className="grid grid-cols-6 gap-1.5 max-h-[210px] overflow-y-auto pr-0.5">
        {filtered.slice(0, limit).map((sw) => (
          <button
            key={sw.id}
            type="button"
            title={sw.name}
            onClick={() => handleSelectSwatch(sw)}
            className={`h-6 rounded border cursor-pointer transition-transform hover:scale-105 ${
              activeId === sw.id ? 'border-white ring-1 ring-blue-400' : 'border-white/15 hover:border-blue-400'
            }`}
            style={{ background: sw.css }}
          />
        ))}
      </div>

      {filtered.length > limit && (
        <button
          type="button"
          onClick={() => setLimit((n) => n + PAGE_SIZE)}
          className="w-full py-1 rounded bg-[#181B21] border border-[#262B35] text-[10px] text-[#B5BEC9] hover:text-white cursor-pointer"
        >
          Load more ({filtered.length - limit} left)
        </button>
      )}
    </div>
  );
};
