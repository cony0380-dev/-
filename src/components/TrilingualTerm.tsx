import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Languages, Maximize2, Volume2, X } from 'lucide-react';
import { CAMPUS_GLOSSARY, type GlossaryEntry } from '../data/campusGlossary';
import { segmentTextWithGlossary } from '../utils/glossaryEngine';

export interface TrilingualTermProps {
  entry: GlossaryEntry;
  label?: string;
  variant?: 'inline' | 'chip' | 'heading';
  onSelect: (entry: GlossaryEntry) => void;
}

/**
 * 可點擊的三語互動詞元件（Mobile-First）。
 * 預設帶有淡虛線底線或淺色邊框＋小翻譯圖示，點擊即開啟底部三語抽屜。
 */
export function TrilingualTerm({
  entry,
  label,
  variant = 'inline',
  onSelect,
}: TrilingualTermProps) {
  const display = label ?? entry.zh;

  if (variant === 'chip') {
    return (
      <button
        type="button"
        onClick={() => onSelect(entry)}
        className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg bg-[#FAF8F4] border border-dashed border-[#0F5C5C]/45 text-[12px] font-semibold text-[#1C1917] hover:bg-[#ECFDF5] hover:border-[#0F5C5C] active:scale-95 transition-colors cursor-pointer zh-text"
      >
        <span>{display}</span>
        <Languages className="w-3 h-3 text-[#0F5C5C]/75 shrink-0" aria-hidden="true" />
      </button>
    );
  }

  if (variant === 'heading') {
    return (
      <button
        type="button"
        onClick={() => onSelect(entry)}
        className="inline items-baseline text-left border-b border-dashed border-[#0F5C5C]/55 hover:border-[#0F5C5C] hover:text-[#0F5C5C] active:opacity-75 transition-colors cursor-pointer py-0.5 zh-text"
      >
        {display}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(entry)}
      className="inline-flex items-center gap-0.5 min-h-[26px] px-1 -mx-0.5 rounded bg-[#0F5C5C]/[0.04] border-b border-dashed border-[#0F5C5C]/55 text-[#1C1917] font-semibold hover:bg-[#0F5C5C]/10 active:bg-[#0F5C5C]/15 transition-colors cursor-pointer align-baseline zh-text"
    >
      <span>{display}</span>
      <Languages className="w-2.5 h-2.5 text-[#0F5C5C]/70 shrink-0" aria-hidden="true" />
    </button>
  );
}

export interface TrilingualTextProps {
  text: string;
  entries?: GlossaryEntry[];
  variant?: 'inline' | 'heading';
  onSelect: (entry: GlossaryEntry) => void;
}

/**
 * 自動依共用字典將中文段落中的專有名詞轉換為可點擊的 <TrilingualTerm />。
 */
export function TrilingualText({
  text,
  entries = CAMPUS_GLOSSARY,
  variant = 'inline',
  onSelect,
}: TrilingualTextProps) {
  const segments = segmentTextWithGlossary(text, entries);

  return (
    <>
      {segments.map((seg, idx) =>
        seg.type === 'term' ? (
          <TrilingualTerm
            key={`${seg.entry.key}-${idx}`}
            entry={seg.entry}
            label={seg.value}
            variant={variant}
            onSelect={onSelect}
          />
        ) : (
          <span key={`txt-${idx}`}>{seg.value}</span>
        )
      )}
    </>
  );
}

export interface TrilingualTermSheetProps {
  entry: GlossaryEntry | null;
  speakingKey: string | null;
  onClose: () => void;
  onSpeak: (key: string, text: string) => void;
}

/**
 * 手機優先底部滑出三語抽屜（含繁體中文大字、拼音、點擊發音、English、泰文與「秀給櫃檯看」全螢幕模式）。
 */
export function TrilingualTermSheet({
  entry,
  speakingKey,
  onClose,
  onSpeak,
}: TrilingualTermSheetProps) {
  const [counterMode, setCounterMode] = useState(false);

  useEffect(() => {
    setCounterMode(false);
  }, [entry?.key]);

  useEffect(() => {
    if (!entry) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (counterMode) setCounterMode(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [entry, counterMode, onClose]);

  if (!entry || typeof document === 'undefined') return null;

  const speakKey = `glossary-${entry.key}`;
  const isSpeaking = speakingKey === speakKey;

  if (counterMode) {
    return createPortal(
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`秀給櫃檯看：${entry.zh}`}
        className="fixed inset-0 z-[60] bg-[#0F5C5C] text-white flex flex-col justify-between p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-semibold text-white/80">
            秀給櫃檯人員看 · Show to Staff
          </div>
          <button
            type="button"
            onClick={() => setCounterMode(false)}
            aria-label="結束放大顯示"
            className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="text-center space-y-5 my-auto max-w-md mx-auto">
          <div className="text-4xl sm:text-5xl font-extrabold leading-tight tracking-tight zh-text">
            {entry.zh}
          </div>
          <div className="text-base font-mono text-white/85">{entry.pinyin}</div>
          <div className="h-px bg-white/20 w-24 mx-auto" />
          <div className="text-xl font-bold text-[#FEF3C7] leading-snug">{entry.en}</div>
          <div className="text-lg font-semibold text-white/95 thai-text leading-snug">
            {entry.th}
          </div>
          {entry.note_th && (
            <p className="text-xs text-white/80 thai-text bg-white/10 rounded-xl px-4 py-2.5">
              {entry.note_th}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-md w-full mx-auto">
          <button
            type="button"
            onClick={() => onSpeak(speakKey, entry.zh)}
            className="h-12 rounded-xl bg-white text-[#0F5C5C] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Volume2 className={`w-5 h-5 ${isSpeaking ? 'animate-pulse' : ''}`} />
            {isSpeaking ? '播放中…' : '播放中文發音'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-xl bg-white/15 border border-white/30 text-white text-sm font-bold cursor-pointer"
          >
            關閉
          </button>
        </div>
      </div>,
      document.body
    );
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`三語對照：${entry.zh}`}
      className="fixed inset-0 z-50 bg-black/50 flex justify-center items-end md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-t-[24px] md:rounded-[24px] px-5 pt-3 pb-6 space-y-4 shadow-xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle indicator for mobile bottom sheet feel */}
        <div className="w-10 h-1 rounded-full bg-[#D6D3D1] mx-auto" aria-hidden="true" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F5C5C] mb-1">
              <Languages className="w-3.5 h-3.5" aria-hidden="true" />
              三語對照 · Trilingual Glossary
            </div>
            <div className="text-2xl font-extrabold text-[#1C1917] leading-snug zh-text">
              {entry.zh}
            </div>
            <div className="text-xs font-mono text-[#78716C] mt-0.5">{entry.pinyin}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉三語抽屜"
            className="w-11 h-11 rounded-full bg-[#FAF8F4] border border-[#E4DFD4] flex items-center justify-center text-[#57534E] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSpeak(speakKey, entry.zh)}
          className="w-full h-11 rounded-xl bg-[#0F5C5C] hover:bg-[#0B4747] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <Volume2 className={`w-4 h-4 ${isSpeaking ? 'animate-pulse' : ''}`} />
          {isSpeaking ? '播放發音中…' : '點擊發音（台灣華語）'}
        </button>

        <div className="space-y-2.5">
          <div className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] px-3.5 py-2.5">
            <div className="text-[10px] font-bold tracking-wide uppercase text-[#78716C]">
              English 英文對照
            </div>
            <div className="text-sm font-bold text-[#1C1917] mt-0.5 leading-snug">
              {entry.en}
            </div>
          </div>

          <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-3.5 py-2.5">
            <div className="text-[10px] font-bold tracking-wide text-[#065F46]">
              ภาษาไทย 泰文對照
            </div>
            <div className="text-sm font-bold text-[#064E3B] thai-text mt-0.5 leading-snug">
              {entry.th}
            </div>
            {entry.note_th && (
              <p className="text-[11px] text-[#065F46]/90 thai-text mt-1.5 pt-1.5 border-t border-[#A7F3D0]/80 leading-relaxed">
                <strong className="font-bold">คำแนะนำ: </strong>
                {entry.note_th}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCounterMode(true)}
          className="w-full h-12 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shadow-xs"
        >
          <Maximize2 className="w-4 h-4" />
          秀給櫃檯看（大字放大）
        </button>
      </div>
    </div>,
    document.body
  );
}
