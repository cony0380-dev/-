import type { Env, UserSettingsRow } from './types';
import {
  buildCoachPromptText,
  COACH_RESPONSE_SCHEMA,
  COACH_SYSTEM_INSTRUCTION,
  extractUpstreamError,
  normalizeAudioInput,
  parseCoachResponse,
} from '../utils/coachHelper';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function requireUserId(request: Request): string | null {
  const raw = request.headers.get('X-User-Id')?.trim() ?? '';
  return UUID_RE.test(raw) ? raw : null;
}

function safeJsonParse<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function sanitizeStringArray(input: unknown, maxLen = 80): string[] {
  if (!Array.isArray(input)) return [];
  return Array.from(
    new Set(
      input
        .filter((v): v is string => typeof v === 'string')
        .map((v) => v.trim().slice(0, 64))
        .filter(Boolean)
    )
  ).slice(0, maxLen);
}

function sanitizeMoodLogs(input: unknown): Array<{ date: string; score: 1 | 2 | 3 | 4 | 5 }> {
  if (!Array.isArray(input)) return [];
  const valid: Array<{ date: string; score: 1 | 2 | 3 | 4 | 5 }> = [];
  for (const entry of input) {
    if (!entry || typeof entry !== 'object') continue;
    const rec = entry as { date?: unknown; score?: unknown };
    if (typeof rec.date !== 'string' || !DATE_RE.test(rec.date)) continue;
    const score = Number(rec.score);
    if (!Number.isInteger(score) || score < 1 || score > 5) continue;
    valid.push({ date: rec.date, score: score as 1 | 2 | 3 | 4 | 5 });
  }
  return valid.slice(-60);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    try {
      if (url.pathname === '/api/scenarios' && request.method === 'GET') {
        const { results } = await env.DB.prepare(
          'SELECT * FROM scenarios ORDER BY sort_order ASC, id ASC'
        ).all<Record<string, unknown>>();

        const scenarios = results.map((row) => ({
          id: row.id,
          stage: row.stage,
          scene: row.scene,
          title_th: row.title_th,
          lesson: row.lesson,
          standard_text: row.standard_text,
          taiwan_spoken: row.taiwan_spoken,
          chunks: safeJsonParse(String(row.chunks_json ?? '[]'), []),
          quiz_distractors_th: safeJsonParse(String(row.quiz_distractors_th_json ?? '[]'), []),
          tocfl_a2_tags: safeJsonParse(String(row.tocfl_a2_tags_json ?? '[]'), []),
          grammar_note_th: row.grammar_note_th ?? undefined,
          teochew_note: row.teochew_note ?? undefined,
          audio_url: row.audio_url ?? undefined,
        }));
        return json({ scenarios });
      }

      if (url.pathname === '/api/progress' && request.method === 'GET') {
        const userId = requireUserId(request);
        if (!userId) return json({ error: 'Invalid X-User-Id' }, 400);
        const { results } = await env.DB.prepare(
          'SELECT * FROM progress WHERE user_id = ?'
        )
          .bind(userId)
          .all<Record<string, unknown>>();

        const progress: Record<string, unknown> = {};
        for (const r of results) {
          progress[String(r.scenario_id)] = {
            practiced: Boolean(r.practiced),
            mastered: Boolean(r.mastered),
            quizAttempts: Number(r.quiz_attempts ?? 0),
            quizCorrect: Number(r.quiz_correct ?? 0),
            steps: safeJsonParse(String(r.steps_json ?? '{}'), {}),
          };
        }
        return json({ progress });
      }

      if (url.pathname === '/api/progress' && request.method === 'PUT') {
        const userId = requireUserId(request);
        if (!userId) return json({ error: 'Invalid X-User-Id' }, 400);
        const body = (await request.json()) as Record<string, unknown>;
        const scenarioId = typeof body.scenario_id === 'string' ? body.scenario_id.slice(0, 80) : '';
        if (!scenarioId) return json({ error: 'Missing scenario_id' }, 400);

        await env.DB.prepare(
          `INSERT INTO progress (user_id, scenario_id, practiced, mastered, quiz_attempts, quiz_correct, steps_json, slot_selections_json, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
           ON CONFLICT(user_id, scenario_id) DO UPDATE SET
             practiced = excluded.practiced,
             mastered = excluded.mastered,
             quiz_attempts = excluded.quiz_attempts,
             quiz_correct = excluded.quiz_correct,
             steps_json = excluded.steps_json,
             slot_selections_json = excluded.slot_selections_json,
             updated_at = datetime('now')`
        )
          .bind(
            userId,
            scenarioId,
            body.practiced ? 1 : 0,
            body.mastered ? 1 : 0,
            Math.max(0, Number(body.quizAttempts ?? 0)),
            Math.max(0, Number(body.quizCorrect ?? 0)),
            JSON.stringify(body.steps ?? {}),
            JSON.stringify(body.slot_selections ?? {})
          )
          .run();
        return json({ ok: true });
      }

      if (url.pathname === '/api/settings' && request.method === 'GET') {
        const userId = requireUserId(request);
        if (!userId) return json({ error: 'Invalid X-User-Id' }, 400);

        const row = await env.DB.prepare(
          'SELECT * FROM user_settings WHERE user_id = ?'
        )
          .bind(userId)
          .first<UserSettingsRow>();

        if (!row) return json({ settings: null });
        return json({
          settings: {
            entry_date: row.entry_date,
            dorm_address: row.dorm_address,
            checklist_done_ids: safeJsonParse<string[]>(row.checklist_done_ids_json, []),
            icebreaker_done_ids: safeJsonParse<string[]>(row.icebreaker_done_ids_json, []),
            packing_done_ids: safeJsonParse<string[]>(row.packing_done_ids_json, []),
            mood_logs: safeJsonParse<Array<{ date: string; score: number }>>(row.mood_logs_json, []),
          },
        });
      }

      if (url.pathname === '/api/settings' && request.method === 'PUT') {
        const userId = requireUserId(request);
        if (!userId) return json({ error: 'Invalid X-User-Id' }, 400);
        const body = (await request.json()) as Record<string, unknown>;
        const entryDate =
          typeof body.entry_date === 'string' && (body.entry_date === '' || DATE_RE.test(body.entry_date))
            ? body.entry_date
            : '';
        const dormAddress =
          typeof body.dorm_address === 'string'
            ? body.dorm_address.trim().slice(0, 160)
            : '桃園市中壢區中北路200號（中原大學）';

        await env.DB.prepare(
          `INSERT INTO user_settings (
             user_id, entry_date, dorm_address,
             checklist_done_ids_json, icebreaker_done_ids_json, packing_done_ids_json, mood_logs_json, updated_at
           )
           VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
           ON CONFLICT(user_id) DO UPDATE SET
             entry_date = excluded.entry_date,
             dorm_address = excluded.dorm_address,
             checklist_done_ids_json = excluded.checklist_done_ids_json,
             icebreaker_done_ids_json = excluded.icebreaker_done_ids_json,
             packing_done_ids_json = excluded.packing_done_ids_json,
             mood_logs_json = excluded.mood_logs_json,
             updated_at = datetime('now')`
        )
          .bind(
            userId,
            entryDate,
            dormAddress,
            JSON.stringify(sanitizeStringArray(body.checklist_done_ids)),
            JSON.stringify(sanitizeStringArray(body.icebreaker_done_ids)),
            JSON.stringify(sanitizeStringArray(body.packing_done_ids)),
            JSON.stringify(sanitizeMoodLogs(body.mood_logs))
          )
          .run();
        return json({ ok: true });
      }

      if (url.pathname === '/api/coach' && request.method === 'POST') {
        const body = (await request.json()) as {
          audioBase64?: unknown;
          mimeType?: unknown;
          studentText?: unknown;
          scene?: unknown;
          taiwanSpoken?: unknown;
          standardText?: unknown;
        };

        const { audio, error: audioError } = normalizeAudioInput(body.audioBase64, body.mimeType);
        if (audioError) {
          return json({ error: audioError, status: 400 }, 400);
        }

        const studentText =
          typeof body.studentText === 'string' ? body.studentText.trim().slice(0, 300) : '';
        if (!audio && !studentText) {
          return json({ error: '請先錄製語音或輸入中文句子再送出。', status: 400 }, 400);
        }

        if (!env.GEMINI_API_KEY) {
          return json(
            {
              error: 'Cloudflare Worker 尚未設定 GEMINI_API_KEY Secret。',
              status: 503,
            },
            503
          );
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
              { type: 'audio', mime_type: audio.mimeType, data: audio.data },
              { type: 'text', text: promptText },
            ]
          : [{ type: 'text', text: promptText }];

        const aiRes = await fetch(
          'https://generativelanguage.googleapis.com/v1beta/interactions',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': env.GEMINI_API_KEY,
              'User-Agent': 'aistudio-build',
            },
            body: JSON.stringify({
              model: 'gemini-helium',
              input: inputBlocks,
              system_instruction: COACH_SYSTEM_INSTRUCTION,
              store: false,
              response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema: COACH_RESPONSE_SCHEMA,
              },
            }),
          }
        );

        const rawBody = await aiRes.text();
        if (!aiRes.ok) {
          const parsedErr = extractUpstreamError({
            status: aiRes.status,
            message: rawBody || `Gemini API 錯誤（HTTP ${aiRes.status}）`,
          });
          return json({ error: parsedErr.message, status: parsedErr.status }, parsedErr.status);
        }

        const aiJson = safeJsonParse<{
          output_text?: string;
          outputs?: Array<{ type?: string; text?: string }>;
        }>(rawBody, {});
        const outputText =
          typeof aiJson.output_text === 'string' && aiJson.output_text.trim()
            ? aiJson.output_text
            : aiJson.outputs
                ?.filter((o) => o && typeof o.text === 'string')
                .map((o) => o.text)
                .join('\n');
        try {
          const feedback = parseCoachResponse(outputText);
          return json(feedback, 200);
        } catch (err) {
          const parsedErr = extractUpstreamError(err);
          return json({ error: parsedErr.message, status: parsedErr.status }, parsedErr.status);
        }
      }

      if (url.pathname === '/api/tts' && request.method === 'POST') {
        const body = (await request.json()) as { text?: unknown; voice?: unknown };
        const text = typeof body.text === 'string' ? body.text.trim().slice(0, 300) : '';
        if (!text) return json({ error: '請提供要朗讀的文字內容。', status: 400 }, 400);

        const allowedVoices = new Set(['Kore', 'Zephyr', 'Puck', 'Charon', 'Fenrir']);
        const rawVoice = typeof body.voice === 'string' ? body.voice.trim() : '';
        const voice = allowedVoices.has(rawVoice) ? rawVoice : 'Kore';

        if (!env.GEMINI_API_KEY) {
          return json(
            { error: 'Cloudflare Worker 尚未設定 GEMINI_API_KEY Secret。', status: 503 },
            503
          );
        }

        const aiRes = await fetch(
          'https://generativelanguage.googleapis.com/v1beta/interactions',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': env.GEMINI_API_KEY,
              'User-Agent': 'aistudio-build',
            },
            body: JSON.stringify({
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
                speech_config: [{ language: 'zh-TW', voice }],
              },
              store: false,
            }),
          }
        );

        const rawBody = await aiRes.text();
        if (!aiRes.ok) {
          const parsedErr = extractUpstreamError({
            status: aiRes.status,
            message: rawBody || `Gemini TTS 錯誤（HTTP ${aiRes.status}）`,
          });
          return json({ error: parsedErr.message, status: parsedErr.status }, parsedErr.status);
        }

        const aiJson = safeJsonParse<{
          output_audio?: { data?: string; mime_type?: string };
          outputs?: Array<{ type?: string; data?: string; mime_type?: string }>;
        }>(rawBody, {});
        const audioBlock =
          aiJson.output_audio?.data
            ? aiJson.output_audio
            : aiJson.outputs?.find((o) => o?.type === 'audio' && typeof o.data === 'string');
        if (!audioBlock?.data) {
          return json({ error: 'Gemini TTS 未回傳音訊資料。', status: 502 }, 502);
        }

        const binaryStr = atob(audioBlock.data);
        const bytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i += 1) {
          bytes[i] = binaryStr.charCodeAt(i);
        }
        return new Response(bytes, {
          status: 200,
          headers: {
            'Content-Type': audioBlock.mime_type || 'audio/wav',
            'Cache-Control': 'public, max-age=86400',
          },
        });
      }

      if (url.pathname.startsWith('/api/')) {
        return json({ error: 'Not found' }, 404);
      }

      return env.ASSETS.fetch(request);
    } catch {
      return json({ error: 'Internal server error' }, 500);
    }
  },
};
