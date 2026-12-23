import type { GlossaryEntry } from '../data/campusGlossary';

export type GlossarySegment =
  | { type: 'text'; value: string }
  | { type: 'term'; value: string; entry: GlossaryEntry };

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 將一段中文文字依照詞彙字典做「最長優先」切分，
 * 讓所有校園處室、樓名、時間與辦事名詞都能自動變成可點擊的三語詞彙。
 */
export function segmentTextWithGlossary(
  text: string,
  entries: GlossaryEntry[]
): GlossarySegment[] {
  if (!text) return [];
  const validEntries = entries.filter((e) => e.key.trim().length > 0);
  if (validEntries.length === 0) return [{ type: 'text', value: text }];

  const byKey = new Map<string, GlossaryEntry>();
  for (const e of validEntries) byKey.set(e.key, e);

  const sortedKeys = Array.from(byKey.keys()).sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(${sortedKeys.map(escapeRegExp).join('|')})`, 'g');

  const segments: GlossarySegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const matchedKey = match[0];
    const entry = byKey.get(matchedKey);
    if (entry) {
      segments.push({ type: 'term', value: matchedKey, entry });
    } else {
      segments.push({ type: 'text', value: matchedKey });
    }
    lastIndex = match.index + matchedKey.length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }
  return segments;
}

export function findGlossaryEntry(
  keyOrText: string,
  entries: GlossaryEntry[]
): GlossaryEntry | undefined {
  const trimmed = keyOrText.trim();
  if (!trimmed) return undefined;
  return (
    entries.find((e) => e.key === trimmed || e.zh === trimmed) ??
    entries.find((e) => trimmed.includes(e.key))
  );
}

/**
 * 依據單行中文文字抽出不重複的英文與泰文副標，
 * 供處室卡片「中 / EN / ไทย」一鍵展開使用。
 */
export function buildInlineTranslations(
  text: string,
  entries: GlossaryEntry[]
): { en: string; th: string } {
  const segments = segmentTextWithGlossary(text, entries);
  const seen = new Set<string>();
  const enParts: string[] = [];
  const thParts: string[] = [];

  for (const seg of segments) {
    if (seg.type !== 'term' || seen.has(seg.entry.key)) continue;
    seen.add(seg.entry.key);
    enParts.push(seg.entry.en);
    thParts.push(seg.entry.th);
  }

  return {
    en: enParts.join(' · '),
    th: thParts.join(' · '),
  };
}
