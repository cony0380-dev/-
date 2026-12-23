import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Mic,
  Repeat2,
  Send,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import type {
  CoachResponse,
  ColorLens,
  FadeLevel,
  ScenarioItem,
  SlotOption,
  SpeechSpeed,
  StepCompletion,
} from '../types/curriculum';
import { buildResolvedSentence, resolveScenarioChunks, type ResolvedChunk } from '../utils/sentenceEngine';
import { buildQuizOptions } from '../utils/quizEngine';
import { dataService } from '../services/dataService';
import { playFeedbackTone } from '../services/audioService';
import { mapMicrophoneError, pickSupportedAudioMimeType } from '../utils/audioCodec';

interface StudyViewProps {
  scenario: ScenarioItem;
  slotSelections?: Record<string, string>;
  colorLens: ColorLens;
  fadeLevel: FadeLevel;
  speed: SpeechSpeed;
  isBookmarked: boolean;
  isMastered: boolean;
  steps?: StepCompletion;
  speakingKey: string | null;
  hasPrev: boolean;
  hasNext: boolean;
  onBack: () => void;
  onChangeLens: (lens: ColorLens) => void;
  onChangeFade: (fade: FadeLevel) => void;
  onToggleSpeed: () => void;
  onToggleBookmark: () => void;
  onSpeak: (key: string, text: string, audioUrl?: string) => void;
  onOpenChunk: (chunk: ResolvedChunk) => void;
  onSelectSlotOption: (chunkId: string, option: SlotOption) => void;
  onQuizAnswer: (isCorrect: boolean) => void;
  onCoachSuccess: (response: CoachResponse) => void;
  onPrevScenario: () => void;
  onNextScenario: () => void;
}

const ROLE_STYLES = {
  polite: 'bg-[#EFF6FF] border-[#93C5FD] text-[#1E3A8A]',
  target: 'bg-[#ECFDF5] border-[#6EE7B7] text-[#065F46]',
  alert: 'bg-[#FFFBEB] border-[#FCD34D] text-[#92400E]',
};

const DIFF_STYLES = {
  teochew_bonus: 'bg-[#FDF4FF] border-[#E879F9] text-[#701A75]',
  radical_clue: 'bg-[#EFF6FF] border-[#60A5FA] text-[#1E40AF]',
  taiwan_trap: 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]',
  normal: 'bg-[#FAF8F4] border-[#E4DFD4] text-[#1C1917]',
};

export function StudyView({
  scenario,
  slotSelections,
  colorLens,
  fadeLevel,
  speed,
  isBookmarked,
  isMastered,
  speakingKey,
  hasPrev,
  hasNext,
  onBack,
  onChangeLens,
  onChangeFade,
  onToggleSpeed,
  onToggleBookmark,
  onSpeak,
  onOpenChunk,
  onQuizAnswer,
  onCoachSuccess,
  onPrevScenario,
  onNextScenario,
}: StudyViewProps) {
  const [coachInput, setCoachInput] = useState('');
  const [coachReply, setCoachReply] = useState<CoachResponse | null>(null);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [coachErrorDetail, setCoachErrorDetail] = useState<string | null>(null);
  const [suggestNewTab, setSuggestNewTab] = useState(false);
  const [coachLoading, setCoachLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
    seconds: number;
  } | null>(null);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [quickQuizPicked, setQuickQuizPicked] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (recordedAudio?.previewUrl) URL.revokeObjectURL(recordedAudio.previewUrl);
    };
  }, [recordedAudio?.previewUrl]);

  const resolvedChunks = useMemo(
    () => resolveScenarioChunks(scenario, slotSelections),
    [scenario, slotSelections]
  );
  const fullSentence = useMemo(() => buildResolvedSentence(resolvedChunks), [resolvedChunks]);
  const quizOptions = useMemo(() => buildQuizOptions(scenario), [scenario]);

  const stopRecording = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    setCoachError(null);
    setCoachErrorDetail(null);
    setSuggestNewTab(false);

    const inIframe = (() => {
      try {
        return typeof window !== 'undefined' && window.self !== window.top;
      } catch {
        return true;
      }
    })();

    const policyBlocked = (() => {
      if (typeof document === 'undefined') return false;
      const doc = document as Document & {
        permissionsPolicy?: { allowsFeature?: (feature: string) => boolean };
        featurePolicy?: { allowsFeature?: (feature: string) => boolean };
      };
      const policy = doc.permissionsPolicy ?? doc.featurePolicy;
      try {
        return policy?.allowsFeature?.('microphone') === false;
      } catch {
        return false;
      }
    })();

    if (policyBlocked) {
      const mapped = mapMicrophoneError(
        { name: 'NotAllowedError', message: 'Permissions policy blocks microphone in this iframe.' },
        { policyBlocked: true, inIframe }
      );
      setCoachError(`${mapped.zh}\n${mapped.th}`);
      setCoachErrorDetail(mapped.detail ?? null);
      setSuggestNewTab(Boolean(mapped.suggestNewTab));
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCoachError('此瀏覽器或非 HTTPS 連線不支援麥克風錄音，請改用新分頁開啟或直接輸入中文句子。');
      setSuggestNewTab(inIframe);
      return;
    }

    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredMime = pickSupportedAudioMimeType();
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(
          stream,
          preferredMime ? { mimeType: preferredMime } : undefined
        );
      } catch {
        recorder = new MediaRecorder(stream);
      }

      recorderRef.current = recorder;
      chunksRef.current = [];
      let elapsed = 0;
      setRecordSeconds(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const mimeType = recorder.mimeType || preferredMime || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const previewUrl = URL.createObjectURL(blob);
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          setRecordedAudio((prev) => {
            if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
            return {
              base64: dataUrl,
              mimeType,
              previewUrl,
              seconds: Math.max(1, elapsed),
            };
          });
        };
        reader.readAsDataURL(blob);
        stream?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };

      recorder.start();
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        elapsed += 1;
        setRecordSeconds(elapsed);
        if (elapsed >= 20) {
          stopRecording();
        }
      }, 1000);
    } catch (err) {
      stream?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      const mapped = mapMicrophoneError(err, { inIframe });
      setCoachError(`${mapped.zh}\n${mapped.th}`);
      setCoachErrorDetail(mapped.detail ?? null);
      setSuggestNewTab(Boolean(mapped.suggestNewTab));
    }
  };

  const handleClearAudio = () => {
    setRecordedAudio((prev) => {
      if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    setRecordSeconds(0);
  };

  const handleCoachSubmit = async () => {
    if ((!coachInput.trim() && !recordedAudio) || coachLoading) return;
    setCoachLoading(true);
    setCoachError(null);
    setCoachErrorDetail(null);
    setSuggestNewTab(false);
    setCoachReply(null);
    try {
      const res = await dataService.requestCoachFeedback({
        scenarioId: scenario.id,
        scene: scenario.scene,
        studentText: coachInput,
        audioBase64: recordedAudio?.base64,
        mimeType: recordedAudio?.mimeType,
        taiwanSpoken: scenario.taiwan_spoken,
        standardText: scenario.standard_text,
      });
      setCoachReply(res);
      onCoachSuccess(res);
    } catch (err) {
      setCoachError(err instanceof Error ? err.message : '送出評估失敗，請稍後再試。');
    } finally {
      setCoachLoading(false);
    }
  };

  return (
    <div className="px-4 pt-3 pb-24 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="h-10 px-2 -ml-2 rounded-xl text-xs font-semibold text-[#57534E] hover:text-[#1C1917] flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          返回清單
        </button>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleSpeed}
            className="h-9 px-2.5 rounded-lg bg-white border border-[#E4DFD4] text-xs font-bold text-[#0F5C5C] tabular-nums cursor-pointer"
          >
            {speed === 0.75 ? '0.75x 慢速' : '1.0x 原速'}
          </button>
          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={isBookmarked ? '取消收藏' : '收藏情境'}
            className="w-9 h-9 rounded-lg bg-white border border-[#E4DFD4] flex items-center justify-center cursor-pointer"
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-[#C2410C] text-[#C2410C]' : 'text-[#78716C]'}`} />
          </button>
        </div>
      </div>

      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold text-[#0F5C5C]">{scenario.lesson}</div>
            <h1 className="text-lg font-bold text-[#1C1917] mt-0.5 zh-text">{scenario.scene}</h1>
            <p className="text-xs text-[#57534E] thai-text mt-0.5">{scenario.title_th}</p>
          </div>
          {isMastered && <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0" />}
        </div>

        {/* Lens Switcher */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#ECE8DF]">
          {(
            [
              { id: 'role', label: '語意分色' },
              { id: 'difficulty', label: '台語/陷阱' },
              { id: 'clean', label: '純淨模式' },
            ] as const
          ).map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => onChangeLens(l.id)}
              className={`h-8 rounded-lg text-xs font-semibold cursor-pointer ${
                colorLens === l.id ? 'bg-white text-[#0F5C5C] shadow-xs' : 'text-[#57534E]'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        {/* Interactive Chunks with Slots */}
        <div className="flex flex-wrap gap-2 pt-1">
          {resolvedChunks.map((chunk) => {
            const cls =
              colorLens === 'role'
                ? ROLE_STYLES[chunk.role]
                : colorLens === 'difficulty'
                ? DIFF_STYLES[chunk.difficulty_tag]
                : 'bg-[#FAF8F4] border-[#E4DFD4] text-[#1C1917]';
            return (
              <button
                key={chunk.id}
                type="button"
                onClick={() => onOpenChunk(chunk)}
                className={`px-3 py-2 rounded-xl border text-left transition-transform active:scale-95 cursor-pointer ${cls} ${
                  fadeLevel >= 3 ? 'opacity-20 blur-[1px]' : fadeLevel === 2 ? 'opacity-65' : ''
                }`}
              >
                <div className="text-[15px] font-bold flex items-center gap-1 zh-text">
                  {chunk.displayText}
                  {chunk.is_slot && <Repeat2 className="w-3.5 h-3.5 text-[#C2410C]" />}
                </div>
                {fadeLevel === 0 && (
                  <div className="text-[10px] font-mono opacity-80 mt-0.5">{chunk.displayPinyin}</div>
                )}
                {fadeLevel <= 1 && (
                  <div className="text-[10px] opacity-85 thai-text">{chunk.displayThai}</div>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onSpeak(`full-${scenario.id}`, fullSentence, scenario.audio_url)}
          className="w-full h-11 rounded-xl bg-[#0F5C5C] hover:bg-[#0B4747] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
          {speakingKey === `full-${scenario.id}` ? '播放中…' : '朗讀整句台灣口語'}
        </button>

        {/* Fade Challenge Slider */}
        <div className="grid grid-cols-4 gap-1 pt-1">
          {([0, 1, 2, 3] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => onChangeFade(lvl)}
              className={`h-8 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                fadeLevel === lvl
                  ? 'bg-[#C2410C] text-white border-[#C2410C]'
                  : 'bg-[#FAF8F4] text-[#57534E] border-[#E4DFD4]'
              }`}
            >
              {lvl === 0 ? '全顯' : lvl === 1 ? '去拼音' : lvl === 2 ? '淡化' : '全盲'}
            </button>
          ))}
        </div>
      </section>

      {/* Textbook vs Spoken Compare */}
      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-2 text-xs">
        <div className="font-bold text-[#1C1917]">課本標準句 vs. 台灣實際說法</div>
        <div className="rounded-xl bg-[#FAF8F4] px-3 py-2 text-[#57534E]">
          當代課本：{scenario.standard_text}
        </div>
        <div className="rounded-xl bg-[#ECFDF5] px-3 py-2 text-[#065F46] font-semibold">
          台灣日常：{scenario.taiwan_spoken}
        </div>
        {scenario.grammar_note_th && (
          <p className="text-[11px] text-[#57534E] thai-text pt-1">{scenario.grammar_note_th}</p>
        )}
      </section>

      {/* Step 03 Quick Blind Quiz */}
      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-2.5">
        <div className="text-xs font-bold text-[#1C1917]">盲聽快測（選正確泰文語意）</div>
        <div className="space-y-1.5">
          {quizOptions.map((opt) => {
            const chosen = quickQuizPicked === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setQuickQuizPicked(opt.id);
                  playFeedbackTone(opt.isCorrect ? 'correct' : 'wrong');
                  onQuizAnswer(opt.isCorrect);
                }}
                className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs thai-text cursor-pointer ${
                  quickQuizPicked
                    ? opt.isCorrect
                      ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46] font-semibold'
                      : chosen
                      ? 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]'
                      : 'bg-[#FAF8F4] border-[#E4DFD4] text-[#78716C]'
                    : 'bg-[#FAF8F4] border-[#E4DFD4] text-[#1C1917]'
                }`}
              >
                {opt.labelTh}
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 04 Coach */}
      <section className="rounded-2xl bg-white border border-[#E4DFD4] p-4 space-y-3">
        <div>
          <div className="text-xs font-bold text-[#1C1917]">Step 04：20 秒語音對話與糾音教練</div>
          <p className="text-[11px] text-[#57534E] thai-text mt-0.5">
            อัดเสียงพูดไม่เกิน 20 วินาที หรือพิมพ์ประโยคเพื่อรับคำแนะนำจากโค้ช AI
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => (isRecording ? stopRecording() : void startRecording())}
            disabled={coachLoading}
            className={`h-11 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors disabled:opacity-50 ${
              isRecording
                ? 'bg-[#DC2626] text-white'
                : 'bg-[#FFF7ED] border border-[#FDBA74] text-[#C2410C] hover:bg-[#FFEDD5]'
            }`}
          >
            {isRecording ? (
              <>
                <Square className="w-3.5 h-3.5 fill-white" />
                停止 ({recordSeconds}s)
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                {recordedAudio ? '重錄語音' : '開始錄音'}
              </>
            )}
          </button>

          {recordedAudio && !isRecording && (
            <div className="flex-1 min-w-0 flex items-center gap-2 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] px-2.5 h-11">
              <audio controls src={recordedAudio.previewUrl} className="h-8 flex-1 min-w-0" />
              <button
                type="button"
                onClick={handleClearAudio}
                aria-label="刪除錄音"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#78716C] hover:text-[#DC2626] cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={coachInput}
            onChange={(e) => setCoachInput(e.target.value)}
            placeholder="也可補充輸入中文句子…"
            className="flex-1 min-w-0 w-full h-11 px-3 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] text-xs"
          />
          <button
            type="button"
            disabled={coachLoading || isRecording || (!coachInput.trim() && !recordedAudio)}
            onClick={() => void handleCoachSubmit()}
            className="h-11 px-3.5 rounded-xl bg-[#0F5C5C] text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50 shrink-0 whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            {coachLoading ? '分析中…' : '送出'}
          </button>
        </div>

        {coachError && (
          <div
            role="alert"
            className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3 py-2.5 text-xs text-[#991B1B] space-y-2 leading-relaxed"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0 space-y-1">
                <div className="whitespace-pre-line break-words">{coachError}</div>
                {coachErrorDetail && (
                  <div className="text-[11px] font-mono text-[#7F1D1D]/80 break-all">
                    錯誤原因：{coachErrorDetail}
                  </div>
                )}
              </div>
            </div>
            {suggestNewTab && typeof window !== 'undefined' && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white border border-[#FCA5A5] text-[11px] font-bold text-[#991B1B] hover:bg-[#FEE2E2]"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                在新分頁開啟此頁面並授權麥克風
              </a>
            )}
          </div>
        )}

        {coachReply && (
          <div className="rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] p-3.5 space-y-2.5 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block w-2.5 h-2.5 rounded-full shrink-0 ${
                    coachReply.traffic_light === 'green'
                      ? 'bg-[#059669]'
                      : coachReply.traffic_light === 'yellow'
                      ? 'bg-[#D97706]'
                      : 'bg-[#DC2626]'
                  }`}
                  aria-hidden="true"
                />
                <span className="font-bold text-[#1C1917]">
                  {coachReply.traffic_light === 'green'
                    ? '綠燈・很自然'
                    : coachReply.traffic_light === 'yellow'
                    ? '黃燈・再修一點'
                    : '紅燈・再試一次'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSpeak(`coach-reply-${scenario.id}`, coachReply.roleplay_reply_zh)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F5C5C] cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                聽回覆
              </button>
            </div>

            <div className="rounded-lg bg-white border border-[#E4DFD4] px-3 py-2 text-sm font-bold text-[#0F5C5C] zh-text">
              「{coachReply.roleplay_reply_zh}」
            </div>

            <div className="text-[#44403C] thai-text leading-relaxed">
              {coachReply.feedback_th}
            </div>

            {coachReply.pronunciation_tip && (
              <div className="rounded-lg bg-[#FFFBEB] border border-[#FDE68A] px-3 py-2 text-[11px] text-[#92400E] leading-relaxed">
                <strong>發音小提示：</strong>
                {coachReply.pronunciation_tip}
              </div>
            )}

            {coachReply.detected_issues.length > 0 && (
              <div className="space-y-1.5 pt-0.5">
                <div className="text-[11px] font-bold text-[#991B1B]">偵測到的調整建議：</div>
                {coachReply.detected_issues.map((issue, idx) => (
                  <div
                    key={`${issue.category}-${idx}`}
                    className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-2.5 py-2 text-[11px] space-y-0.5"
                  >
                    <div className="font-bold text-[#991B1B]">
                      {issue.category}：{issue.excerpt || '句型／禮貌詞'}
                    </div>
                    <div className="text-[#1C1917]">建議說：{issue.suggestion_zh}</div>
                    <div className="text-[#57534E] thai-text">{issue.explanation_th}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={!hasPrev}
          onClick={onPrevScenario}
          className="h-11 rounded-xl bg-white border border-[#E4DFD4] text-xs font-semibold text-[#1C1917] flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          上一個情境
        </button>
        <button
          type="button"
          disabled={!hasNext}
          onClick={onNextScenario}
          className="h-11 rounded-xl bg-white border border-[#E4DFD4] text-xs font-semibold text-[#1C1917] flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer"
        >
          下一個情境
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
