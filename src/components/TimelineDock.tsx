import React, { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Diamond,
  Film,
  Layers,
  Pause,
  Play,
  Repeat,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { CaptionPreset, SoundFxType, TimelineCaptionClip } from '../types/caption';
import { formatTimecode } from '../utils/motion';

interface TimelineDockProps {
  preset: CaptionPreset;
  currentFrame: number;
  isPlaying: boolean;
  loop: boolean;
  timelineClips?: TimelineCaptionClip[];
  activeClipId?: string | null;
  selectedClipIds?: string[];
  onToggleSelectClip?: (clipId: string) => void;
  onSelectClip?: (clipId: string) => void;
  onOpenClipStudio?: (clipId: string) => void;
  onDeleteClip?: (clipId: string) => void;
  onClearTimeline?: () => void;
  onOpenCaptionGenerator?: () => void;
  onAddGraphicsAtPlayhead?: () => void;
  onApplyPresetToSelected?: () => void;
  onApplyPresetToAll?: () => void;
  onAdjustActiveClipDuration?: (deltaFrames: number) => void;
  moveScope?: 'separate' | 'all';
  onMoveScopeChange?: (scope: 'separate' | 'all') => void;
  onMoveTimelineClips?: (clipStarts: Record<string, number>) => void;
  height?: number;
  onTogglePlay: () => void;
  onStop: () => void;
  onSeek: (frame: number) => void;
  onToggleLoop: () => void;
  onSpeedChange: (speed: number) => void;
  onFpsChange: (fps: 24 | 30 | 60) => void;
  onAddKeyframe: () => void;
  onToggleMute: () => void;
}

const CLIP_TONES = [
  'bg-blue-500/30 border-blue-400/60 text-blue-100',
  'bg-emerald-500/30 border-emerald-400/60 text-emerald-100',
  'bg-violet-500/30 border-violet-400/60 text-violet-100',
  'bg-amber-500/30 border-amber-400/60 text-amber-100',
  'bg-cyan-500/30 border-cyan-400/60 text-cyan-100',
];

export const TimelineDock: React.FC<TimelineDockProps> = ({
  preset,
  currentFrame,
  isPlaying,
  loop,
  timelineClips = [],
  activeClipId,
  selectedClipIds = [],
  onToggleSelectClip,
  onSelectClip,
  onOpenClipStudio,
  onDeleteClip,
  onClearTimeline,
  onOpenCaptionGenerator,
  onAddGraphicsAtPlayhead,
  onApplyPresetToSelected,
  onApplyPresetToAll,
  onAdjustActiveClipDuration,
  moveScope = 'all',
  onMoveScopeChange,
  onMoveTimelineClips,
  height = 186,
  onTogglePlay,
  onStop,
  onSeek,
  onToggleLoop,
  onSpeedChange,
  onFpsChange,
  onAddKeyframe,
  onToggleMute,
}) => {
  const [captionMenuOpen, setCaptionMenuOpen] = useState(false);
  const trackCanvasRef = React.useRef<HTMLDivElement | null>(null);
  const clipDragRef = React.useRef<{
    clipId: string;
    startX: number;
    moved: boolean;
    origStarts: Record<string, number>;
    minOrigStart: number;
  } | null>(null);

  const hasSequence = timelineClips.length > 0;
  const sequenceTotal = hasSequence
    ? Math.max(60, timelineClips.reduce((m, c) => Math.max(m, c.startFrame + c.durationFrames), 0))
    : Math.max(30, preset.motion.totalFrames);

  const total = sequenceTotal;
  const speed = Math.max(0.1, preset.motion.speed || 1);
  const effectiveDurationSec = total / (Math.max(1, preset.motion.fps) * speed);
  const displayFrame = Math.min(total, Math.floor(currentFrame));
  const progressPct = Math.max(0, Math.min(100, (currentFrame / total) * 100));

  const activeClip = hasSequence ? timelineClips.find((c) => c.id === activeClipId) : undefined;
  const fps = preset.motion.fps || 30;

  const soundMarkers: Array<{ type: SoundFxType; frame: number; color: string }> = (
    ['pop', 'whoosh', 'glitch', 'click'] as SoundFxType[]
  )
    .filter((t) => preset.soundFx.masterEnabled && preset.soundFx[t].enabled)
    .map((t) => ({
      type: t,
      frame: preset.soundFx[t].offsetFrame,
      color: t === 'pop' ? '#22C55E' : t === 'whoosh' ? '#38BDF8' : t === 'glitch' ? '#F43F5E' : '#FACC15',
    }));

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(Math.round(ratio * total));
  };

  const shownLines = hasSequence ? preset.lines.slice(0, 3) : preset.lines.slice(0, 4);

  return (
    <div
      style={{ height: `${height}px` }}
      className="shrink-0 bg-[#101216] border-t border-[#232832] flex flex-col select-none relative"
    >
      {/* Transport Bar */}
      <div className="h-9 px-3 border-b border-[#20242D] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => onSeek(Math.max(0, currentFrame - 1))}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#1E222A] text-[#98A2B3] hover:text-white cursor-pointer"
            title="Previous frame"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            className="w-8 h-7 flex items-center justify-center rounded bg-[#3B82F6] hover:bg-blue-500 text-white cursor-pointer transition-colors"
            title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={onStop}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#1E222A] text-[#98A2B3] hover:text-white cursor-pointer"
            title="Stop"
          >
            <Square className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => onSeek(Math.min(total, currentFrame + 1))}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#1E222A] text-[#98A2B3] hover:text-white cursor-pointer"
            title="Next frame"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleLoop}
            className={`w-7 h-7 flex items-center justify-center rounded cursor-pointer ${
              loop ? 'bg-[#1D283A] text-blue-400' : 'text-[#7D8796] hover:text-white'
            }`}
            title="Loop playback"
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-px bg-[#252A34] mx-0.5" />

          <span className="font-mono tabular-nums text-[12px] font-medium text-[#EDF1F6]">
            {formatTimecode(displayFrame, fps)}
          </span>
          <span className="font-mono tabular-nums text-[10px] text-[#667085] hidden xl:inline">
            f{displayFrame}/{total} · {effectiveDurationSec.toFixed(1)}s
          </span>

          {/* Main Editing Timeline -> Caption & Graphics -> Generate Captions */}
          <div className="relative ml-1">
            <button
              type="button"
              onClick={() => setCaptionMenuOpen((v) => !v)}
              className="h-6 px-2 rounded bg-[#182336] border border-[#324F7E] hover:border-[#3B82F6] text-[10px] font-semibold text-blue-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              title="Caption & Graphics workflow actions"
            >
              <Sparkles className="w-3 h-3 text-blue-400" />
              <span>Caption &amp; Graphics</span>
            </button>
            {captionMenuOpen && (
              <div
                className="absolute bottom-8 left-0 z-50 w-56 rounded-md bg-[#141821] border border-[#2D3648] shadow-2xl p-1.5 space-y-1"
                onMouseLeave={() => setCaptionMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => {
                    setCaptionMenuOpen(false);
                    onOpenCaptionGenerator?.();
                  }}
                  className="w-full px-2.5 py-1.5 rounded hover:bg-[#1E2A3F] text-left text-[11px] font-medium text-white flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                  <span>Generate Captions (Speech / Script)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCaptionMenuOpen(false);
                    onAddGraphicsAtPlayhead?.();
                  }}
                  className="w-full px-2.5 py-1.5 rounded hover:bg-[#1A2926] text-left text-[11px] font-medium text-emerald-200 flex items-center gap-2 cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Insert Graphics Clip at Playhead</span>
                </button>
                {hasSequence && (
                  <>
                    <div className="h-px bg-[#222836] my-1" />
                    <button
                      type="button"
                      onClick={() => {
                        setCaptionMenuOpen(false);
                        onApplyPresetToSelected?.();
                      }}
                      className="w-full px-2.5 py-1.5 rounded hover:bg-[#1F2533] text-left text-[11px] text-[#DCE2EC] flex items-center gap-2 cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5 text-amber-400" />
                      <span>
                        Apply Preset to Selected ({selectedClipIds.length || (activeClipId ? 1 : 0)})
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCaptionMenuOpen(false);
                        onApplyPresetToAll?.();
                      }}
                      className="w-full px-2.5 py-1.5 rounded hover:bg-[#1F2533] text-left text-[11px] text-[#DCE2EC] flex items-center gap-2 cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Apply Preset to All ({timelineClips.length})</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Timeline Controls */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {hasSequence && activeClip && onAdjustActiveClipDuration && (
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#161A22] border border-[#252B37] text-[10px]">
              <span className="text-[#7D8796] hidden md:inline">Dur:</span>
              <button
                type="button"
                onClick={() => onAdjustActiveClipDuration(-Math.round(fps * 0.25))}
                className="px-1 rounded hover:bg-[#232936] text-[#B5BEC9] cursor-pointer font-mono"
                title="Shorten active clip by 0.25s"
              >
                -0.25s
              </button>
              <span className="font-mono text-[#EDF1F6] px-0.5">
                {(activeClip.durationFrames / fps).toFixed(2)}s
              </span>
              <button
                type="button"
                onClick={() => onAdjustActiveClipDuration(Math.round(fps * 0.25))}
                className="px-1 rounded hover:bg-[#232936] text-[#B5BEC9] cursor-pointer font-mono"
                title="Extend active clip by 0.25s"
              >
                +0.25s
              </button>
            </div>
          )}

          {hasSequence && onMoveScopeChange && (
            <div
              className="flex items-center gap-0.5 p-0.5 rounded bg-[#161920] border border-[#252A34] text-[9px] shrink-0"
              title="Move Separate clip vs All footage clips together (screen position & timeline drag)"
            >
              <span className="text-[#7D8796] px-1 hidden lg:inline">Move</span>
              <button
                type="button"
                onClick={() => onMoveScopeChange('separate')}
                className={`h-5 px-1.5 rounded cursor-pointer ${
                  moveScope === 'separate' ? 'bg-[#3B82F6] text-white font-semibold' : 'text-[#8B95A5] hover:text-white'
                }`}
              >
                Sep
              </button>
              <button
                type="button"
                onClick={() => onMoveScopeChange('all')}
                className={`h-5 px-1.5 rounded cursor-pointer ${
                  moveScope === 'all' ? 'bg-emerald-600 text-white font-semibold' : 'text-[#8B95A5] hover:text-white'
                }`}
              >
                All
              </button>
            </div>
          )}

          {hasSequence && onApplyPresetToSelected && (
            <button
              type="button"
              onClick={onApplyPresetToSelected}
              className="h-6 px-2 rounded bg-[#182131] border border-[#2E4670] hover:border-[#3B82F6] text-[10px] text-blue-200 cursor-pointer whitespace-nowrap hidden xl:inline-flex items-center gap-1"
              title="Apply current style preset to selected clips"
            >
              Apply Selected ({selectedClipIds.length || (activeClipId ? 1 : 0)})
            </button>
          )}
          {hasSequence && onApplyPresetToAll && (
            <button
              type="button"
              onClick={onApplyPresetToAll}
              className="h-6 px-2 rounded bg-[#17252B] border border-[#2B535E] hover:border-cyan-400 text-[10px] text-cyan-200 cursor-pointer whitespace-nowrap hidden xl:inline-flex items-center gap-1"
              title="Apply current style preset to all timeline clips"
            >
              Apply All ({timelineClips.length})
            </button>
          )}

          <div className="flex items-center gap-0.5 p-0.5 rounded bg-[#161920] border border-[#252A34]" title="Animation speed (Slow-Mo to Fast)">
            <span className="text-[9px] font-medium text-[#7D8796] px-1 whitespace-nowrap hidden lg:inline">Speed</span>
            {[0.25, 0.5, 1, 1.5].map((spd) => {
              const active = Math.abs(speed - spd) < 0.02;
              return (
                <button
                  key={spd}
                  type="button"
                  onClick={() => onSpeedChange(spd)}
                  className={`h-5 px-1.5 rounded font-mono tabular-nums text-[10px] transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'bg-[#3B82F6] text-white font-semibold' : 'text-[#98A2B3] hover:text-white hover:bg-[#232833]'
                  }`}
                >
                  {spd}×
                </button>
              );
            })}
          </div>

          {hasSequence && onClearTimeline && (
            <button
              type="button"
              onClick={onClearTimeline}
              className="h-6 px-1.5 rounded bg-[#211518] border border-red-900/50 text-[10px] text-red-300 hover:bg-red-950/60 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              title="Clear timeline clips"
            >
              <Trash2 className="w-2.5 h-2.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onAddKeyframe}
            className="h-6 px-2 rounded bg-[#1A1E25] border border-[#2A303C] text-[10px] text-[#DCE2EC] hover:border-[#3B82F6] flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Diamond className="w-2.5 h-2.5 text-amber-400" />
            KF
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className={`w-7 h-6 flex items-center justify-center rounded border cursor-pointer ${
              preset.soundFx.masterEnabled
                ? 'bg-[#1A1E25] border-[#2A303C] text-[#DCE2EC]'
                : 'bg-[#26191D] border-red-900/60 text-red-400'
            }`}
            title={preset.soundFx.masterEnabled ? 'Mute Sound FX' : 'Unmute Sound FX'}
          >
            {preset.soundFx.masterEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <select
            value={preset.motion.fps}
            onChange={(e) => onFpsChange(Number(e.target.value) as 24 | 30 | 60)}
            className="h-6 px-1 rounded bg-[#1A1E25] border border-[#2A303C] font-mono tabular-nums text-[10px] text-[#DCE2EC]"
          >
            <option value={24}>24</option>
            <option value={30}>30</option>
            <option value={60}>60</option>
          </select>
        </div>
      </div>

      {/* Tracks Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Track Headers */}
        <div className="w-32 shrink-0 border-r border-[#20242D] bg-[#0D0F13] flex flex-col text-[10px] text-[#7D8796]">
          <div className="h-5 px-2.5 flex items-center border-b border-[#1D212A] text-[#667085]">Ruler</div>
          {hasSequence && (
            <div className="h-8 px-2.5 flex items-center justify-between border-b border-[#1A1E26] text-blue-300 font-medium">
              <span className="truncate">Captions / GFX</span>
              <span className="font-mono text-[9px] text-[#7D8796]">{timelineClips.length}</span>
            </div>
          )}
          {shownLines.map((line, idx) => (
            <div key={line.id} className={`${shownLines.length >= 4 || hasSequence ? 'h-5' : 'h-7'} px-2.5 flex items-center gap-1.5 border-b border-[#1A1E26] truncate`}>
              <span className="font-mono text-[#667085]">L{idx + 1}</span>
              <span className="truncate text-[#B5BEC9]">{line.text}</span>
            </div>
          ))}
          <div className="h-6 px-2.5 flex items-center gap-1.5 text-[#8B95A5]">
            <span>SFX</span>
          </div>
        </div>

        {/* Scrubbable Lane Canvas */}
        <div ref={trackCanvasRef} className="flex-1 relative cursor-ew-resize overflow-hidden" onClick={handleTrackClick}>
          {/* Time Ruler */}
          <div className="h-5 border-b border-[#1D212A] relative bg-[#0E1015]">
            {[0, 0.25, 0.5, 0.75, 1].map((r) => (
              <div
                key={r}
                className="absolute top-0 bottom-0 flex flex-col justify-between"
                style={{ left: `${r * 100}%` }}
              >
                <span className="font-mono tabular-nums text-[9px] text-[#667085] pl-1 -translate-x-1">
                  {Math.round(r * total)}f
                </span>
                <span className="w-px h-1.5 bg-[#2D3442]" />
              </div>
            ))}
          </div>

          {/* Multi-Clip Caption & Native Graphics Sequence Track */}
          {hasSequence && (
            <div className="h-8 border-b border-[#1A1E26] relative flex items-center bg-[#0B0D12]">
              {timelineClips.map((clip, idx) => {
                const leftPct = Math.max(0, (clip.startFrame / total) * 100);
                const widthPct = Math.max(2.5, (clip.durationFrames / total) * 100);
                const isActive = clip.id === activeClipId;
                const isChecked = selectedClipIds.includes(clip.id);
                const isGraphics = clip.clipType === 'graphics';
                const tone = isGraphics
                  ? 'bg-emerald-500/30 border-emerald-400/70 text-emerald-100'
                  : CLIP_TONES[idx % CLIP_TONES.length];

                return (
                  <div
                    key={clip.id}
                    onPointerDown={(e) => {
                      if (e.button !== 0 || !onMoveTimelineClips) return;
                      if ((e.target as HTMLElement).closest('button')) return;
                      const origStarts: Record<string, number> = {};
                      let minStart = Infinity;
                      for (const tc of timelineClips) {
                        origStarts[tc.id] = tc.startFrame;
                        if (tc.startFrame < minStart) minStart = tc.startFrame;
                      }
                      clipDragRef.current = {
                        clipId: clip.id,
                        startX: e.clientX,
                        moved: false,
                        origStarts,
                        minOrigStart: Number.isFinite(minStart) ? minStart : 0,
                      };
                      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
                    }}
                    onPointerMove={(e) => {
                      const st = clipDragRef.current;
                      if (!st || st.clipId !== clip.id || !onMoveTimelineClips) return;
                      const dxPx = e.clientX - st.startX;
                      if (!st.moved && Math.abs(dxPx) < 4) return;
                      st.moved = true;
                      const trackWidth = trackCanvasRef.current?.clientWidth || 600;
                      const rawDeltaFrames = Math.round((dxPx / Math.max(120, trackWidth)) * total);
                      if (moveScope === 'all') {
                        const clampedDelta = Math.max(-st.minOrigStart, rawDeltaFrames);
                        const nextStarts: Record<string, number> = {};
                        for (const [id, orig] of Object.entries(st.origStarts)) {
                          nextStarts[id] = Math.max(0, orig + clampedDelta);
                        }
                        onMoveTimelineClips(nextStarts);
                      } else {
                        const orig = st.origStarts[clip.id] ?? clip.startFrame;
                        onMoveTimelineClips({ [clip.id]: Math.max(0, orig + rawDeltaFrames) });
                      }
                    }}
                    onPointerUp={(e) => {
                      const st = clipDragRef.current;
                      if (st && st.clipId === clip.id) {
                        try {
                          (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
                        } catch {
                          // ignore
                        }
                        if (st.moved) {
                          setTimeout(() => {
                            if (clipDragRef.current === st) clipDragRef.current = null;
                          }, 0);
                          return;
                        }
                        clipDragRef.current = null;
                      }
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (clipDragRef.current?.moved) return;
                      if (e.shiftKey || e.metaKey || e.ctrlKey) {
                        onToggleSelectClip?.(clip.id);
                      } else {
                        onSelectClip?.(clip.id);
                      }
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      onOpenClipStudio?.(clip.id);
                    }}
                    title={`${isGraphics ? '[GFX] ' : ''}${clip.label} · Drag horizontally to move (${moveScope === 'all' ? 'All footage' : 'Separate'}) · Double-click to reopen Caption Studio`}
                    className={`group absolute top-1 bottom-1 rounded-sm border px-1 flex items-center justify-between gap-1 cursor-grab active:cursor-grabbing overflow-hidden transition-all ${tone} ${
                      isActive ? 'ring-1 ring-white border-white brightness-115 z-10' : 'opacity-85 hover:opacity-100'
                    }`}
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  >
                    <div className="flex items-center gap-1 min-w-0">
                      {onToggleSelectClip && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleSelectClip(clip.id);
                          }}
                          className={`w-3.5 h-3.5 rounded-xs border flex items-center justify-center shrink-0 cursor-pointer ${
                            isChecked
                              ? 'bg-[#3B82F6] border-white text-white'
                              : 'bg-black/40 border-white/30 text-transparent group-hover:text-white/50'
                          }`}
                          title="Select clip for batch preset apply"
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </button>
                      )}
                      <span className="text-[10px] font-medium truncate">
                        {isGraphics && <span className="font-mono text-[8px] px-1 py-0 rounded bg-emerald-950/80 text-emerald-300 mr-1">GFX</span>}
                        {clip.label}
                      </span>
                    </div>
                    {onDeleteClip && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteClip(clip.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 w-3.5 h-3.5 rounded bg-black/50 hover:bg-red-500 text-white flex items-center justify-center shrink-0 cursor-pointer"
                        title="Remove clip"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Caption Line Stagger Bars */}
          {shownLines.map((line, idx) => {
            const clipTotal = Math.max(30, preset.motion.totalFrames);
            const start = preset.motion.independentLines ? idx * preset.motion.lineStaggerFrames : 0;
            const entryPct = (preset.motion.entryFrames / clipTotal) * 100;
            const exitPct = (preset.motion.exitFrames / clipTotal) * 100;
            const leftPct = Math.min(85, (start / clipTotal) * 100);
            const widthPct = Math.max(8, 100 - leftPct);

            return (
              <div key={line.id} className={`${shownLines.length >= 4 || hasSequence ? 'h-5' : 'h-7'} border-b border-[#1A1E26] relative flex items-center`}>
                <div
                  className="absolute h-3.5 rounded-sm bg-blue-500/25 border border-blue-400/50 overflow-hidden"
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                >
                  <div className="absolute left-0 top-0 bottom-0 bg-blue-400/45" style={{ width: `${Math.min(40, entryPct)}%` }} />
                  <div className="absolute right-0 top-0 bottom-0 bg-indigo-400/35" style={{ width: `${Math.min(40, exitPct)}%` }} />
                </div>

                {idx === 0 &&
                  preset.motion.keyframes.map((kf) => {
                    const kfPct = Math.max(0, Math.min(100, (kf.frame / clipTotal) * 100));
                    return (
                      <div
                        key={kf.id}
                        title={`${kf.property} = ${kf.value} @ f${kf.frame}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSeek(kf.frame);
                        }}
                        className="absolute w-2.5 h-2.5 rotate-45 bg-amber-400 border border-amber-100 cursor-pointer hover:scale-125 transition-transform z-20"
                        style={{ left: `calc(${kfPct}% - 5px)` }}
                      />
                    );
                  })}
              </div>
            );
          })}

          {/* Sound FX Cue Markers Row */}
          <div className="h-6 relative flex items-center bg-[#0C0E12]">
            {soundMarkers.map((m) => {
              const clipTotal = Math.max(30, preset.motion.totalFrames);
              const pct = Math.max(0, Math.min(100, (m.frame / clipTotal) * 100));
              return (
                <div
                  key={m.type}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSeek(m.frame);
                  }}
                  title={`${m.type.toUpperCase()} @ f${m.frame}`}
                  className="absolute flex items-center gap-1 px-1.5 h-4 rounded-sm text-[9px] font-mono uppercase text-black font-semibold cursor-pointer"
                  style={{ left: `${pct}%`, backgroundColor: m.color }}
                >
                  {m.type}
                </div>
              );
            })}
          </div>

          {/* Playhead Vertical Line */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#3B82F6] z-30"
            style={{ left: `${progressPct}%` }}
          >
            <div className="w-2.5 h-2.5 bg-[#3B82F6] -translate-x-1/2 rounded-b-sm" />
          </div>
        </div>
      </div>
    </div>
  );
};
