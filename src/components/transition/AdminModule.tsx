import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Calculator,
  CalendarDays,
  CheckCircle2,
  Circle,
  ExternalLink,
  MapPin,
  Phone,
  ShieldAlert,
} from 'lucide-react';
import {
  ADMIN_CHECKLIST_ITEMS,
  IMMIGRATION_TAOYUAN_OFFICE,
  OVERDUE_PENALTY_TIERS,
  type UserTransitionSettings,
} from '../../data/transitionGuide';
import {
  calculateArcFee,
  calculateDeadline,
  calculateNhiProgress,
  getTodayIso,
} from '../../utils/transitionEngine';

interface AdminModuleProps {
  settings: UserTransitionSettings;
  onUpdateEntryDate: (date: string) => void;
  onToggleChecklist: (id: string) => void;
  onOpenCampusMap: () => void;
}

export function AdminModule({
  settings,
  onUpdateEntryDate,
  onToggleChecklist,
  onOpenCampusMap,
}: AdminModuleProps) {
  const [arcYears, setArcYears] = useState(1);
  const [fromVisaExempt, setFromVisaExempt] = useState(false);
  const [isReplacement, setIsReplacement] = useState(false);

  const todayIso = useMemo(() => getTodayIso(), []);
  const fee = useMemo(
    () =>
      calculateArcFee({
        years: arcYears,
        fromVisaExemptOrVisitor: fromVisaExempt,
        isReplacement,
      }),
    [arcYears, fromVisaExempt, isReplacement]
  );

  const nhiProgress = useMemo(
    () => (settings.entry_date ? calculateNhiProgress(settings.entry_date, todayIso) : null),
    [settings.entry_date, todayIso]
  );

  const completedCount = settings.checklist_done_ids.length;
  const totalCount = ADMIN_CHECKLIST_ITEMS.length;

  const niaMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    IMMIGRATION_TAOYUAN_OFFICE.nav_query
  )}`;

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-bold text-[#1C1917] flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-[#0F5C5C]" aria-hidden="true" />
              落地 30 天行政倒數計算
            </h2>
            <p className="text-xs text-[#57534E] thai-text mt-0.5">
              นับถอยหลังเอกสารสำคัญหลังเดินทางเข้าไต้หวัน
            </p>
          </div>
          <span className="text-xs font-semibold text-[#0F5C5C] tabular-nums shrink-0">
            完成 {completedCount}/{totalCount}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <label
            htmlFor="transition-entry-date"
            className="text-xs font-semibold text-[#1C1917] shrink-0"
          >
            入境日期 / วันเข้าไต้หวัน
          </label>
          <input
            id="transition-entry-date"
            type="date"
            value={settings.entry_date}
            onChange={(e) => onUpdateEntryDate(e.target.value)}
            className="flex-1 h-11 px-3 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] text-sm text-[#1C1917] focus:outline-none focus:border-[#0F5C5C] focus:ring-2 focus:ring-[#0F5C5C]/15"
          />
          {!settings.entry_date && (
            <button
              type="button"
              onClick={() => onUpdateEntryDate(todayIso)}
              className="h-11 px-3.5 rounded-xl bg-[#0F5C5C] text-white text-xs font-semibold hover:bg-[#0B4747] transition-colors cursor-pointer shrink-0"
            >
              設為今天
            </button>
          )}
        </div>
        {!settings.entry_date && (
          <p className="text-xs text-[#57534E]">
            填入你的入境日，系統會自動算出 ARC 申請、體檢與健保 6 個月滿期的確切日期。
          </p>
        )}
      </section>

      <section className="space-y-2.5" aria-label="行政辦事清單">
        {ADMIN_CHECKLIST_ITEMS.map((item) => {
          const checked = settings.checklist_done_ids.includes(item.id);
          const deadline = settings.entry_date
            ? calculateDeadline(settings.entry_date, item.offsetDays, todayIso)
            : null;
          const borderClass = item.isHardDeadline
            ? 'border-[#DC2626]/60 bg-[#FFFBFB]'
            : 'border-[#E4DFD4] bg-white';

          return (
            <article key={item.id} className={`rounded-2xl border p-4 space-y-2.5 ${borderClass}`}>
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => onToggleChecklist(item.id)}
                  aria-pressed={checked}
                  aria-label={checked ? `標記「${item.title_zh}」為未完成` : `標記「${item.title_zh}」為已完成`}
                  className="mt-0.5 min-w-[44px] min-h-[44px] -ml-2 -mt-2 flex items-center justify-center rounded-xl cursor-pointer hover:bg-black/5 transition-colors shrink-0"
                >
                  {checked ? (
                    <CheckCircle2 className="w-6 h-6 text-[#047857]" />
                  ) : (
                    <Circle
                      className={`w-6 h-6 ${item.isHardDeadline ? 'text-[#DC2626]' : 'text-[#A8A29E]'}`}
                    />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <h3
                      className={`text-[14px] font-bold ${
                        checked ? 'line-through text-[#78716C]' : 'text-[#1C1917]'
                      }`}
                    >
                      {item.title_zh}
                    </h3>
                    {item.isHardDeadline && (
                      <span className="text-[11px] font-bold text-[#B91C1C]">法定強制期限</span>
                    )}
                  </div>
                  <p className="text-xs text-[#57534E] thai-text mt-0.5">{item.title_th}</p>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  {deadline ? (
                    <>
                      <div
                        className={`text-xs font-bold ${
                          deadline.isOverdue
                            ? 'text-[#B91C1C]'
                            : deadline.isUrgent
                            ? 'text-[#C2410C]'
                            : 'text-[#0F5C5C]'
                        }`}
                      >
                        {deadline.isOverdue
                          ? `已逾期 ${Math.abs(deadline.daysRemaining)} 天`
                          : deadline.daysRemaining === 0
                          ? '今天截止'
                          : `剩 ${deadline.daysRemaining} 天`}
                      </div>
                      <div className="text-[11px] text-[#78716C]">{deadline.dueDateIso}</div>
                    </>
                  ) : (
                    <span className="text-[11px] font-semibold text-[#57534E]">
                      入境後 {item.offsetDays} 天
                    </span>
                  )}
                </div>
              </div>

              <div className="pl-9 space-y-2">
                <p className="text-xs text-[#44403C] leading-relaxed">{item.summary_zh}</p>
                <p className="text-[11px] text-[#78716C] thai-text leading-relaxed">{item.summary_th}</p>

                {item.penalty_note_zh && (
                  <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-[11px] font-medium text-[#991B1B] leading-relaxed">
                    {item.penalty_note_zh}
                  </div>
                )}

                <div className="pt-1 space-y-1">
                  <div className="text-[11px] font-semibold text-[#57534E]">
                    應備文件 / เอกสารที่ต้องใช้：
                  </div>
                  <ul className="space-y-1">
                    {item.required_docs.map((doc) => (
                      <li key={doc.zh} className="text-xs text-[#1C1917] flex items-start gap-1.5">
                        <span className="text-[#0F5C5C] font-bold" aria-hidden="true">•</span>
                        <span>
                          <span>{doc.zh}</span>
                          <span className="block text-[11px] text-[#78716C] thai-text">{doc.th}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {item.related_office_query && (
                  <button
                    type="button"
                    onClick={onOpenCampusMap}
                    className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-semibold text-[#0F5C5C] hover:underline cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    前往中原辦事地圖查看「{item.related_office_query}」
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>

      <section className="rounded-2xl bg-[#991B1B] text-white p-4 space-y-3">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-[#FECACA]" aria-hidden="true" />
          <div>
            <h3 className="text-[14px] font-bold">
              逾期居留重罰紅牌警告 / ค่าปรับอยู่เกินกำหนด
            </h3>
            <p className="text-xs text-white/85 thai-text mt-0.5">
              ห้ามปล่อยให้บัตร ARC หมดอายุเด็ดขาด มีค่าปรับขั้นบันไดและอาจถูกห้ามเข้าไต้หวันนานสุด 7–10 ปี
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {OVERDUE_PENALTY_TIERS.map((tier) => (
            <div key={tier.range} className="rounded-xl bg-white/12 px-2.5 py-2 tabular-nums">
              <div className="text-[11px] text-white/80">{tier.range}</div>
              <div className="text-xs font-bold text-[#FEF08A]">{tier.fine}</div>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-white/90 leading-relaxed">
          除罰鍰外，另可能面臨限令出國及管制再入境（常見最高可達 7–10 年，依違法情節核定）。
        </p>
      </section>

      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
        <div>
          <h3 className="text-[14px] font-bold text-[#1C1917] flex items-center gap-1.5">
            <Calculator className="w-4 h-4 text-[#0F5C5C]" aria-hidden="true" />
            ARC 規費試算器 / คำนวณค่าธรรมเนียม ARC
          </h3>
          <p className="text-xs text-[#57534E] mt-0.5">
            每學年 NT$1,000｜免簽／停留簽證改辦另加 NT$2,200｜遺失補發 NT$500
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#1C1917]">申請效期（年數）</span>
            <div className="flex gap-1.5">
              {[1, 2, 3].map((y) => (
                <button
                  key={y}
                  type="button"
                  disabled={isReplacement}
                  onClick={() => setArcYears(y)}
                  className={`h-10 min-w-[48px] px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer disabled:opacity-40 ${
                    arcYears === y && !isReplacement
                      ? 'bg-[#0F5C5C] text-white border-[#0F5C5C]'
                      : 'bg-[#FAF8F4] text-[#1C1917] border-[#E4DFD4]'
                  }`}
                >
                  {y} 年
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2.5 min-h-[44px] px-3 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] cursor-pointer">
            <input
              type="checkbox"
              checked={fromVisaExempt}
              disabled={isReplacement}
              onChange={(e) => setFromVisaExempt(e.target.checked)}
              className="w-4 h-4 accent-[#0F5C5C]"
            />
            <span className="text-xs text-[#1C1917]">由免簽或停留簽證改辦居留（+NT$2,200）</span>
          </label>

          <label className="flex items-center gap-2.5 min-h-[44px] px-3 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] cursor-pointer">
            <input
              type="checkbox"
              checked={isReplacement}
              onChange={(e) => setIsReplacement(e.target.checked)}
              className="w-4 h-4 accent-[#C2410C]"
            />
            <span className="text-xs text-[#1C1917]">僅遺失／毀損補發（固定 NT$500）</span>
          </label>
        </div>

        <div className="rounded-xl bg-[#0F5C5C]/8 border border-[#0F5C5C]/20 px-4 py-3 flex items-center justify-between tabular-nums">
          <div className="text-xs text-[#1C1917]">
            <div>預估應繳規費</div>
            <div className="text-[11px] text-[#57534E] thai-text">ค่าธรรมเนียมโดยประมาณ</div>
          </div>
          <div className="text-xl font-bold text-[#0F5C5C]">NT${fee.totalFee.toLocaleString()}</div>
        </div>
      </section>

      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[14px] font-bold text-[#1C1917]">全民健保（NHI）6 個月納保進度</h3>
            <p className="text-xs text-[#57534E] thai-text">
              รอครบ 6 เดือนก่อนเข้าสู่ระบบประกันสุขภาพแห่งชาติ
            </p>
          </div>
          {nhiProgress && (
            <span className="text-xs font-bold text-[#0F5C5C] tabular-nums shrink-0">
              {nhiProgress.pct}%
            </span>
          )}
        </div>

        <div className="h-2.5 w-full rounded-full bg-[#ECE8DF] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#0F5C5C] transition-all duration-300"
            style={{ width: `${nhiProgress?.pct ?? 0}%` }}
          />
        </div>

        <div className="text-xs text-[#44403C] tabular-nums">
          {nhiProgress ? (
            nhiProgress.isEligible ? (
              <span className="font-semibold text-[#047857]">
                已達 6 個月門檻（{nhiProgress.eligibleDateIso}），請盡快確認加保！
              </span>
            ) : (
              <span>
                預計滿期日：<strong>{nhiProgress.eligibleDateIso}</strong>（剩{' '}
                <strong>{nhiProgress.daysRemaining}</strong> 天）
              </span>
            )
          ) : (
            <span>請先於上方輸入入境日期以追蹤進度。</span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
          <div className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] p-2">
            <div className="text-[11px] text-[#78716C]">每月費率</div>
            <div className="text-xs font-bold text-[#1C1917] mt-0.5">NT$826</div>
          </div>
          <div className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] p-2">
            <div className="text-[11px] text-[#78716C]">每學期預收</div>
            <div className="text-xs font-bold text-[#1C1917] mt-0.5">NT$4,956</div>
          </div>
          <div className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] p-2">
            <div className="text-[11px] text-[#78716C]">補發卡片</div>
            <div className="text-xs font-bold text-[#1C1917] mt-0.5">NT$200</div>
          </div>
        </div>

        <div className="rounded-xl bg-[#FEF3C7] border border-[#FDE68A] px-3 py-2 flex items-start gap-2 text-[11px] text-[#92400E] leading-relaxed">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            重要新制：自 <strong>2024/12/23</strong> 起已<strong>廢止</strong>健保出國「停保／復保」制度；離台期間亦須依規定持續繳費或辦理退保。
          </span>
        </div>
      </section>

      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-2.5">
        <div>
          <h3 className="text-[14px] font-bold text-[#1C1917]">
            {IMMIGRATION_TAOYUAN_OFFICE.name_zh}
          </h3>
          <p className="text-xs text-[#57534E] thai-text mt-0.5">
            {IMMIGRATION_TAOYUAN_OFFICE.name_th}
          </p>
        </div>
        <div className="text-xs text-[#44403C] space-y-1">
          <div>地址：{IMMIGRATION_TAOYUAN_OFFICE.address_zh}</div>
          <div>時間：{IMMIGRATION_TAOYUAN_OFFICE.hours}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <a
            href={`tel:${IMMIGRATION_TAOYUAN_OFFICE.phone}`}
            className="h-11 rounded-xl bg-[#0F5C5C] text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#0B4747] transition-colors"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            {IMMIGRATION_TAOYUAN_OFFICE.phone}
          </a>
          <a
            href={niaMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] text-[#1C1917] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#F1ECE2] transition-colors"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            開啟地圖
          </a>
        </div>
      </section>

      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
        <div className="flex items-start gap-2">
          <Briefcase className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-[14px] font-bold text-[#1C1917]">
              新型專班權益：實習 vs. 工讀界線
            </h3>
            <p className="text-xs text-[#57534E] thai-text">
              สิทธิประโยชน์โครงการ INTACT กฎการทำงานพาร์ทไทม์และฝึกงาน
            </p>
          </div>
        </div>

        <ul className="space-y-2 text-xs text-[#1C1917] leading-relaxed">
          <li className="rounded-xl bg-[#FAF8F4] px-3 py-2">
            <strong>企業生活津貼：</strong>每月 <strong>NT$10,000</strong>（依專班合約發放，詳見系所公告）。
          </li>
          <li className="rounded-xl bg-[#FAF8F4] px-3 py-2">
            <strong>學期中一般工讀：</strong>申請工作許可證後，每週最長 <strong>20 小時</strong>。
          </li>
          <li className="rounded-xl bg-[#FAF8F4] px-3 py-2">
            <strong>同雇主實習＋工讀合併上限：</strong>在同一家合作企業同時進行校外實習與工讀，合計上限為每週 <strong>40 小時</strong>（仍須符合法規與學校核准）。
          </li>
          <li className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-[#991B1B]">
            <strong>無證打工重罰：</strong>未申請工作許可即工作，學生與相關當事人最高可處 <strong>NT$150,000</strong> 罰鍰；非法聘僱雇主可處 <strong>NT$150,000–750,000</strong> 罰鍰，情節嚴重將影響居留。
          </li>
          <li className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-2 text-[#065F46]">
            <strong>2026/1/1 畢業生新規提醒：</strong>一般僑外生畢業後留臺尋職／工作放寬 2 年內免工作許可之規定，<strong>新型專班畢業生仍須履行專班留臺任職服務義務</strong>，規劃轉職前務必先詢問系所與境外學生輔導組。
          </li>
        </ul>
      </section>
    </div>
  );
}
