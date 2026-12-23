import { useMemo, useState } from 'react';
import {
  CalendarHeart,
  CheckCircle2,
  Circle,
  HeartHandshake,
  MapPin,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  DUAL_CALENDAR_EVENTS,
  ICEBREAKER_TASKS,
  SLANG_ITEMS,
  type SlangItem,
  type UserTransitionSettings,
} from '../../data/transitionGuide';
import { filterSlang, getTodayIso } from '../../utils/transitionEngine';
import { playSpeech } from '../../services/audioService';

interface SocialMoodModuleProps {
  settings: UserTransitionSettings;
  onToggleIcebreaker: (id: string) => void;
  onLogMood: (date: string, score: 1 | 2 | 3 | 4 | 5) => void;
  onOpenCampusMap: () => void;
}

const SLANG_TAGS: Array<{ id: 'all' | SlangItem['usage_tag']; label: string }> = [
  { id: 'all', label: '全部' },
  { id: 'line', label: 'LINE' },
  { id: 'campus', label: '校園' },
  { id: 'address_title', label: '稱謂' },
];

const MOOD_OPTIONS: Array<{ score: 1 | 2 | 3 | 4 | 5; label: string; th: string }> = [
  { score: 1, label: '很累', th: 'เหนื่อยมาก' },
  { score: 2, label: '想家', th: 'คิดถึงบ้าน' },
  { score: 3, label: '普通', th: 'เฉย ๆ' },
  { score: 4, label: '不錯', th: 'ดีขึ้น' },
  { score: 5, label: '超棒', th: 'ดีมาก' },
];

export function SocialMoodModule({
  settings,
  onToggleIcebreaker,
  onLogMood,
  onOpenCampusMap,
}: SocialMoodModuleProps) {
  const [tag, setTag] = useState<'all' | SlangItem['usage_tag']>('all');
  const [query, setQuery] = useState('');

  const todayIso = useMemo(() => getTodayIso(), []);
  const todayMood = useMemo(
    () => settings.mood_logs.find((m) => m.date === todayIso)?.score ?? null,
    [settings.mood_logs, todayIso]
  );

  const filteredSlang = useMemo(() => filterSlang(SLANG_ITEMS, tag, query), [tag, query]);

  return (
    <div className="space-y-5">
      {/* Daily Mood Check-in */}
      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
        <div>
          <h2 className="text-[15px] font-bold text-[#1C1917] flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4 text-[#0F5C5C]" aria-hidden="true" />
            今日適應心情打卡
          </h2>
          <p className="text-xs text-[#57534E] thai-text mt-0.5">
            บันทึกความรู้สึกวันนี้ (1–5) หากเหนื่อยหรือคิดถึงบ้าน ไม่ต้องแบกไว้คนเดียว
          </p>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {MOOD_OPTIONS.map((m) => {
            const active = todayMood === m.score;
            return (
              <button
                key={m.score}
                type="button"
                onClick={() => onLogMood(todayIso, m.score)}
                aria-pressed={active}
                className={`min-h-[56px] rounded-xl border flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0F5C5C] border-[#0F5C5C] text-white'
                    : 'bg-[#FAF8F4] border-[#E4DFD4] text-[#1C1917] hover:bg-[#F1ECE2]'
                }`}
              >
                <span className="text-base font-extrabold tabular-nums">{m.score}</span>
                <span className="text-[11px] font-semibold">{m.label}</span>
              </button>
            );
          })}
        </div>

        {todayMood !== null && (
          <div className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] px-3 py-2 text-xs text-[#44403C] flex items-center justify-between gap-2">
            <span>
              今天心情已紀錄：<strong>{todayMood}/5</strong>（{MOOD_OPTIONS[todayMood - 1].th}）
            </span>
            {todayMood <= 2 && (
              <span className="text-[#C2410C] font-semibold shrink-0">我們陪你</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-1 text-xs text-[#57534E]">
          <span>想找人聊聊？可洽校園諮商或生活輔導組</span>
          <button
            type="button"
            onClick={onOpenCampusMap}
            className="inline-flex items-center gap-1 min-h-[36px] text-[#0F5C5C] font-semibold shrink-0 cursor-pointer hover:underline"
          >
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            看聯絡方式
          </button>
        </div>
      </section>

      {/* Low-pressure Kreng jai Icebreakers */}
      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[14px] font-bold text-[#1C1917] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
              5 個低壓力破冰小任務
            </h3>
            <p className="text-xs text-[#57534E] thai-text mt-0.5">
              ภารกิจชวนคุยเบา ๆ แบบไม่ต้องเกรงใจ (Kreng jai)
            </p>
          </div>
          <span className="text-xs font-bold text-[#0F5C5C] tabular-nums shrink-0">
            徽章 {settings.icebreaker_done_ids.length}/{ICEBREAKER_TASKS.length}
          </span>
        </div>

        <div className="space-y-2">
          {ICEBREAKER_TASKS.map((task) => {
            const done = settings.icebreaker_done_ids.includes(task.id);
            return (
              <div
                key={task.id}
                className={`rounded-xl border p-3 space-y-2 ${
                  done
                    ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                    : 'bg-[#FAF8F4] border-[#E4DFD4]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleIcebreaker(task.id)}
                    aria-pressed={done}
                    aria-label={done ? `取消完成「${task.title_zh}」` : `完成「${task.title_zh}」`}
                    className="min-w-[44px] min-h-[44px] -ml-2 -mt-2 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-[#047857]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#A8A29E]" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs font-bold ${
                        done ? 'text-[#065F46] line-through' : 'text-[#1C1917]'
                      }`}
                    >
                      {task.title_zh}
                    </div>
                    <p className="text-[11px] text-[#57534E] thai-text mt-0.5">{task.title_th}</p>
                  </div>
                </div>
                <div className="pl-9 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#44403C] zh-text min-w-0">
                    「{task.sample_zh}」
                  </span>
                  <button
                    type="button"
                    onClick={() => playSpeech({ text: task.sample_zh })}
                    aria-label={`朗讀「${task.sample_zh}」`}
                    className="w-10 h-10 rounded-xl bg-white border border-[#E4DFD4] flex items-center justify-center text-[#0F5C5C] shrink-0 cursor-pointer hover:bg-[#FAF8F4]"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Searchable Taiwan Slang & LINE Dictionary */}
      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
        <div>
          <h3 className="text-[14px] font-bold text-[#1C1917]">
            台灣大學生流行語 &amp; LINE 速查辭典
          </h3>
          <p className="text-xs text-[#57534E] thai-text mt-0.5">
            คำศัพท์วัยรุ่นและตัวย่อในกลุ่ม LINE ของมหาวิทยาลัย
          </p>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋 ++、歐趴、學長、翹課…"
            className="w-full h-11 pl-9 pr-3 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] text-xs text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#0F5C5C]"
          />
        </div>

        <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#ECE8DF]">
          {SLANG_TAGS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTag(t.id)}
              className={`h-9 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                tag === t.id ? 'bg-white text-[#0F5C5C] shadow-xs' : 'text-[#57534E]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {filteredSlang.length === 0 ? (
            <p className="text-xs text-[#78716C] text-center py-4">找不到符合的流行語。</p>
          ) : (
            filteredSlang.map((item) => (
              <div
                key={item.term}
                className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] p-3 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="text-sm font-extrabold text-[#0F5C5C]">{item.term}</span>
                    <span className="text-[11px] font-mono text-[#78716C]">
                      {item.pronunciation}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => playSpeech({ text: item.example_zh })}
                    aria-label={`朗讀「${item.term}」例句`}
                    className="w-9 h-9 rounded-lg bg-white border border-[#E4DFD4] flex items-center justify-center text-[#0F5C5C] shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-xs font-medium text-[#1C1917]">{item.meaning_zh}</div>
                <div className="text-[11px] text-[#57534E] thai-text">{item.meaning_th}</div>
                <div className="text-[11px] text-[#78716C] pt-0.5">例：{item.example_zh}</div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Dual Taiwan / Thai Calendar Timeline */}
      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
        <div>
          <h3 className="text-[14px] font-bold text-[#1C1917] flex items-center gap-1.5">
            <CalendarHeart className="w-4 h-4 text-[#0F5C5C]" aria-hidden="true" />
            台泰雙文化年度行事曆
          </h3>
          <p className="text-xs text-[#57534E] thai-text mt-0.5">
            ปฏิทินวันหยุดไต้หวัน วันสงกรานต์ วันพระ และช่วงสอบตลอดปี
          </p>
        </div>

        <div className="space-y-2">
          {DUAL_CALENDAR_EVENTS.map((ev) => (
            <div
              key={ev.title_zh}
              className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] p-3 flex items-start gap-3"
            >
              <span className="text-xs font-bold text-[#0F5C5C] w-14 shrink-0 tabular-nums pt-0.5">
                {ev.month}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-[#1C1917]">{ev.title_zh}</div>
                <div className="text-[11px] text-[#57534E] thai-text mt-0.5">{ev.title_th}</div>
                <div className="text-[11px] text-[#78716C] mt-1 leading-relaxed">{ev.note_zh}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
