import { Award, Bookmark, RotateCcw, Trash2, Volume2 } from 'lucide-react';
import type { ScenarioItem, UserLearningState } from '../types/curriculum';
import { computeProgressStats } from '../utils/sentenceEngine';

interface ProgressViewProps {
  scenarios: ScenarioItem[];
  learningState: UserLearningState;
  speakingKey: string | null;
  onOpenScenario: (scenarioId: string) => void;
  onSpeak: (key: string, text: string) => void;
  onRemoveSavedChunk: (scenarioId: string, chunkId: string) => void;
  onRemoveMistake: (mistakeId: string) => void;
  onStartMistakeQuiz: () => void;
  onResetProgress: () => void;
}

export function ProgressView({
  scenarios,
  learningState,
  speakingKey,
  onOpenScenario,
  onSpeak,
  onRemoveSavedChunk,
  onRemoveMistake,
  onStartMistakeQuiz,
  onResetProgress,
}: ProgressViewProps) {
  const stats = computeProgressStats(scenarios, learningState);

  return (
    <div className="px-4 pt-4 pb-20 space-y-4 animate-fade-in">
      <section className="rounded-2xl bg-[#0F5C5C] text-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-1.5">
              <Award className="w-5 h-5" />
              學習進度與錯題本
            </h1>
            <p className="text-xs text-white/80 thai-text mt-0.5">
              สรุปความก้าวหน้าและคลังคำที่บันทึกไว้
            </p>
          </div>
          <span className="text-2xl font-extrabold tabular-nums">
            {stats.masteredCount}/{stats.totalScenarios}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
          <div className="rounded-xl bg-white/15 p-2">
            <div className="text-xs text-white/75">連續天數</div>
            <div className="text-base font-bold">{learningState.streakDays} 天</div>
          </div>
          <div className="rounded-xl bg-white/15 p-2">
            <div className="text-xs text-white/75">收藏詞塊</div>
            <div className="text-base font-bold">{stats.savedChunksCount}</div>
          </div>
          <div className="rounded-xl bg-white/15 p-2">
            <div className="text-xs text-white/75">待複習錯題</div>
            <div className="text-base font-bold">{stats.mistakesCount}</div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#1C1917]">智慧錯題快篩</h2>
          {learningState.mistakes.length > 0 && (
            <button
              type="button"
              onClick={onStartMistakeQuiz}
              className="h-9 px-3 rounded-lg bg-[#C2410C] text-white text-xs font-bold cursor-pointer"
            >
              開始錯題測驗
            </button>
          )}
        </div>
        {learningState.mistakes.length === 0 ? (
          <p className="text-xs text-[#78716C]">目前沒有待複習錯題，繼續保持！</p>
        ) : (
          <div className="space-y-2">
            {learningState.mistakes.map((m) => (
              <div key={m.id} className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] p-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#991B1B]">{m.mistake_type} · {m.vocab}</div>
                  <div className="text-[11px] text-[#57534E] mt-0.5">{m.note}</div>
                  <button
                    type="button"
                    onClick={() => onOpenScenario(m.scenario_id)}
                    className="text-[11px] font-semibold text-[#0F5C5C] mt-1 cursor-pointer hover:underline"
                  >
                    回情境複習
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveMistake(m.id)}
                  aria-label="刪除錯題"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-[#78716C] hover:text-[#DC2626] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
        <h2 className="text-sm font-bold text-[#1C1917] flex items-center gap-1.5">
          <Bookmark className="w-4 h-4 text-[#C2410C]" />
          收藏的詞塊
        </h2>
        {learningState.savedChunks.length === 0 ? (
          <p className="text-xs text-[#78716C]">在練習頁點擊詞塊即可收藏到這裡。</p>
        ) : (
          <div className="space-y-2">
            {learningState.savedChunks.map((c) => (
              <div key={`${c.scenarioId}-${c.chunkId}`} className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] p-3 flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-[#1C1917] zh-text">{c.text}</div>
                  <div className="text-[11px] text-[#57534E] thai-text">{c.thai} · {c.pinyin}</div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onSpeak(`saved-${c.chunkId}`, c.text)}
                    className="w-9 h-9 rounded-lg bg-white border border-[#E4DFD4] flex items-center justify-center text-[#0F5C5C] cursor-pointer"
                  >
                    <Volume2 className={`w-4 h-4 ${speakingKey === `saved-${c.chunkId}` ? 'animate-pulse' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveSavedChunk(c.scenarioId, c.chunkId)}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-[#78716C] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <button
        type="button"
        onClick={onResetProgress}
        className="w-full h-11 rounded-xl bg-white border border-[#E4DFD4] text-xs font-semibold text-[#78716C] hover:text-[#DC2626] flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        重設本機學習進度
      </button>
    </div>
  );
}
