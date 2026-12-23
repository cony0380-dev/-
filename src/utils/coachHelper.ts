import type { CoachIssue, CoachResponse, MistakeType } from '../types/curriculum';

export const ALLOWED_AUDIO_MIME_TYPES = [
  'audio/webm',
  'audio/mp4',
  'audio/ogg',
  'audio/wav',
  'audio/mpeg',
  'audio/aac',
  'audio/flac',
] as const;

export type AllowedAudioMimeType = (typeof ALLOWED_AUDIO_MIME_TYPES)[number];

export interface NormalizedAudio {
  data: string;
  mimeType: AllowedAudioMimeType;
}

const MAX_BASE64_LENGTH = 10 * 1024 * 1024; // ~7.5MB raw audio
const VALID_MISTAKE_TYPES = new Set<MistakeType>([
  '倒裝',
  '禮貌詞',
  '捲舌音或 ü',
  '詞彙聽不懂',
]);

export function sanitizeAudioMimeType(rawMime?: string | null): AllowedAudioMimeType | null {
  if (!rawMime || typeof rawMime !== 'string') return null;
  const base = rawMime.split(';')[0]?.trim().toLowerCase() ?? '';
  if (!base) return null;

  const mapped =
    base === 'audio/x-m4a' || base === 'audio/m4a'
      ? 'audio/mp4'
      : base === 'audio/mp3'
      ? 'audio/mpeg'
      : base === 'audio/wave' || base === 'audio/x-wav'
      ? 'audio/wav'
      : base === 'video/webm'
      ? 'audio/webm'
      : base;

  return (ALLOWED_AUDIO_MIME_TYPES as readonly string[]).includes(mapped)
    ? (mapped as AllowedAudioMimeType)
    : null;
}

export function normalizeAudioInput(
  rawAudioBase64: unknown,
  rawMimeType: unknown
): { audio?: NormalizedAudio; error?: string } {
  if (rawAudioBase64 === undefined || rawAudioBase64 === null || rawAudioBase64 === '') {
    return {};
  }
  if (typeof rawAudioBase64 !== 'string') {
    return { error: 'audioBase64 必須為字串格式。' };
  }

  let data = rawAudioBase64.trim();
  let detectedMimeFromPrefix: string | null = null;

  const dataUrlMatch = /^data:([^;,]+)(?:;[^,]*)?;base64,(.*)$/is.exec(data);
  if (dataUrlMatch) {
    detectedMimeFromPrefix = dataUrlMatch[1];
    data = dataUrlMatch[2];
  } else {
    // Also strip a bare prefix if present without explicit mime
    data = data.replace(/^data:[^,]*;base64,/i, '');
  }

  data = data.replace(/\s+/g, '');
  if (!data) {
    return { error: '錄音資料是空的，請再錄一次。' };
  }
  if (data.length > MAX_BASE64_LENGTH) {
    return { error: '音檔過大，請將錄音控制在 20 秒內。' };
  }
  if (!/^[A-Za-z0-9+/=_-]+$/.test(data)) {
    return { error: 'audioBase64 格式不合法。' };
  }

  const mimeType =
    sanitizeAudioMimeType(typeof rawMimeType === 'string' ? rawMimeType : null) ??
    sanitizeAudioMimeType(detectedMimeFromPrefix) ??
    'audio/webm';

  return { audio: { data, mimeType } };
}

export const COACH_SYSTEM_INSTRUCTION = `你是《生存華語 Plus》的台灣華語情境對話與糾音教練，專門協助來台就讀中原大學新型專班的泰國大學生（程度 A2–B1，目標 TOCFL A2）。
請根據學生的語音（或文字回答）以及當前情境參考句進行分析：
1. 以台灣本地店員／路人／室友的自然口氣延續對話（roleplay_reply_zh），不要講成教科書腔，也不要過長（1–2 句）。
2. 給予交通燈評分（traffic_light）：
   - "green"：發音與語意清楚、禮貌自然，台灣人完全聽得懂
   - "yellow"：意思大致清楚，但缺少禮貌破冰詞、語序略怪或有小發音誤差
   - "red"：聽不清楚、語意明顯偏離情境或有重大誤解
3. 用親切簡潔的泰文給予鼓勵與修正說明（feedback_th）。
4. 列出偵測到的具體問題（detected_issues，可為空陣列）。category 只能是：「倒裝」、「禮貌詞」、「捲舌音或 ü」、「詞彙聽不懂」。
5. 提供一則針對台灣發音（捲舌音 zh/ch/sh/r、ü、三聲連讀、輕聲或語氣詞）的具體小提示（pronunciation_tip，可用繁中搭配少量泰文說明）。
6. 嚴格只回傳符合 JSON Schema 的 JSON 物件。`;

export const COACH_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    roleplay_reply_zh: {
      type: 'string',
      description: 'AI 延續情境的自然台灣口語回覆（1-2 句繁體中文）',
    },
    traffic_light: {
      type: 'string',
      enum: ['green', 'yellow', 'red'],
      description: '語意與發音清晰度紅黃綠燈評級',
    },
    feedback_th: {
      type: 'string',
      description: '簡潔友善的泰文鼓勵與修正說明',
    },
    detected_issues: {
      type: 'array',
      description: '偵測到的口語或發音問題列表（無問題則回傳空陣列）',
      items: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            enum: ['倒裝', '禮貌詞', '捲舌音或 ü', '詞彙聽不懂'],
          },
          excerpt: { type: 'string', description: '學生說到或遺漏的關鍵片段' },
          suggestion_zh: { type: 'string', description: '建議改說的台灣日常中文' },
          explanation_th: { type: 'string', description: '簡短泰文解釋原因' },
        },
        required: ['category', 'excerpt', 'suggestion_zh', 'explanation_th'],
      },
    },
    pronunciation_tip: {
      type: 'string',
      description: '具體的發音或語調練習建議（捲舌音、ü、聲調、語氣）',
    },
  },
  required: [
    'roleplay_reply_zh',
    'traffic_light',
    'feedback_th',
    'detected_issues',
    'pronunciation_tip',
  ],
} as const;

export function buildCoachPromptText(input: {
  scene?: string;
  taiwanSpoken?: string;
  standardText?: string;
  studentText?: string;
  hasAudio: boolean;
}): string {
  const lines = [
    `情境主題：${(input.scene || '台灣日常生存對話').slice(0, 120)}`,
    `課本標準句：${(input.standardText || '未提供').slice(0, 200)}`,
    `台灣日常參考句：${(input.taiwanSpoken || '未提供').slice(0, 200)}`,
  ];
  if (input.hasAudio) {
    lines.push('學生回答形式：附上一段學生實際錄製的語音，請直接聽音辨識內容並評斷發音與禮貌度。');
  }
  if (input.studentText && input.studentText.trim()) {
    lines.push(`學生補充文字：${input.studentText.trim().slice(0, 300)}`);
  }
  lines.push('請依照 JSON Schema 輸出評斷結果。');
  return lines.join('\n');
}

export function parseCoachResponse(rawText: string | undefined): CoachResponse {
  const cleaned = (rawText ?? '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (!cleaned) {
    throw new Error('Gemini 回傳空白內容，請再試一次。');
  }

  const parsed = JSON.parse(cleaned) as Partial<CoachResponse>;
  const trafficLight =
    parsed.traffic_light === 'green' ||
    parsed.traffic_light === 'yellow' ||
    parsed.traffic_light === 'red'
      ? parsed.traffic_light
      : 'yellow';

  const rawIssues: unknown[] = Array.isArray(parsed.detected_issues)
    ? parsed.detected_issues
    : [];
  const detectedIssues: CoachIssue[] = rawIssues
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => {
      const rawCategory = String(item.category ?? '');
      const category: MistakeType = VALID_MISTAKE_TYPES.has(rawCategory as MistakeType)
        ? (rawCategory as MistakeType)
        : '詞彙聽不懂';
      return {
        category,
        excerpt: String(item.excerpt ?? '').slice(0, 120),
        suggestion_zh: String(item.suggestion_zh ?? '').slice(0, 200),
        explanation_th: String(item.explanation_th ?? '').slice(0, 300),
      };
    });

  const roleplayReply =
    typeof parsed.roleplay_reply_zh === 'string' && parsed.roleplay_reply_zh.trim()
      ? parsed.roleplay_reply_zh.trim()
      : '不好意思，可以再說一次嗎？';

  const feedbackTh =
    typeof parsed.feedback_th === 'string' && parsed.feedback_th.trim()
      ? parsed.feedback_th.trim()
      : 'ลองพูดซ้ำช้า ๆ อีกครั้งนะครับ';

  const pronunciationTip =
    typeof parsed.pronunciation_tip === 'string' && parsed.pronunciation_tip.trim()
      ? parsed.pronunciation_tip.trim()
      : '放慢語速、注意「不好意思」等禮貌破冰詞的連音與語氣。';

  return {
    roleplay_reply_zh: roleplayReply,
    traffic_light: trafficLight,
    feedback_th: feedbackTh,
    detected_issues: detectedIssues,
    pronunciation_tip: pronunciationTip,
    corrected_sentence: detectedIssues[0]?.suggestion_zh || roleplayReply,
    summary_zh: roleplayReply,
    summary_th: feedbackTh,
  };
}

export function extractUpstreamError(err: unknown): { status: number; message: string } {
  const fallback = { status: 502, message: '呼叫 Gemini API 失敗，請稍後再試。' };
  if (!err || typeof err !== 'object') {
    return typeof err === 'string' && err.trim()
      ? { status: 502, message: err.trim().slice(0, 400) }
      : fallback;
  }

  const record = err as {
    status?: unknown;
    statusCode?: unknown;
    code?: unknown;
    message?: unknown;
    error?: { code?: unknown; status?: unknown; message?: unknown };
  };

  let status = 502;
  const candidateStatus = Number(
    record.status ?? record.statusCode ?? record.error?.code ?? record.code
  );
  if (Number.isInteger(candidateStatus) && candidateStatus >= 400 && candidateStatus <= 599) {
    status = candidateStatus;
  } else if (typeof record.message === 'string') {
    const m = /\b(4\d{2}|5\d{2})\b/.exec(record.message);
    if (m) status = Number(m[1]);
  }

  const rawMsg =
    (typeof record.error?.message === 'string' && record.error.message) ||
    (typeof record.message === 'string' && record.message) ||
    fallback.message;

  // Never leak any key-like substring back to clients
  const safeMsg = rawMsg.replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED]').slice(0, 500);
  return { status, message: safeMsg };
}
