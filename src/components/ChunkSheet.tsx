import { createPortal } from 'react-dom';
import { Bookmark, Check, Repeat2, Volume2, X } from 'lucide-react';
import type { SlotOption } from '../types/curriculum';
import type { ResolvedChunk } from '../utils/sentenceEngine';

interface ChunkSheetProps {
  chunk: ResolvedChunk | null;
  scenarioId: string;
  isSaved: boolean;
  speakingKey: string | null;
  onClose: () => void;
  onSpeak: (key: string, text: string, audioUrl?: string) => void;
  onSelectSlotOption: (chunkId: string, option: SlotOption) => void;
  onToggleSaveChunk: (chunk: ResolvedChunk) => void;
}

export function ChunkSheet({
  chunk,
  isSaved,
  speakingKey,
  onClose,
  onSpeak,
  onSelectSlotOption,
  onToggleSaveChunk,
}: ChunkSheetProps) {
  if (!chunk || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`詞塊詳情：${chunk.displayText}`}
      className="fixed inset-0 z-50 bg-black/50 flex justify-center items-end md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-t-[24px] md:rounded-[24px] p-5 space-y-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xl font-extrabold text-[#1C1917] zh-text">{chunk.displayText}</div>
            <div className="text-xs font-mono text-[#78716C] mt-0.5">{chunk.displayPinyin}</div>
            <div className="text-sm text-[#44403C] thai-text mt-1">{chunk.displayThai}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉詞塊面板"
            className="w-10 h-10 rounded-full bg-[#FAF8F4] flex items-center justify-center text-[#57534E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSpeak(`sheet-${chunk.id}`, chunk.displayText, chunk.displayAudioUrl)}
            className="h-11 rounded-xl bg-[#0F5C5C] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            {speakingKey === `sheet-${chunk.id}` ? '播放中…' : '點擊發音'}
          </button>
          <button
            type="button"
            onClick={() => onToggleSaveChunk(chunk)}
            className={`h-11 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
              isSaved
                ? 'bg-[#FFF7ED] border-[#C2410C] text-[#C2410C]'
                : 'bg-[#FAF8F4] border-[#E4DFD4] text-[#1C1917]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#C2410C]' : ''}`} />
            {isSaved ? '已收藏詞塊' : '收藏詞塊'}
          </button>
        </div>

        {chunk.is_slot && chunk.slot_options && chunk.slot_options.length > 0 && (
          <div className="space-y-2 pt-1">
            <div className="text-xs font-bold text-[#C2410C] flex items-center gap-1">
              <Repeat2 className="w-3.5 h-3.5" />
              活頁槽換詞（點選即時替換整句）
            </div>
            <div className="space-y-1.5">
              {chunk.slot_options.map((opt) => {
                const active = opt.label === chunk.displayText;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      onSelectSlotOption(chunk.id, opt);
                      onClose();
                    }}
                    className={`w-full min-h-[48px] px-3.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-[#0F5C5C]/8 border-[#0F5C5C] text-[#0F5C5C]'
                        : 'bg-[#FAF8F4] border-[#E4DFD4] text-[#1C1917] hover:bg-[#F1ECE2]'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold zh-text">{opt.label}</div>
                      <div className="text-[11px] text-[#57534E] thai-text">
                        {opt.thai} · {opt.pinyin}
                      </div>
                    </div>
                    {active && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
