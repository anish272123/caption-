import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckSquare,
  Clock,
  FileAudio,
  Folder,
  Globe,
  Languages,
  Layers,
  Loader2,
  Search,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import type {
  CaptionDisplayMode,
  CaptionOutputMode,
  CaptionPreset,
  MotionGranularity,
  PresetCategory,
  TimelineCaptionClip,
  TranscriptSegment,
} from '../types/caption';
import { PRESET_CATEGORIES, clonePreset } from '../data/presets';
import { CITY_GATE_BRAND } from '../data/cityGate100';
import {
  ALL_WHISPER_LANGUAGES,
  CAPTION_OUTPUT_MODES,
  EXTENDED_WHISPER_LANGUAGES,
  PRIORITY_LANGUAGES,
  WHISPER_SPECIAL_MODES,
} from '../data/languages';
import { applyOutputModeOffline, preserveAlignmentOnTransform } from '../utils/transliteration';
import { detectMediaDuration, extractAudioRangePayload } from '../utils/audioExtract';
import { makeId } from '../utils/color';
import { CaptionRenderer } from './CaptionRenderer';

interface GenerateCaptionsModalProps {
  builtInPresets: CaptionPreset[];
  customPresets: CaptionPreset[];
  activePreset: CaptionPreset;
  timelineMediaFile: File | null;
  timelineMediaName: string | null;
  existingTimelineCount: number;
  initialCheckedIds?: string[];
  onGenerate: (clips: TimelineCaptionClip[], replaceTimeline: boolean, checkedIds: string[]) => void;
  onClose: () => void;
}

const PAGE_SIZE = 40;

type SourceTab = 'media' | 'script';
type SplitMode = 'line' | '1' | '2' | '3' | '4';
type PositionMode = 'preset' | 'top' | 'center' | 'bottom';
type DurationMode = 'preset' | '45' | '60' | '75' | '90' | '120';

function splitWordsEvenly(words: string[], lineCount: number): string[] {
  const count = Math.max(1, Math.min(lineCount, words.length));
  const result: string[] = [];
  let cursor = 0;
  for (let i = 0; i < count; i++) {
    const remainingLines = count - i;
    const remainingWords = words.length - cursor;
    const take = Math.ceil(remainingWords / remainingLines);
    result.push(words.slice(cursor, cursor + take).join(' '));
    cursor += take;
  }
  return result;
}

export function buildStyledPresetFromChunk(
  template: CaptionPreset,
  chunkText: string,
  position: PositionMode,
  durationMode: DurationMode,
  captionDisplayMode?: CaptionDisplayMode,
  chunkSizeWords?: number,
  granularity?: MotionGranularity,
  explicitTotalFrames?: number
): CaptionPreset {
  const next = clonePreset(template);
  const words = chunkText.trim().split(/\s+/).filter(Boolean);
  const templateLines = next.lines.length > 0 ? next.lines : [];

  if (words.length > 0 && templateLines.length > 0) {
    const lineTexts = splitWordsEvenly(words, templateLines.length);
    next.lines = lineTexts.map((txt, idx) => {
      const baseLine = templateLines[idx] ?? templateLines[0];
      return {
        ...baseLine,
        id: makeId('line'),
        text: txt,
        wordOverrides: {},
        letterOverrides: {},
      };
    });
  }

  if (position === 'top') {
    next.transform.x = 0;
    next.transform.y = -125;
  } else if (position === 'center') {
    next.transform.x = 0;
    next.transform.y = 0;
  } else if (position === 'bottom') {
    next.transform.x = 0;
    next.transform.y = 120;
  }

  next.motion.motionBlur = Math.max(8, next.motion.motionBlur || 9);
  if (captionDisplayMode) {
    next.motion.captionMode = captionDisplayMode;
    if (captionDisplayMode === 'multi-word' && chunkSizeWords) {
      next.motion.captionChunkSize = chunkSizeWords;
    }
  }
  if (granularity) {
    next.motion.granularity = granularity;
    next.motion.unitStaggerFrames = granularity === 'letter' ? 1.6 : granularity === 'word' ? 3.5 : 0;
  }

  if (explicitTotalFrames && explicitTotalFrames >= 15) {
    const totalFrames = Math.round(explicitTotalFrames);
    const entryFrames = Math.max(6, Math.min(20, Math.round(totalFrames * 0.22)));
    const exitFrames = Math.max(5, Math.min(16, Math.round(totalFrames * 0.18)));
    const holdFrames = Math.max(4, totalFrames - entryFrames - exitFrames);
    next.motion.entryFrames = entryFrames;
    next.motion.holdFrames = holdFrames;
    next.motion.exitFrames = exitFrames;
    next.motion.totalFrames = totalFrames;
  } else if (durationMode !== 'preset') {
    const totalFrames = Math.max(30, parseInt(durationMode, 10) || 75);
    const entryFrames = Math.max(10, Math.min(24, Math.round(totalFrames * 0.24)));
    const exitFrames = Math.max(8, Math.min(20, Math.round(totalFrames * 0.2)));
    const holdFrames = Math.max(8, totalFrames - entryFrames - exitFrames);
    next.motion.entryFrames = entryFrames;
    next.motion.holdFrames = holdFrames;
    next.motion.exitFrames = exitFrames;
    next.motion.totalFrames = totalFrames;
  } else {
    next.motion.totalFrames = Math.max(
      36,
      next.motion.totalFrames || next.motion.entryFrames + next.motion.holdFrames + next.motion.exitFrames
    );
  }

  return next;
}

export const GenerateCaptionsModal: React.FC<GenerateCaptionsModalProps> = ({
  builtInPresets,
  customPresets,
  activePreset,
  timelineMediaFile,
  timelineMediaName,
  existingTimelineCount,
  initialCheckedIds = [],
  onGenerate,
  onClose,
}) => {
  // Left Preset Picker states
  const [category, setCategory] = useState<PresetCategory>('All');
  const [cgLineFilter, setCgLineFilter] = useState<'all' | 'rgb-trendy' | '1-line' | '2-line' | '3-line' | '4-line'>('all');
  const [search, setSearch] = useState('');
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [checkedIds, setCheckedIds] = useState<string[]>(
    initialCheckedIds.length > 0 ? initialCheckedIds : [activePreset.id]
  );

  // Source & Whisper / Language / Output states
  const [sourceTab, setSourceTab] = useState<SourceTab>(timelineMediaFile ? 'media' : 'media');
  const [localMediaFile, setLocalMediaFile] = useState<File | null>(timelineMediaFile);
  const [localMediaDuration, setLocalMediaDuration] = useState<number>(0);
  const [rangeEnabled, setRangeEnabled] = useState(false);
  const [rangeStartSec, setRangeStartSec] = useState(0);
  const [rangeEndSec, setRangeEndSec] = useState(30);

  const [language, setLanguage] = useState<string>('auto');
  const [outputMode, setOutputMode] = useState<CaptionOutputMode>('original');
  const [enablePunctuation, setEnablePunctuation] = useState(true);
  const [requestWordTimestamps, setRequestWordTimestamps] = useState(true);
  const [offlineTranslationOnly, setOfflineTranslationOnly] = useState(false);

  // Transcription & editable segments
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [detectedLangLabel, setDetectedLangLabel] = useState<string | null>(null);
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);

  // Manual Script tab fallback / batch text
  const [script, setScript] = useState(
    'आज हामी video editing गर्दैछौँ।\nआज हम video editing कर रहे हैं।\nEvery frame moves with energy'
  );
  const [splitMode, setSplitMode] = useState<SplitMode>('line');

  // Caption display & animation options
  const [captionStyleMode, setCaptionStyleMode] = useState<CaptionDisplayMode>('full-sentence');
  const [multiWordSize, setMultiWordSize] = useState<number>(2);
  const [animGranularity, setAnimGranularity] = useState<MotionGranularity>('word');
  const [position, setPosition] = useState<PositionMode>('bottom');
  const [durationMode, setDurationMode] = useState<DurationMode>('75');
  const [shuffleOrder, setShuffleOrder] = useState(false);
  const [replaceTimeline, setReplaceTimeline] = useState(existingTimelineCount === 0);

  React.useEffect(() => {
    if (!localMediaFile) {
      setLocalMediaDuration(0);
      return;
    }
    detectMediaDuration(localMediaFile).then((dur) => {
      setLocalMediaDuration(dur);
      if (dur > 0) setRangeEndSec(Math.min(Math.round(dur * 10) / 10, 60));
    });
  }, [localMediaFile]);

  const allPresets = useMemo(() => [...customPresets, ...builtInPresets], [customPresets, builtInPresets]);

  const presetById = useMemo(() => {
    const map = new Map<string, CaptionPreset>();
    for (const p of allPresets) map.set(p.id, p);
    return map;
  }, [allPresets]);

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: allPresets.length, Custom: customPresets.length };
    for (const p of builtInPresets) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [allPresets.length, builtInPresets, customPresets.length]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allPresets.filter((p) => {
      if (showSelectedOnly && !checkedSet.has(p.id)) return false;
      if (category === 'Custom') {
        if (p.lineage !== 'custom') return false;
      } else if (category !== 'All' && p.category !== category) {
        return false;
      }
      if (category === 'City Gate' && cgLineFilter !== 'all' && !p.tags.includes(cgLineFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.lines.some((l) => l.text.toLowerCase().includes(q))
      );
    });
  }, [allPresets, showSelectedOnly, checkedSet, category, cgLineFilter, search]);

  const visibleItems = filtered.slice(0, visibleCount);

  const togglePreset = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleUploadLocalMedia = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLocalMediaFile(file);
    setErrorMsg(null);
  };

  const convertSegmentsToMode = async (
    baseSegments: TranscriptSegment[],
    nextMode: CaptionOutputMode
  ): Promise<TranscriptSegment[]> => {
    if (baseSegments.length === 0) return [];
    if (
      nextMode === 'original' ||
      nextMode === 'roman-ne' ||
      nextMode === 'roman-hi' ||
      nextMode === 'hinglish' ||
      nextMode === 'mixed-ne-en' ||
      (nextMode === 'english-translation' && offlineTranslationOnly)
    ) {
      return applyOutputModeOffline(baseSegments, nextMode);
    }

    // For English translation or Arabic/Urdu contextual vowelization, try online API unless offline-only
    if (!offlineTranslationOnly) {
      try {
        const resp = await fetch('/api/captions/convert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            texts: baseSegments.map((s) => s.originalText || s.text),
            outputMode: nextMode,
            sourceLanguage: detectedLangLabel || language,
          }),
        });
        if (resp.ok) {
          const data = (await resp.json()) as { converted?: string[] };
          if (Array.isArray(data.converted) && data.converted.length === baseSegments.length) {
            return preserveAlignmentOnTransform(baseSegments, data.converted, nextMode);
          }
        }
      } catch {
        // Fall through cleanly to deterministic offline transliteration/translation
      }
    }

    return applyOutputModeOffline(baseSegments, nextMode);
  };

  const handleOutputModeChange = async (nextMode: CaptionOutputMode) => {
    setOutputMode(nextMode);
    if (segments.length === 0) return;
    setIsConverting(true);
    setErrorMsg(null);
    try {
      const updated = await convertSegmentsToMode(segments, nextMode);
      setSegments(updated);
    } finally {
      setIsConverting(false);
    }
  };

  const handleTranscribeMedia = async () => {
    if (!localMediaFile) {
      setErrorMsg('Please select a video or audio clip first.');
      return;
    }
    setIsTranscribing(true);
    setErrorMsg(null);
    try {
      const s0 = rangeEnabled ? Math.max(0, rangeStartSec) : 0;
      const s1 = rangeEnabled ? Math.max(s0 + 0.3, rangeEndSec) : 0;
      const payload = await extractAudioRangePayload(localMediaFile, s0, s1);

      const resp = await fetch('/api/captions/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          language,
          startSec: s0,
          endSec: s1,
          enablePunctuation,
          requestWordTimestamps: requestWordTimestamps || captionStyleMode === 'karaoke',
        }),
      });

      const rawText = await resp.text();
      let body: {
        error?: string;
        detectedLanguage?: string;
        segments?: TranscriptSegment[];
      } = {};
      try {
        body = JSON.parse(rawText);
      } catch {
        throw new Error(resp.ok ? 'Invalid server response format.' : `Server error (${resp.status}): ${rawText.slice(0, 140)}`);
      }

      if (!resp.ok) {
        throw new Error(body.error || `Server returned status ${resp.status}`);
      }

      const rawSegments = body.segments || [];
      setDetectedLangLabel(body.detectedLanguage || language);
      if (rawSegments.length === 0) {
        setSegments([]);
        setErrorMsg('No clear speech detected in this clip or selected time range. Check audio or adjust Start/End seconds.');
        return;
      }
      const converted = await convertSegmentsToMode(rawSegments, outputMode);
      setSegments(converted);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Transcription failed.');
    } finally {
      setIsTranscribing(false);
    }
  };

  const scriptChunks = useMemo(() => {
    const trimmed = script.trim();
    if (!trimmed) return [];
    const baseLines =
      splitMode === 'line'
        ? trimmed
            .split(/\n+/)
            .map((s) => s.trim())
            .filter(Boolean)
        : (() => {
            const size = Math.max(1, parseInt(splitMode, 10) || 2);
            const words = trimmed.split(/\s+/).filter(Boolean);
            const out: string[] = [];
            for (let i = 0; i < words.length; i += size) {
              out.push(words.slice(i, i + size).join(' '));
            }
            return out;
          })();

    const dummySegs: TranscriptSegment[] = baseLines.map((line, i) => ({
      id: `scr-${i}`,
      startSec: i * 2.5,
      endSec: (i + 1) * 2.5,
      originalText: line,
      text: line,
      detectedLanguage: language,
      hasAccurateWordTimestamps: false,
    }));
    return applyOutputModeOffline(dummySegs, outputMode);
  }, [script, splitMode, outputMode, language]);

  const activeSegments = sourceTab === 'media' ? segments : scriptChunks;

  const selectedPresets = useMemo(() => {
    const picked = checkedIds.map((id) => presetById.get(id)).filter((p): p is CaptionPreset => Boolean(p));
    return picked.length > 0 ? picked : [activePreset];
  }, [checkedIds, presetById, activePreset]);

  const handleGenerateClick = () => {
    if (activeSegments.length === 0) return;
    const pool = [...selectedPresets];
    if (shuffleOrder && pool.length > 1) {
      pool.sort((a, b) => a.name.localeCompare(b.name));
    }

    const baseFps = pool[0]?.motion.fps || 30;
    const clips: TimelineCaptionClip[] = [];
    let scriptCursor = 0;

    activeSegments.forEach((seg, idx) => {
      const template = pool[idx % pool.length];
      const fps = template.motion.fps || baseFps;
      const isMediaSeg = sourceTab === 'media';
      const segDurSec = Math.max(0.5, seg.endSec - seg.startSec);
      const explicitFrames = isMediaSeg ? Math.max(15, Math.round(segDurSec * fps)) : undefined;

      const styled = buildStyledPresetFromChunk(
        template,
        seg.text,
        position,
        durationMode,
        captionStyleMode,
        multiWordSize,
        animGranularity,
        explicitFrames
      );

      const durationFrames = Math.max(15, styled.motion.totalFrames);
      const startFrame = isMediaSeg ? Math.max(0, Math.round(seg.startSec * fps)) : scriptCursor;
      scriptCursor += durationFrames;

      clips.push({
        id: makeId('clip'),
        label: seg.text,
        startFrame,
        durationFrames,
        preset: styled,
        clipType: 'caption',
        detectedLanguage: seg.detectedLanguage || detectedLangLabel || language,
        outputMode,
        originalText: seg.originalText,
        wordTimings: seg.hasAccurateWordTimestamps ? seg.words : undefined,
        hasAccurateWordTimestamps: Boolean(seg.hasAccurateWordTimestamps && seg.words?.length),
      });
    });

    onGenerate(clips, replaceTimeline, checkedIds);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[1360px] h-[92vh] rounded-lg bg-[#101217] border border-[#2A303C] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="px-4 py-2.5 border-b border-[#222731] bg-[#13161D] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded bg-[#3B82F6]/20 border border-[#3B82F6]/40 flex items-center justify-center text-blue-400 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[14px] font-semibold text-white truncate">
                Caption & Graphics · Multilingual Speech & 4,950-Preset Generator
              </h2>
              <p className="text-[11px] text-[#8B95A5] truncate">
                All Whisper languages (Nepali, Hindi, English, Urdu, Arabic, Indic, CJK, EU) · Dedicated Roman Nepali &amp; IndicXlit pipeline · Select presets &amp; generate to Main Timeline.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2.5 py-1 rounded bg-[#182235] border border-[#3B82F6]/40 font-mono text-[11px] text-blue-300">
              {checkedIds.length} preset{checkedIds.length === 1 ? '' : 's'} ticked
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded bg-[#1A1E26] border border-[#2A303C] text-[#98A2B3] hover:text-white flex items-center justify-center cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Split Body */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
          {/* LEFT: 4,950-Preset Checkbox Browser */}
          <div className="flex-1 flex flex-col min-w-0 min-h-0 border-b lg:border-b-0 lg:border-r border-[#222731]">
            <div className="p-2.5 border-b border-[#1E232D] bg-[#0E1015] space-y-2 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {PRESET_CATEGORIES.map((cat) => {
                  const count = categoryCounts[cat] || 0;
                  const isCityGate = cat === 'City Gate';
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setCategory(cat);
                        setCgLineFilter('all');
                        setShowSelectedOnly(false);
                        setVisibleCount(cat === 'City Gate' ? 150 : PAGE_SIZE);
                      }}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 ${
                        !showSelectedOnly && category === cat
                          ? isCityGate
                            ? 'bg-[#2E786F] text-white'
                            : 'bg-[#3B82F6] text-white'
                          : 'bg-[#171A21] text-[#98A2B3] hover:text-white hover:bg-[#1E222B]'
                      }`}
                    >
                      {isCityGate && <Folder className="w-3 h-3 shrink-0" />}
                      <span>{cat}</span>
                      <span className="font-mono text-[10px] opacity-75">{count}</span>
                    </button>
                  );
                })}
              </div>

              {category === 'City Gate' && !showSelectedOnly && (
                <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-[#091326] border border-[#2E786F]/40 flex-wrap">
                  <div className="flex items-center gap-2">
                    <img
                      src={CITY_GATE_BRAND.logoUrl}
                      alt="City Gate Medical Center"
                      className="h-6 w-10 object-contain bg-white rounded px-0.5"
                    />
                    <span className="text-[11px] font-medium text-[#A0C1BE]">City Gate Folder</span>
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    {(
                      [
                        ['all', 'All'],
                        ['rgb-trendy', 'RGB Trendy'],
                        ['1-line', '1-Line'],
                        ['2-line', '2-Line'],
                        ['3-line', '3-Line'],
                        ['4-line', '4-Line'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setCgLineFilter(key)}
                        className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${
                          cgLineFilter === key
                            ? 'bg-[#2E786F] text-white'
                            : 'bg-[#111E38] text-[#A0C1BE] hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="w-3.5 h-3.5 text-[#667085] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    placeholder={`Search ${allPresets.length.toLocaleString()} presets...`}
                    className="w-full h-7 pl-8 pr-3 rounded bg-[#171A21] border border-[#262B35] text-[11px] text-[#EDF1F6] placeholder:text-[#667085] focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowSelectedOnly((v) => !v)}
                    className={`h-7 px-2 rounded border text-[10px] font-medium flex items-center gap-1 cursor-pointer ${
                      showSelectedOnly
                        ? 'bg-[#1D283A] border-[#3B82F6] text-blue-300'
                        : 'bg-[#171A21] border-[#262B35] text-[#98A2B3] hover:text-white'
                    }`}
                  >
                    <CheckSquare className="w-3 h-3" />
                    Ticked ({checkedIds.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const merged = new Set(checkedIds);
                      visibleItems.forEach((p) => merged.add(p.id));
                      setCheckedIds(Array.from(merged));
                    }}
                    disabled={visibleItems.length === 0}
                    className="h-7 px-2 rounded bg-[#171A21] border border-[#262B35] text-[10px] text-[#DCE2EC] hover:border-[#3B82F6] disabled:opacity-40 cursor-pointer"
                  >
                    Tick Visible
                  </button>
                  {checkedIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCheckedIds([])}
                      className="h-7 px-2 rounded bg-[#211518] border border-red-900/50 text-[10px] text-red-300 hover:bg-red-950/60 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Preset Checkbox Grid */}
            <div className="flex-1 overflow-y-auto p-2.5">
              {visibleItems.length === 0 ? (
                <div className="h-44 flex flex-col items-center justify-center text-center gap-1 text-[#7D8796]">
                  <p className="text-[12px] text-[#DCE2EC] font-medium">
                    {showSelectedOnly ? 'No presets ticked yet' : 'No matching presets'}
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2">
                    {visibleItems.map((item) => {
                      const isChecked = checkedSet.has(item.id);
                      const orderNum = isChecked ? checkedIds.indexOf(item.id) + 1 : null;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => togglePreset(item.id)}
                          className={`group relative rounded-md border overflow-hidden text-left transition-all cursor-pointer bg-[#060709] ${
                            isChecked
                              ? 'border-[#3B82F6] ring-1 ring-[#3B82F6]/60'
                              : 'border-[#232833] hover:border-[#4A5568]'
                          }`}
                        >
                          <div className="relative h-20 w-full bg-[#000000] flex items-center justify-center overflow-hidden px-1.5">
                            <div className="pointer-events-none flex items-center justify-center">
                              <CaptionRenderer
                                preset={item}
                                scale={item.lines.length >= 3 ? 0.38 : 0.25}
                                isStaticPreview
                                frame={40}
                              />
                            </div>
                            <div
                              className={`absolute top-1.5 left-1.5 h-5 min-w-5 px-1 rounded flex items-center justify-center gap-1 border text-[10px] font-mono font-bold ${
                                isChecked
                                  ? 'bg-[#3B82F6] border-blue-300 text-white'
                                  : 'bg-black/75 border-white/25 text-white/60 group-hover:border-white/60'
                              }`}
                            >
                              {isChecked ? (
                                <>
                                  <Check className="w-3 h-3 stroke-[3]" />
                                  <span>#{orderNum}</span>
                                </>
                              ) : (
                                <Square className="w-3 h-3" />
                              )}
                            </div>
                            <span className="absolute top-1.5 right-1.5 px-1 py-0.5 rounded bg-black/75 border border-white/10 font-mono text-[9px] text-[#98A2B3]">
                              {item.lines.length}L
                            </span>
                          </div>
                          <div
                            className={`px-2 py-1 border-t flex items-center justify-between gap-1 ${
                              isChecked ? 'bg-[#132036] border-[#29436B]' : 'bg-[#111319] border-[#1E232C]'
                            }`}
                          >
                            <span className="text-[10px] font-medium text-[#EDF1F6] truncate">{item.name}</span>
                            <span className="text-[9px] text-[#7D8796] shrink-0">{item.category}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {filtered.length > visibleItems.length && (
                    <div className="mt-3 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                        className="px-4 py-1.5 rounded bg-[#171A21] border border-[#2A303C] text-[11px] font-medium text-[#EDF1F6] hover:border-[#3B82F6] cursor-pointer"
                      >
                        Load More ({(filtered.length - visibleItems.length).toLocaleString()} remaining)
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* RIGHT: Speech Transcription, Language, Output Mode, Style & Sequence */}
          <div className="w-full lg:w-[460px] shrink-0 bg-[#12151C] flex flex-col min-h-0 overflow-hidden">
            {/* Source Switcher */}
            <div className="grid grid-cols-2 border-b border-[#222731] bg-[#0F1218] shrink-0">
              <button
                type="button"
                onClick={() => setSourceTab('media')}
                className={`py-2 text-[11px] font-semibold flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
                  sourceTab === 'media'
                    ? 'border-[#3B82F6] text-white bg-[#151A24]'
                    : 'border-transparent text-[#8B95A5] hover:text-white'
                }`}
              >
                <FileAudio className="w-3.5 h-3.5" />
                Video / Audio Speech
              </button>
              <button
                type="button"
                onClick={() => setSourceTab('script')}
                className={`py-2 text-[11px] font-semibold flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
                  sourceTab === 'script'
                    ? 'border-[#3B82F6] text-white bg-[#151A24]'
                    : 'border-transparent text-[#8B95A5] hover:text-white'
                }`}
              >
                <Languages className="w-3.5 h-3.5" />
                Script / Offline Translit
              </button>
            </div>

            <div className="p-3 space-y-3 overflow-y-auto flex-1">
              {sourceTab === 'media' ? (
                <>
                  {/* Step 1: Video Clip / Audio Range */}
                  <div className="p-2.5 rounded bg-[#0D1016] border border-[#222834] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#DCE2EC]">
                        1. Select Video Clip or Audio Range
                      </span>
                      <label className="h-6 px-2 rounded bg-[#182235] border border-[#2E4875] text-[10px] font-medium text-blue-200 hover:bg-[#1E2E4A] flex items-center gap-1 cursor-pointer">
                        <Upload className="w-3 h-3" />
                        {localMediaFile ? 'Change Media' : 'Upload Video/Audio'}
                        <input
                          type="file"
                          accept="video/*,audio/*"
                          onChange={handleUploadLocalMedia}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {localMediaFile ? (
                      <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded bg-[#141923] border border-[#242C3B] text-[10px]">
                        <span className="text-[#EDF1F6] truncate font-medium">
                          {localMediaFile.name || timelineMediaName}
                        </span>
                        <span className="font-mono text-[#8B95A5] shrink-0">
                          {localMediaDuration > 0 ? `${localMediaDuration.toFixed(1)}s` : 'Ready'}
                        </span>
                      </div>
                    ) : (
                      <p className="text-[10px] text-[#7D8796]">
                        Upload a video or audio file (MP4, WebM, MOV, MP3, WAV) or load Media on the monitor first.
                      </p>
                    )}

                    {localMediaFile && (
                      <div className="space-y-1.5 pt-0.5">
                        <label className="flex items-center gap-2 text-[10px] text-[#B5BEC9] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={rangeEnabled}
                            onChange={(e) => setRangeEnabled(e.target.checked)}
                            className="accent-blue-500"
                          />
                          <span>Transcribe specific audio time range</span>
                        </label>
                        {rangeEnabled && (
                          <div className="grid grid-cols-2 gap-2">
                            <label className="space-y-0.5 block">
                              <span className="text-[9px] text-[#7D8796]">Start (sec)</span>
                              <input
                                type="number"
                                min={0}
                                step={0.5}
                                value={rangeStartSec}
                                onChange={(e) => setRangeStartSec(Math.max(0, parseFloat(e.target.value) || 0))}
                                className="w-full h-7 px-2 rounded bg-[#171B24] border border-[#2A303C] font-mono text-[11px] text-white"
                              />
                            </label>
                            <label className="space-y-0.5 block">
                              <span className="text-[9px] text-[#7D8796]">End (sec)</span>
                              <input
                                type="number"
                                min={rangeStartSec + 0.5}
                                step={0.5}
                                value={rangeEndSec}
                                onChange={(e) => setRangeEndSec(Math.max(rangeStartSec + 0.5, parseFloat(e.target.value) || 10))}
                                className="w-full h-7 px-2 rounded bg-[#171B24] border border-[#2A303C] font-mono text-[11px] text-white"
                              />
                            </label>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <label className="space-y-1.5 block">
                  <span className="text-[11px] font-semibold text-[#DCE2EC] block">
                    1. Script / Mixed-Language Input
                  </span>
                  <textarea
                    rows={3}
                    value={script}
                    onChange={(e) => setScript(e.target.value)}
                    placeholder="e.g. आज हामी video editing गर्दैछौँ।"
                    className="w-full p-2 rounded bg-[#171A22] border border-[#2A303C] text-[11px] text-white placeholder:text-[#667085] focus:outline-none focus:border-[#3B82F6] resize-none leading-relaxed"
                  />
                  <div className="grid grid-cols-5 gap-1 pt-0.5">
                    {(
                      [
                        ['line', 'Lines'],
                        ['1', '1W'],
                        ['2', '2W'],
                        ['3', '3W'],
                        ['4', '4W'],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setSplitMode(val)}
                        className={`h-6 rounded border text-[10px] font-medium cursor-pointer ${
                          splitMode === val
                            ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                            : 'bg-[#171A22] border-[#282E3A] text-[#98A2B3] hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </label>
              )}

              {/* Step 2: Language & Output Mode */}
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1 block">
                  <span className="text-[10px] font-semibold text-[#DCE2EC] flex items-center gap-1">
                    <Globe className="w-3 h-3 text-blue-400" />
                    Language ({ALL_WHISPER_LANGUAGES.length})
                  </span>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full h-8 px-2 rounded bg-[#171A22] border border-[#2A303C] text-[11px] text-[#EDF1F6]"
                  >
                    <optgroup label="Detection & Code-Switched">
                      {WHISPER_SPECIAL_MODES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Priority Languages (23)">
                      {PRIORITY_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.name} ({l.nativeName})
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="All Other Whisper Languages">
                      {EXTENDED_WHISPER_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.name} ({l.nativeName})
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </label>

                <label className="space-y-1 block">
                  <span className="text-[10px] font-semibold text-[#DCE2EC] flex items-center gap-1">
                    <Languages className="w-3 h-3 text-emerald-400" />
                    Output Mode
                  </span>
                  <select
                    value={outputMode}
                    onChange={(e) => handleOutputModeChange(e.target.value as CaptionOutputMode)}
                    className="w-full h-8 px-2 rounded bg-[#171A22] border border-[#2A303C] text-[11px] text-[#EDF1F6]"
                  >
                    {CAPTION_OUTPUT_MODES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[10px] text-[#B5BEC9]">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enablePunctuation}
                    onChange={(e) => setEnablePunctuation(e.target.checked)}
                    className="accent-blue-500"
                  />
                  Auto punctuation
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requestWordTimestamps}
                    onChange={(e) => setRequestWordTimestamps(e.target.checked)}
                    className="accent-blue-500"
                  />
                  Word timestamps (when available)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={offlineTranslationOnly}
                    onChange={(e) => setOfflineTranslationOnly(e.target.checked)}
                    className="accent-blue-500"
                  />
                  Offline conversion
                </label>
              </div>

              {sourceTab === 'media' && (
                <button
                  type="button"
                  disabled={!localMediaFile || isTranscribing}
                  onClick={handleTranscribeMedia}
                  className="w-full h-8 rounded bg-[#1D2D49] border border-[#3B82F6]/60 hover:bg-[#233960] disabled:opacity-45 text-[11px] font-semibold text-blue-100 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isTranscribing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Transcribing &amp; Aligning Speech...
                    </>
                  ) : (
                    <>
                      <FileAudio className="w-3.5 h-3.5" />
                      Transcribe Speech &amp; Align Timestamps
                    </>
                  )}
                </button>
              )}

              {errorMsg && (
                <div className="p-2 rounded bg-[#271519] border border-red-700/60 text-[10px] text-red-200 flex items-start gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Step 3: Caption Display Mode & Animation Granularity */}
              <div className="space-y-1.5 pt-1 border-t border-[#1F242E]">
                <span className="text-[10px] font-semibold text-[#DCE2EC] block">
                  3. Caption Style &amp; Animation
                </span>
                <div className="grid grid-cols-4 gap-1">
                  {(
                    [
                      ['single-word', 'Single Word'],
                      ['multi-word', 'Multi Words'],
                      ['full-sentence', 'Full Sentence'],
                      ['karaoke', 'Karaoke'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setCaptionStyleMode(val)}
                      className={`h-7 rounded border text-[10px] font-medium cursor-pointer ${
                        captionStyleMode === val
                          ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                          : 'bg-[#171A22] border-[#282E3A] text-[#98A2B3] hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {captionStyleMode === 'multi-word' && (
                  <div className="flex items-center gap-1 text-[10px]">
                    <span className="text-[#8B95A5]">Words per frame:</span>
                    {[2, 3, 4].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setMultiWordSize(n)}
                        className={`px-2 py-0.5 rounded font-mono cursor-pointer ${
                          multiWordSize === n ? 'bg-[#3B82F6] text-white' : 'bg-[#171A22] text-[#98A2B3]'
                        }`}
                      >
                        {n}W
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      ['line', 'Line Reveal'],
                      ['word', 'Word-by-Word'],
                      ['letter', 'Letter-by-Letter'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAnimGranularity(val)}
                      className={`h-6 rounded border text-[10px] cursor-pointer ${
                        animGranularity === val
                          ? 'bg-[#1D283A] border-[#3B82F6] text-blue-200 font-medium'
                          : 'bg-[#171A22] border-[#282E3A] text-[#98A2B3] hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <label className="space-y-0.5 block">
                    <span className="text-[10px] text-[#8B95A5]">Position</span>
                    <select
                      value={position}
                      onChange={(e) => setPosition(e.target.value as PositionMode)}
                      className="w-full h-7 px-2 rounded bg-[#171A22] border border-[#282E3A] text-[10px] text-[#EDF1F6]"
                    >
                      <option value="bottom">Bottom</option>
                      <option value="center">Center</option>
                      <option value="top">Top</option>
                      <option value="preset">Preset Default</option>
                    </select>
                  </label>

                  {sourceTab === 'script' ? (
                    <label className="space-y-0.5 block">
                      <span className="text-[10px] text-[#8B95A5]">Clip Duration</span>
                      <select
                        value={durationMode}
                        onChange={(e) => setDurationMode(e.target.value as DurationMode)}
                        className="w-full h-7 px-2 rounded bg-[#171A22] border border-[#282E3A] text-[10px] text-[#EDF1F6]"
                      >
                        <option value="45">1.5s</option>
                        <option value="60">2.0s</option>
                        <option value="75">2.5s</option>
                        <option value="90">3.0s</option>
                        <option value="120">4.0s</option>
                        <option value="preset">Preset Default</option>
                      </select>
                    </label>
                  ) : (
                    <div className="flex flex-col justify-end">
                      <button
                        type="button"
                        onClick={() => setShuffleOrder((v) => !v)}
                        className={`h-7 px-2 rounded border text-[10px] cursor-pointer ${
                          shuffleOrder
                            ? 'bg-[#1D283A] border-[#3B82F6] text-blue-200'
                            : 'bg-[#171A22] border-[#282E3A] text-[#98A2B3]'
                        }`}
                      >
                        Presets: {shuffleOrder ? 'Sorted Mix' : 'Tick Order'}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Editable Timestamped Segments Preview */}
              <div className="space-y-1.5 pt-1 border-t border-[#1F242E]">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-semibold text-[#DCE2EC]">
                    4. Editable Captions ({activeSegments.length})
                    {detectedLangLabel ? ` · ${detectedLangLabel}` : ''}
                  </span>
                  {isConverting && <span className="text-blue-400">Converting...</span>}
                </div>
                <div className="max-h-40 overflow-y-auto rounded bg-[#0D0F14] border border-[#202530] divide-y divide-[#1A1F29]">
                  {activeSegments.length === 0 ? (
                    <div className="p-2.5 text-[10px] text-[#7D8796]">
                      {sourceTab === 'media'
                        ? 'Click "Transcribe Speech & Align Timestamps" above to extract captions.'
                        : 'Enter script text above to preview caption clips.'}
                    </div>
                  ) : (
                    activeSegments.map((seg, i) => (
                      <div key={seg.id} className="p-2 space-y-1 text-[10px]">
                        <div className="flex items-center justify-between gap-2 text-[9px] text-[#8B95A5]">
                          <span className="font-mono flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5 text-blue-400" />
                            {seg.startSec.toFixed(2)}s → {seg.endSec.toFixed(2)}s
                            {seg.hasAccurateWordTimestamps ? (
                              <span className="text-emerald-400 ml-1">· word-synced</span>
                            ) : (
                              <span className="text-[#667085] ml-1">· segment-synced</span>
                            )}
                          </span>
                          <span className="text-blue-300 truncate max-w-[110px]">
                            {selectedPresets[i % selectedPresets.length]?.name}
                          </span>
                        </div>
                        {sourceTab === 'media' ? (
                          <input
                            type="text"
                            value={seg.text}
                            onChange={(e) => {
                              const v = e.target.value;
                              setSegments((prev) =>
                                prev.map((item) =>
                                  item.id === seg.id
                                    ? {
                                        ...item,
                                        text: v,
                                        originalText: outputMode === 'original' ? v : item.originalText,
                                      }
                                    : item
                                )
                              );
                            }}
                            className="w-full h-6 px-2 rounded bg-[#151923] border border-[#252B37] text-[11px] text-white focus:outline-none focus:border-[#3B82F6]"
                          />
                        ) : (
                          <div className="text-[11px] text-[#EDF1F6]">{seg.text}</div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {existingTimelineCount > 0 && (
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setReplaceTimeline(true)}
                    className={`h-7 rounded border text-[10px] font-medium cursor-pointer ${
                      replaceTimeline
                        ? 'bg-[#1D283A] border-[#3B82F6] text-blue-300'
                        : 'bg-[#171A22] border-[#282E3A] text-[#98A2B3]'
                    }`}
                  >
                    Replace Timeline ({existingTimelineCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplaceTimeline(false)}
                    className={`h-7 rounded border text-[10px] font-medium cursor-pointer ${
                      !replaceTimeline
                        ? 'bg-[#1D283A] border-[#3B82F6] text-blue-300'
                        : 'bg-[#171A22] border-[#282E3A] text-[#98A2B3]'
                    }`}
                  >
                    Append After Clip #{existingTimelineCount}
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Generate Footer */}
            <div className="p-3 border-t border-[#222731] bg-[#101319] shrink-0 space-y-1.5">
              <button
                type="button"
                disabled={activeSegments.length === 0}
                onClick={handleGenerateClick}
                className="w-full h-9 rounded bg-[#3B82F6] hover:bg-blue-500 disabled:bg-[#1E2533] disabled:text-[#667085] text-[12px] font-semibold text-white flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Wand2 className="w-3.5 h-3.5" />
                {activeSegments.length > 0
                  ? `Generate ${activeSegments.length} Captions onto Timeline`
                  : 'Transcribe Speech or Enter Script'}
              </button>
              <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#7D8796]">
                <Layers className="w-3 h-3" />
                <span>Preserves exact timestamps &amp; cycles across {selectedPresets.length} ticked preset(s)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
