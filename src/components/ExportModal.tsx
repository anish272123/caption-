import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  Package,
  Subtitles,
  Upload,
  X,
} from 'lucide-react';
import type { CaptionPreset, TimelineCaptionClip } from '../types/caption';
import {
  downloadBlob,
  downloadTextFile,
  exportCaptionSnapshotPng,
  exportPremiereProResMov,
  generatePresetCss,
} from '../utils/export';
import type { ExportResolution } from '../utils/export';
import {
  buildPremiereCepPanelZip,
  generatePremiereMogrtBuilderJsx,
  generatePremiereSrt,
} from '../utils/premiereExport';

interface ExportModalProps {
  preset: CaptionPreset;
  builtInPresets: CaptionPreset[];
  customPresets: CaptionPreset[];
  timelineClips: TimelineCaptionClip[];
  aspect: '16:9' | '9:16' | '1:1';
  onImportPreset: (imported: CaptionPreset) => void;
  onClose: () => void;
}

type ExportTab = 'premiere' | 'png' | 'code';
type MogrtScope =
  | 'active'
  | 'liquid-glass-all'
  | 'liquid-glass-type'
  | 'liquid-glass-bold'
  | 'current-category'
  | 'shine-shorts'
  | 'viral-2027'
  | 'custom-pack';

export const ExportModal: React.FC<ExportModalProps> = ({
  preset,
  builtInPresets,
  customPresets,
  timelineClips,
  aspect,
  onImportPreset,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<ExportTab>('premiere');
  const [mogrtScope, setMogrtScope] = useState<MogrtScope>('active');
  const [copied, setCopied] = useState(false);
  const [transparentPng, setTransparentPng] = useState(true);
  const [resolution, setResolution] = useState<ExportResolution>('8k');
  const [importError, setImportError] = useState('');
  const [proResBusy, setProResBusy] = useState(false);
  const [proResProgress, setProResProgress] = useState(0);
  const [proResStatus, setProResStatus] = useState('');
  const [proResError, setProResError] = useState('');
  const [cepBusy, setCepBusy] = useState(false);
  const [actionToast, setActionToast] = useState('');

  const mult = resolution === '8k' ? 4 : resolution === '4k' ? 2 : 1;
  const outW = (aspect === '9:16' ? 1080 : aspect === '1:1' ? 1080 : 1920) * mult;
  const outH = (aspect === '9:16' ? 1920 : aspect === '1:1' ? 1080 : 1080) * mult;

  const cssSnippet = generatePresetCss(preset);

  const liquidGlassAll = useMemo(
    () => builtInPresets.filter((p) => p.category === 'Liquid Glass'),
    [builtInPresets]
  );
  const liquidGlassType = useMemo(
    () => liquidGlassAll.filter((p) => p.id.includes('glyph') || p.name.includes('Glass Type')),
    [liquidGlassAll]
  );
  const liquidGlassBold = useMemo(
    () => liquidGlassAll.filter((p) => p.id.includes('bold') || p.name.includes('Bold Glass')),
    [liquidGlassAll]
  );
  const currentCatList = useMemo(
    () => builtInPresets.filter((p) => p.category === preset.category),
    [builtInPresets, preset.category]
  );
  const shineShortsList = useMemo(
    () => builtInPresets.filter((p) => p.category === 'Shine Shorts'),
    [builtInPresets]
  );
  const presets2027List = useMemo(
    () => builtInPresets.filter((p) => p.category === '2027'),
    [builtInPresets]
  );

  const resolvedMogrtSelection = useMemo(() => {
    switch (mogrtScope) {
      case 'liquid-glass-all':
        return { list: liquidGlassAll, label: 'Liquid Glass 120', slug: 'liquid-glass-120' };
      case 'liquid-glass-type':
        return { list: liquidGlassType.length ? liquidGlassType : [preset], label: 'Liquid Glass 9-41 Type', slug: 'liquid-glass-941-type' };
      case 'liquid-glass-bold':
        return { list: liquidGlassBold.length ? liquidGlassBold : [preset], label: 'Liquid Glass Bold 20', slug: 'liquid-glass-bold-20' };
      case 'current-category':
        return { list: currentCatList.length ? currentCatList : [preset], label: `${preset.category} Pack`, slug: `${preset.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-pack` };
      case 'shine-shorts':
        return { list: shineShortsList.length ? shineShortsList : [preset], label: 'Shine Shorts 100', slug: 'shine-shorts-100' };
      case 'viral-2027':
        return { list: presets2027List.length ? presets2027List : [preset], label: '2027 Motion 100', slug: '2027-motion-100' };
      case 'custom-pack':
        return { list: customPresets.length ? customPresets : [preset], label: 'Custom Presets Pack', slug: 'custom-presets-pack' };
      case 'active':
      default:
        return {
          list: [preset],
          label: preset.name,
          slug: preset.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'preset',
        };
    }
  }, [mogrtScope, preset, liquidGlassAll, liquidGlassType, liquidGlassBold, currentCatList, shineShortsList, presets2027List, customPresets]);

  const flashToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast((cur) => (cur === msg ? '' : cur)), 3200);
  };

  const handleDownloadMogrtBuilder = () => {
    const { list, label, slug } = resolvedMogrtSelection;
    const jsx = generatePremiereMogrtBuilderJsx(list, aspect, label);
    downloadTextFile(`everest-premiere-mogrt-${slug}.jsx`, jsx, 'application/javascript');
    flashToast(`Downloaded ${list.length} template MOGRT builder (.jsx) for Premiere Pro.`);
  };

  const handleDownloadCepPanel = async () => {
    setCepBusy(true);
    try {
      const studioUrl = typeof window !== 'undefined' ? window.location.origin : '';
      const blob = await buildPremiereCepPanelZip(studioUrl, preset, aspect);
      downloadBlob('EverestMotionPro-Premiere-Graphics-Panel.zip', blob);
      flashToast('Downloaded Premiere Pro Graphics Panel (.zip). Extract into Adobe CEP extensions.');
    } catch (err) {
      setProResError(err instanceof Error ? err.message : 'Could not build Premiere Pro panel zip.');
    } finally {
      setCepBusy(false);
    }
  };

  const handleRenderProResMov = async () => {
    setProResBusy(true);
    setProResError('');
    setProResProgress(4);
    setProResStatus('Preparing transparent alpha frames...');
    try {
      await exportPremiereProResMov(preset, aspect, (pct, stage) => {
        setProResProgress(pct);
        setProResStatus(stage);
      });
      flashToast('Downloaded Apple ProRes 4444 (.mov) with alpha transparency!');
    } catch (err) {
      setProResError(err instanceof Error ? err.message : 'ProRes 4444 export failed.');
    } finally {
      setProResBusy(false);
    }
  };

  const handleDownloadSrt = () => {
    const srt = generatePremiereSrt(preset, timelineClips);
    const slug = preset.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'captions';
    downloadTextFile(`${slug}-premiere.srt`, srt, 'text/plain');
    flashToast('Downloaded Premiere Pro .srt captions file.');
  };

  const handleCopyCss = async () => {
    try {
      await navigator.clipboard.writeText(cssSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const item = Array.isArray(parsed) ? parsed[0] : parsed;
        if (!item || !Array.isArray(item.lines)) {
          setImportError('Invalid preset JSON file.');
          return;
        }
        onImportPreset({
          ...item,
          id: `custom-${Date.now()}`,
          lineage: 'custom',
          category: 'Custom',
        });
        setImportError('');
        onClose();
      } catch {
        setImportError('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Export for Adobe Premiere Pro Graphics"
        className="w-full max-w-xl rounded-lg bg-[#12151A] border border-[#282E3A] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-[#222730] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-[14px] font-semibold text-[#EDF1F6]">Premiere Pro Graphics &amp; Export</h2>
            <p className="text-[11px] text-[#7D8796]">{preset.name} · {aspect} · {preset.motion.fps}fps</p>
          </div>
          <button
            type="button"
            aria-label="Close export dialog"
            onClick={onClose}
            className="p-1.5 text-[#7D8796] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-4 pt-3 shrink-0">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-[#0C0E12] border border-[#20242D]" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'premiere'}
              onClick={() => setActiveTab('premiere')}
              className={`py-1.5 rounded text-[11px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'premiere'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#8B95A5] hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Premiere Pro Graphics
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'png'}
              onClick={() => setActiveTab('png')}
              className={`py-1.5 rounded text-[11px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'png'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#8B95A5] hover:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              PNG Snapshot
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'code'}
              onClick={() => setActiveTab('code')}
              className={`py-1.5 rounded text-[11px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'code'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#8B95A5] hover:text-white'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              JSON / CSS
            </button>
          </div>
        </div>

        <div className="p-4 space-y-3.5 overflow-y-auto flex-1">
          {actionToast && (
            <div className="px-3 py-2 rounded bg-emerald-950/70 border border-emerald-500/40 text-[11px] text-emerald-200 flex items-center gap-2">
              <Check className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
              <span>{actionToast}</span>
            </div>
          )}

          {activeTab === 'premiere' && (
            <>
              {/* 1. Native Premiere Pro Essential Graphics (.mogrt) Builder */}
              <div className="p-3.5 rounded-md bg-[#171A21] border border-[#2B3344] space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-[12px] font-semibold text-[#EDF1F6]">
                      <Layers className="w-4 h-4 text-[#60A5FA]" />
                      Essential Graphics / Graphics Templates (.mogrt Builder)
                    </div>
                    <p className="text-[11px] text-[#98A2B3] mt-0.5 leading-relaxed">
                      Generates an After Effects script (<code className="text-[#CBD5E1]">.jsx</code>) that compiles real editable{' '}
                      <code className="text-[#CBD5E1]">.mogrt</code> files straight into Premiere Pro&apos;s{' '}
                      <span className="text-[#E2E8F0]">Motion Graphics Templates</span> folder.
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="mogrt-pack-scope" className="block text-[10px] uppercase tracking-wider text-[#7D8796]">
                    Templates to Compile
                  </label>
                  <select
                    id="mogrt-pack-scope"
                    value={mogrtScope}
                    onChange={(e) => setMogrtScope(e.target.value as MogrtScope)}
                    className="w-full h-8 px-2.5 rounded bg-[#0E1015] border border-[#2B313E] text-[12px] text-[#EDF1F6] focus:outline-none focus:border-[#3B82F6]"
                  >
                    <option value="active">Active Preset Only — {preset.name}</option>
                    <option value="liquid-glass-type">Liquid Glass · 9:41 Glass Type ({liquidGlassType.length})</option>
                    <option value="liquid-glass-bold">Liquid Glass · Bold 20 Colors ({liquidGlassBold.length})</option>
                    <option value="liquid-glass-all">Liquid Glass · All Shapes &amp; Type ({liquidGlassAll.length})</option>
                    <option value="current-category">Current Category — {preset.category} ({currentCatList.length})</option>
                    <option value="shine-shorts">Shine Shorts Pack ({shineShortsList.length})</option>
                    <option value="viral-2027">2027 Viral Motion Pack ({presets2027List.length})</option>
                    {customPresets.length > 0 && (
                      <option value="custom-pack">My Saved Custom Presets ({customPresets.length})</option>
                    )}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadMogrtBuilder}
                  className="w-full h-8.5 rounded bg-[#3B82F6] hover:bg-blue-500 text-white text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download .MOGRT Builder Script ({resolvedMogrtSelection.list.length}{' '}
                  {resolvedMogrtSelection.list.length === 1 ? 'Template' : 'Templates'})
                </button>

                <ol className="text-[10.5px] text-[#8B95A5] space-y-0.5 pl-4 list-decimal leading-relaxed">
                  <li>Open Adobe After Effects &rarr; <span className="text-[#CBD5E1]">File &gt; Scripts &gt; Run Script File...</span></li>
                  <li>Choose the downloaded <code className="text-[#CBD5E1]">.jsx</code> — it auto-exports <code className="text-[#CBD5E1]">.mogrt</code> files with editable text &amp; glass controls.</li>
                  <li>Open Premiere Pro &rarr; <span className="text-[#CBD5E1]">Window &gt; Graphics Templates</span> and search <code className="text-[#CBD5E1]">EMP</code>.</li>
                </ol>
              </div>

              {/* 2. Direct ProRes 4444 Transparent Video for Premiere Pro (No After Effects Needed) */}
              <div className="p-3.5 rounded-md bg-[#171A21] border border-[#252A34] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[12px] font-semibold text-[#EDF1F6]">
                    <Film className="w-4 h-4 text-emerald-400" />
                    Direct Transparent Video · Apple ProRes 4444 (.mov)
                  </div>
                  <span className="text-[10px] font-mono text-emerald-300/90">No AE needed</span>
                </div>
                <p className="text-[11px] text-[#98A2B3] leading-relaxed">
                  Renders this animated graphic with true 16-bit alpha transparency. Drop the <code className="text-[#CBD5E1]">.mov</code> straight onto your Premiere Pro timeline above any video.
                </p>

                {proResBusy && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10.5px] text-[#CBD5E1]">
                      <span>{proResStatus}</span>
                      <span className="font-mono">{proResProgress}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#0D0F14] overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-150"
                        style={{ width: `${proResProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {proResError && <p className="text-[11px] text-red-400">{proResError}</p>}

                <button
                  type="button"
                  disabled={proResBusy}
                  onClick={handleRenderProResMov}
                  className="w-full h-8 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {proResBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                  {proResBusy ? 'Rendering ProRes 4444 Alpha...' : 'Render & Download ProRes 4444 Alpha (.mov)'}
                </button>
              </div>

              {/* 3. Docked Premiere Pro CEP Graphics Panel + SRT */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={cepBusy}
                  onClick={handleDownloadCepPanel}
                  className="p-3 rounded-md bg-[#171A21] border border-[#252A34] hover:border-[#3B82F6] text-left space-y-1 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#EDF1F6]">
                    {cepBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" /> : <Package className="w-3.5 h-3.5 text-blue-400" />}
                    Premiere Pro Extension Panel (.zip)
                  </div>
                  <p className="text-[10.5px] text-[#8B95A5] leading-snug">
                    Install under <span className="text-[#CBD5E1]">Window &gt; Extensions &gt; Everest Motion Pro</span> in Premiere&apos;s Graphics workspace.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadSrt}
                  className="p-3 rounded-md bg-[#171A21] border border-[#252A34] hover:border-[#3B82F6] text-left space-y-1 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#EDF1F6]">
                    <Subtitles className="w-3.5 h-3.5 text-amber-400" />
                    Premiere Pro Captions (.srt)
                  </div>
                  <p className="text-[10.5px] text-[#8B95A5] leading-snug">
                    Import into Premiere Pro&apos;s <span className="text-[#CBD5E1]">Text &gt; Captions</span> track ({timelineClips.length > 0 ? `${timelineClips.length} timeline clips` : 'active caption'}).
                  </p>
                </button>
              </div>
            </>
          )}

          {activeTab === 'png' && (
            <div className="p-3.5 rounded-md bg-[#171A21] border border-[#252A34] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[12px] font-semibold text-[#EDF1F6]">
                  <ImageIcon className="w-4 h-4 text-blue-400" />
                  High-Res PNG Snapshot (Premiere Still Overlay)
                </div>
                <label className="flex items-center gap-1.5 text-[11px] text-[#98A2B3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={transparentPng}
                    onChange={(e) => setTransparentPng(e.target.checked)}
                    className="accent-blue-500"
                  />
                  Transparent BG
                </label>
              </div>
              <div className="grid grid-cols-3 gap-1 p-0.5 rounded bg-[#101216]">
                {(['1080p', '4k', '8k'] as ExportResolution[]).map((res) => (
                  <button
                    key={res}
                    type="button"
                    onClick={() => setResolution(res)}
                    className={`py-1 rounded text-[11px] font-mono uppercase cursor-pointer transition-colors ${
                      resolution === res ? 'bg-[#3B82F6] text-white' : 'text-[#8B95A5] hover:text-white'
                    }`}
                  >
                    {res}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => exportCaptionSnapshotPng(preset, aspect, transparentPng, resolution)}
                className="w-full h-8.5 rounded bg-[#3B82F6] hover:bg-blue-500 text-white text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download {resolution.toUpperCase()} PNG ({outW}×{outH})
              </button>
            </div>
          )}

          {activeTab === 'code' && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      `${preset.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`,
                      JSON.stringify(preset, null, 2)
                    )
                  }
                  className="h-9 rounded bg-[#1A1E25] border border-[#2C323E] hover:border-[#3B82F6] text-[12px] text-[#EDF1F6] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export Preset JSON
                </button>
                <label className="h-9 rounded bg-[#1A1E25] border border-[#2C323E] hover:border-[#3B82F6] text-[12px] text-[#EDF1F6] flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Import JSON
                  <input type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
                </label>
              </div>
              {customPresets.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile('everest-motion-custom-pack.json', JSON.stringify(customPresets, null, 2))
                  }
                  className="w-full h-8 rounded bg-[#171A21] border border-[#252A34] hover:border-[#3B82F6] text-[11px] text-[#B5BEC9] cursor-pointer"
                >
                  Export All {customPresets.length} Custom Presets Pack
                </button>
              )}
              {importError && <p className="text-[11px] text-red-400">{importError}</p>}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-[#98A2B3]">Live CSS Snippet</span>
                  <button
                    type="button"
                    onClick={handleCopyCss}
                    className="h-6 px-2 rounded bg-[#1E222A] border border-[#2C323E] text-[10px] text-[#EDF1F6] flex items-center gap-1 cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copied ? 'Copied' : 'Copy CSS'}
                  </button>
                </div>
                <pre className="p-2.5 rounded bg-[#0B0C0E] border border-[#20242D] text-[10px] font-mono text-[#98A2B3] max-h-40 overflow-auto whitespace-pre-wrap">
                  {cssSnippet}
                </pre>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
