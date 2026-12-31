import 'dotenv/config';
import express from 'express';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { GoogleGenAI } from '@google/genai';

const execFileAsync = promisify(execFile);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClients() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
  const audioAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
  return { ai, audioAi };
}

const clients = getGeminiClients();

async function extractAndTrimAudioWithFfmpeg(
  base64Data: string,
  mimeType: string,
  startSec?: number,
  endSec?: number
): Promise<{ data: string; mimeType: string }> {
  const cleanB64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
  const needsTrim =
    (typeof startSec === 'number' && startSec > 0) ||
    (typeof endSec === 'number' && endSec > 0);
  const isCompactMp3 = mimeType === 'audio/mp3' || mimeType === 'audio/mpeg';

  if (isCompactMp3 && !needsTrim && cleanB64.length < 4 * 1024 * 1024) {
    return { data: cleanB64, mimeType };
  }

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'emp-cap-'));
  const ext = mimeType.includes('mp4')
    ? 'mp4'
    : mimeType.includes('webm')
    ? 'webm'
    : mimeType.includes('wav')
    ? 'wav'
    : mimeType.includes('ogg')
    ? 'ogg'
    : mimeType.includes('mpeg') || mimeType.includes('mp3')
    ? 'mp3'
    : 'bin';
  const inPath = path.join(tmpDir, `input.${ext}`);
  const outPath = path.join(tmpDir, 'audio.mp3');

  try {
    await fs.writeFile(inPath, Buffer.from(cleanB64, 'base64'));
    const args: string[] = ['-y'];
    if (typeof startSec === 'number' && startSec > 0) {
      args.push('-ss', startSec.toFixed(3));
    }
    if (typeof endSec === 'number' && endSec > (startSec || 0)) {
      args.push('-t', (endSec - (startSec || 0)).toFixed(3));
    }
    args.push('-i', inPath, '-vn', '-ac', '1', '-ar', '16000', '-b:a', '48k', outPath);

    await execFileAsync('ffmpeg', args, { timeout: 45000 });
    const outBuf = await fs.readFile(outPath);
    return { data: outBuf.toString('base64'), mimeType: 'audio/mp3' };
  } catch {
    return { data: cleanB64, mimeType: mimeType.startsWith('audio/') ? mimeType : 'audio/mp3' };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

interface RawSegmentPayload {
  detectedLanguage?: string;
  segments?: Array<{
    startSec?: number;
    endSec?: number;
    text?: string;
    detectedLanguage?: string;
    words?: Array<{ word?: string; startSec?: number; endSec?: number }>;
  }>;
}

function sanitizeSegments(
  raw: RawSegmentPayload,
  clipOffsetSec: number,
  maxDurationSec: number
) {
  const list = Array.isArray(raw?.segments) ? raw.segments : [];
  const defaultLang = raw?.detectedLanguage || 'auto';

  return list
    .filter((s) => typeof s?.text === 'string' && s.text.trim().length > 0)
    .map((s, idx) => {
      const rawStart = Math.max(0, Number(s.startSec) || 0);
      const rawEnd = Math.max(rawStart + 0.35, Number(s.endSec) || rawStart + 2.0);
      const clampedStart = maxDurationSec > 0 ? Math.min(rawStart, Math.max(0, maxDurationSec - 0.3)) : rawStart;
      const clampedEnd = maxDurationSec > 0 ? Math.min(rawEnd, maxDurationSec) : rawEnd;

      const wordsRaw = Array.isArray(s.words) ? s.words : [];
      const validWords = wordsRaw.filter(
        (w) =>
          typeof w?.word === 'string' &&
          w.word.trim().length > 0 &&
          typeof w.startSec === 'number' &&
          typeof w.endSec === 'number' &&
          w.endSec > w.startSec
      );

      // Only accept word timestamps if monotonically valid and non-empty
      let monotonic = validWords.length >= 2;
      for (let i = 1; i < validWords.length; i++) {
        if ((validWords[i].startSec as number) < (validWords[i - 1].startSec as number) - 0.05) {
          monotonic = false;
          break;
        }
      }

      const words = monotonic
        ? validWords.map((w) => ({
            word: String(w.word).trim(),
            startSec: Number(((w.startSec as number) + clipOffsetSec).toFixed(3)),
            endSec: Number(((w.endSec as number) + clipOffsetSec).toFixed(3)),
          }))
        : undefined;

      return {
        id: `seg-${Date.now()}-${idx}`,
        startSec: Number((clampedStart + clipOffsetSec).toFixed(3)),
        endSec: Number((clampedEnd + clipOffsetSec).toFixed(3)),
        originalText: s.text!.trim(),
        text: s.text!.trim(),
        detectedLanguage: s.detectedLanguage || defaultLang,
        words,
        hasAccurateWordTimestamps: Boolean(words && words.length > 0),
      };
    });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '120mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, geminiConfigured: Boolean(clients) });
  });

  app.post('/api/captions/transcribe', async (req, res) => {
    if (!clients) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable AI speech transcription.',
      });
      return;
    }

    try {
      const {
        mediaBase64,
        mimeType = 'audio/wav',
        language = 'auto',
        startSec = 0,
        endSec = 0,
        enablePunctuation = true,
        requestWordTimestamps = false,
      } = req.body as {
        mediaBase64?: string;
        mimeType?: string;
        language?: string;
        startSec?: number;
        endSec?: number;
        enablePunctuation?: boolean;
        requestWordTimestamps?: boolean;
      };

      if (!mediaBase64) {
        res.status(400).json({ error: 'Missing mediaBase64 audio or video payload.' });
        return;
      }

      const prepared = await extractAndTrimAudioWithFfmpeg(mediaBase64, mimeType, startSec, endSec);
      const rangeDuration = endSec > startSec ? endSec - startSec : 0;

      const langHint =
        language === 'auto'
          ? 'Detect spoken language(s) automatically (supports Nepali, Hindi, English, Urdu, Arabic, Indic, East Asian, and European languages). Keep inline English words in Latin script.'
          : language === 'mixed'
          ? 'This audio contains mixed/code-switched languages (e.g., Nepali+English or Hindi+English). Transcribe every word in its original spoken language and keep inline English words in English Latin script.'
          : `Primary spoken language is "${language}". Keep any inline English words in English Latin script rather than translating or transliterating them.`;

      const transcribeIx = await clients.audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: prepared.data,
            mime_type: prepared.mimeType,
          },
          {
            type: 'text',
            text: `${langHint} ${
              enablePunctuation
                ? 'Include clean natural punctuation.'
                : 'Minimal punctuation.'
            } Transcribe verbatim what is spoken.`,
          },
        ],
        store: false,
      });

      const verbatimTranscript = (transcribeIx.output_text || '').trim();

      if (!verbatimTranscript) {
        res.json({
          detectedLanguage: language === 'auto' ? 'unknown' : language,
          verbatimTranscript: '',
          segments: [],
        });
        return;
      }

      // 2. Fast timestamped segmentation + mixed-language alignment via gemini-3.5-flash-lite
      const alignPrompt = `You are a precision speech caption aligner.
Listen to the provided audio and align captions accurately.
Reference ASR transcript: "${verbatimTranscript.replace(/"/g, '\\"')}"
Language mode: ${language === 'auto' ? 'Auto-detect language(s)' : language === 'mixed' ? 'Mixed / Code-switched speech' : language}.
Rules:
1. Preserve exact spoken language(s) and keep English words in English Latin script (e.g. "आज हामी video editing गर्दैछौँ।" or "आज हम video editing कर रहे हैं।"). Do NOT translate speech into another language.
2. ${enablePunctuation ? 'Apply accurate automatic punctuation.' : 'Do not add extra punctuation.'}
3. Output natural caption segments with accurate startSec and endSec relative to the start of THIS audio clip (0.0s+).
4. ${
        requestWordTimestamps
          ? 'Include per-word startSec/endSec inside "words" ONLY when you can hear exact word boundaries clearly; otherwise leave "words" empty.'
          : 'Do NOT invent per-word timestamps; leave "words" empty.'
      }`;

      let parsed: RawSegmentPayload = {};
      try {
        const alignPromise = clients.ai.interactions.create({
          model: 'gemini-3.5-flash-lite',
          input: [
            {
              type: 'audio',
              data: prepared.data,
              mime_type: prepared.mimeType,
            },
            {
              type: 'text',
              text: alignPrompt,
            },
          ],
          generation_config: {
            thinking_level: requestWordTimestamps ? 'low' : 'minimal',
          },
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                detectedLanguage: { type: 'string' },
                segments: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      startSec: { type: 'number' },
                      endSec: { type: 'number' },
                      text: { type: 'string' },
                      detectedLanguage: { type: 'string' },
                      words: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            word: { type: 'string' },
                            startSec: { type: 'number' },
                            endSec: { type: 'number' },
                          },
                          required: ['word', 'startSec', 'endSec'],
                        },
                      },
                    },
                    required: ['startSec', 'endSec', 'text'],
                  },
                },
              },
              required: ['detectedLanguage', 'segments'],
            },
          },
        });

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Alignment timeout')), 45000)
        );
        const alignIx = await Promise.race([alignPromise, timeoutPromise]);
        parsed = JSON.parse((alignIx.output_text || '{}').trim()) as RawSegmentPayload;
      } catch {
        // Fallback cleanly using verbatimTranscript if alignment times out or returns malformed JSON
        parsed = {};
      }

      const segments = sanitizeSegments(parsed, startSec || 0, rangeDuration);

      if (segments.length === 0 && verbatimTranscript) {
        segments.push({
          id: `seg-${Date.now()}-0`,
          startSec: Number((startSec || 0).toFixed(3)),
          endSec: Number(((startSec || 0) + Math.max(2, rangeDuration || 4)).toFixed(3)),
          originalText: verbatimTranscript,
          text: verbatimTranscript,
          detectedLanguage: parsed.detectedLanguage || language,
          words: undefined,
          hasAccurateWordTimestamps: false,
        });
      }

      res.json({
        detectedLanguage: parsed.detectedLanguage || language,
        verbatimTranscript,
        segments,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Transcription failed.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/captions/convert', async (req, res) => {
    if (!clients) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Use offline transliteration or add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    try {
      const { texts, outputMode, sourceLanguage } = req.body as {
        texts?: string[];
        outputMode?: string;
        sourceLanguage?: string;
      };

      if (!Array.isArray(texts) || texts.length === 0) {
        res.status(400).json({ error: 'No caption texts provided.' });
        return;
      }

      const modeInstructions: Record<string, string> = {
        'roman-ne':
          'Convert Nepali/Devanagari captions to phonetic Roman Nepali preserving natural pronunciation and keeping inline English words unchanged (e.g., "आज हामी video editing गर्दैछौँ।" -> "Aaja hami video editing gardai chhau."). NEVER translate Nepali words into English.',
        'roman-hi':
          'Convert Hindi/Devanagari captions to phonetic Roman Hindi preserving natural pronunciation and keeping inline English words unchanged (e.g., "आज हम video editing कर रहे हैं।" -> "Aaj hum video editing kar rahe hain."). NEVER translate Hindi words into English.',
        hinglish:
          'Convert into natural Hinglish (Roman Hindi + inline English words untouched). NEVER translate Hindi meanings into pure English.',
        'mixed-ne-en':
          'Convert into natural Mixed Roman Nepali & English, keeping English words intact and Nepali words phonetically Romanized.',
        'roman-ur':
          'Convert Urdu speech into phonetic Roman Urdu preserving original Urdu meaning and pronunciation (keep English words intact). Do NOT translate into English.',
        'roman-ar':
          'Convert Arabic speech into phonetic Romanized Arabic preserving natural short vowels and pronunciation (keep English words intact). Do NOT translate into English.',
        'roman-indic':
          'Transliterate native script (Indic, Cyrillic, East Asian, etc.) into natural phonetic Roman script preserving pronunciation without translating into English.',
        'english-translation':
          'Translate each caption line naturally and accurately into English while keeping array length 1:1.',
      };

      const instruction = modeInstructions[outputMode || ''] || 'Preserve text cleanly.';
      const ix = await clients.ai.interactions.create({
        model: 'gemini-helium',
        input: `${instruction}\nSource language: ${sourceLanguage || 'auto'}.\nReturn JSON array "converted" with exact same length (${texts.length}).\nInputs: ${JSON.stringify(texts)}`,
        generation_config: { thinking_level: 'minimal' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              converted: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['converted'],
          },
        },
      });

      const parsed = JSON.parse((ix.output_text || '{}').trim()) as { converted?: string[] };
      const converted = Array.isArray(parsed.converted) && parsed.converted.length === texts.length
        ? parsed.converted
        : texts;

      res.json({ converted });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Caption conversion failed.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/export/prores-mov', async (req, res) => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'emp-prores-'));
    try {
      const {
        frames,
        fps = 30,
        filename = 'everest-graphic.mov',
      } = req.body as {
        frames?: string[];
        fps?: number;
        filename?: string;
      };

      if (!Array.isArray(frames) || frames.length === 0 || frames.length > 240) {
        res.status(400).json({ error: 'Provide between 1 and 240 PNG frames.' });
        return;
      }

      const safeFps = [24, 30, 60].includes(Number(fps)) ? Number(fps) : 30;
      const safeName =
        String(filename || 'everest-graphic.mov')
          .replace(/[^a-zA-Z0-9._-]+/g, '-')
          .replace(/^-+|-+$/g, '') || 'everest-graphic.mov';
      const finalName = safeName.toLowerCase().endsWith('.mov') ? safeName : `${safeName}.mov`;

      for (let i = 0; i < frames.length; i++) {
        const raw = frames[i];
        if (typeof raw !== 'string') continue;
        const b64 = raw.includes(',') ? raw.split(',')[1] : raw;
        const framePath = path.join(tmpDir, `frame_${String(i).padStart(4, '0')}.png`);
        await fs.writeFile(framePath, Buffer.from(b64, 'base64'));
      }

      const outPath = path.join(tmpDir, 'output.mov');
      await execFileAsync(
        'ffmpeg',
        [
          '-y',
          '-framerate',
          String(safeFps),
          '-i',
          path.join(tmpDir, 'frame_%04d.png'),
          '-c:v',
          'prores_ks',
          '-profile:v',
          '4444',
          '-pix_fmt',
          'yuva444p10le',
          '-alpha_bits',
          '16',
          '-vendor',
          'apl0',
          '-movflags',
          '+faststart',
          outPath,
        ],
        { timeout: 60000 }
      );

      const movBuffer = await fs.readFile(outPath);
      res.setHeader('Content-Type', 'video/quicktime');
      res.setHeader('Content-Disposition', `attachment; filename="${finalName}"`);
      res.setHeader('Content-Length', String(movBuffer.length));
      res.send(movBuffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'ProRes 4444 export failed.';
      res.status(500).json({ error: message });
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Everest Motion Pro server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
