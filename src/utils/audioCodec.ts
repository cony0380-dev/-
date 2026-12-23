export const SUPPORTED_RECORDER_MIMES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
] as const;

export const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/ogg',
  'audio/wav',
  'audio/mpeg',
  'audio/aac',
]);

// ~3.7MB raw binary ≈ 5MB base64 string (safe inside Cloudflare Worker memory limits)
export const MAX_AUDIO_BASE64_LENGTH = 5_000_000;

export function pickSupportedAudioMimeType(
  isTypeSupported?: (mime: string) => boolean
): string {
  const checker =
    isTypeSupported ??
    (typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.isTypeSupported === 'function'
      ? (mime: string) => MediaRecorder.isTypeSupported(mime)
      : null);

  if (!checker) return '';
  for (const candidate of SUPPORTED_RECORDER_MIMES) {
    try {
      if (checker(candidate)) return candidate;
    } catch {
      // Ignore browser quirks when probing unsupported mime strings
    }
  }
  return '';
}

export function normalizeAudioMimeType(rawMime: string): string {
  const base = rawMime.split(';')[0]?.trim().toLowerCase() ?? '';
  if (base === 'audio/x-m4a' || base === 'audio/m4a' || base === 'video/mp4') {
    return 'audio/mp4';
  }
  if (base === 'video/webm') {
    return 'audio/webm';
  }
  return base || 'audio/webm';
}

export function extractBase64Payload(dataUrlOrBase64: string): string {
  const trimmed = dataUrlOrBase64.trim();
  const marker = ';base64,';
  const idx = trimmed.indexOf(marker);
  if (trimmed.startsWith('data:') && idx !== -1) {
    return trimmed.slice(idx + marker.length).replace(/\s+/g, '');
  }
  return trimmed.replace(/\s+/g, '');
}

export function isAllowedAudioMime(mime: string): boolean {
  return ALLOWED_AUDIO_MIMES.has(normalizeAudioMimeType(mime));
}

export function validateAudioPayload(
  rawMime: string,
  rawData: string
):
  | { ok: true; mimeType: string; audioBase64: string }
  | { ok: false; code: string; message: string } {
  const mimeType = normalizeAudioMimeType(rawMime);
  if (!ALLOWED_AUDIO_MIMES.has(mimeType)) {
    return {
      ok: false,
      code: 'UNSUPPORTED_AUDIO_MIME',
      message: `不支援的音訊格式：${rawMime || '(空值)'}（支援 audio/webm、audio/mp4）。`,
    };
  }
  const audioBase64 = extractBase64Payload(rawData);
  if (!audioBase64) {
    return {
      ok: false,
      code: 'EMPTY_AUDIO',
      message: '未偵測到有效的錄音內容（音檔為空）。請再錄一次！',
    };
  }
  if (audioBase64.length > MAX_AUDIO_BASE64_LENGTH) {
    return {
      ok: false,
      code: 'AUDIO_TOO_LARGE',
      message: '錄音檔案過大（上限約 3.5 MB），請縮短錄音至 20 秒內。',
    };
  }
  if (!/^[A-Za-z0-9+/=]+$/.test(audioBase64)) {
    return {
      ok: false,
      code: 'INVALID_BASE64',
      message: '音訊 Base64 編碼格式無效。',
    };
  }
  return { ok: true, mimeType, audioBase64 };
}

export function mapMicrophoneError(
  err: unknown,
  options?: { policyBlocked?: boolean; inIframe?: boolean }
): { zh: string; th: string; detail?: string; suggestNewTab?: boolean } {
  const name =
    err && typeof err === 'object' && 'name' in err
      ? String((err as { name?: unknown }).name ?? '').trim()
      : '';
  const message =
    err && typeof err === 'object' && 'message' in err
      ? String((err as { message?: unknown }).message ?? '').trim()
      : typeof err === 'string'
      ? err.trim()
      : '';
  const lowerMsg = message.toLowerCase();
  const detail = [name, message].filter(Boolean).join(': ') || undefined;

  if (
    options?.policyBlocked ||
    lowerMsg.includes('permissions policy') ||
    lowerMsg.includes('feature policy') ||
    lowerMsg.includes('not allowed in this document') ||
    name === 'SecurityError'
  ) {
    return {
      zh: '預覽視窗外框（iframe）擋下了麥克風權限。即使你的瀏覽器已開啟麥克風，內嵌視窗仍可能無法存取；請點下方「在新分頁開啟」再按一次錄音。',
      th: 'หน้าต่างตัวอย่าง (iframe) บล็อกการใช้ไมโครโฟน แม้เปิดสิทธิ์ในเบราว์เซอร์แล้ว กรุณาเปิดในแท็บใหม่แล้วลองอีกครั้ง',
      detail,
      suggestNewTab: true,
    };
  }

  if (lowerMsg.includes('by system') || lowerMsg.includes('system denied')) {
    return {
      zh: '作業系統（Windows / macOS）目前擋住了瀏覽器的麥克風權限，請到系統「隱私權 → 麥克風」開啟瀏覽器權限。',
      th: 'ระบบปฏิบัติการบล็อกไมโครโฟนของเบราว์เซอร์ กรุณาเปิดสิทธิ์ในการตั้งค่าระบบ',
      detail,
    };
  }

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return {
      zh: options?.inIframe
        ? '瀏覽器拒絕了此內嵌預覽網址的麥克風權限。你可能只開啟了主網站的權限，但尚未允許預覽視窗的獨立網域；請點下方「在新分頁開啟」直接授權。'
        : '無法使用麥克風：你尚未允許麥克風權限，請在瀏覽器設定中開啟權限後再試一次。',
      th: 'ยังไม่ได้รับอนุญาตให้ใช้ไมโครโฟนสำหรับหน้านี้ กรุณาเปิดสิทธิ์หรือเปิดในแท็บใหม่แล้วลองอีกครั้ง',
      detail,
      suggestNewTab: Boolean(options?.inIframe),
    };
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return {
      zh: '找不到麥克風裝置，請確認耳機或麥克風已正確連接，或改用文字輸入。',
      th: 'ไม่พบไมโครโฟน กรุณาตรวจสอบอุปกรณ์หรือพิมพ์ข้อความแทน',
      detail,
    };
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return {
      zh: '麥克風目前正被其他 App 佔用，請關閉後重試。',
      th: 'ไมโครโฟนถูกใช้งานโดยแอปอื่นอยู่ กรุณาปิดแล้วลองใหม่',
      detail,
    };
  }
  return {
    zh: '錄音啟動失敗：請確認裝置支援錄音並使用 HTTPS 安全連線（或改用文字造句練習）。',
    th: 'ไม่สามารถเริ่มอัดเสียงได้ กรุณาตรวจสอบเบราว์เซอร์หรือใช้การพิมพ์ประโยคแทน',
    detail,
    suggestNewTab: Boolean(options?.inIframe),
  };
}
