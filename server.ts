import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  buildCoachPromptText,
  COACH_RESPONSE_SCHEMA,
  COACH_SYSTEM_INSTRUCTION,
  extractUpstreamError,
  normalizeAudioInput,
  parseCoachResponse,
} from './src/utils/coachHelper';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const app = express();
app.use(express.json({ limit: '12mb' }));

let sharedGeminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!sharedGeminiClient) {
    sharedGeminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return sharedGeminiClient;
}

// Audio transcription and TTS require v1beta (SDK 3.0+ defaults to v1).
let sharedAudioAi: GoogleGenAI | null = null;
function getAudioAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!sharedAudioAi) {
    sharedAudioAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return sharedAudioAi;
}

const ALLOWED_TTS_VOICES = new Set(['Kore', 'Zephyr', 'Puck', 'Charon', 'Fenrir']);
const MAX_TTS_CACHE_ITEMS = 120;
const ttsMemoryCache = new Map<string, Buffer>();

function getCachedTts(cacheKey: string): Buffer | undefined {
  const hit = ttsMemoryCache.get(cacheKey);
  if (!hit) return undefined;
  // Refresh LRU order
  ttsMemoryCache.delete(cacheKey);
  ttsMemoryCache.set(cacheKey, hit);
  return hit;
}

function setCachedTts(cacheKey: string, wavBuffer: Buffer): void {
  if (ttsMemoryCache.has(cacheKey)) ttsMemoryCache.delete(cacheKey);
  ttsMemoryCache.set(cacheKey, wavBuffer);
  if (ttsMemoryCache.size > MAX_TTS_CACHE_ITEMS) {
    const oldestKey = ttsMemoryCache.keys().next().value;
    if (oldestKey !== undefined) ttsMemoryCache.delete(oldestKey);
  }
}

app.post('/api/coach', async (req, res) => {
  const body = (req.body ?? {}) as {
    audioBase64?: unknown;
    mimeType?: unknown;
    studentText?: unknown;
    scene?: unknown;
    taiwanSpoken?: unknown;
    standardText?: unknown;
  };

  const { audio, error: audioError } = normalizeAudioInput(body.audioBase64, body.mimeType);
  if (audioError) {
    res.status(400).json({ error: audioError, status: 400 });
    return;
  }

  const studentText =
    typeof body.studentText === 'string' ? body.studentText.trim().slice(0, 300) : '';

  if (!audio && !studentText) {
    res.status(400).json({
      error: '請先錄製語音或輸入中文句子再送出。',
      status: 400,
    });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: '伺服器尚未設定 GEMINI_API_KEY，請至 Settings > Secrets 確認金鑰已設定。',
      status: 503,
    });
    return;
  }

  const promptText = buildCoachPromptText({
    scene: typeof body.scene === 'string' ? body.scene : undefined,
    taiwanSpoken: typeof body.taiwanSpoken === 'string' ? body.taiwanSpoken : undefined,
    standardText: typeof body.standardText === 'string' ? body.standardText : undefined,
    studentText,
    hasAudio: Boolean(audio),
  });

  const inputBlocks = audio
    ? [
        { type: 'audio' as const, mime_type: audio.mimeType, data: audio.data },
        { type: 'text' as const, text: promptText },
      ]
    : [{ type: 'text' as const, text: promptText }];

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputBlocks,
      system_instruction: COACH_SYSTEM_INSTRUCTION,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: COACH_RESPONSE_SCHEMA as unknown as Record<string, unknown>,
      },
    });

    const feedback = parseCoachResponse(interaction.output_text);
    res.status(200).json(feedback);
  } catch (err) {
    const { status, message } = extractUpstreamError(err);
    res.status(status).json({ error: message, status });
  }
});

app.post('/api/tts', async (req, res) => {
  const body = (req.body ?? {}) as { text?: unknown; voice?: unknown };
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, 300) : '';
  if (!text) {
    res.status(400).json({ error: '請提供要朗讀的文字內容。', status: 400 });
    return;
  }

  const rawVoice = typeof body.voice === 'string' ? body.voice.trim() : '';
  const voice = ALLOWED_TTS_VOICES.has(rawVoice) ? rawVoice : 'Kore';
  const cacheKey = `${voice}::${text}`;
  const cached = getCachedTts(cacheKey);
  if (cached) {
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.status(200).send(cached);
    return;
  }

  const audioAi = getAudioAiClient();
  if (!audioAi) {
    res.status(503).json({
      error: '伺服器尚未設定 GEMINI_API_KEY，無法產生標準華語語音。',
      status: 503,
    });
    return;
  }

  try {
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text,
          annotations: [
            {
              type: 'speech_metadata',
              style: 'Clear, natural, warm standard Taiwan Mandarin pronunciation, steady pace for language learners.',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'zh-TW',
            voice,
          },
        ],
      },
      store: false,
    });

    const audioData = interaction.output_audio?.data;
    if (!audioData) {
      res.status(502).json({ error: 'Gemini TTS 未回傳音訊資料。', status: 502 });
      return;
    }

    const wavBuffer = Buffer.from(audioData, 'base64');
    setCachedTts(cacheKey, wavBuffer);
    res.setHeader('Content-Type', interaction.output_audio?.mime_type || 'audio/wav');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.status(200).send(wavBuffer);
  } catch (err) {
    const { status, message } = extractUpstreamError(err);
    res.status(status).json({ error: message, status });
  }
});

app.use(
  '/api',
  (
    err: { status?: number; statusCode?: number; message?: string },
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    const rawStatus = Number(err?.status ?? err?.statusCode ?? 400);
    const status = Number.isInteger(rawStatus) && rawStatus >= 400 && rawStatus <= 599 ? rawStatus : 400;
    const message =
      status === 413
        ? '音檔過大，請將錄音控制在 20 秒內。'
        : err?.message || '請求格式錯誤。';
    res.status(status).json({ error: message, status });
  }
);

async function start() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Survival Mandarin Plus server listening on http://0.0.0.0:${PORT}`);
  });
}

void start();
