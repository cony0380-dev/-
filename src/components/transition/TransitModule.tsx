import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Bus,
  CheckCircle2,
  Maximize2,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import {
  DRIVER_DESTINATIONS,
  TRANSIT_RULES_QUIZ,
  TRANSIT_STEPS,
  type DriverDestination,
} from '../../data/transitionGuide';
import { playFeedbackTone, playSpeech } from '../../services/audioService';

export function TransitModule() {
  const [selectedDest, setSelectedDest] = useState<DriverDestination>(DRIVER_DESTINATIONS[0]);
  const [showDriverCard, setShowDriverCard] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  const handleSpeak = (text: string) => {
    playSpeech({
      text,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  const handleAnswer = (quizId: string, optionId: string, isCorrect: boolean) => {
    setQuizAnswers((prev) => ({ ...prev, [quizId]: optionId }));
    playFeedbackTone(isCorrect ? 'correct' : 'wrong');
  };

  return (
    <div className="space-y-4">
      {/* 3-Step Offline Transit Cards */}
      <section className="space-y-2.5" aria-label="機場到中原大學路線">
        <div>
          <h2 className="text-[15px] font-bold text-[#1C1917] flex items-center gap-1.5">
            <Bus className="w-4 h-4 text-[#0F5C5C]" aria-hidden="true" />
            機場 → 中原大學「第一哩路」
          </h2>
          <p className="text-xs text-[#57534E] thai-text mt-0.5">
            คู่มือเดินทางจากสนามบินเถาหยวนถึง ม.จงหยวน (อ่านได้แบบออฟไลน์)
          </p>
        </div>

        {TRANSIT_STEPS.map((step) => (
          <article
            key={step.step}
            className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-2"
          >
            <div className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-[#0F5C5C] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                {step.step}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-[14px] font-bold text-[#1C1917]">{step.title_zh}</h3>
                <p className="text-xs text-[#57534E] thai-text mt-0.5">{step.title_th}</p>
              </div>
            </div>

            <p className="text-xs text-[#44403C] leading-relaxed pl-10">{step.detail_zh}</p>
            <p className="text-[11px] text-[#78716C] thai-text leading-relaxed pl-10">
              {step.detail_th}
            </p>

            {step.time_info && (
              <div className="ml-10 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] px-3 py-2 text-[11px] font-medium text-[#1C1917] leading-relaxed">
                {step.time_info}
              </div>
            )}

            {step.warning_zh && (
              <div className="ml-10 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] px-3 py-2 flex items-start gap-2 text-[11px] text-[#92400E] leading-relaxed">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{step.warning_zh}</span>
              </div>
            )}
          </article>
        ))}
      </section>

      {/* Show Driver Card Switcher */}
      <section className="rounded-2xl bg-[#0F5C5C] text-white p-4 space-y-3">
        <div>
          <h3 className="text-[14px] font-bold">「給司機看」大字目的地卡</h3>
          <p className="text-xs text-white/80 thai-text mt-0.5">
            เลือกปลายทางแล้วกดขยายเต็มจอเพื่อยื่นให้คนขับแท็กซี่ดู
          </p>
        </div>

        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="選擇下車地點">
          {DRIVER_DESTINATIONS.map((dest) => {
            const active = selectedDest.id === dest.id;
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => setSelectedDest(dest)}
                className={`min-h-[44px] px-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#0F5C5C]'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {dest.label_zh}
              </button>
            );
          })}
        </div>

        <div className="rounded-xl bg-white/12 px-3 py-2.5 space-y-1">
          <div className="text-xs font-bold text-[#FEF08A]">{selectedDest.address_zh}</div>
          <div className="text-[11px] text-white/85 thai-text">{selectedDest.label_th}</div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleSpeak(selectedDest.speak_zh)}
            className="h-11 rounded-xl bg-white/18 hover:bg-white/28 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            {speaking ? '播放中…' : '朗讀目的地'}
          </button>
          <button
            type="button"
            onClick={() => setShowDriverCard(true)}
            className="h-11 rounded-xl bg-[#FDBA74] hover:bg-[#FB923C] text-[#1C1917] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Maximize2 className="w-4 h-4" aria-hidden="true" />
            全螢幕給司機看
          </button>
        </div>
      </section>

      {/* 3-Question Taiwan Transit Rules Quiz */}
      <section className="space-y-2.5" aria-label="台灣搭車規則快問快答">
        <div>
          <h3 className="text-[14px] font-bold text-[#1C1917]">
            台灣搭車規則 3 題快問快答
          </h3>
          <p className="text-xs text-[#57534E] thai-text mt-0.5">
            ควิซสั้น 3 ข้อ ป้องกันโดนปรับบนรถเมล์และรถไฟฟ้า MRT
          </p>
        </div>

        {TRANSIT_RULES_QUIZ.map((q, idx) => {
          const pickedId = quizAnswers[q.id];
          return (
            <article
              key={q.id}
              className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-2.5"
            >
              <div>
                <div className="text-[13px] font-bold text-[#1C1917]">
                  Q{idx + 1}. {q.question_zh}
                </div>
                <p className="text-[11px] text-[#57534E] thai-text mt-0.5">{q.question_th}</p>
              </div>

              <div className="space-y-1.5">
                {q.options.map((opt) => {
                  const chosen = pickedId === opt.id;
                  let style = 'bg-[#FAF8F4] border-[#E4DFD4] text-[#1C1917] hover:bg-[#F2EDE3]';
                  if (pickedId) {
                    if (opt.isCorrect) {
                      style = 'bg-[#ECFDF5] border-[#059669] text-[#065F46] font-semibold';
                    } else if (chosen && !opt.isCorrect) {
                      style = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                    } else {
                      style = 'bg-[#FAF8F4] border-[#E4DFD4] text-[#78716C] opacity-75';
                    }
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleAnswer(q.id, opt.id, opt.isCorrect)}
                      className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${style}`}
                    >
                      <span>{opt.text_zh}</span>
                      {pickedId && opt.isCorrect && (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-[#059669]" />
                      )}
                      {pickedId && chosen && !opt.isCorrect && (
                        <XCircle className="w-4 h-4 shrink-0 text-[#DC2626]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {pickedId && (
                <div className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] p-3 text-xs text-[#44403C] space-y-1 leading-relaxed">
                  <div>{q.explanation_zh}</div>
                  <div className="text-[11px] text-[#78716C] thai-text">{q.explanation_th}</div>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* Fullscreen Driver Card Modal */}
      {showDriverCard &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="給司機看目的地全螢幕卡片"
            className="fixed inset-0 z-50 bg-[#0B4747] text-white flex flex-col justify-between p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-bold text-[#FEF08A]">
                給司機看 / Show Driver
              </span>
              <button
                type="button"
                onClick={() => setShowDriverCard(false)}
                aria-label="關閉全螢幕卡片"
                className="w-12 h-12 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-5 text-center my-auto py-4">
              <p className="text-base font-medium text-white/85">不好意思，請載我到：</p>
              <div className="text-4xl sm:text-5xl font-extrabold leading-tight tracking-tight zh-text">
                {selectedDest.label_zh}
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-[#FEF08A] leading-snug zh-text">
                {selectedDest.address_zh}
              </div>
              <p className="text-lg font-medium text-white/95 pt-2">
                請問可以刷卡嗎？謝謝！
              </p>
              <p className="text-sm text-white/75 thai-text">{selectedDest.label_th}</p>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {DRIVER_DESTINATIONS.map((dest) => (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => setSelectedDest(dest)}
                    className={`min-h-[44px] rounded-xl text-xs font-bold cursor-pointer ${
                      selectedDest.id === dest.id
                        ? 'bg-[#FDBA74] text-[#1C1917]'
                        : 'bg-white/15 text-white'
                    }`}
                  >
                    {dest.label_zh}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleSpeak(selectedDest.speak_zh)}
                className="w-full h-14 rounded-2xl bg-white text-[#0B4747] text-base font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-5 h-5" aria-hidden="true" />
                播放語音給司機聽
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
