import { useState } from 'react';
import { createPortal } from 'react-dom';
import { MapPin, Maximize2, Volume2, X } from 'lucide-react';
import type { ScenarioItem } from '../types/curriculum';

interface SurvivalCardViewProps {
  scenarios: ScenarioItem[];
  speakingKey: string | null;
  onSpeak: (key: string, text: string, audioUrl?: string) => void;
  onOpenCampusMap: () => void;
}

export function SurvivalCardView({
  scenarios,
  speakingKey,
  onSpeak,
  onOpenCampusMap,
}: SurvivalCardViewProps) {
  const [selected, setSelected] = useState<ScenarioItem | null>(null);

  return (
    <div className="px-4 pt-4 pb-20 space-y-4 animate-fade-in">
      <section className="rounded-2xl bg-[#0F5C5C] text-white p-4 flex items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold">繁泰雙語生存卡</h1>
          <p className="text-xs text-white/85 thai-text mt-0.5">
            การ์ดภาษาจีน-ไทย เปิดเต็มจอให้店員หรือคนขับดูได้แบบออฟไลน์
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCampusMap}
          className="h-10 px-2.5 rounded-xl bg-white/15 text-white text-xs font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
        >
          <MapPin className="w-3.5 h-3.5" />
          校園地圖
        </button>
      </section>

      <div className="space-y-2.5">
        {scenarios.map((s) => (
          <article key={s.id} className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#0F5C5C]">{s.scene}</div>
                <div className="text-[15px] font-bold text-[#1C1917] mt-1 zh-text">
                  {s.taiwan_spoken}
                </div>
                <div className="text-xs text-[#57534E] thai-text mt-1">{s.title_th}</div>
              </div>
              <div className="flex flex-col gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelected(s)}
                  className="h-10 px-3 rounded-xl bg-[#1C1917] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  出示
                </button>
                <button
                  type="button"
                  onClick={() => onSpeak(`card-${s.id}`, s.taiwan_spoken, s.audio_url)}
                  className="h-10 px-3 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] text-[#1C1917] text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  {speakingKey === `card-${s.id}` ? '播放' : '發音'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {selected &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="雙語生存卡全螢幕"
            className="fixed inset-0 z-50 bg-[#0B4747] text-white flex flex-col justify-between p-6"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#FEF08A]">{selected.scene}</span>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="關閉全螢幕卡片"
                className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="text-center space-y-4 my-auto">
              <div className="text-3xl sm:text-4xl font-extrabold leading-snug zh-text">
                {selected.taiwan_spoken}
              </div>
              <div className="text-base text-white/85 thai-text">{selected.title_th}</div>
            </div>
            <button
              type="button"
              onClick={() => onSpeak(`fs-${selected.id}`, selected.taiwan_spoken, selected.audio_url)}
              className="w-full h-14 rounded-2xl bg-white text-[#0B4747] text-base font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-5 h-5" />
              播放語音
            </button>
          </div>,
          document.body
        )}
    </div>
  );
}
