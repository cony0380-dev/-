import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertOctagon,
  Ambulance,
  CheckCircle2,
  ExternalLink,
  Mail,
  Phone,
  ShieldAlert,
  Siren,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import {
  SCAM_QUIZ_ITEMS,
  THAI_TRADE_OFFICE,
} from '../data/transitionGuide';
import { formatEmergencySpeech } from '../utils/transitionEngine';
import { playFeedbackTone, playSpeech } from '../services/audioService';

interface SosModalProps {
  isOpen: boolean;
  dormAddress: string;
  onOpen: () => void;
  onClose: () => void;
  onUpdateDormAddress: (address: string) => void;
}

export function SosModal({
  isOpen,
  dormAddress,
  onOpen,
  onClose,
  onUpdateDormAddress,
}: SosModalProps) {
  const [serviceMode, setServiceMode] = useState<'police' | 'ambulance'>('police');
  const [scamAnswers, setScamAnswers] = useState<Record<string, boolean>>({});

  const emergencyScript = useMemo(
    () => formatEmergencySpeech(serviceMode, dormAddress),
    [serviceMode, dormAddress]
  );

  const thaiOfficeMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${THAI_TRADE_OFFICE.name_zh} ${THAI_TRADE_OFFICE.address_zh}`
  )}`;

  const handleScamGuess = (id: string, guessedScam: boolean, actualScam: boolean) => {
    setScamAnswers((prev) => ({ ...prev, [id]: guessedScam }));
    playFeedbackTone(guessedScam === actualScam ? 'correct' : 'wrong');
  };

  return (
    <>
      {/* Global floating red SOS button anchored cleanly inside the phone shell */}
      <button
        type="button"
        onClick={onOpen}
        aria-label="開啟 SOS 緊急救援與 165 反詐面板"
        className="absolute bottom-[68px] right-3 z-40 h-12 min-w-[60px] px-3 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] active:scale-95 text-white shadow-[0_6px_20px_-4px_rgba(220,38,38,0.55)] border-2 border-white flex items-center justify-center gap-1 text-xs font-extrabold tracking-wide cursor-pointer transition-all"
      >
        <AlertOctagon className="w-4 h-4 shrink-0" aria-hidden="true" />
        SOS
      </button>

      {/* Portaled offline fullscreen SOS panel */}
      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="SOS 緊急救援、1990 泰語熱線與 165 反詐面板"
            className="fixed inset-0 z-50 bg-[#1C1917]/75 flex justify-center items-end md:items-center md:p-4"
          >
            <div className="w-full max-w-md max-h-[92dvh] bg-[#F7F5F0] rounded-t-[24px] md:rounded-[24px] flex flex-col overflow-hidden shadow-2xl">
              {/* Top Header */}
              <div className="bg-[#991B1B] text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
                <div>
                  <h2 className="text-base font-extrabold flex items-center gap-1.5">
                    <AlertOctagon className="w-5 h-5" aria-hidden="true" />
                    SOS 緊急救援與反詐
                  </h2>
                  <p className="text-[11px] text-white/85 thai-text">
                    ฉุกเฉิน 110/119 · สายด่วนภาษาไทย 1990 · แจ้งหลอกลวง 165 (ออฟไลน์)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="關閉 SOS 面板"
                  className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-4">
                {/* Huge 110 / 119 buttons */}
                <section className="grid grid-cols-2 gap-2.5">
                  <a
                    href="tel:110"
                    className="min-h-[68px] rounded-2xl bg-[#B91C1C] hover:bg-[#991B1B] text-white p-3 flex flex-col items-center justify-center gap-0.5 transition-colors"
                  >
                    <span className="text-2xl font-extrabold leading-none flex items-center gap-1.5 tabular-nums">
                      <Siren className="w-5 h-5" aria-hidden="true" />
                      110
                    </span>
                    <span className="text-[11px] font-semibold">報警 / แจ้งตำรวจ</span>
                  </a>

                  <a
                    href="tel:119"
                    className="min-h-[68px] rounded-2xl bg-[#C2410C] hover:bg-[#9A3412] text-white p-3 flex flex-col items-center justify-center gap-0.5 transition-colors"
                  >
                    <span className="text-2xl font-extrabold leading-none flex items-center gap-1.5 tabular-nums">
                      <Ambulance className="w-5 h-5" aria-hidden="true" />
                      119
                    </span>
                    <span className="text-[11px] font-semibold">救護車・火警</span>
                  </a>
                </section>

                {/* Editable Dorm Address & Auto-Injected Mandarin Script */}
                <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
                  <div>
                    <label
                      htmlFor="sos-dorm-address"
                      className="block text-xs font-bold text-[#1C1917]"
                    >
                      我的宿舍／住處地址（會自動帶入求救語音）
                    </label>
                    <p className="text-[11px] text-[#57534E] thai-text">
                      ที่อยู่หอพัก (ระบบจะใส่ลงในประโยคภาษาจีนให้อัตโนมัติ)
                    </p>
                  </div>
                  <input
                    id="sos-dorm-address"
                    type="text"
                    value={dormAddress}
                    onChange={(e) => onUpdateDormAddress(e.target.value)}
                    placeholder="桃園市中壢區中北路200號（中原大學）"
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] text-xs text-[#1C1917] focus:outline-none focus:border-[#991B1B]"
                  />

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setServiceMode('police')}
                      className={`h-10 rounded-xl text-xs font-bold cursor-pointer border ${
                        serviceMode === 'police'
                          ? 'bg-[#991B1B] text-white border-[#991B1B]'
                          : 'bg-[#FAF8F4] text-[#1C1917] border-[#E4DFD4]'
                      }`}
                    >
                      報警台詞 (110)
                    </button>
                    <button
                      type="button"
                      onClick={() => setServiceMode('ambulance')}
                      className={`h-10 rounded-xl text-xs font-bold cursor-pointer border ${
                        serviceMode === 'ambulance'
                          ? 'bg-[#C2410C] text-white border-[#C2410C]'
                          : 'bg-[#FAF8F4] text-[#1C1917] border-[#E4DFD4]'
                      }`}
                    >
                      叫救護車 (119)
                    </button>
                  </div>

                  <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3 text-sm font-bold text-[#7F1D1D] leading-relaxed zh-text">
                    {emergencyScript}
                  </div>

                  <button
                    type="button"
                    onClick={() => playSpeech({ text: emergencyScript })}
                    className="w-full h-12 rounded-xl bg-[#1C1917] hover:bg-black text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    一鍵朗讀求救中文給電話那頭聽
                  </button>
                </section>

                {/* 1990 Multilingual Hotline */}
                <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-2.5">
                  <div>
                    <h3 className="text-sm font-bold text-[#1C1917]">
                      1990 外來人士在臺生活諮詢服務熱線
                    </h3>
                    <p className="text-[11px] text-[#57534E] thai-text mt-0.5">
                      สายด่วนให้คำปรึกษาชีวิตในไต้หวัน (มีบริการภาษาไทย)
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] px-3 py-2 text-xs text-[#44403C] space-y-1">
                    <div>中／英／日語：<strong>24 小時全年無休</strong></div>
                    <div>泰／越／印／柬語：<strong>平日（週一至週五）09:00–17:00</strong></div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href="tel:1990"
                      className="h-11 rounded-xl bg-[#0F5C5C] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                      撥打 1990
                    </a>
                    <a
                      href="tel:886800001990"
                      className="h-11 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] text-[#1C1917] text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      886-800-001990
                    </a>
                  </div>
                </section>

                {/* 165 Anti-Scam Hotline + 3-Question Scam Quiz */}
                <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#1C1917] flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
                        165 反詐騙專線與快測
                      </h3>
                      <p className="text-[11px] text-[#57534E] thai-text mt-0.5">
                        สงสัยถูกหลอกโอนเงิน/ยืมบัญชี กดโทร 165 ทันที
                      </p>
                    </div>
                    <a
                      href="tel:165"
                      className="h-10 px-3 rounded-xl bg-[#C2410C] text-white text-xs font-extrabold flex items-center gap-1 shrink-0"
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      165
                    </a>
                  </div>

                  <div className="space-y-2.5">
                    {SCAM_QUIZ_ITEMS.map((item, idx) => {
                      const guess = scamAnswers[item.id];
                      const answered = typeof guess === 'boolean';
                      const isRight = answered && guess === item.isScam;
                      return (
                        <div
                          key={item.id}
                          className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] p-3 space-y-2"
                        >
                          <div className="text-xs font-semibold text-[#1C1917] leading-relaxed">
                            {idx + 1}. {item.scenario_zh}
                          </div>
                          <div className="text-[11px] text-[#78716C] thai-text leading-relaxed">
                            {item.scenario_th}
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleScamGuess(item.id, true, item.isScam)}
                              className={`h-10 rounded-xl text-xs font-bold border cursor-pointer ${
                                answered && guess === true
                                  ? 'bg-[#DC2626] text-white border-[#DC2626]'
                                  : 'bg-white text-[#991B1B] border-[#FECACA]'
                              }`}
                            >
                              這是詐騙！
                            </button>
                            <button
                              type="button"
                              onClick={() => handleScamGuess(item.id, false, item.isScam)}
                              className={`h-10 rounded-xl text-xs font-bold border cursor-pointer ${
                                answered && guess === false
                                  ? 'bg-[#059669] text-white border-[#059669]'
                                  : 'bg-white text-[#065F46] border-[#A7F3D0]'
                              }`}
                            >
                              正常可配合
                            </button>
                          </div>
                          {answered && (
                            <div
                              className={`rounded-lg p-2.5 text-[11px] leading-relaxed flex items-start gap-1.5 ${
                                isRight
                                  ? 'bg-[#ECFDF5] text-[#065F46]'
                                  : 'bg-[#FEF2F2] text-[#991B1B]'
                              }`}
                            >
                              {isRight ? (
                                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                              ) : (
                                <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                              )}
                              <div>
                                <div>{item.explanation_zh}</div>
                                <div className="thai-text opacity-90 mt-0.5">
                                  {item.explanation_th}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Thai Trade and Economic Office Offline Card */}
                <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-2.5">
                  <div>
                    <h3 className="text-sm font-bold text-[#1C1917]">
                      {THAI_TRADE_OFFICE.name_zh}
                    </h3>
                    <p className="text-[11px] text-[#57534E] thai-text mt-0.5">
                      {THAI_TRADE_OFFICE.name_th}
                    </p>
                  </div>
                  <div className="text-xs text-[#44403C] space-y-1">
                    <div>地址：{THAI_TRADE_OFFICE.address_zh}</div>
                    <div>服務時間：{THAI_TRADE_OFFICE.hours}</div>
                    <div>{THAI_TRADE_OFFICE.citizen_ext}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <a
                      href={`tel:${THAI_TRADE_OFFICE.phone}`}
                      className="h-11 rounded-xl bg-[#0F5C5C] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                      {THAI_TRADE_OFFICE.phone}
                    </a>
                    <a
                      href={`mailto:${THAI_TRADE_OFFICE.email}`}
                      className="h-11 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] text-[#1C1917] text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Mail className="w-4 h-4" aria-hidden="true" />
                      Email
                    </a>
                  </div>
                  <a
                    href={thaiOfficeMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] text-[#1C1917] text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    開啟地圖導航
                  </a>
                </section>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
