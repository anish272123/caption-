import React, { useMemo, useState } from 'react';
import { Folder, Heart, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import type { CaptionPreset, PresetCategory } from '../types/caption';
import { PRESET_CATEGORIES } from '../data/presets';
import { CITY_GATE_BRAND } from '../data/cityGate100';
import { CaptionRenderer } from './CaptionRenderer';

interface PresetBrowserProps {
  presets: CaptionPreset[];
  customPresets: CaptionPreset[];
  favorites: string[];
  activePresetId: string;
  onSelectPreset: (preset: CaptionPreset, openEditor?: boolean) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteCustom: (id: string) => void;
}

const PAGE_SIZE = 40;

export const PresetBrowser: React.FC<PresetBrowserProps> = ({
  presets,
  customPresets,
  favorites,
  activePresetId,
  onSelectPreset,
  onToggleFavorite,
  onDeleteCustom,
}) => {
  const [category, setCategory] = useState<PresetCategory>('All');
  const [cgLineFilter, setCgLineFilter] = useState<'all' | 'rgb-trendy' | '1-line' | '2-line' | '3-line' | '4-line'>('all');
  const [shineTypeFilter, setShineTypeFilter] = useState<'all' | 'type-1' | 'type-2' | 'type-3'>('all');
  const [video2027Filter, setVideo2027Filter] = useState<'all' | 'single-line' | 'viral-photo' | 'video-1' | 'video-2' | 'video-3'>('all');
  const [liquidGlassFilter, setLiquidGlassFilter] = useState<
    | 'all'
    | 'shape-slab'
    | 'shape-squircle'
    | 'shape-capsule'
    | 'shape-orb'
    | 'shape-droplet'
    | 'shape-dock'
    | 'shape-chamfer'
    | 'shape-ribbon'
    | 'shape-split-bar'
    | 'shape-glyph'
    | 'shape-bold-type'
  >('all');
  const [rgbTrendyFilter, setRgbTrendyFilter] = useState<'all' | '2027-motion' | 'classic-rgb' | 'flowing'>('all');
  const [search, setSearch] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoverFrame, setHoverFrame] = useState(40);
  const [previewSpeed, setPreviewSpeed] = useState(0.5);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  React.useEffect(() => {
    if (!hoveredId) {
      setHoverFrame(40);
      return;
    }
    let rafId = 0;
    let lastTime = performance.now();
    let frameAcc = 0;
    setHoverFrame(0);

    const loopFrames = 64;
    const tick = (now: number) => {
      const dtSec = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      frameAcc += dtSec * 30 * previewSpeed;
      if (frameAcc > loopFrames) frameAcc = frameAcc % loopFrames;
      setHoverFrame(frameAcc);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [hoveredId, previewSpeed]);

  const combined = useMemo(() => [...customPresets, ...presets], [customPresets, presets]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: combined.length, Custom: customPresets.length };
    for (const p of presets) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [presets, customPresets.length, combined.length]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return combined.filter((p) => {
      if (onlyFavorites && !favorites.includes(p.id)) return false;
      if (category === 'Custom') {
        if (p.lineage !== 'custom') return false;
      } else if (category !== 'All' && p.category !== category) {
        return false;
      }
      if (category === 'City Gate' && cgLineFilter !== 'all' && !p.tags.includes(cgLineFilter)) {
        return false;
      }
      if (category === 'Shine Shorts' && shineTypeFilter !== 'all' && !p.tags.includes(shineTypeFilter)) {
        return false;
      }
      if (category === '2027' && video2027Filter !== 'all' && !p.tags.includes(video2027Filter)) {
        return false;
      }
      if (category === 'Liquid Glass' && liquidGlassFilter !== 'all' && !p.tags.includes(liquidGlassFilter)) {
        return false;
      }
      if (category === 'RGB Trendy' && rgbTrendyFilter !== 'all' && !p.tags.includes(rgbTrendyFilter)) {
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
  }, [combined, category, cgLineFilter, shineTypeFilter, video2027Filter, liquidGlassFilter, rgbTrendyFilter, search, onlyFavorites, favorites]);

  const visibleItems = filtered.slice(0, visibleCount);

  return (
    <div className="flex-1 flex flex-col bg-[#0B0C0E] overflow-hidden">
      {/* Filter & Search Toolbar */}
      <div className="px-6 py-3.5 border-b border-[#20242D] bg-[#101216] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {PRESET_CATEGORIES.map((cat) => {
            const count = categoryCounts[cat] || 0;
            const isCityGate = cat === 'City Gate';
            const is2027 = cat === '2027';
            const isLiquidGlass = cat === 'Liquid Glass';
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setCgLineFilter('all');
                  setShineTypeFilter('all');
                  setVideo2027Filter('all');
                  setLiquidGlassFilter('all');
                  setRgbTrendyFilter('all');
                  setVisibleCount(cat === 'City Gate' ? 150 : cat === 'Liquid Glass' ? 120 : cat === '2027' ? 100 : PAGE_SIZE);
                }}
                className={`px-3 py-1.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  category === cat
                    ? isCityGate
                      ? 'bg-[#2E786F] text-white'
                      : is2027
                        ? 'bg-[#E11D48] text-white'
                        : isLiquidGlass
                          ? 'bg-sky-600 text-white'
                          : 'bg-[#3B82F6] text-white'
                    : isCityGate
                      ? 'bg-[#0C1D42] text-[#A0C1BE] border border-[#2E786F]/60 hover:bg-[#132C5C] hover:text-white'
                      : is2027
                        ? 'bg-[#260D16] text-[#FDA4AF] border border-[#E11D48]/50 hover:bg-[#3A1220] hover:text-white'
                        : isLiquidGlass
                          ? 'bg-[#0C1C2B] text-sky-200 border border-sky-400/40 hover:bg-[#12293F] hover:text-white'
                          : 'bg-[#171A21] text-[#98A2B3] hover:text-white hover:bg-[#1E222B]'
                }`}
              >
                {isCityGate && <Folder className="w-3.5 h-3.5 shrink-0" />}
                <span>{cat}</span>
                <span className="font-mono tabular-nums opacity-75">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <div className="flex items-center gap-0.5 p-0.5 rounded-md bg-[#171A21] border border-[#262B35]" title="Hover preview animation speed">
            <span className="text-[10px] text-[#7D8796] px-1.5 whitespace-nowrap">Preview Speed</span>
            {[0.25, 0.5, 1, 1.5].map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setPreviewSpeed(spd)}
                className={`h-6 px-2 rounded font-mono tabular-nums text-[10px] cursor-pointer transition-colors ${
                  previewSpeed === spd ? 'bg-[#3B82F6] text-white font-semibold' : 'text-[#98A2B3] hover:text-white'
                }`}
              >
                {spd}×
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`h-8 px-2.5 rounded-md border text-[11px] font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
              onlyFavorites
                ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
                : 'bg-[#171A21] border-[#262B35] text-[#98A2B3] hover:text-white'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-rose-400 text-rose-400' : ''}`} />
            Favorites
          </button>

          <div className="relative w-60">
            <Search className="w-3.5 h-3.5 text-[#667085] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder={`Search ${combined.length.toLocaleString()} presets...`}
              className="w-full h-8 pl-8 pr-3 rounded-md bg-[#171A21] border border-[#262B35] text-[12px] text-[#EDF1F6] placeholder:text-[#667085] focus:outline-none focus:border-[#3B82F6]"
            />
          </div>
        </div>
      </div>

      {/* City Gate Folder Sub-Bar */}
      {category === 'City Gate' && (
        <div className="px-6 py-2.5 bg-[#091326] border-b border-[#2E786F]/40 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <img
              src={CITY_GATE_BRAND.logoUrl}
              alt="City Gate Medical Center"
              className="h-8 w-14 object-contain bg-white rounded px-1"
            />
            <div className="flex flex-col">
              <span className="text-[12px] font-semibold text-[#EDF1F6] leading-tight">
                City Gate Medical Center Folder
              </span>
              <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-[#A0C1BE]">
                <span className="w-2.5 h-2.5 rounded-sm border border-white/20" style={{ backgroundColor: CITY_GATE_BRAND.navy }} />
                <span className="font-mono">{CITY_GATE_BRAND.navy}</span>
                <span className="w-2.5 h-2.5 rounded-sm border border-white/20 ml-1" style={{ backgroundColor: CITY_GATE_BRAND.teal }} />
                <span className="font-mono">{CITY_GATE_BRAND.teal}</span>
                <span className="w-2.5 h-2.5 rounded-sm border border-white/20 ml-1" style={{ backgroundColor: CITY_GATE_BRAND.seaMist }} />
                <span className="font-mono">{CITY_GATE_BRAND.seaMist}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            {(
              [
                ['all', 'All', 150],
                ['rgb-trendy', 'RGB Trendy', 50],
                ['1-line', 'Single Line', 25],
                ['2-line', '2-Line', 25],
                ['3-line', '3-Line', 25],
                ['4-line', '4-Line', 25],
              ] as const
            ).map(([key, label, n]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setCgLineFilter(key);
                  setVisibleCount(150);
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                  cgLineFilter === key
                    ? 'bg-[#2E786F] text-white'
                    : 'bg-[#111E38] text-[#A0C1BE] hover:text-white hover:bg-[#1A2D52]'
                }`}
              >
                {label} <span className="font-mono opacity-80 ml-0.5">{n}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Shine Shorts 3-Type Sub-Bar */}
      {category === 'Shine Shorts' && (
        <div className="px-6 py-2.5 bg-[#120C1A] border-b border-fuchsia-500/30 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-col">
            <span className="text-[12px] font-semibold text-[#EDF1F6] leading-tight">
              Shine Shorts · 100 Glossy 3D Bevel Presets
            </span>
            <span className="text-[10px] text-[#B8A5C9] mt-0.5">
              Same geometric bold font · 3D specular bevel shine · Smooth optical blur-focus motion
            </span>
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            {(
              [
                ['all', 'All', 100],
                ['type-1', 'Type 1 · Hero Top', 34],
                ['type-2', 'Type 2 · Stacked Hero', 33],
                ['type-3', 'Type 3 · Centered Hero', 33],
              ] as const
            ).map(([key, label, n]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setShineTypeFilter(key);
                  setVisibleCount(100);
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                  shineTypeFilter === key
                    ? 'bg-fuchsia-600 text-white'
                    : 'bg-[#1D1329] text-[#D8B4FE] hover:text-white hover:bg-[#2B1B3D]'
                }`}
              >
                {label} <span className="font-mono opacity-80 ml-0.5">{n}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2027 Viral Photo + Single Line Bold + All Video Motions Sub-Bar */}
      {category === '2027' && (
        <div className="px-6 py-2.5 bg-[#190B11] border-b border-rose-500/30 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-col">
            <span className="text-[12px] font-semibold text-[#EDF1F6] leading-tight">
              2027 Collection · 100 Presets (50 Viral Photo + 50 Single-Line Bold)
            </span>
            <span className="text-[10px] text-[#E2B5C0] mt-0.5">
              3-line editorial sheen &amp; clean single-color bold single-line · All 14 motions from your 3 videos
            </span>
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            {(
              [
                ['all', 'All', 100],
                ['single-line', 'Single Line Bold', 50],
                ['viral-photo', '3-Line Viral', 50],
                ['video-1', 'Video 1 · Motion.', 12],
                ['video-2', 'Video 2 · Creative.', 32],
                ['video-3', 'Video 3 · Silky AE', 56],
              ] as const
            ).map(([key, label, n]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setVideo2027Filter(key);
                  setVisibleCount(100);
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                  video2027Filter === key
                    ? 'bg-rose-600 text-white'
                    : 'bg-[#2B121C] text-[#FDA4AF] hover:text-white hover:bg-[#3F1928]'
                }`}
              >
                {label} <span className="font-mono opacity-80 ml-0.5">{n}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Apple Liquid Glass 120 Shapes & Bold Type Sub-Bar */}
      {category === 'Liquid Glass' && (
        <div className="px-6 py-2.5 bg-[#081523] border-b border-sky-400/30 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-col">
            <span className="text-[12px] font-semibold text-[#EDF1F6] leading-tight">
              Apple Liquid Glass · 120 Optical Shapes &amp; Bold Type
            </span>
            <span className="text-[10px] text-sky-200/80 mt-0.5">
              100 Apple glass shapes &amp; optical materials + 20 Bold Multi-Color Liquid Glass type presets · Smooth motions
            </span>
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            {(
              [
                ['all', 'All', 120],
                ['shape-bold-type', 'Bold Glass', 20],
                ['shape-slab', 'Glass Slab', 10],
                ['shape-squircle', 'iOS Squircle', 10],
                ['shape-capsule', 'Capsule Pill', 10],
                ['shape-orb', 'Glass Orb', 10],
                ['shape-droplet', 'Liquid Drop', 10],
                ['shape-dock', 'Glass Dock', 10],
                ['shape-chamfer', 'Crystal Prism', 10],
                ['shape-ribbon', 'Aero Ribbon', 10],
                ['shape-split-bar', 'Dual Lens', 10],
                ['shape-glyph', 'Glass Type', 10],
              ] as const
            ).map(([key, label, n]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setLiquidGlassFilter(key);
                  setVisibleCount(120);
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  liquidGlassFilter === key
                    ? 'bg-sky-600 text-white'
                    : 'bg-[#0F2236] text-sky-200 hover:text-white hover:bg-[#16314D]'
                }`}
              >
                {label} <span className="font-mono tabular-nums opacity-80 ml-0.5">{n}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* RGB Trendy Non-Repeating 500 + 2027 Motions Sub-Bar */}
      {category === 'RGB Trendy' && (
        <div className="px-6 py-2.5 bg-[#12101F] border-b border-indigo-400/30 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-col">
            <span className="text-[12px] font-semibold text-[#EDF1F6] leading-tight">
              RGB Trendy · 500 Non-Repeating Presets (With 2027 Video Motions)
            </span>
            <span className="text-[10px] text-indigo-200/80 mt-0.5">
              20 stacked layouts × 25 unique motions (14 smooth 2027 motions + 11 kinetic RGB choreographies) · Zero duplicate pairs
            </span>
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            {(
              [
                ['all', 'All', 500],
                ['2027-motion', '2027 Motions', 280],
                ['classic-rgb', 'Kinetic RGB', 220],
                ['flowing', 'Flowing RGB', 80],
              ] as const
            ).map(([key, label, n]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setRgbTrendyFilter(key);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                  rgbTrendyFilter === key
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[#1A1830] text-indigo-200 hover:text-white hover:bg-[#252245]'
                }`}
              >
                {label} <span className="font-mono opacity-80 ml-0.5">{n}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Metadata Sub-row (clean unboxed typographic metadata) */}
      <div className="px-6 py-2 flex items-center justify-between text-[11px] text-[#7D8796] border-b border-[#191D24]">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono tabular-nums text-[#DCE2EC]">{filtered.length.toLocaleString()} presets</span>
          <span aria-hidden="true">·</span>
          <span>2027 · Liquid Glass · City Gate · Shine Shorts · RGB Trendy · 3-Line · 4-Line · Dynamic · Gradient · Bold · Typewriter · Transparent · 3D</span>
          <span aria-hidden="true">·</span>
          <span>{category === 'Shine Shorts' || category === '2027' ? '9:16 vertical shorts' : '16:9 horizontal'}</span>
          {customPresets.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-blue-400">{customPresets.length} custom saved</span>
            </>
          )}
        </div>
        <span className="shrink-0 ml-2">Hover to preview · Click any tile to edit</span>
      </div>

      {/* Grid Canvas */}
      <div className="flex-1 overflow-y-auto px-6 py-5">
        {visibleItems.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center gap-2">
            <SlidersHorizontal className="w-6 h-6 text-[#667085]" />
            <p className="text-[13px] font-medium text-[#DCE2EC]">No presets match this filter</p>
            <p className="text-[12px] text-[#7D8796]">Try clearing your search or choosing another category.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3.5">
              {visibleItems.map((preset) => {
                const isSelected = preset.id === activePresetId;
                const isFav = favorites.includes(preset.id);
                const isHovered = hoveredId === preset.id;

                return (
                  <div
                    key={preset.id}
                    onMouseEnter={() => setHoveredId(preset.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => onSelectPreset(preset, true)}
                    className={`group relative rounded-md border overflow-hidden cursor-pointer transition-all duration-150 bg-[#07080A] ${
                      isSelected
                        ? 'border-[#3B82F6] ring-1 ring-[#3B82F6]/40'
                        : 'border-[#252A34] hover:border-[#4A5568]'
                    }`}
                  >
                    {/* Live Vector Preview Stage */}
                    <div
                      className="relative h-32 w-full flex items-center justify-center overflow-hidden px-2"
                      style={
                        preset.category === 'Liquid Glass'
                          ? preset.tags.includes('shape-bold-type')
                            ? {
                                background:
                                  'radial-gradient(ellipse 84% 125% at 72% 52%, #2B59C3 0%, #1F47A6 46%, transparent 47%), radial-gradient(ellipse 70% 110% at 14% 44%, #A8DDE6 0%, #7CC9D8 52%, transparent 53%), linear-gradient(128deg, #B5E4EC 0%, #3E78C9 48%, #153482 100%)',
                              }
                            : preset.tags.includes('video-refract')
                              ? {
                                  background:
                                    'radial-gradient(ellipse 82% 132% at 68% 54%, #3160C8 0%, #244EAD 50%, transparent 51%), radial-gradient(ellipse 68% 108% at 14% 38%, #BDE7EE 0%, #86CEDB 56%, transparent 57%), linear-gradient(124deg, #C3EBF1 0%, #4E86D4 46%, #183A8A 100%)',
                                }
                              : preset.tags.includes('video-slab')
                                ? {
                                    background:
                                      'radial-gradient(ellipse 68% 116% at 74% 36%, #2F64CE 0%, #1B449F 52%, transparent 53%), radial-gradient(ellipse 74% 104% at 22% 72%, #19949B 0%, #0E6E80 54%, transparent 55%), linear-gradient(142deg, #A3DDE5 0%, #2568A8 54%, #0B2561 100%)',
                                  }
                                : {
                                    background:
                                      'radial-gradient(ellipse 76% 120% at 40% 24%, #0E9F9A 0%, #0A737C 54%, transparent 55%), radial-gradient(ellipse 74% 118% at 80% 78%, #6AA5EE 0%, #3367C9 52%, transparent 53%), linear-gradient(135deg, #061A3A 0%, #0C3A7A 52%, #08235C 100%)',
                                  }
                          : { background: '#000000' }
                      }
                    >
                      <div className="pointer-events-none flex items-center justify-center">
                        <CaptionRenderer
                          preset={preset}
                          scale={
                            preset.category === 'Liquid Glass'
                              ? preset.background.glassShape === 'orb'
                                ? 0.42
                                : preset.background.glassShape === 'squircle'
                                  ? 0.44
                                  : 0.41
                              : preset.lines.length >= 4
                                ? 0.28
                                : preset.lines.length === 3
                                  ? 0.32
                                  : 0.36
                          }
                          isStaticPreview={!isHovered}
                          frame={isHovered ? hoverFrame : 40}
                        />
                      </div>

                      {/* Quick Fav / Delete Overlay */}
                      <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(preset.id);
                          }}
                          className="w-6 h-6 rounded bg-black/70 border border-white/15 flex items-center justify-center hover:border-rose-400 cursor-pointer"
                          title="Favorite preset"
                        >
                          <Heart className={`w-3 h-3 ${isFav ? 'fill-rose-400 text-rose-400' : 'text-white/80'}`} />
                        </button>
                        {preset.lineage === 'custom' && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteCustom(preset.id);
                            }}
                            className="w-6 h-6 rounded bg-black/70 border border-white/15 flex items-center justify-center text-white/75 hover:text-red-400 cursor-pointer"
                            title="Delete custom preset"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Clean Minimal Footer matching reference browser grids */}
                    <div className="px-2.5 py-2 bg-[#111317] border-t border-[#1F242D] flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#DCE2EC] truncate">
                        {preset.name}
                      </span>
                      <span className="text-[10px] text-[#667085] whitespace-nowrap shrink-0">
                        {preset.category}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {filtered.length > visibleItems.length && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                  className="px-5 py-2 rounded-md bg-[#171A21] border border-[#2A303C] text-[12px] font-medium text-[#EDF1F6] hover:border-[#3B82F6] transition-colors cursor-pointer"
                >
                  Load More ({filtered.length - visibleItems.length} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
