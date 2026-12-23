import { Smartphone } from 'lucide-react';
import { APP_ECOSYSTEM_ITEMS } from '../../data/transitionGuide';

export function AppEcoModule() {
  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-[15px] font-bold text-[#1C1917] flex items-center gap-1.5">
          <Smartphone className="w-4 h-4 text-[#0F5C5C]" aria-hidden="true" />
          中泰生活 App 生態系快速對照表
        </h2>
        <p className="text-xs text-[#57534E] thai-text mt-0.5">
          หมวดแอปที่จำเป็นในไต้หวัน (ไม่มีโฆษณา เลือกติดตั้งตามช่วงเวลาได้เลย)
        </p>
      </div>

      <div className="space-y-2.5">
        {APP_ECOSYSTEM_ITEMS.map((item) => (
          <article
            key={item.category_zh}
            className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-[14px] font-bold text-[#1C1917]">{item.category_zh}</h3>
                <p className="text-xs text-[#57534E] thai-text mt-0.5">{item.category_th}</p>
              </div>
              <span
                className={`text-[11px] font-bold shrink-0 px-2 py-0.5 rounded-md ${
                  item.when_to_install === 'pre'
                    ? 'bg-[#DBEAFE] text-[#1E40AF]'
                    : 'bg-[#FFEDD5] text-[#9A3412]'
                }`}
              >
                {item.when_to_install === 'pre' ? '來台前裝' : '落地後裝'}
              </span>
            </div>

            <div className="text-[11px] font-semibold text-[#57534E]">
              註冊門檻：<span className="text-[#1C1917]">{item.signup_requirement}</span>
            </div>

            <ul className="space-y-1">
              {item.examples.map((ex) => (
                <li key={ex} className="text-xs text-[#1C1917] flex items-start gap-1.5">
                  <span className="text-[#0F5C5C] font-bold" aria-hidden="true">•</span>
                  <span>{ex}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] p-3 text-xs text-[#44403C] space-y-1 leading-relaxed">
              <div>{item.why_zh}</div>
              <div className="text-[11px] text-[#78716C] thai-text">{item.why_th}</div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
