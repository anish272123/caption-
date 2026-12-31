import type { SoundFxType } from '../types/caption';

export interface SoundFolderItem {
  id: string;
  name: string;
  url: string;
  channelHint: SoundFxType;
  builtIn: boolean;
}

export const BUILT_IN_SOUND_FOLDER: SoundFolderItem[] = [
  { id: 'sfx-pop-08', name: 'Pop Up 08', url: '/assets/aistudio/Pop_Up_08_f622d4c3.wav', channelHint: 'pop', builtIn: true },
  { id: 'sfx-pop-10', name: 'Pop Up 10', url: '/assets/aistudio/Pop_Up_10_b17330cd.wav', channelHint: 'pop', builtIn: true },
  { id: 'sfx-pop-13', name: 'Pop Up 13', url: '/assets/aistudio/Pop_Up_13_66c38c39.wav', channelHint: 'pop', builtIn: true },
  { id: 'sfx-pop-14', name: 'Pop Up 14', url: '/assets/aistudio/Pop_Up_14_55553244.wav', channelHint: 'pop', builtIn: true },
  { id: 'sfx-pop-15', name: 'Pop Up 15', url: '/assets/aistudio/Pop_Up_15_3339dfff.wav', channelHint: 'pop', builtIn: true },
  { id: 'sfx-sfx-13', name: 'SFX 13', url: '/assets/aistudio/SFX13_480a81f5.wav', channelHint: 'glitch', builtIn: true },
  { id: 'sfx-short-swoosh', name: 'Short Swoosh', url: '/assets/aistudio/Short_Swoosh_a27a8830.mp3', channelHint: 'whoosh', builtIn: true },
  { id: 'sfx-whoosh-28', name: 'Whoosh 28', url: '/assets/aistudio/Whoosh_28_fcfa15b3.wav', channelHint: 'whoosh', builtIn: true },
];

const CUSTOM_SOUNDS_STORAGE_KEY = 'everest_motion_custom_sounds_v1';

export function loadCustomSounds(): SoundFolderItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_SOUNDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SoundFolderItem[];
    return Array.isArray(parsed) ? parsed.filter((s) => s && s.id && s.url) : [];
  } catch {
    return [];
  }
}

export function saveCustomSounds(items: SoundFolderItem[]): boolean {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(CUSTOM_SOUNDS_STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function getAllFolderSounds(): SoundFolderItem[] {
  return [...BUILT_IN_SOUND_FOLDER, ...loadCustomSounds()];
}

export function findFolderSound(soundId?: string): SoundFolderItem | undefined {
  if (!soundId) return undefined;
  return getAllFolderSounds().find((s) => s.id === soundId);
}

export async function addCustomSoundFile(file: File, channelHint: SoundFxType = 'pop'): Promise<SoundFolderItem> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read audio file.'));
    reader.readAsDataURL(file);
  });
  const baseName = file.name.replace(/\.[^/.]+$/, '').trim() || 'Custom Sound';
  const item: SoundFolderItem = {
    id: `csfx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: baseName,
    url: dataUrl,
    channelHint,
    builtIn: false,
  };
  const existing = loadCustomSounds();
  const next = [...existing, item];
  saveCustomSounds(next);
  return item;
}

export function removeCustomSound(id: string): SoundFolderItem[] {
  const next = loadCustomSounds().filter((s) => s.id !== id);
  saveCustomSounds(next);
  bufferCache.delete(id);
  return next;
}

let audioCtx: AudioContext | null = null;
let masterBus: DynamicsCompressorNode | null = null;
const bufferCache = new Map<string, AudioBuffer>();
const pendingDecode = new Map<string, Promise<AudioBuffer | null>>();

const lastPlayedMs: Record<SoundFxType, number> = {
  pop: 0,
  whoosh: 0,
  glitch: 0,
  click: 0,
};

const COOLDOWN_MS: Record<SoundFxType, number> = {
  pop: 85,
  whoosh: 150,
  glitch: 120,
  click: 52,
};

function getAudioBus(): { ctx: AudioContext; out: AudioNode } | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
    masterBus = audioCtx.createDynamicsCompressor();
    masterBus.threshold.value = -12;
    masterBus.knee.value = 18;
    masterBus.ratio.value = 4;
    masterBus.attack.value = 0.005;
    masterBus.release.value = 0.14;
    masterBus.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return { ctx: audioCtx, out: masterBus || audioCtx.destination };
}

async function loadSoundBuffer(item: SoundFolderItem, ctx: AudioContext): Promise<AudioBuffer | null> {
  const cached = bufferCache.get(item.id);
  if (cached) return cached;
  const inflight = pendingDecode.get(item.id);
  if (inflight) return inflight;

  const task = (async () => {
    try {
      const resp = await fetch(item.url);
      if (!resp.ok) return null;
      const arr = await resp.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr);
      bufferCache.set(item.id, decoded);
      return decoded;
    } catch {
      return null;
    } finally {
      pendingDecode.delete(item.id);
    }
  })();

  pendingDecode.set(item.id, task);
  return task;
}

export function playSoundSample(soundId: string, volumePercent = 80, force = true): boolean {
  const item = findFolderSound(soundId);
  if (!item) return false;
  const bus = getAudioBus();
  if (!bus) return false;
  const { ctx, out } = bus;
  const vol = Math.max(0, Math.min(1, volumePercent / 100));
  if (vol <= 0.005) return false;

  const playBuffer = (buf: AudioBuffer) => {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, ctx.currentTime);
    src.connect(g);
    g.connect(out);
    src.start(ctx.currentTime);
  };

  const cached = bufferCache.get(item.id);
  if (cached) {
    playBuffer(cached);
    return true;
  }

  void loadSoundBuffer(item, ctx).then((buf) => {
    if (buf) {
      playBuffer(buf);
    } else if (force && typeof Audio !== 'undefined') {
      const el = new Audio(item.url);
      el.volume = vol;
      void el.play().catch(() => {});
    }
  });
  return true;
}

export function playSoundFx(
  type: SoundFxType,
  volumePercent = 70,
  force = false,
  soundId?: string
): void {
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (!force && nowMs - lastPlayedMs[type] < COOLDOWN_MS[type]) return;

  const vol = Math.max(0, Math.min(1, volumePercent / 100));
  if (vol <= 0.005) return;

  if (soundId && soundId !== 'synth') {
    const played = playSoundSample(soundId, volumePercent, force);
    if (played) {
      lastPlayedMs[type] = nowMs;
      return;
    }
  }

  const bus = getAudioBus();
  if (!bus) return;
  const { ctx, out } = bus;

  lastPlayedMs[type] = nowMs;
  const now = ctx.currentTime;

  if (type === 'pop') {
    // Warm punchy rounded studio pop
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.04);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.13);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.36, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.15);
    return;
  }

  if (type === 'whoosh') {
    // Silky filtered air whoosh without harsh hiss
    const dur = 0.32;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(200, now);
    filter.frequency.exponentialRampToValueAtTime(1850, now + 0.12);
    filter.frequency.exponentialRampToValueAtTime(280, now + dur - 0.01);
    filter.Q.setValueAtTime(2.0, now);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(3400, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.28, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(out);
    noise.start(now);
    noise.stop(now + dur + 0.02);
    return;
  }

  if (type === 'glitch') {
    // Controlled soft digital stutter
    const bursts = 3;
    for (let i = 0; i < bursts; i++) {
      const start = now + i * 0.036;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'square';
      const baseFreq = 290 + i * 180 + Math.random() * 260;
      osc.frequency.setValueAtTime(baseFreq, start);
      osc.frequency.setValueAtTime(baseFreq * (i % 2 === 0 ? 0.65 : 1.45), start + 0.014);

      gain.gain.setValueAtTime(vol * 0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.028);

      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.03);
    }
    return;
  }

  // Crisp subtle mechanical typewriter key click
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  const pitchVar = 0.92 + Math.random() * 0.16;
  osc.frequency.setValueAtTime(1450 * pitchVar, now);
  osc.frequency.exponentialRampToValueAtTime(380 * pitchVar, now + 0.022);

  gain.gain.setValueAtTime(vol * 0.24, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);

  osc.connect(gain);
  gain.connect(out);
  osc.start(now);
  osc.stop(now + 0.032);
}
