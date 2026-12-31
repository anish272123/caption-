// Extract & slice an exact [startSec..endSec] audio window into compact 16kHz mono WAV
// (falls back to raw FileReader base64 for server ffmpeg extraction when needed).

function writeWavString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function encodeMonoWav(samples: Float32Array, sampleRate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  writeWavString(view, 0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeWavString(view, 8, 'WAVE');
  writeWavString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeWavString(view, 36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return new Blob([view], { type: 'audio/wav' });
}

export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      resolve(res.includes(',') ? res.split(',')[1] : res);
    };
    reader.onerror = () => reject(new Error('Failed to read media file.'));
    reader.readAsDataURL(blob);
  });
}

export async function detectMediaDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const el = document.createElement(file.type.startsWith('video') ? 'video' : 'audio');
    el.preload = 'metadata';
    el.onloadedmetadata = () => {
      const dur = Number.isFinite(el.duration) ? el.duration : 0;
      URL.revokeObjectURL(url);
      resolve(dur);
    };
    el.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(0);
    };
    el.src = url;
  });
}

export async function extractAudioRangePayload(
  file: File,
  startSec = 0,
  endSec = 0
): Promise<{ mediaBase64: string; mimeType: string }> {
  try {
    const arrayBuf = await file.arrayBuffer();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      try {
        const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
        const duration = decoded.duration;
        const s0 = Math.max(0, Math.min(duration, startSec || 0));
        const s1 = endSec > s0 ? Math.min(duration, endSec) : duration;
        const sliceDur = Math.max(0.2, s1 - s0);

        const targetRate = 16000;
        const targetLength = Math.max(1, Math.floor(sliceDur * targetRate));
        const offline = new OfflineAudioContext(1, targetLength, targetRate);
        const src = offline.createBufferSource();
        src.buffer = decoded;
        src.connect(offline.destination);
        src.start(0, s0, sliceDur);

        const rendered = await offline.startRendering();
        const wavBlob = encodeMonoWav(rendered.getChannelData(0), targetRate);
        if (wavBlob.size < 28 * 1024 * 1024) {
          return {
            mediaBase64: await blobToBase64(wavBlob),
            mimeType: 'audio/wav',
          };
        }
      } finally {
        ctx.close().catch(() => {});
      }
    }
  } catch {
    // Browser decode unavailable for this container — fall back to raw file + ffmpeg on server
  }

  return {
    mediaBase64: await blobToBase64(file),
    mimeType: file.type || 'video/mp4',
  };
}
