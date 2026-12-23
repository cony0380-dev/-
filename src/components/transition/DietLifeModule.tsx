import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Luggage,
  Maximize2,
  Shield,
  Volume2,
  X,
} from 'lucide-react';
import {
  DIET_SHIELD_CARDS,
  LIFE_AVOIDANCE_CARDS,
  PACKING_CHECKLIST,
  type DietShieldCard,
  type UserTransitionSettings,
} from '../../data/transitionGuide';
import { playSpeech } from '../../services/audioService';

interface DietLifeModuleProps {
  settings: UserTransitionSettings;
  onTogglePacking: (id: string) => void;
}

const COLOR_STYLES: Record<
  DietShieldCard['color'],
  { card: string; badge: string; fullscreen: string }
> = {
  red: {
    card: 'border-[#DC2626]/40 bg-[#FFFBFB]',
    badge: 'bg-[#991B1B] text-white',
    fullscreen: 'bg-[#991B1B] text-white',
  },
  amber: {
    card: 'border-[#D97706]/40 bg-[#FFFDF5]',
    badge: 'bg-[#92400E] text-white',
    fullscreen: 'bg-[#92400E] text-white',
  },
  green: {
    card: 'border-[#059669]/40 bg-[#F7FDF9]',
    badge: 'bg-[#065F46] text-white',
    fullscreen: 'bg-[#065F46] text-white',
  },
};

export function DietLifeModule({ settings, onTogglePacking }: DietLifeModuleProps) {
  const [expandedId, setExpandedId] = useState<string | null>(DIET_SHIELD_CARDS[0].id);
  const [fullscreenCard, setFullscreenCard] = useState<DietShieldCard | null>(null);

  const bringFromTh = PACKING_CHECKLIST.filter((p) => p.group === 'bring_from_th');
  const buyInTw = PACKING_CHECKLIST.filter((p) => p.group === 'buy_in_tw');

  return (
    <div className="space-y-5">
      {/* Diet Shield Cards */}
      <section className="space-y-2.5" aria-label="宗教與飲食護盾卡">
        <div>
          <h2 className="text-[15px] font-bold text-[#1C1917] flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-[#991B1B]" aria-hidden="true" />
            宗教與飲食護盾卡
          </h2>
          <p className="text-xs text-[#57534E] thai-text mt-0.5">
            การ์ดแจ้งข้อจำกัดอาหาร กดขยายเต็มจอให้ร้านค้าดูหรือเปิดเสียงอ่านได้ทันที
          </p>
        </div>

        <div className="space-y-2.5">
          {DIET_SHIELD_CARDS.map((card) => {
            const style = COLOR_STYLES[card.color];
            const isOpen = expandedId === card.id;
            return (
              <article
                key={card.id}
                className={`rounded-2xl border overflow-hidden ${style.card}`}
              >
                <div className="p-3.5 flex items-start justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold ${style.badge}`}
                    >
                      {card.label_zh}
                    </span>
                    <p className="text-xs text-[#57534E] thai-text mt-1">{card.label_th}</p>
                    <p className="text-[13px] font-bold text-[#1C1917] mt-1.5 leading-snug zh-text">
                      「{card.speak_zh}」
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setFullscreenCard(card)}
                      aria-label={`全螢幕出示「${card.label_zh}」`}
                      className="h-11 px-3 rounded-xl bg-[#1C1917] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer hover:bg-black transition-colors"
                    >
                      <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                      出示
                    </button>
                    <button
                      type="button"
                      onClick={() => playSpeech({ text: card.speak_zh })}
                      aria-label={`朗讀「${card.label_zh}」`}
                      className="h-11 px-3 rounded-xl bg-white border border-[#E4DFD4] text-[#1C1917] text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer hover:bg-[#FAF8F4] transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      發音
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : card.id)}
                  className="w-full min-h-[44px] px-3.5 border-t border-black/8 flex items-center justify-between text-xs font-semibold text-[#44403C] hover:bg-black/3 cursor-pointer"
                >
                  <span>查看台灣小吃隱形地雷成分 ({card.hidden_traps_zh.length})</span>
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {isOpen && (
                  <div className="px-3.5 pb-3.5 pt-2 border-t border-black/6 space-y-2">
                    <div className="text-[11px] font-mono text-[#78716C]">{card.pinyin}</div>
                    <ul className="space-y-1.5">
                      {card.hidden_traps_zh.map((trap, i) => (
                        <li
                          key={trap}
                          className="text-xs text-[#1C1917] flex items-start gap-1.5"
                        >
                          <AlertTriangle
                            className="w-3.5 h-3.5 text-[#C2410C] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>
                            <span>{trap}</span>
                            {card.hidden_traps_th[i] && (
                              <span className="block text-[11px] text-[#78716C] thai-text">
                                {card.hidden_traps_th[i]}
                              </span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Taiwan Life Avoidance Cards */}
      <section className="space-y-2.5" aria-label="台灣生活潛規則避雷">
        <div>
          <h3 className="text-[14px] font-bold text-[#1C1917]">
            台灣生活潛規則避雷指南
          </h3>
          <p className="text-xs text-[#57534E] thai-text mt-0.5">
            เรื่องน่ารู้ในชีวิตประจำวันไต้หวัน เพื่อไม่ให้ทำผิดพลาดโดยไม่รู้ตัว
          </p>
        </div>

        <div className="space-y-2.5">
          {LIFE_AVOIDANCE_CARDS.map((card) => (
            <article
              key={card.id}
              className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-2"
            >
              <div>
                <h4 className="text-[14px] font-bold text-[#1C1917]">{card.title_zh}</h4>
                <p className="text-xs text-[#57534E] thai-text mt-0.5">{card.title_th}</p>
              </div>
              <p className="text-xs text-[#44403C] leading-relaxed">{card.summary_zh}</p>
              <p className="text-[11px] text-[#78716C] thai-text leading-relaxed">
                {card.summary_th}
              </p>
              <ul className="space-y-1 pt-1">
                {card.tips_zh.map((tip) => (
                  <li key={tip} className="text-xs text-[#1C1917] flex items-start gap-1.5">
                    <span className="text-[#0F5C5C] font-bold" aria-hidden="true">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Packing Checklist */}
      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[14px] font-bold text-[#1C1917] flex items-center gap-1.5">
              <Luggage className="w-4 h-4 text-[#0F5C5C]" aria-hidden="true" />
              行前打包對照：泰國帶 vs. 台灣買
            </h3>
            <p className="text-xs text-[#57534E] thai-text mt-0.5">
              เช็กลิสต์จัดกระเป๋า (ระวังไฟไทย 220V ≠ ไต้หวัน 110V)
            </p>
          </div>
          <span className="text-xs font-semibold text-[#0F5C5C] tabular-nums shrink-0">
            {settings.packing_done_ids.length}/{PACKING_CHECKLIST.length}
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <div className="text-xs font-bold text-[#0F5C5C] mb-1.5">
              泰國必帶 / ควรนำมาจากไทย
            </div>
            <div className="space-y-1.5">
              {bringFromTh.map((item) => {
                const done = settings.packing_done_ids.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTogglePacking(item.id)}
                    aria-pressed={done}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] flex items-start gap-2.5 text-left cursor-pointer"
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#A8A29E] shrink-0 mt-0.5" />
                    )}
                    <span className="min-w-0">
                      <span
                        className={`block text-xs ${
                          done ? 'line-through text-[#78716C]' : 'text-[#1C1917] font-medium'
                        }`}
                      >
                        {item.item_zh}
                      </span>
                      <span className="block text-[11px] text-[#78716C] thai-text">
                        {item.item_th}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold text-[#C2410C] mb-1.5">
              來台灣再買 / แนะนำซื้อที่ไต้หวัน
            </div>
            <div className="space-y-1.5">
              {buyInTw.map((item) => {
                const done = settings.packing_done_ids.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTogglePacking(item.id)}
                    aria-pressed={done}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FFFDF5] border border-[#FDE68A] flex items-start gap-2.5 text-left cursor-pointer"
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                    )}
                    <span className="min-w-0">
                      <span
                        className={`block text-xs ${
                          done ? 'line-through text-[#78716C]' : 'text-[#1C1917] font-medium'
                        }`}
                      >
                        {item.item_zh}
                      </span>
                      <span className="block text-[11px] text-[#78716C] thai-text">
                        {item.item_th}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Fullscreen Diet Shield Card */}
      {fullscreenCard &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${fullscreenCard.label_zh}全螢幕飲食護盾卡`}
            className={`fixed inset-0 z-50 flex flex-col justify-between p-6 ${
              COLOR_STYLES[fullscreenCard.color].fullscreen
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-bold text-[#FEF08A]">
                飲食護盾 / 給店員看
              </span>
              <button
                type="button"
                onClick={() => setFullscreenCard(null)}
                aria-label="關閉全螢幕飲食卡"
                className="w-12 h-12 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="text-center space-y-5 my-auto py-4">
              <div className="text-xl font-bold text-[#FEF08A]">
                {fullscreenCard.label_zh}
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold leading-snug zh-text">
                {fullscreenCard.speak_zh}
              </div>
              <div className="text-sm text-white/80 font-mono">{fullscreenCard.pinyin}</div>
              <div className="text-base text-white/90 thai-text">{fullscreenCard.label_th}</div>
            </div>

            <button
              type="button"
              onClick={() => playSpeech({ text: fullscreenCard.speak_zh })}
              className="w-full h-14 rounded-2xl bg-white text-[#1C1917] text-base font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-5 h-5" aria-hidden="true" />
              播放語音給店員聽
            </button>
          </div>,
          document.body
        )}
    </div>
  );
}
