import { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Languages, MapPin, Phone, Search, Volume2 } from 'lucide-react';
import {
  CAMPUS_OFFICES,
  OFFICE_CATEGORY_META,
  type OfficeCategory,
} from '../data/campusOffices';
import { CAMPUS_GLOSSARY, type GlossaryEntry } from '../data/campusGlossary';
import { buildMapsUrl, filterOffices } from '../utils/campusEngine';
import { buildInlineTranslations, findGlossaryEntry } from '../utils/glossaryEngine';
import { TrilingualTerm, TrilingualTermSheet, TrilingualText } from './TrilingualTerm';

interface CampusMapViewProps {
  speakingKey: string | null;
  onSpeak: (key: string, text: string) => void;
  onOpenScenario: (scenarioId: string) => void;
}

const CATEGORIES: Array<'all' | OfficeCategory> = [
  'all',
  'course',
  'international',
  'scholarship',
  'dorm',
  'health',
  'chinese',
];

export function CampusMapView({ speakingKey, onSpeak, onOpenScenario }: CampusMapViewProps) {
  const [viewMode, setViewMode] = useState<'offices' | 'glossary'>('offices');
  const [category, setCategory] = useState<'all' | OfficeCategory>('all');
  const [query, setQuery] = useState('');
  const [activeTerm, setActiveTerm] = useState<GlossaryEntry | null>(null);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const filtered = useMemo(
    () => filterOffices(CAMPUS_OFFICES, category, query),
    [category, query]
  );

  const filteredGlossary = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CAMPUS_GLOSSARY;
    return CAMPUS_GLOSSARY.filter(
      (entry) =>
        entry.zh.toLowerCase().includes(q) ||
        entry.pinyin.toLowerCase().includes(q) ||
        entry.en.toLowerCase().includes(q) ||
        entry.th.toLowerCase().includes(q) ||
        (entry.note_th?.toLowerCase().includes(q) ?? false)
    );
  }, [query]);

  const toggleCardTrilingual = (officeId: string) => {
    setExpandedCards((prev) => ({ ...prev, [officeId]: !prev[officeId] }));
  };

  return (
    <div className="px-4 pt-4 pb-20 space-y-4 animate-fade-in">
      <section className="rounded-2xl bg-[#0F5C5C] text-white p-4">
        <p className="text-[11px] text-white/75">中原大學 CYCU · 離線處室導覽</p>
        <h1 className="mt-1 text-xl font-bold flex items-center gap-1.5">
          <MapPin className="w-5 h-5" />
          校園辦事地圖
        </h1>
        <p className="mt-0.5 text-xs text-white/85 thai-text">
          แผนที่สำนักงานและเบอร์ติดต่อสำคัญในมหาวิทยาลัยจงหยวน
        </p>
        <p className="mt-2 text-[11px] text-white/80 flex items-center gap-1">
          <Languages className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          點擊帶虛線的中文詞彙，可拉出英文、泰文與發音（離線可用）
        </p>
      </section>

      {/* Mode Switcher: 處室地圖 / 三語字典 */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#ECE8DF]" role="tablist" aria-label="校園導覽檢視">
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'offices'}
          onClick={() => setViewMode('offices')}
          className={`h-10 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            viewMode === 'offices' ? 'bg-white text-[#0F5C5C] shadow-xs' : 'text-[#57534E]'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
          處室地圖 ({CAMPUS_OFFICES.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'glossary'}
          onClick={() => setViewMode('glossary')}
          className={`h-10 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            viewMode === 'glossary' ? 'bg-white text-[#0F5C5C] shadow-xs' : 'text-[#57534E]'
          }`}
        >
          <Languages className="w-3.5 h-3.5" aria-hidden="true" />
          三語字典 ({CAMPUS_GLOSSARY.length})
        </button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            viewMode === 'offices'
              ? '搜尋維澈樓、加選課、ARC、宿舍、保健室…'
              : '搜尋中文、拼音、English 或 ไทย（如：出納組、Chen-Chih、床位）…'
          }
          className="w-full h-11 pl-10 pr-3 rounded-xl bg-white border border-[#E4DFD4] text-xs"
        />
      </div>

      {viewMode === 'offices' ? (
        <>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`h-9 px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'bg-[#0F5C5C] text-white border-[#0F5C5C]'
                      : 'bg-white text-[#57534E] border-[#E4DFD4]'
                  }`}
                >
                  {cat === 'all' ? '全部處室' : OFFICE_CATEGORY_META[cat].label_zh}
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {filtered.map((office) => {
              const isExpanded = Boolean(expandedCards[office.id]);
              const locationText = `${office.building} ${office.floor_room}`;
              const titleInline = isExpanded
                ? buildInlineTranslations(office.name_zh, CAMPUS_GLOSSARY)
                : null;
              const locationInline = isExpanded
                ? buildInlineTranslations(locationText, CAMPUS_GLOSSARY)
                : null;
              const hoursInline = isExpanded
                ? buildInlineTranslations(office.hours, CAMPUS_GLOSSARY)
                : null;
              const tasksEn = isExpanded
                ? office.tasks_zh
                    .map((t) => findGlossaryEntry(t, CAMPUS_GLOSSARY)?.en)
                    .filter(Boolean)
                    .join(' · ')
                : '';

              return (
                <article
                  key={office.id}
                  className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-[#0F5C5C]">
                        {OFFICE_CATEGORY_META[office.category].label_zh}
                      </span>
                      <h2 className="text-[15px] font-bold text-[#1C1917] mt-0.5 leading-snug">
                        <TrilingualText
                          text={office.name_zh}
                          variant="heading"
                          onSelect={setActiveTerm}
                        />
                      </h2>
                      {isExpanded && titleInline?.en && (
                        <p className="text-[11px] font-medium text-[#0F5C5C] mt-0.5 leading-snug">
                          {titleInline.en}
                        </p>
                      )}
                      <p className="text-xs text-[#57534E] thai-text mt-0.5">{office.name_th}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleCardTrilingual(office.id)}
                      aria-pressed={isExpanded}
                      aria-label={isExpanded ? '收合三語副標' : '展開三語副標'}
                      className={`h-8 px-2 rounded-lg border text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        isExpanded
                          ? 'bg-[#0F5C5C] text-white border-[#0F5C5C]'
                          : 'bg-[#FAF8F4] text-[#0F5C5C] border-[#E4DFD4] hover:border-[#0F5C5C]/50'
                      }`}
                    >
                      中 / EN / ไทย
                    </button>
                  </div>

                  <div className="text-xs text-[#44403C] space-y-2.5 pt-0.5">
                    {/* 地點 */}
                    <div className="space-y-1">
                      <div className="leading-relaxed">
                        <span className="font-semibold text-[#78716C] mr-1">地點：</span>
                        <TrilingualText text={locationText} onSelect={setActiveTerm} />
                      </div>
                      {isExpanded && locationInline && (locationInline.en || locationInline.th) && (
                        <div className="pl-2.5 border-l-2 border-[#0F5C5C]/25 space-y-0.5 text-[11px]">
                          {locationInline.en && (
                            <div className="text-[#0F5C5C] font-medium leading-snug">
                              EN: {locationInline.en}
                            </div>
                          )}
                          {locationInline.th && (
                            <div className="text-[#57534E] thai-text leading-snug">
                              ไทย: {locationInline.th}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* 時間 */}
                    <div className="space-y-1">
                      <div className="leading-relaxed">
                        <span className="font-semibold text-[#78716C] mr-1">時間：</span>
                        <TrilingualText text={office.hours} onSelect={setActiveTerm} />
                      </div>
                      {isExpanded && hoursInline && (hoursInline.en || hoursInline.th) && (
                        <div className="pl-2.5 border-l-2 border-[#0F5C5C]/25 space-y-0.5 text-[11px]">
                          {hoursInline.en && (
                            <div className="text-[#0F5C5C] font-medium leading-snug">
                              EN: {hoursInline.en}
                            </div>
                          )}
                          {hoursInline.th && (
                            <div className="text-[#57534E] thai-text leading-snug">
                              ไทย: {hoursInline.th}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* 可辦事項 */}
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[#78716C] mr-0.5">可辦：</span>
                        {office.tasks_zh.map((task, idx) => {
                          const entry =
                            findGlossaryEntry(task, CAMPUS_GLOSSARY) ?? {
                              key: task,
                              zh: task,
                              pinyin: '',
                              en: task,
                              th: office.tasks_th[idx] ?? task,
                            };
                          return (
                            <TrilingualTerm
                              key={task}
                              entry={entry}
                              label={task}
                              variant="chip"
                              onSelect={setActiveTerm}
                            />
                          );
                        })}
                      </div>
                      {isExpanded && (
                        <div className="pl-2.5 border-l-2 border-[#0F5C5C]/25 space-y-0.5 text-[11px]">
                          {tasksEn && (
                            <div className="text-[#0F5C5C] font-medium leading-snug">
                              EN: {tasksEn}
                            </div>
                          )}
                          {office.tasks_th.length > 0 && (
                            <div className="text-[#57534E] thai-text leading-snug">
                              ไทย: {office.tasks_th.join(' · ')}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={`tel:${office.phone}`}
                      className="h-11 rounded-xl bg-[#0F5C5C] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <Phone className="w-4 h-4" />
                      {office.phone}
                    </a>
                    <a
                      href={buildMapsUrl(office.nav_query)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-11 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] text-[#1C1917] text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <ExternalLink className="w-4 h-4" />
                      地圖導航
                    </a>
                  </div>

                  {office.quick_phrases.map((p) => (
                    <div
                      key={p.zh}
                      className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] p-3 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#1C1917] zh-text leading-relaxed">
                          <TrilingualText text={p.zh} onSelect={setActiveTerm} />
                        </div>
                        <div className="text-[11px] text-[#57534E] thai-text mt-1">{p.th}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSpeak(`office-${office.id}-${p.type}`, p.zh)}
                        aria-label="播放臨櫃用語"
                        className="w-10 h-10 rounded-xl bg-white border border-[#E4DFD4] flex items-center justify-center text-[#0F5C5C] shrink-0 cursor-pointer"
                      >
                        <Volume2
                          className={`w-4 h-4 ${
                            speakingKey === `office-${office.id}-${p.type}` ? 'animate-pulse' : ''
                          }`}
                        />
                      </button>
                    </div>
                  ))}

                  {office.related_scenario_id && (
                    <button
                      type="button"
                      onClick={() => onOpenScenario(office.related_scenario_id!)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2410C] hover:underline cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      連動練習對應的華語生存情境
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[#57534E] px-1">
            <span>點擊任一詞條可開啟發音與「秀給櫃檯看」</span>
            <span className="font-semibold tabular-nums">{filteredGlossary.length} 筆</span>
          </div>

          {filteredGlossary.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E4DFD4] p-6 text-center text-xs text-[#78716C]">
              找不到符合「{query}」的三語詞彙，試試搜尋其他關鍵字。
            </div>
          ) : (
            filteredGlossary.map((entry) => {
              const speakKey = `glossary-list-${entry.key}`;
              return (
                <div
                  key={entry.key}
                  className="rounded-2xl bg-white border border-[#E4DFD4] p-3.5 flex items-start justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => setActiveTerm(entry)}
                    className="min-w-0 flex-1 text-left space-y-0.5 cursor-pointer"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-[15px] font-bold text-[#1C1917] zh-text">
                        {entry.zh}
                      </span>
                      <span className="text-[11px] font-mono text-[#78716C]">{entry.pinyin}</span>
                    </div>
                    <div className="text-xs font-semibold text-[#0F5C5C] leading-snug">
                      {entry.en}
                    </div>
                    <div className="text-xs text-[#57534E] thai-text leading-snug">
                      {entry.th}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSpeak(speakKey, entry.zh)}
                    aria-label={`發音：${entry.zh}`}
                    className="w-10 h-10 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] flex items-center justify-center text-[#0F5C5C] shrink-0 cursor-pointer"
                  >
                    <Volume2
                      className={`w-4 h-4 ${speakingKey === speakKey ? 'animate-pulse' : ''}`}
                    />
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      <TrilingualTermSheet
        entry={activeTerm}
        speakingKey={speakingKey}
        onClose={() => setActiveTerm(null)}
        onSpeak={onSpeak}
      />
    </div>
  );
}
