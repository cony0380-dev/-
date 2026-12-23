import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Headphones,
  MapPin,
  Repeat2,
  Search,
  X,
} from 'lucide-react';
import type { ScenarioItem, StageFilter, UserLearningState } from '../types/curriculum';
import { computeProgressStats, filterScenarios } from '../utils/sentenceEngine';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeViewProps {
  scenarios: ScenarioItem[];
  learningState: UserLearningState;
  stageFilter: StageFilter;
  searchQuery: string;
  onStageFilterChange: (stage: StageFilter) => void;
  onSearchQueryChange: (query: string) => void;
  onSelectScenario: (scenarioId: string) => void;
  onToggleBookmark: (scenarioId: string) => void;
  onOpenSurvivalCards: () => void;
  onOpenCampusMap: () => void;
  onOpenHub: () => void;
  onOpenQuiz: () => void;
}

export function HomeView({
  scenarios,
  learningState,
  stageFilter,
  searchQuery,
  onStageFilterChange,
  onSearchQueryChange,
  onSelectScenario,
  onToggleBookmark,
  onOpenSurvivalCards,
  onOpenCampusMap,
  onOpenHub,
  onOpenQuiz,
}: HomeViewProps) {
  const filtered = filterScenarios(scenarios, stageFilter, searchQuery);
  const stats = computeProgressStats(scenarios, learningState);
  const progressPct =
    stats.totalScenarios > 0 ? Math.round((stats.masteredCount / stats.totalScenarios) * 100) : 0;

  const stages: Array<{ id: StageFilter; label: string; count: number }> = [
    { id: 'all', label: '全部', count: stats.totalScenarios },
    { id: 'pre', label: '來之前', count: stats.preTotal },
    { id: 'post', label: '來之後', count: stats.postTotal },
  ];

  return (
    <div className="px-4 pt-4 pb-20 space-y-5 animate-fade-in">
      <section className="rounded-2xl bg-[#0F5C5C] text-white p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-white/75 tracking-wide">
              INTACT Base 曼谷 · 目標 TOCFL A2
            </p>
            <h1 className="mt-1 text-[22px] font-bold leading-snug tracking-tight zh-text">
              生存華語 Plus
            </h1>
            <p className="mt-0.5 text-xs text-white/85 thai-text">
              ภาษาจีนเอาตัวรอดสำหรับนักศึกษาไทยในไต้หวัน
            </p>
          </div>
          <div className="shrink-0 text-right tabular-nums">
            <div className="text-2xl font-bold leading-none">
              {stats.masteredCount}/{stats.totalScenarios}
            </div>
            <div className="mt-1 text-[11px] text-white/80">已通過盲聽</div>
          </div>
        </div>

        <div className="mt-4">
          <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#FDBA74] transition-all duration-300"
              style={{ width: `${Math.max(progressPct, stats.practicedCount > 0 ? 8 : 0)}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-white/80 tabular-nums">
            <span>連續學習 {learningState.streakDays} 天</span>
            <span>收藏詞塊 {stats.savedChunksCount} 個</span>
          </div>
        </div>
      </section>

      <section className="space-y-2" aria-label="常用工具捷徑">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenSurvivalCards}
            className="min-h-[60px] px-3 py-2.5 rounded-2xl bg-white border border-[#E4DFD4] hover:border-[#0F5C5C]/40 hover:bg-[#FAF8F4] flex items-center gap-2.5 text-left cursor-pointer transition-colors"
          >
            <span className="w-8 h-8 rounded-xl bg-[#0F5C5C]/10 text-[#0F5C5C] flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-[#1C1917] zh-text truncate">
                雙語生存卡
              </div>
              <div className="text-[11px] text-[#57534E] truncate">離線放大出示</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenCampusMap}
            className="min-h-[60px] px-3 py-2.5 rounded-2xl bg-white border border-[#E4DFD4] hover:border-[#C2410C]/40 hover:bg-[#FAF8F4] flex items-center gap-2.5 text-left cursor-pointer transition-colors"
          >
            <span className="w-8 h-8 rounded-xl bg-[#C2410C]/10 text-[#C2410C] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-[#1C1917] zh-text truncate">
                中原辦事地圖
              </div>
              <div className="text-[11px] text-[#57534E] truncate">處室・電話・導航</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenHub}
            className="min-h-[60px] px-3 py-2.5 rounded-2xl bg-white border border-[#E4DFD4] hover:border-[#0F5C5C]/40 hover:bg-[#FAF8F4] flex items-center gap-2.5 text-left cursor-pointer transition-colors"
          >
            <span className="w-8 h-8 rounded-xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center shrink-0">
              <Briefcase className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-[#1C1917] zh-text truncate">
                來台百寶箱
              </div>
              <div className="text-[11px] text-[#57534E] truncate">倒數・交通・飲食</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenQuiz}
            className="min-h-[60px] px-3 py-2.5 rounded-2xl bg-white border border-[#E4DFD4] hover:border-[#1D4ED8]/40 hover:bg-[#FAF8F4] flex items-center gap-2.5 text-left cursor-pointer transition-colors"
          >
            <span className="w-8 h-8 rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Headphones className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-[#1C1917] zh-text truncate">
                聽力測驗
              </div>
              <div className="text-[11px] text-[#57534E] truncate">盲聽與褪色挑戰</div>
            </div>
          </button>
        </div>
        <PWAInstallButton />
      </section>

      <section className="space-y-3" aria-label="篩選情境">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="scenario-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="搜尋情境、微糖、悠遊卡或泰文…"
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-[#E4DFD4] text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#0F5C5C] focus:ring-2 focus:ring-[#0F5C5C]/15 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchQueryChange('')}
              aria-label="清除搜尋文字"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-[#78716C] hover:text-[#1C1917] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div role="tablist" aria-label="學習階段" className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#ECE8DF]">
          {stages.map((s) => {
            const active = stageFilter === s.id;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onStageFilterChange(s.id)}
                className={`h-9 rounded-lg text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  active ? 'bg-white text-[#0F5C5C] shadow-xs' : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {s.label} ({s.count})
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="情境清單" className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-sm font-semibold text-[#1C1917]">
            {stageFilter === 'pre'
              ? '來之前：行前必備'
              : stageFilter === 'post'
              ? '來之後：抵台生存'
              : '全部生存情境'}
          </h2>
          <span className="text-xs text-[#78716C] tabular-nums">{filtered.length} 個情境</span>
        </div>

        <ul className="divide-y divide-[#ECE7DC] rounded-2xl bg-white border border-[#E4DFD4] overflow-hidden">
          {filtered.map((item) => {
            const prog = learningState.progressByScenario[item.id];
            const isBookmarked = learningState.bookmarkedScenarioIds.includes(item.id);
            const slotCount = item.chunks.filter((c) => c.is_slot).length;
            return (
              <li key={item.id} className="flex items-stretch">
                <button
                  type="button"
                  onClick={() => onSelectScenario(item.id)}
                  className="flex-1 min-w-0 text-left px-4 py-3.5 hover:bg-[#FAF8F4] transition-colors cursor-pointer flex items-center gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#78716C] truncate">
                      <span
                        className={`font-semibold ${
                          item.stage === 'pre' ? 'text-[#1D4ED8]' : 'text-[#0F766E]'
                        }`}
                      >
                        {item.stage === 'pre' ? '來之前' : '來之後'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.lesson}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 min-w-0">
                      <span className="text-[15px] font-bold text-[#1C1917] zh-text truncate">
                        {item.scene}
                      </span>
                      {prog?.mastered && (
                        <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" aria-label="已通過盲聽測驗" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[#57534E] thai-text truncate">{item.title_th}</p>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#78716C] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Repeat2 className="w-3 h-3 text-[#C2410C]" aria-hidden="true" />
                        {slotCount} 個活頁槽
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.chunks.length} 詞塊</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#A8A29E] shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleBookmark(item.id)}
                  aria-label={isBookmarked ? `取消收藏「${item.scene}」` : `收藏「${item.scene}」`}
                  aria-pressed={isBookmarked}
                  className="w-11 shrink-0 flex items-center justify-center border-l border-[#F2EEE5] hover:bg-[#FAF8F4] cursor-pointer"
                >
                  <Bookmark
                    className={`w-4 h-4 ${
                      isBookmarked ? 'fill-[#C2410C] text-[#C2410C]' : 'text-[#A8A29E]'
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
