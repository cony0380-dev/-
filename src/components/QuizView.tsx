import { useMemo, useState } from 'react';
import { CheckCircle2, Headphones, Volume2, XCircle } from 'lucide-react';
import type { MistakeItem, ScenarioItem, SpeechSpeed } from '../types/curriculum';
import { buildQuizOptions } from '../utils/quizEngine';
import { playFeedbackTone } from '../services/audioService';

interface QuizViewProps {
  scenarios: ScenarioItem[];
  mistakes: MistakeItem[];
  initialMistakeOnly: boolean;
  speed: SpeechSpeed;
  speakingKey: string | null;
  onSpeak: (key: string, text: string, audioUrl?: string) => void;
  onToggleSpeed: () => void;
  onRecordResult: (scenarioId: string, isCorrect: boolean) => void;
  onOpenScenarioStudy: (scenarioId: string) => void;
}

export function QuizView({
  scenarios,
  mistakes,
  initialMistakeOnly,
  speed,
  speakingKey,
  onSpeak,
  onToggleSpeed,
  onRecordResult,
  onOpenScenarioStudy,
}: QuizViewProps) {
  const pool = useMemo(() => {
    if (!initialMistakeOnly || mistakes.length === 0) return scenarios;
    const ids = new Set(mistakes.map((m) => m.scenario_id));
    const filtered = scenarios.filter((s) => ids.has(s.id));
    return filtered.length > 0 ? filtered : scenarios;
  }, [scenarios, mistakes, initialMistakeOnly]);

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const current = pool[index % pool.length];
  const options = useMemo(() => buildQuizOptions(current, index), [current, index]);

  return (
    <div className="px-4 pt-4 pb-20 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-[#1C1917] flex items-center gap-1.5">
            <Headphones className="w-5 h-5 text-[#0F5C5C]" />
            盲聽與褪色測驗
          </h1>
          <p className="text-xs text-[#57534E] thai-text">
            {initialMistakeOnly ? 'โหมดทบทวนข้อที่เคยตอบผิด' : 'ฟังเสียงภาษาจีนแล้วเลือกความหมายที่ถูกต้อง'}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleSpeed}
          className="h-9 px-2.5 rounded-lg bg-white border border-[#E4DFD4] text-xs font-bold text-[#0F5C5C] tabular-nums cursor-pointer"
        >
          {speed}x
        </button>
      </div>

      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-4">
        <div className="flex items-center justify-between text-xs text-[#78716C] tabular-nums">
          <span>第 {(index % pool.length) + 1} / {pool.length} 題</span>
          <span>{current.lesson}</span>
        </div>

        <button
          type="button"
          onClick={() => onSpeak(`quiz-${current.id}`, current.taiwan_spoken, current.audio_url)}
          className="w-full h-16 rounded-2xl bg-[#0F5C5C] hover:bg-[#0B4747] text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <Volume2 className="w-6 h-6" />
          {speakingKey === `quiz-${current.id}` ? '播放中…' : '點此播放題目語音'}
        </button>

        {picked && (
          <div className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] p-3 text-center">
            <div className="text-sm font-bold text-[#1C1917] zh-text">{current.taiwan_spoken}</div>
            <div className="text-xs text-[#57534E] thai-text mt-1">{current.title_th}</div>
          </div>
        )}

        <div className="space-y-2">
          {options.map((opt) => {
            const chosen = picked === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (picked) return;
                  setPicked(opt.id);
                  playFeedbackTone(opt.isCorrect ? 'correct' : 'wrong');
                  onRecordResult(current.id, opt.isCorrect);
                }}
                className={`w-full min-h-[50px] px-3.5 py-2.5 rounded-xl border text-left text-xs thai-text flex items-center justify-between gap-2 cursor-pointer ${
                  picked
                    ? opt.isCorrect
                      ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46] font-semibold'
                      : chosen
                      ? 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]'
                      : 'bg-[#FAF8F4] border-[#E4DFD4] text-[#78716C]'
                    : 'bg-[#FAF8F4] border-[#E4DFD4] text-[#1C1917] hover:bg-[#F2EDE3]'
                }`}
              >
                <span>{opt.labelTh}</span>
                {picked && opt.isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0 text-[#059669]" />}
                {picked && chosen && !opt.isCorrect && <XCircle className="w-4 h-4 shrink-0 text-[#DC2626]" />}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onOpenScenarioStudy(current.id)}
            className="h-11 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] text-xs font-semibold text-[#1C1917] cursor-pointer"
          >
            回情境複習
          </button>
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setIndex((prev) => prev + 1);
            }}
            className="h-11 rounded-xl bg-[#C2410C] text-white text-xs font-bold cursor-pointer"
          >
            下一題
          </button>
        </div>
      </section>
    </div>
  );
}
