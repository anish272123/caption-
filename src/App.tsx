import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Download,
  Grid3x3,
  LayoutGrid,
  Maximize2,
  Redo2,
  Search,
  Sliders,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { BUILT_IN_PRESETS, PRESET_CATEGORIES, clonePreset } from './data/presets';
import type { CaptionPreset, EditScope, PresetCategory, SoundFxType, TimelineCaptionClip } from './types/caption';
import { CaptionRenderer } from './components/CaptionRenderer';
import { PropertyInspector } from './components/PropertyInspector';
import { TimelineDock } from './components/TimelineDock';
import { PresetBrowser } from './components/PresetBrowser';
import { ExportModal } from './components/ExportModal';
import { GenerateCaptionsModal } from './components/GenerateCaptionsModal';
import { playSoundFx } from './utils/audio';
import { makeId } from './utils/color';

const STORAGE_CUSTOM_KEY = 'everest_motion_custom_presets_v1';
const STORAGE_FAV_KEY = 'everest_motion_favorites_v1';
const STORAGE_PANEL_SIZES_KEY = 'everest_motion_panel_sizes_v1';

const DEFAULT_PANEL_SIZES = { leftWidth: 264, rightWidth: 364, timelineHeight: 186 };

type StudioView = 'editor' | 'browser';
type AspectMode = '16:9' | '9:16' | '1:1';
type BackdropMode = 'black' | 'checker' | 'midnight' | 'studio' | 'glass' | 'media';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<StudioView>('editor');
  const [customPresets, setCustomPresets] = useState<CaptionPreset[]>(() => {
    const raw = loadStored<CaptionPreset[]>(STORAGE_CUSTOM_KEY, []);
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((p) => p && typeof p === 'object' && Array.isArray(p.lines) && p.motion)
      .map((p) => ({
        ...p,
        motion: {
          ...p.motion,
          motionBlur: (p.motion?.motionBlur ?? 0) > 0 ? p.motion.motionBlur : 9,
        },
      }));
  });
  const [favorites, setFavorites] = useState<string[]>(() => {
    const raw = loadStored<string[]>(STORAGE_FAV_KEY, ['rgb-0', 'dyn-0', 'tw-0']);
    return Array.isArray(raw) ? raw : ['rgb-0', 'dyn-0', 'tw-0'];
  });

  const [preset, setPreset] = useState<CaptionPreset>(() => clonePreset(BUILT_IN_PRESETS[0]));
  const [past, setPast] = useState<CaptionPreset[]>([]);
  const [future, setFuture] = useState<CaptionPreset[]>([]);
  const [timelineClips, setTimelineClips] = useState<TimelineCaptionClip[]>([]);
  const [activeClipId, setActiveClipId] = useState<string | null>(null);
  const [selectedClipIds, setSelectedClipIds] = useState<string[]>([]);
  const [checkedGeneratorPresetIds, setCheckedGeneratorPresetIds] = useState<string[]>([]);

  // Selection scope
  const [selectedScope, setSelectedScope] = useState<EditScope>('group');
  const [selectedLineIndex, setSelectedLineIndex] = useState(0);
  const [selectedWordIndex, setSelectedWordIndex] = useState(0);
  const [selectedLetterKey, setSelectedLetterKey] = useState('0:0');

  // Monitor controls
  const [aspect, setAspect] = useState<AspectMode>('16:9');
  const [backdrop, setBackdrop] = useState<BackdropMode>('black');
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaName, setMediaName] = useState<string | null>(null);
  const [monitorZoom, setMonitorZoom] = useState(1);
  const [showSafeGuides, setShowSafeGuides] = useState(false);

  // Timeline playback
  const [currentFrame, setCurrentFrame] = useState(32);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const prevFrameRef = useRef(32);

  // Direct canvas drag-to-move state ('separate' = active clip only, 'all' = all footage clips together)
  const [moveScope, setMoveScope] = useState<'separate' | 'all'>('all');
  const [isDraggingCaption, setIsDraggingCaption] = useState(false);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    origX: number;
    origY: number;
    targetClipId: string | null;
    origClipTransforms: Record<string, { x: number; y: number }>;
  } | null>(null);

  // Quick Left Browser filters
  const [quickSearch, setQuickSearch] = useState('');
  const [quickCat, setQuickCat] = useState<PresetCategory>('All');
  const [quickLimit, setQuickLimit] = useState(28);

  // Modals & toast
  const [showExport, setShowExport] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Resizable editor panels (left preset dock, right inspector, bottom timeline)
  const [panelSizes, setPanelSizes] = useState<{
    leftWidth: number;
    rightWidth: number;
    timelineHeight: number;
  }>(() => {
    const saved = loadStored(STORAGE_PANEL_SIZES_KEY, DEFAULT_PANEL_SIZES);
    return {
      leftWidth: Math.max(170, Math.min(480, Number(saved?.leftWidth) || DEFAULT_PANEL_SIZES.leftWidth)),
      rightWidth: Math.max(280, Math.min(640, Number(saved?.rightWidth) || DEFAULT_PANEL_SIZES.rightWidth)),
      timelineHeight: Math.max(140, Math.min(340, Number(saved?.timelineHeight) || DEFAULT_PANEL_SIZES.timelineHeight)),
    };
  });
  const [resizingPanel, setResizingPanel] = useState<'left' | 'right' | 'timeline' | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PANEL_SIZES_KEY, JSON.stringify(panelSizes));
    } catch {
      // Ignore
    }
  }, [panelSizes]);

  const startPanelResize = useCallback(
    (panel: 'left' | 'right' | 'timeline', e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const orig = { ...panelSizes };
      setResizingPanel(panel);
      document.body.style.userSelect = 'none';
      document.body.style.cursor = panel === 'timeline' ? 'row-resize' : 'col-resize';

      const onMove = (ev: PointerEvent) => {
        if (panel === 'left') {
          const nextW = Math.max(170, Math.min(480, Math.round(orig.leftWidth + (ev.clientX - startX))));
          setPanelSizes((prev) => ({ ...prev, leftWidth: nextW }));
        } else if (panel === 'right') {
          const nextW = Math.max(280, Math.min(640, Math.round(orig.rightWidth + (startX - ev.clientX))));
          setPanelSizes((prev) => ({ ...prev, rightWidth: nextW }));
        } else {
          const nextH = Math.max(140, Math.min(340, Math.round(orig.timelineHeight + (startY - ev.clientY))));
          setPanelSizes((prev) => ({ ...prev, timelineHeight: nextH }));
        }
      };

      const onUp = () => {
        setResizingPanel(null);
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [panelSizes]
  );

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2200);
  }, []);

  // Persist custom presets & favorites
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(customPresets));
    } catch {
      // Storage quota full
    }
  }, [customPresets]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAV_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore
    }
  }, [favorites]);

  // Real-time Undo / Redo mutation wrapper (also keeps active timeline clip in sync)
  const mutatePreset = useCallback((updater: (draft: CaptionPreset) => CaptionPreset) => {
    setPreset((curr) => {
      const copy = clonePreset(curr);
      const next = updater(copy);
      setPast((p) => [...p.slice(-49), curr]);
      setFuture([]);
      if (activeClipId) {
        setTimelineClips((clips) =>
          clips.map((c) =>
            c.id === activeClipId
              ? {
                  ...c,
                  label: next.lines.map((l) => l.text).join(' ').trim() || next.name,
                  preset: clonePreset(next),
                }
              : c
          )
        );
      }
      return next;
    });
  }, [activeClipId]);

  const syncActiveClipPreset = useCallback(
    (nextPreset: CaptionPreset) => {
      if (!activeClipId) return;
      setTimelineClips((clips) =>
        clips.map((c) =>
          c.id === activeClipId
            ? {
                ...c,
                label: nextPreset.lines.map((l) => l.text).join(' ').trim() || nextPreset.name,
                preset: clonePreset(nextPreset),
              }
            : c
        )
      );
    },
    [activeClipId]
  );

  const handleUndo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const previous = p[p.length - 1];
      setFuture((f) => [preset, ...f.slice(0, 49)]);
      setPreset(previous);
      syncActiveClipPreset(previous);
      return p.slice(0, -1);
    });
  }, [preset, syncActiveClipPreset]);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setPast((p) => [...p.slice(-49), preset]);
      setPreset(next);
      syncActiveClipPreset(next);
      return f.slice(1);
    });
  }, [preset, syncActiveClipPreset]);

  // Select a built-in or custom preset (keeps manual text editing independent from existing timeline clips)
  const handleSelectPreset = useCallback(
    (selected: CaptionPreset, switchToEditor = false) => {
      const cloned = clonePreset(selected);
      setPast((p) => [...p.slice(-49), preset]);
      setFuture([]);
      setActiveClipId(null);
      setPreset(cloned);
      setSelectedLineIndex(0);
      setSelectedWordIndex(0);
      setSelectedLetterKey('0:0');
      setAspect(selected.aspectHint === '9:16' ? '9:16' : '16:9');
      if (selected.category === 'Liquid Glass' && backdrop === 'black') {
        setBackdrop('glass');
      } else if (selected.category !== 'Liquid Glass' && backdrop === 'glass') {
        setBackdrop('black');
      }
      if (timelineClips.length === 0) {
        setCurrentFrame(0);
      }
      prevFrameRef.current = -1;
      setIsPlaying(timelineClips.length === 0);
      if (switchToEditor) setView('editor');
    },
    [preset, timelineClips.length, backdrop]
  );

  const handleToggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const handleDeleteCustom = useCallback((id: string) => {
    setCustomPresets((prev) => prev.filter((p) => p.id !== id));
    notify('Custom preset deleted');
  }, [notify]);

  const handleSaveCustomByName = useCallback((customName?: string) => {
    const clean = (customName ?? saveName).trim() || `${preset.name} Copy`;
    const newPreset: CaptionPreset = {
      ...clonePreset(preset),
      id: `custom-${Date.now()}`,
      name: clean,
      category: 'Custom',
      lineage: 'custom',
    };
    setCustomPresets((prev) => [newPreset, ...prev]);
    setShowSaveDialog(false);
    setSaveName('');
    notify(`Saved "${clean}" to Custom presets`);
  }, [preset, saveName, notify]);

  const handleSaveCustomPreset = () => {
    handleSaveCustomByName();
  };

  const hasSequence = timelineClips.length > 0;
  const sequenceTotalFrames = useMemo(() => {
    if (!hasSequence) return Math.max(30, preset.motion.totalFrames);
    return Math.max(60, timelineClips.reduce((m, c) => Math.max(m, c.startFrame + c.durationFrames), 0));
  }, [hasSequence, timelineClips, preset.motion.totalFrames]);

  const playheadClip = useMemo(() => {
    if (!hasSequence) return null;
    return (
      timelineClips.find((c) => currentFrame >= c.startFrame && currentFrame < c.startFrame + c.durationFrames) ||
      null
    );
  }, [hasSequence, timelineClips, currentFrame]);

  // Keep inspector synced when playhead steps into a clip during playback or scrubbing
  const prevPlayheadClipIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!playheadClip) {
      prevPlayheadClipIdRef.current = null;
      return;
    }
    if (isPlaying && playheadClip.id !== activeClipId) {
      setActiveClipId(playheadClip.id);
      setPreset(clonePreset(playheadClip.preset));
    }
    if (prevPlayheadClipIdRef.current !== playheadClip.id) {
      prevPlayheadClipIdRef.current = playheadClip.id;
      prevFrameRef.current = -1;
    }
  }, [playheadClip, activeClipId, isPlaying]);

  const monitorPreset = playheadClip ? playheadClip.preset : preset;
  const monitorFrame = playheadClip ? Math.max(0, currentFrame - playheadClip.startFrame) : currentFrame;

  const handleAddToTimeline = useCallback(() => {
    const startFrame = Math.max(0, Math.round(currentFrame));
    const durationFrames = Math.max(30, preset.motion.totalFrames || 90);
    const label = preset.lines.map((l) => l.text).join(' ').trim() || preset.name;
    const clip: TimelineCaptionClip = {
      id: makeId('gfx'),
      label,
      startFrame,
      durationFrames,
      preset: clonePreset(preset),
      clipType: 'graphics',
    };
    setTimelineClips((prev) =>
      [...prev, clip].sort((a, b) => a.startFrame - b.startFrame)
    );
    setActiveClipId(clip.id);
    setCurrentFrame(clip.startFrame);
    prevFrameRef.current = -1;
    notify(`Inserted native graphics clip "${label}" at playhead (f${startFrame})`);
  }, [currentFrame, preset, notify]);

  const handleGenerateToTimeline = useCallback(
    (generatedClips: TimelineCaptionClip[], replaceTimeline: boolean, checkedIds: string[]) => {
      setCheckedGeneratorPresetIds(checkedIds);
      if (generatedClips.length === 0) return;

      if (replaceTimeline || timelineClips.length === 0) {
        setTimelineClips(generatedClips);
        setSelectedClipIds([]);
        setActiveClipId(generatedClips[0].id);
        setPreset(clonePreset(generatedClips[0].preset));
        setCurrentFrame(generatedClips[0].startFrame);
        prevFrameRef.current = -1;
        setIsPlaying(true);
      } else {
        const cursorBase = timelineClips.reduce((m, c) => Math.max(m, c.startFrame + c.durationFrames), 0);
        const firstStart = generatedClips[0].startFrame;
        const shifted = generatedClips.map((c) => ({
          ...c,
          startFrame: cursorBase + Math.max(0, c.startFrame - firstStart),
        }));
        setTimelineClips((prev) => [...prev, ...shifted]);
        setActiveClipId(shifted[0].id);
        setPreset(clonePreset(shifted[0].preset));
        setCurrentFrame(shifted[0].startFrame);
        prevFrameRef.current = -1;
        setIsPlaying(true);
      }
      setShowGenerateModal(false);
      notify(`Inserted ${generatedClips.length} captions onto Main Editing Timeline`);
    },
    [timelineClips, notify]
  );

  const handleSelectTimelineClip = useCallback(
    (clipId: string) => {
      const found = timelineClips.find((c) => c.id === clipId);
      if (!found) return;
      setActiveClipId(found.id);
      setPreset(clonePreset(found.preset));
      setCurrentFrame(found.startFrame);
      prevFrameRef.current = -1;
    },
    [timelineClips]
  );

  const handleOpenClipStudio = useCallback(
    (clipId: string) => {
      const found = timelineClips.find((c) => c.id === clipId);
      if (!found) return;
      setView('editor');
      setActiveClipId(found.id);
      setPreset(clonePreset(found.preset));
      setSelectedScope('group');
      setSelectedLineIndex(0);
      setSelectedWordIndex(0);
      setCurrentFrame(found.startFrame);
      setIsPlaying(false);
      prevFrameRef.current = -1;
      notify(`Reopened "${found.label}" in Caption Studio`);
    },
    [timelineClips, notify]
  );

  const handleToggleSelectClip = useCallback((clipId: string) => {
    setSelectedClipIds((prev) =>
      prev.includes(clipId) ? prev.filter((id) => id !== clipId) : [...prev, clipId]
    );
  }, []);

  const applyCurrentPresetToClipList = useCallback(
    (targetIds: string[] | 'all') => {
      if (timelineClips.length === 0) return;
      const targetSet =
        targetIds === 'all'
          ? new Set(timelineClips.map((c) => c.id))
          : new Set(targetIds.length > 0 ? targetIds : activeClipId ? [activeClipId] : []);

      if (targetSet.size === 0) {
        notify('Select at least one timeline clip first');
        return;
      }

      setTimelineClips((prev) =>
        prev.map((clip) => {
          if (!targetSet.has(clip.id)) return clip;
          const styled = clonePreset(preset);
          const originalText = clip.label || clip.preset.lines.map((l) => l.text).join(' ');
          const words = originalText.trim().split(/\s+/).filter(Boolean);
          const tmplLines = styled.lines.length > 0 ? styled.lines : clip.preset.lines;
          if (words.length > 0 && tmplLines.length > 0) {
            const count = Math.min(tmplLines.length, words.length);
            let cursor = 0;
            styled.lines = Array.from({ length: count }, (_, idx) => {
              const take = Math.ceil((words.length - cursor) / (count - idx));
              const chunk = words.slice(cursor, cursor + take).join(' ');
              cursor += take;
              return {
                ...tmplLines[idx],
                id: makeId('line'),
                text: chunk,
                wordOverrides: {},
                letterOverrides: {},
              };
            });
          }
          styled.motion.totalFrames = clip.durationFrames;
          return {
            ...clip,
            preset: styled,
          };
        })
      );
      notify(
        targetIds === 'all'
          ? `Applied "${preset.name}" to all ${timelineClips.length} captions`
          : `Applied "${preset.name}" to ${targetSet.size} selected caption(s)`
      );
    },
    [timelineClips, activeClipId, preset, notify]
  );

  const handleAdjustActiveClipDuration = useCallback(
    (deltaFrames: number) => {
      if (!activeClipId) return;
      setTimelineClips((prev) =>
        prev.map((c) => {
          if (c.id !== activeClipId) return c;
          const nextDur = Math.max(15, c.durationFrames + deltaFrames);
          const updatedPreset = clonePreset(c.preset);
          updatedPreset.motion.totalFrames = nextDur;
          updatedPreset.motion.holdFrames = Math.max(
            4,
            nextDur - updatedPreset.motion.entryFrames - updatedPreset.motion.exitFrames
          );
          if (c.id === activeClipId) {
            setPreset(clonePreset(updatedPreset));
          }
          return {
            ...c,
            durationFrames: nextDur,
            preset: updatedPreset,
          };
        })
      );
    },
    [activeClipId]
  );

  const handleUpdatePosition = useCallback(
    (patch: { x?: number; y?: number }, forceScope?: 'separate' | 'all') => {
      const scope = forceScope ?? moveScope;
      const clampedX = patch.x !== undefined ? Math.max(-420, Math.min(420, Math.round(patch.x))) : undefined;
      const clampedY = patch.y !== undefined ? Math.max(-300, Math.min(300, Math.round(patch.y))) : undefined;

      setPreset((curr) => {
        setPast((p) => [...p.slice(-49), curr]);
        setFuture([]);
        return {
          ...curr,
          transform: {
            ...curr.transform,
            ...(clampedX !== undefined ? { x: clampedX } : {}),
            ...(clampedY !== undefined ? { y: clampedY } : {}),
          },
        };
      });

      const targetClipId = activeClipId || playheadClip?.id || null;
      if (timelineClips.length > 0) {
        setTimelineClips((clips) =>
          clips.map((c) => {
            if (scope !== 'all' && c.id !== targetClipId) return c;
            return {
              ...c,
              preset: {
                ...c.preset,
                transform: {
                  ...c.preset.transform,
                  ...(clampedX !== undefined ? { x: clampedX } : {}),
                  ...(clampedY !== undefined ? { y: clampedY } : {}),
                },
              },
            };
          })
        );
      }
    },
    [moveScope, activeClipId, playheadClip, timelineClips.length]
  );

  const handleApplyMoveToAll = useCallback(() => {
    if (timelineClips.length === 0) return;
    const tx = Math.max(-420, Math.min(420, Math.round(monitorPreset.transform.x)));
    const ty = Math.max(-300, Math.min(300, Math.round(monitorPreset.transform.y)));
    setPreset((curr) => ({
      ...curr,
      transform: { ...curr.transform, x: tx, y: ty },
    }));
    setTimelineClips((clips) =>
      clips.map((c) => ({
        ...c,
        preset: {
          ...c.preset,
          transform: { ...c.preset.transform, x: tx, y: ty },
        },
      }))
    );
    notify(`Applied position (${tx}, ${ty}) to all ${timelineClips.length} footage clips`);
  }, [timelineClips.length, monitorPreset.transform.x, monitorPreset.transform.y, notify]);

  const handleMoveTimelineClips = useCallback((clipStarts: Record<string, number>) => {
    setTimelineClips((clips) =>
      clips
        .map((c) =>
          clipStarts[c.id] !== undefined
            ? { ...c, startFrame: Math.max(0, Math.round(clipStarts[c.id])) }
            : c
        )
        .sort((a, b) => a.startFrame - b.startFrame)
    );
  }, []);

  const handleDeleteTimelineClip = useCallback(
    (clipId: string) => {
      const remaining = timelineClips.filter((c) => c.id !== clipId);
      setSelectedClipIds((prev) => prev.filter((id) => id !== clipId));
      setTimelineClips(remaining);
      if (remaining.length === 0) {
        setActiveClipId(null);
        setCurrentFrame(0);
        setIsPlaying(false);
      } else if (activeClipId === clipId) {
        setActiveClipId(remaining[0].id);
        setPreset(clonePreset(remaining[0].preset));
        setCurrentFrame(remaining[0].startFrame);
      }
      notify('Removed clip from timeline');
    },
    [timelineClips, activeClipId, notify]
  );

  const handleClearTimeline = useCallback(() => {
    setTimelineClips([]);
    setSelectedClipIds([]);
    setActiveClipId(null);
    setCurrentFrame(0);
    prevFrameRef.current = -1;
    setIsPlaying(false);
    notify('Timeline sequence cleared');
  }, [notify]);

  // Smooth fractional playback loop paced by fps * motion.speed (supports silky 0.1x slow motion)
  useEffect(() => {
    if (!isPlaying) return;
    const fps = monitorPreset.motion.fps || 30;
    const speed = Math.max(0.1, monitorPreset.motion.speed || 1);
    const total = sequenceTotalFrames;
    let rafId = 0;
    let lastTime = performance.now();
    let frameAcc = currentFrame;

    const tick = (now: number) => {
      const dtSec = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      frameAcc += dtSec * fps * speed;
      if (frameAcc > total) {
        if (loop) {
          prevFrameRef.current = -1;
          frameAcc = frameAcc % Math.max(1, total);
        } else {
          setCurrentFrame(total);
          setIsPlaying(false);
          return;
        }
      }
      setCurrentFrame(frameAcc);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, loop, monitorPreset.motion.fps, monitorPreset.motion.speed, sequenceTotalFrames]);

  useEffect(() => {
    if (!isPlaying || !monitorPreset.soundFx.masterEnabled) {
      prevFrameRef.current = monitorFrame;
      return;
    }
    const prev = prevFrameRef.current;
    const isTypewriter =
      monitorPreset.motion.entryAnimation.startsWith('typewriter') ||
      monitorPreset.lines.some((l) => l.entryAnimation?.startsWith('typewriter'));

    if (isTypewriter && monitorPreset.soundFx.click.enabled) {
      // Crisp repeating mechanical "tuk tuk tuk" keystroke clicks across the entry reveal
      const stepFrames = 2.6;
      const entryEnd = monitorPreset.motion.entryFrames;
      if (monitorFrame <= entryEnd && Math.floor(monitorFrame / stepFrames) > Math.floor(prev / stepFrames)) {
        playSoundFx('click', (monitorPreset.soundFx.click.volume * monitorPreset.soundFx.masterVolume) / 100, false, monitorPreset.soundFx.click.soundId);
      }
    }

    const captionMode = monitorPreset.motion.captionMode || 'full-sentence';
    if (captionMode === 'single-word' || captionMode === 'multi-word') {
      const totalWords = monitorPreset.lines.reduce(
        (acc, l) => acc + l.text.trim().split(/\s+/).filter(Boolean).length,
        0
      );
      const chunkSize = captionMode === 'single-word' ? 1 : Math.max(2, Math.min(4, monitorPreset.motion.captionChunkSize || 2));
      const totalChunks = Math.max(1, Math.ceil(Math.max(1, totalWords) / chunkSize));
      const chunkDur = Math.max(10, (monitorPreset.motion.totalFrames || 90) / totalChunks);
      const prevChunk = Math.floor(Math.max(0, prev) / chunkDur);
      const currChunk = Math.floor(Math.max(0, monitorFrame) / chunkDur);
      if (prev < 0 || currChunk > prevChunk) {
        const sfxOrder: SoundFxType[] = ['pop', 'whoosh', 'click', 'glitch'];
        const activeSfx = sfxOrder.find((k) => monitorPreset.soundFx[k].enabled);
        if (activeSfx) {
          const ch = monitorPreset.soundFx[activeSfx];
          playSoundFx(activeSfx, (ch.volume * monitorPreset.soundFx.masterVolume) / 100, false, ch.soundId);
        }
      }
      prevFrameRef.current = monitorFrame;
      return;
    }

    (['pop', 'whoosh', 'glitch', 'click'] as SoundFxType[]).forEach((type) => {
      if (type === 'click' && isTypewriter) return;
      const ch = monitorPreset.soundFx[type];
      if (!ch.enabled) return;
      if (ch.offsetFrame > prev && ch.offsetFrame <= monitorFrame) {
        playSoundFx(type, (ch.volume * monitorPreset.soundFx.masterVolume) / 100, false, ch.soundId);
      }
    });
    prevFrameRef.current = monitorFrame;
  }, [monitorFrame, isPlaying, monitorPreset]);

  // Drag-to-move caption directly on monitor ('all' moves every footage clip together, 'separate' moves only active clip)
  const handleMonitorPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const origClipTransforms: Record<string, { x: number; y: number }> = {};
    for (const c of timelineClips) {
      origClipTransforms[c.id] = { x: c.preset.transform.x, y: c.preset.transform.y };
    }
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: monitorPreset.transform.x,
      origY: monitorPreset.transform.y,
      targetClipId: playheadClip?.id || activeClipId || null,
      origClipTransforms,
    };
    setIsDraggingCaption(true);
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
  };

  const handleMonitorPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = Math.round((e.clientX - dragStartRef.current.x) / Math.max(0.4, monitorScale));
    const dy = Math.round((e.clientY - dragStartRef.current.y) / Math.max(0.4, monitorScale));
    const nextX = Math.max(-420, Math.min(420, dragStartRef.current.origX + dx));
    const nextY = Math.max(-300, Math.min(300, dragStartRef.current.origY + dy));
    setPreset((curr) => ({
      ...curr,
      transform: { ...curr.transform, x: nextX, y: nextY },
    }));
    const { targetClipId, origClipTransforms } = dragStartRef.current;
    if (timelineClips.length > 0) {
      setTimelineClips((clips) =>
        clips.map((c) => {
          if (moveScope === 'all') {
            const orig = origClipTransforms[c.id] || { x: c.preset.transform.x, y: c.preset.transform.y };
            return {
              ...c,
              preset: {
                ...c.preset,
                transform: {
                  ...c.preset.transform,
                  x: Math.max(-420, Math.min(420, orig.x + dx)),
                  y: Math.max(-300, Math.min(300, orig.y + dy)),
                },
              },
            };
          }
          if (c.id === targetClipId) {
            return {
              ...c,
              preset: {
                ...c.preset,
                transform: { ...c.preset.transform, x: nextX, y: nextY },
              },
            };
          }
          return c;
        })
      );
    }
  };

  const handleMonitorPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    dragStartRef.current = null;
    setIsDraggingCaption(false);
    try {
      (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const inInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      if (inInput) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((v) => !v);
      } else if (e.key === 'ArrowRight') {
        setCurrentFrame((f) => Math.min(sequenceTotalFrames, f + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentFrame((f) => Math.max(0, f - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo, sequenceTotalFrames]);

  const handleUploadMedia = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    const url = URL.createObjectURL(file);
    setMediaFile(file);
    setMediaName(file.name);
    setMediaUrl(url);
    setMediaType(file.type.startsWith('video') ? 'video' : 'image');
    if (file.type.startsWith('video') || file.type.startsWith('image')) {
      setBackdrop('media');
    }
    notify(`Loaded media "${file.name}"`);
  };

  // Filtered quick sidebar list + memoized category counts (critical for 60fps with 6,000 presets)
  const allPresets = useMemo(() => [...customPresets, ...BUILT_IN_PRESETS], [customPresets]);
  const quickCategoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: allPresets.length, Custom: customPresets.length };
    for (const p of BUILT_IN_PRESETS) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [allPresets.length, customPresets.length]);
  const quickList = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    return allPresets.filter((p) => {
      if (quickCat === 'Custom' && p.lineage !== 'custom') return false;
      if (quickCat !== 'All' && quickCat !== 'Custom' && p.category !== quickCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [allPresets, quickSearch, quickCat]);

  const monitorFrameClass =
    aspect === '9:16'
      ? 'w-[280px] sm:w-[310px] aspect-[9/16]'
      : aspect === '1:1'
      ? 'w-[340px] sm:w-[400px] aspect-square'
      : 'w-full max-w-[780px] aspect-video';

  const monitorScale =
    (aspect === '9:16'
      ? 0.56
      : aspect === '1:1'
      ? 0.72
      : preset.lines.length >= 4
      ? 0.88
      : preset.lines.length === 3
      ? 0.96
      : 0.92) * monitorZoom;

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0B0C0E] text-[#EDF1F6] overflow-hidden">
      {/* Top Studio Header Bar — crisp single row */}
      <header className="h-12 shrink-0 px-4 bg-[#101216] border-b border-[#232832] flex items-center justify-between gap-4">
        <div className="flex items-center gap-5 min-w-0">
          <span className="text-[14px] font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            Everest Motion Pro
          </span>

          <nav className="flex items-center gap-1 p-0.5 rounded-md bg-[#181B21]">
            <button
              type="button"
              onClick={() => setView('editor')}
              className={`px-3 py-1 text-[11px] font-medium rounded flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'editor' ? 'bg-[#262C37] text-white' : 'text-[#8B95A5] hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              Editor
            </button>
            <button
              type="button"
              onClick={() => setView('browser')}
              className={`px-3 py-1 text-[11px] font-medium rounded flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'browser' ? 'bg-[#262C37] text-white' : 'text-[#8B95A5] hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Presets ({allPresets.length})
            </button>
          </nav>

          <div className="hidden lg:flex items-center gap-2 text-[11px] text-[#7D8796] truncate">
            <span className="truncate max-w-[200px] text-[#B5BEC9]">{preset.name}</span>
            <span aria-hidden="true">·</span>
            <span>{preset.category}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 mr-1">
            <button
              type="button"
              onClick={handleUndo}
              disabled={past.length === 0}
              className="w-7 h-7 flex items-center justify-center rounded bg-[#171A21] border border-[#252A34] text-[#B5BEC9] hover:text-white disabled:opacity-30 cursor-pointer"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              className="w-7 h-7 flex items-center justify-center rounded bg-[#171A21] border border-[#252A34] text-[#B5BEC9] hover:text-white disabled:opacity-30 cursor-pointer"
              title="Redo (Ctrl+Shift+Z)"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSaveName(`${preset.name} Custom`);
              setShowSaveDialog(true);
            }}
            className="h-7 px-3 rounded bg-[#181B21] border border-[#2B313E] hover:border-[#3B82F6] text-[11px] font-medium text-[#EDF1F6] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            Save Preset
          </button>

          <button
            type="button"
            onClick={() => setShowExport(true)}
            className="h-7 px-3 rounded bg-[#3B82F6] hover:bg-blue-500 text-[11px] font-medium text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Premiere / Export
          </button>
        </div>
      </header>

      {/* Main Content */}
      {view === 'browser' ? (
        <PresetBrowser
          presets={BUILT_IN_PRESETS}
          customPresets={customPresets}
          favorites={favorites}
          activePresetId={preset.id}
          onSelectPreset={handleSelectPreset}
          onToggleFavorite={handleToggleFavorite}
          onDeleteCustom={handleDeleteCustom}
        />
      ) : (
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* LEFT QUICK PRESET DOCK (Resizable) */}
          <aside
            style={{ width: `${panelSizes.leftWidth}px` }}
            className="hidden md:flex shrink-0 flex-col bg-[#101216] border-r border-[#232832] overflow-hidden"
          >
            <div className="p-2.5 border-b border-[#20242D] space-y-2 shrink-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#667085] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={quickSearch}
                  onChange={(e) => {
                    setQuickSearch(e.target.value);
                    setQuickLimit(28);
                  }}
                  placeholder={`Search ${allPresets.length} presets...`}
                  className="w-full h-7 pl-8 pr-2 rounded bg-[#181B21] border border-[#262B35] text-[11px] text-[#EDF1F6] placeholder:text-[#667085] focus:outline-none focus:border-[#3B82F6]"
                />
              </div>
              <select
                value={quickCat}
                onChange={(e) => {
                  setQuickCat(e.target.value as PresetCategory);
                  setQuickLimit(28);
                }}
                className="w-full h-7 px-2 rounded bg-[#181B21] border border-[#262B35] text-[11px] text-[#DCE2EC]"
              >
                {PRESET_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c} ({(quickCategoryCounts[c] || 0).toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              <div className={`grid gap-2 ${panelSizes.leftWidth >= 340 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {quickList.slice(0, quickLimit).map((item) => {
                  const isActive = item.id === preset.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectPreset(item, false)}
                      className={`w-full rounded border overflow-hidden text-left transition-colors cursor-pointer bg-[#050608] ${
                        isActive ? 'border-[#3B82F6]' : 'border-[#222730] hover:border-[#3E4656]'
                      }`}
                    >
                      <div
                        className="h-20 w-full flex items-center justify-center overflow-hidden pointer-events-none px-1.5"
                        style={
                          item.category === 'Liquid Glass'
                            ? {
                                background:
                                  'radial-gradient(ellipse 82% 128% at 68% 52%, #2B59C3 0%, #1F47A6 48%, transparent 49%), radial-gradient(ellipse 68% 108% at 14% 42%, #B5E4EC 0%, #7CC9D8 54%, transparent 55%), linear-gradient(128deg, #BBE7EF 0%, #3E78C9 48%, #153482 100%)',
                              }
                            : { background: '#000000' }
                        }
                      >
                        <CaptionRenderer preset={item} scale={item.category === 'Liquid Glass' ? 0.30 : item.lines.length >= 3 ? 0.42 : 0.27} isStaticPreview />
                      </div>
                      <div className="px-2 py-1 bg-[#13161C] border-t border-[#1D212A] flex items-center justify-between gap-1">
                        <span className="text-[10px] font-medium text-[#DCE2EC] truncate">{item.name}</span>
                        <span className="text-[9px] text-[#667085] shrink-0">{item.category}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {quickList.length > quickLimit && (
                <button
                  type="button"
                  onClick={() => setQuickLimit((n) => n + 28)}
                  className="w-full mt-2 py-1.5 rounded bg-[#181B21] border border-[#262B35] text-[10px] text-[#B5BEC9] hover:text-white cursor-pointer"
                >
                  Show more ({quickList.length - quickLimit})
                </button>
              )}
            </div>
          </aside>

          {/* Left Panel Resize Handle */}
          <div
            onPointerDown={(e) => startPanelResize('left', e)}
            onDoubleClick={() => setPanelSizes((p) => ({ ...p, leftWidth: DEFAULT_PANEL_SIZES.leftWidth }))}
            title="Drag to resize left panel · Double-click to reset"
            className={`hidden md:flex w-1.5 shrink-0 cursor-col-resize items-center justify-center transition-colors relative z-20 group ${
              resizingPanel === 'left' ? 'bg-[#3B82F6]/70' : 'bg-[#0D0F13] hover:bg-[#3B82F6]/45'
            }`}
          >
            <div className="w-0.5 h-8 rounded-full bg-[#323946] group-hover:bg-blue-300 transition-colors" />
            {resizingPanel === 'left' && (
              <span className="pointer-events-none absolute top-3 left-2.5 px-1.5 py-0.5 rounded bg-[#131924] border border-blue-400/60 font-mono text-[10px] text-blue-200 shadow-lg whitespace-nowrap">
                {panelSizes.leftWidth}px
              </span>
            )}
          </div>

          {/* CENTER PROGRAM MONITOR + TIMELINE */}
          <main className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#0A0B0D]">
            {/* Program Monitor Controls */}
            <div className="h-9 px-3 border-b border-[#1E222A] bg-[#0F1115] flex items-center justify-between gap-2 shrink-0 overflow-x-auto">
              <div className="flex items-center gap-1.5 shrink-0">
                {(['16:9', '9:16', '1:1'] as AspectMode[]).map((ar) => (
                  <button
                    key={ar}
                    type="button"
                    onClick={() => setAspect(ar)}
                    className={`h-6 px-2 rounded text-[10px] font-mono tabular-nums cursor-pointer ${
                      aspect === ar ? 'bg-[#3B82F6] text-white' : 'bg-[#181B21] text-[#8B95A5] hover:text-white'
                    }`}
                  >
                    {ar}
                  </button>
                ))}
                <div className="h-4 w-px bg-[#252A34] mx-1" />
                {([
                  { id: 'black', label: 'Black' },
                  { id: 'checker', label: 'Alpha' },
                  { id: 'midnight', label: 'Slate' },
                  { id: 'studio', label: 'Depth' },
                  { id: 'glass', label: 'Glass' },
                ] as Array<{ id: BackdropMode; label: string }>).map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => setBackdrop(bg.id)}
                    className={`h-6 px-2 rounded text-[10px] cursor-pointer ${
                      backdrop === bg.id ? 'bg-[#262C37] text-white' : 'text-[#7D8796] hover:text-white'
                    }`}
                  >
                    {bg.label}
                  </button>
                ))}
                <label className="h-6 px-2 rounded bg-[#181B21] border border-[#262B35] text-[10px] text-[#B5BEC9] hover:text-white flex items-center gap-1 cursor-pointer whitespace-nowrap">
                  <Upload className="w-3 h-3" /> Media
                  <input type="file" accept="image/*,video/*,audio/*" onChange={handleUploadMedia} className="hidden" />
                </label>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {timelineClips.length > 0 && (
                  <div
                    className="flex items-center gap-0.5 p-0.5 rounded bg-[#181B21] border border-[#252A34]"
                    title="Move Mode: Separate moves only the active clip; All moves every clip across all footage together"
                  >
                    <span className="text-[9px] text-[#7D8796] px-1">Move</span>
                    <button
                      type="button"
                      onClick={() => setMoveScope('separate')}
                      className={`h-5 px-1.5 rounded text-[9px] font-medium cursor-pointer ${
                        moveScope === 'separate' ? 'bg-[#3B82F6] text-white' : 'text-[#8B95A5] hover:text-white'
                      }`}
                    >
                      Separate
                    </button>
                    <button
                      type="button"
                      onClick={() => setMoveScope('all')}
                      className={`h-5 px-1.5 rounded text-[9px] font-medium cursor-pointer ${
                        moveScope === 'all' ? 'bg-emerald-600 text-white' : 'text-[#8B95A5] hover:text-white'
                      }`}
                    >
                      All ({timelineClips.length})
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setShowSafeGuides((v) => !v)}
                  className={`h-6 px-2 rounded text-[10px] flex items-center gap-1 cursor-pointer ${
                    showSafeGuides ? 'bg-[#1D283A] text-blue-400' : 'text-[#7D8796] hover:text-white'
                  }`}
                  title="Safe margins overlay"
                >
                  <Grid3x3 className="w-3 h-3" /> Guides
                </button>
                <div className="flex items-center gap-1.5">
                  <Maximize2 className="w-3 h-3 text-[#667085]" />
                  <input
                    type="range"
                    min={0.5}
                    max={1.5}
                    step={0.05}
                    value={monitorZoom}
                    onChange={(e) => setMonitorZoom(parseFloat(e.target.value))}
                    className="studio-slider w-16"
                  />
                  <span className="font-mono tabular-nums text-[10px] text-[#98A2B3] w-9 text-right">
                    {Math.round(monitorZoom * 100)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Live Program Monitor Viewport */}
            <div className="flex-1 flex items-center justify-center p-4 overflow-hidden min-h-0">
              <div
                onClick={() => setSelectedScope('group')}
                onPointerDown={handleMonitorPointerDown}
                onPointerMove={handleMonitorPointerMove}
                onPointerUp={handleMonitorPointerUp}
                onPointerCancel={handleMonitorPointerUp}
                className={`relative rounded border border-[#262B35] overflow-hidden flex items-center justify-center shadow-2xl transition-all duration-150 select-none ${
                  isDraggingCaption ? 'cursor-grabbing' : 'cursor-grab'
                } ${monitorFrameClass} ${
                  backdrop === 'checker'
                    ? 'checkerboard-bg'
                    : backdrop === 'midnight'
                    ? 'bg-gradient-to-br from-[#0F172A] via-[#0B0E17] to-[#1E1B4B]'
                    : backdrop === 'studio'
                    ? 'bg-[radial-gradient(ellipse_at_50%_40%,_#334155_0%,_#111827_55%,_#020617_100%)]'
                    : backdrop === 'glass'
                    ? 'bg-[linear-gradient(128deg,_#BDE8EF_0%,_#83CDD9_24%,_#2F64C4_58%,_#11327E_100%)]'
                    : 'bg-[#000000]'
                }`}
              >
                {backdrop === 'glass' && (
                  <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    {/* Authentic Apple iOS 26 sculpted aqua-ice & royal-cobalt curved glass spheres */}
                    <div
                      className="absolute left-[18%] -top-[26%] w-[78%] h-[152%] rounded-full"
                      style={{
                        background:
                          'radial-gradient(ellipse 66% 58% at 32% 38%, #5B8CE2 0%, #3260C4 46%, #1C429C 84%, #102B72 100%)',
                        boxShadow:
                          'inset 3px 0 18px rgba(210,242,250,0.65), -14px 0 38px rgba(10,36,92,0.22)',
                      }}
                    />
                    {/* Crisp teal-emerald curved wave accent like Photo 2 & Photo 3 */}
                    <div
                      className="absolute -left-[8%] bottom-[-24%] w-[52%] h-[78%] rounded-full opacity-75"
                      style={{
                        background:
                          'radial-gradient(circle at 46% 36%, #2DD4BF 0%, #0D9488 52%, #0F4C75 100%)',
                        filter: 'blur(10px)',
                      }}
                    />
                    {/* Soft diagonal sunlight & shadow bands crossing the sculpted sphere like Photo 1 */}
                    <div
                      className="absolute inset-0 opacity-42"
                      style={{
                        background:
                          'linear-gradient(132deg, rgba(255,255,255,0.45) 0%, transparent 22%, rgba(8,28,74,0.28) 42%, transparent 56%, rgba(165,228,242,0.22) 72%, rgba(6,22,62,0.34) 100%)',
                      }}
                    />
                  </div>
                )}
                {backdrop === 'studio' && (
                  <div className="pointer-events-none absolute inset-0 opacity-45 flex items-end justify-center overflow-hidden">
                    <div className="w-[38%] h-[68%] rounded-t-[999px] bg-gradient-to-b from-[#64748B]/70 via-[#1E293B]/80 to-[#020617] translate-y-4" />
                  </div>
                )}

                {isDraggingCaption && (
                  <div className="pointer-events-none absolute top-2 right-2 z-40 px-2 py-0.5 rounded bg-black/75 border border-blue-400/50 font-mono text-[10px] text-blue-200">
                    X {monitorPreset.transform.x} · Y {monitorPreset.transform.y}
                    {timelineClips.length > 0 && (
                      <span className="ml-1.5 text-emerald-300">
                        · {moveScope === 'all' ? `All ${timelineClips.length} clips` : 'Separate'}
                      </span>
                    )}
                  </div>
                )}

                {backdrop === 'media' && mediaUrl && (
                  mediaType === 'video' ? (
                    <video
                      src={mediaUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="absolute inset-0 w-full h-full object-cover opacity-85"
                    />
                  ) : (
                    <img
                      src={mediaUrl}
                      alt="Uploaded background media"
                      className="absolute inset-0 w-full h-full object-cover opacity-85"
                    />
                  )
                )}

                {showSafeGuides && (
                  <div className="pointer-events-none absolute inset-[10%] border border-dashed border-blue-400/35 z-30">
                    <div className="absolute inset-[10%] border border-dashed border-white/20" />
                    <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/10" />
                    <div className="absolute top-1/2 left-0 right-0 h-px bg-white/10" />
                  </div>
                )}

                {!(hasSequence && isPlaying && !playheadClip) && (
                  <CaptionRenderer
                    preset={monitorPreset}
                    frame={monitorFrame}
                    scale={monitorScale}
                    interactive
                    selectedScope={selectedScope}
                    selectedLineIndex={selectedLineIndex}
                    selectedWordIndex={selectedWordIndex}
                    selectedLetterKey={selectedLetterKey}
                    wordTimings={playheadClip?.wordTimings}
                    clipStartSec={playheadClip ? playheadClip.startFrame / (monitorPreset.motion.fps || 30) : 0}
                    onSelectLine={(li) => {
                      setSelectedLineIndex(li);
                      setSelectedScope('line');
                    }}
                    onSelectWord={(li, wi) => {
                      setSelectedLineIndex(li);
                      setSelectedWordIndex(wi);
                      setSelectedScope('word');
                    }}
                    onSelectLetter={(li, lKey) => {
                      setSelectedLineIndex(li);
                      setSelectedLetterKey(lKey);
                      setSelectedScope('letter');
                    }}
                  />
                )}
              </div>
            </div>

            {/* Timeline Top Resize Handle */}
            <div
              onPointerDown={(e) => startPanelResize('timeline', e)}
              onDoubleClick={() => setPanelSizes((p) => ({ ...p, timelineHeight: DEFAULT_PANEL_SIZES.timelineHeight }))}
              title="Drag to resize timeline height · Double-click to reset"
              className={`h-1.5 shrink-0 cursor-row-resize flex items-center justify-center transition-colors relative z-20 group ${
                resizingPanel === 'timeline' ? 'bg-[#3B82F6]/70' : 'bg-[#0D0F13] hover:bg-[#3B82F6]/45'
              }`}
            >
              <div className="h-0.5 w-10 rounded-full bg-[#323946] group-hover:bg-blue-300 transition-colors" />
              {resizingPanel === 'timeline' && (
                <span className="pointer-events-none absolute -top-6 right-4 px-1.5 py-0.5 rounded bg-[#131924] border border-blue-400/60 font-mono text-[10px] text-blue-200 shadow-lg">
                  {panelSizes.timelineHeight}px
                </span>
              )}
            </div>

            {/* Bottom Timeline & Keyframe Dock */}
            <TimelineDock
              preset={monitorPreset}
              currentFrame={currentFrame}
              isPlaying={isPlaying}
              loop={loop}
              timelineClips={timelineClips}
              activeClipId={activeClipId}
              selectedClipIds={selectedClipIds}
              onToggleSelectClip={handleToggleSelectClip}
              onSelectClip={handleSelectTimelineClip}
              onOpenClipStudio={handleOpenClipStudio}
              onDeleteClip={handleDeleteTimelineClip}
              onClearTimeline={handleClearTimeline}
              onOpenCaptionGenerator={() => setShowGenerateModal(true)}
              onAddGraphicsAtPlayhead={handleAddToTimeline}
              onApplyPresetToSelected={() => applyCurrentPresetToClipList(selectedClipIds)}
              onApplyPresetToAll={() => applyCurrentPresetToClipList('all')}
              onAdjustActiveClipDuration={handleAdjustActiveClipDuration}
              moveScope={moveScope}
              onMoveScopeChange={setMoveScope}
              onMoveTimelineClips={handleMoveTimelineClips}
              height={panelSizes.timelineHeight}
              onTogglePlay={() => {
                if (currentFrame >= sequenceTotalFrames) setCurrentFrame(0);
                setIsPlaying((v) => !v);
              }}
              onStop={() => {
                setIsPlaying(false);
                setCurrentFrame(0);
                prevFrameRef.current = -1;
              }}
              onSeek={(f) => setCurrentFrame(f)}
              onToggleLoop={() => setLoop((v) => !v)}
              onSpeedChange={(spd) => mutatePreset((d) => { d.motion.speed = spd; return d; })}
              onFpsChange={(fps) => mutatePreset((d) => { d.motion.fps = fps; return d; })}
              onAddKeyframe={() => {
                mutatePreset((d) => {
                  d.motion.keyframes.push({
                    id: makeId('kf'),
                    frame: Math.round(monitorFrame),
                    property: 'scale',
                    value: 1.15,
                    easing: d.motion.easing,
                  });
                  return d;
                });
                notify(`Added keyframe at frame ${Math.round(monitorFrame)}`);
              }}
              onToggleMute={() =>
                mutatePreset((d) => {
                  d.soundFx.masterEnabled = !d.soundFx.masterEnabled;
                  return d;
                })
              }
            />
          </main>

          {/* Right Panel Resize Handle */}
          <div
            onPointerDown={(e) => startPanelResize('right', e)}
            onDoubleClick={() => setPanelSizes((p) => ({ ...p, rightWidth: DEFAULT_PANEL_SIZES.rightWidth }))}
            title="Drag to resize right inspector panel · Double-click to reset"
            className={`w-1.5 shrink-0 cursor-col-resize flex items-center justify-center transition-colors relative z-20 group ${
              resizingPanel === 'right' ? 'bg-[#3B82F6]/70' : 'bg-[#0D0F13] hover:bg-[#3B82F6]/45'
            }`}
          >
            <div className="w-0.5 h-8 rounded-full bg-[#323946] group-hover:bg-blue-300 transition-colors" />
            {resizingPanel === 'right' && (
              <span className="pointer-events-none absolute top-3 right-2.5 px-1.5 py-0.5 rounded bg-[#131924] border border-blue-400/60 font-mono text-[10px] text-blue-200 shadow-lg whitespace-nowrap">
                {panelSizes.rightWidth}px
              </span>
            )}
          </div>

          {/* RIGHT 12-SECTION PROPERTY INSPECTOR (Resizable) */}
          <div
            style={{ width: `${panelSizes.rightWidth}px` }}
            className="shrink-0 h-full overflow-hidden"
          >
            <PropertyInspector
              preset={preset}
              onChange={mutatePreset}
              selectedScope={selectedScope}
              onScopeChange={setSelectedScope}
              selectedLineIndex={selectedLineIndex}
              onSelectLine={setSelectedLineIndex}
              selectedWordIndex={selectedWordIndex}
              onSelectWord={setSelectedWordIndex}
              selectedLetterKey={selectedLetterKey}
              onSelectLetter={setSelectedLetterKey}
              currentFrame={monitorFrame}
              customPresets={customPresets}
              onSaveCustomPreset={handleSaveCustomByName}
              onSelectPreset={(selected) => handleSelectPreset(selected, false)}
              onDeleteCustomPreset={handleDeleteCustom}
              onAddToTimeline={handleAddToTimeline}
              onOpenGenerateCaptions={() => setShowGenerateModal(true)}
              timelineClipCount={timelineClips.length}
              selectedClipCount={selectedClipIds.length || (activeClipId ? 1 : 0)}
              onApplyPresetToSelected={() => applyCurrentPresetToClipList(selectedClipIds)}
              onApplyPresetToAll={() => applyCurrentPresetToClipList('all')}
              moveScope={moveScope}
              onMoveScopeChange={setMoveScope}
              onUpdatePosition={handleUpdatePosition}
              onApplyMoveToAll={handleApplyMoveToAll}
            />
          </div>
        </div>
      )}

      {/* Save Custom Preset Dialog */}
      {showSaveDialog && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setShowSaveDialog(false)}
        >
          <div
            className="w-full max-w-sm rounded-lg bg-[#13161C] border border-[#2A303C] p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-white">Save as Custom Preset</h3>
              <button type="button" onClick={() => setShowSaveDialog(false)} className="text-[#7D8796] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <label className="space-y-1 block">
              <span className="text-[11px] text-[#98A2B3]">Preset Name</span>
              <input
                type="text"
                autoFocus
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveCustomPreset()}
                className="w-full h-9 px-3 rounded bg-[#1A1E25] border border-[#2C323E] text-[13px] text-white focus:outline-none focus:border-[#3B82F6]"
              />
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowSaveDialog(false)}
                className="h-8 px-3 rounded bg-[#1A1E25] text-[12px] text-[#98A2B3] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCustomPreset}
                className="h-8 px-4 rounded bg-[#3B82F6] hover:bg-blue-500 text-[12px] font-medium text-white cursor-pointer"
              >
                Save Preset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {showExport && (
        <ExportModal
          preset={preset}
          builtInPresets={BUILT_IN_PRESETS}
          customPresets={customPresets}
          timelineClips={timelineClips}
          aspect={aspect}
          onImportPreset={(imported) => {
            setCustomPresets((prev) => [imported, ...prev]);
            handleSelectPreset(imported, true);
            notify(`Imported "${imported.name}"`);
          }}
          onClose={() => setShowExport(false)}
        />
      )}

      {/* Generate Captions Modal (Whisper Languages + Roman Nepali / IndicXlit + 4,950 Presets) */}
      {showGenerateModal && (
        <GenerateCaptionsModal
          builtInPresets={BUILT_IN_PRESETS}
          customPresets={customPresets}
          activePreset={preset}
          timelineMediaFile={mediaFile}
          timelineMediaName={mediaName}
          existingTimelineCount={timelineClips.length}
          initialCheckedIds={checkedGeneratorPresetIds}
          onGenerate={handleGenerateToTimeline}
          onClose={() => setShowGenerateModal(false)}
        />
      )}

      {/* Subtle Toast Confirmation */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-md bg-[#1D2432] border border-[#3B82F6]/60 text-[12px] text-white shadow-xl pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  );
}
