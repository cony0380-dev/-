import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { dataService } from './services/dataService';
import { transitionService } from './services/transitionService';
import { speakTaiwanMandarin, stopSpeaking } from './services/audioService';
import type { UserTransitionSettings } from './data/transitionGuide';
import type {
  CoachResponse,
  ColorLens,
  FadeLevel,
  ScenarioItem,
  SlotOption,
  StageFilter,
  UserLearningState,
} from './types/curriculum';
import { resolveScenarioChunks, type ResolvedChunk } from './utils/sentenceEngine';
import { BottomNav, type AppTab } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { StudyView } from './components/StudyView';
import { QuizView } from './components/QuizView';
import { CampusMapView } from './components/CampusMapView';
import { SurvivalCardView } from './components/SurvivalCardView';
import { TransitionHubView } from './components/TransitionHubView';
import { SosModal } from './components/SosModal';
import { ProgressView } from './components/ProgressView';
import { ChunkSheet } from './components/ChunkSheet';
import { OfflineIndicator } from './components/OfflineIndicator';

export default function App() {
  const [scenarios, setScenarios] = useState<ScenarioItem[]>(() => dataService.getScenarios());
  const [learningState, setLearningState] = useState<UserLearningState>(() =>
    dataService.getLearningState()
  );
  const [transitionSettings, setTransitionSettings] = useState<UserTransitionSettings>(() =>
    transitionService.getSettings()
  );
  const [isSosOpen, setIsSosOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [quizMistakeOnly, setQuizMistakeOnly] = useState(false);
  const [activeScenarioId, setActiveScenarioId] = useState<string>(
    () => scenarios[5]?.id ?? scenarios[0].id
  );
  const [stageFilter, setStageFilter] = useState<StageFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [fadeLevel, setFadeLevel] = useState<FadeLevel>(0);
  const [selectedChunkId, setSelectedChunkId] = useState<string | null>(null);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const [{ scenarios: loaded }] = await Promise.all([
        dataService.fetchScenariosRemote(),
        dataService.syncFromRemote().then((merged) => {
          if (active) setLearningState(merged);
        }),
        transitionService.syncFromRemote().then((merged) => {
          if (active) setTransitionSettings(merged);
        }),
      ]);
      if (active && loaded.length > 0) setScenarios(loaded);
    })();
    return () => {
      active = false;
      stopSpeaking();
    };
  }, []);

  const activeScenario = useMemo(
    () => scenarios.find((s) => s.id === activeScenarioId) ?? scenarios[0],
    [scenarios, activeScenarioId]
  );

  const activeIndex = useMemo(
    () => scenarios.findIndex((s) => s.id === activeScenario.id),
    [scenarios, activeScenario.id]
  );

  const resolvedChunks = useMemo(
    () => resolveScenarioChunks(activeScenario, learningState.slotSelections[activeScenario.id]),
    [activeScenario, learningState.slotSelections]
  );

  const selectedChunk: ResolvedChunk | null = useMemo(
    () => (selectedChunkId ? resolvedChunks.find((c) => c.id === selectedChunkId) ?? null : null),
    [selectedChunkId, resolvedChunks]
  );

  const handleSpeak = useCallback(
    (key: string, text: string, audioUrl?: string) => {
      speakTaiwanMandarin({
        text,
        audioUrl,
        rate: learningState.preferredSpeed,
        onStart: () => setSpeakingKey(key),
        onEnd: () => setSpeakingKey((prev) => (prev === key ? null : prev)),
      });
    },
    [learningState.preferredSpeed]
  );

  const handleOpenScenario = useCallback((scenarioId: string) => {
    stopSpeaking();
    setSpeakingKey(null);
    setActiveScenarioId(scenarioId);
    setSelectedChunkId(null);
    setFadeLevel(0);
    setActiveTab('study');
    setLearningState(dataService.recordScenarioPracticed(scenarioId));
    mainRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleChangeTab = useCallback(
    (tab: AppTab) => {
      stopSpeaking();
      setSpeakingKey(null);
      setSelectedChunkId(null);
      if (tab !== 'quiz') setQuizMistakeOnly(false);
      setActiveTab(tab);
      if (tab === 'study') {
        setLearningState(dataService.recordScenarioPracticed(activeScenarioId));
      }
      mainRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeScenarioId]
  );

  const handleChangeLens = useCallback((lens: ColorLens) => {
    setLearningState(dataService.setPreferences({ preferredLens: lens }));
  }, []);

  const handleToggleSpeed = useCallback(() => {
    const nextSpeed = learningState.preferredSpeed === 1.0 ? 0.75 : 1.0;
    setLearningState(dataService.setPreferences({ preferredSpeed: nextSpeed }));
  }, [learningState.preferredSpeed]);

  const handleToggleBookmark = useCallback((scenarioId: string) => {
    setLearningState(dataService.toggleBookmark(scenarioId));
  }, []);

  const handleSelectSlotOption = useCallback(
    (chunkId: string, option: SlotOption) => {
      const next = dataService.saveSlotSelection(activeScenario.id, chunkId, option.label);
      setLearningState(next);
      handleSpeak(`opt-${chunkId}-${option.label}`, option.label, option.audio_url);
    },
    [activeScenario.id, handleSpeak]
  );

  const handleToggleSaveChunk = useCallback(
    (chunk: ResolvedChunk) => {
      const next = dataService.toggleSavedChunk({
        scenarioId: activeScenario.id,
        chunkId: chunk.id,
        text: chunk.displayText,
        thai: chunk.displayThai,
        pinyin: chunk.displayPinyin,
        difficulty_tag: chunk.difficulty_tag,
      });
      setLearningState(next);
    },
    [activeScenario.id]
  );

  const handleRemoveSavedChunk = useCallback((scenarioId: string, chunkId: string) => {
    setLearningState(
      dataService.toggleSavedChunk({
        scenarioId,
        chunkId,
        text: '',
        thai: '',
        pinyin: '',
        difficulty_tag: 'normal',
      })
    );
  }, []);

  const handleQuizAnswer = useCallback(
    (isCorrect: boolean) => {
      setLearningState(dataService.recordQuizResult(activeScenario.id, isCorrect));
    },
    [activeScenario.id]
  );

  const handleQuizRecordById = useCallback((scenarioId: string, isCorrect: boolean) => {
    setLearningState(dataService.recordQuizResult(scenarioId, isCorrect));
  }, []);

  const handleCoachSuccess = useCallback(
    (response: CoachResponse) => {
      let next = dataService.recordStepComplete(activeScenario.id, 'step4_coach');
      if (response.traffic_light === 'green') {
        next = dataService.recordStepComplete(activeScenario.id, 'step5_compare');
      }
      for (const issue of response.detected_issues) {
        next = dataService.recordMistake({
          scenario_id: activeScenario.id,
          vocab: issue.excerpt || issue.suggestion_zh,
          mistake_type: issue.category,
          note: `${issue.suggestion_zh}｜${issue.explanation_th}`,
          tocfl_a2_tags: activeScenario.tocfl_a2_tags,
        });
      }
      setLearningState(next);
    },
    [activeScenario.id, activeScenario.tocfl_a2_tags]
  );

  const handleRemoveMistake = useCallback((mistakeId: string) => {
    setLearningState(dataService.removeMistake(mistakeId));
  }, []);

  const handleStartMistakeQuiz = useCallback(() => {
    setQuizMistakeOnly(true);
    setActiveTab('quiz');
    mainRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleResetProgress = useCallback(() => {
    stopSpeaking();
    setSpeakingKey(null);
    setLearningState(dataService.resetAllProgress());
  }, []);

  const handleUpdateEntryDate = useCallback((date: string) => {
    setTransitionSettings(transitionService.updateEntryDate(date));
  }, []);

  const handleUpdateDormAddress = useCallback((address: string) => {
    setTransitionSettings(transitionService.updateDormAddress(address));
  }, []);

  const handleToggleChecklist = useCallback((id: string) => {
    setTransitionSettings(transitionService.toggleChecklistItem(id));
  }, []);

  const handleTogglePacking = useCallback((id: string) => {
    setTransitionSettings(transitionService.togglePackingItem(id));
  }, []);

  const handleToggleIcebreaker = useCallback((id: string) => {
    setTransitionSettings(transitionService.toggleIcebreaker(id));
  }, []);

  const handleLogMood = useCallback((date: string, score: 1 | 2 | 3 | 4 | 5) => {
    setTransitionSettings(transitionService.logMood(date, score));
  }, []);

  const isSelectedChunkSaved = selectedChunk
    ? learningState.savedChunks.some(
        (c) => c.scenarioId === activeScenario.id && c.chunkId === selectedChunk.id
      )
    : false;

  return (
    <div className="h-[100dvh] bg-[#EAE6DC] flex justify-center md:items-center md:px-4 overflow-hidden">
      <div className="relative w-full max-w-md h-full md:h-[min(calc(100dvh-3rem),860px)] bg-[#F7F5F0] md:rounded-[28px] md:border md:border-[#D8D1C4] md:shadow-[0_18px_50px_-24px_rgba(28,25,23,0.28)] flex flex-col overflow-hidden">
        <OfflineIndicator />
        <main ref={mainRef} className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
          {activeTab === 'home' && (
            <HomeView
              scenarios={scenarios}
              learningState={learningState}
              stageFilter={stageFilter}
              searchQuery={searchQuery}
              onStageFilterChange={setStageFilter}
              onSearchQueryChange={setSearchQuery}
              onSelectScenario={handleOpenScenario}
              onToggleBookmark={handleToggleBookmark}
              onOpenSurvivalCards={() => handleChangeTab('survival')}
              onOpenCampusMap={() => handleChangeTab('campus')}
              onOpenHub={() => handleChangeTab('hub')}
              onOpenQuiz={() => handleChangeTab('quiz')}
            />
          )}

          {activeTab === 'study' && (
            <StudyView
              scenario={activeScenario}
              slotSelections={learningState.slotSelections[activeScenario.id]}
              colorLens={learningState.preferredLens}
              fadeLevel={fadeLevel}
              speed={learningState.preferredSpeed}
              isBookmarked={learningState.bookmarkedScenarioIds.includes(activeScenario.id)}
              isMastered={Boolean(learningState.progressByScenario[activeScenario.id]?.mastered)}
              steps={learningState.progressByScenario[activeScenario.id]?.steps}
              speakingKey={speakingKey}
              hasPrev={activeIndex > 0}
              hasNext={activeIndex < scenarios.length - 1}
              onBack={() => handleChangeTab('home')}
              onChangeLens={handleChangeLens}
              onChangeFade={setFadeLevel}
              onToggleSpeed={handleToggleSpeed}
              onToggleBookmark={() => handleToggleBookmark(activeScenario.id)}
              onSpeak={handleSpeak}
              onOpenChunk={(chunk) => setSelectedChunkId(chunk.id)}
              onSelectSlotOption={handleSelectSlotOption}
              onQuizAnswer={handleQuizAnswer}
              onCoachSuccess={handleCoachSuccess}
              onPrevScenario={() => {
                if (activeIndex > 0) handleOpenScenario(scenarios[activeIndex - 1].id);
              }}
              onNextScenario={() => {
                if (activeIndex < scenarios.length - 1)
                  handleOpenScenario(scenarios[activeIndex + 1].id);
              }}
            />
          )}

          {activeTab === 'quiz' && (
            <QuizView
              key={quizMistakeOnly ? 'mistake-quiz' : 'all-quiz'}
              scenarios={scenarios}
              mistakes={learningState.mistakes}
              initialMistakeOnly={quizMistakeOnly}
              speed={learningState.preferredSpeed}
              speakingKey={speakingKey}
              onSpeak={handleSpeak}
              onToggleSpeed={handleToggleSpeed}
              onRecordResult={handleQuizRecordById}
              onOpenScenarioStudy={handleOpenScenario}
            />
          )}

          {activeTab === 'campus' && (
            <CampusMapView
              speakingKey={speakingKey}
              onSpeak={handleSpeak}
              onOpenScenario={handleOpenScenario}
            />
          )}

          {activeTab === 'survival' && (
            <SurvivalCardView
              scenarios={scenarios}
              speakingKey={speakingKey}
              onSpeak={handleSpeak}
              onOpenCampusMap={() => handleChangeTab('campus')}
            />
          )}

          {activeTab === 'hub' && (
            <TransitionHubView
              settings={transitionSettings}
              onUpdateEntryDate={handleUpdateEntryDate}
              onToggleChecklist={handleToggleChecklist}
              onTogglePacking={handleTogglePacking}
              onToggleIcebreaker={handleToggleIcebreaker}
              onLogMood={handleLogMood}
              onOpenCampusMap={() => handleChangeTab('campus')}
              onOpenSurvivalCards={() => handleChangeTab('survival')}
              onOpenQuiz={() => handleChangeTab('quiz')}
              onOpenSos={() => setIsSosOpen(true)}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressView
              scenarios={scenarios}
              learningState={learningState}
              speakingKey={speakingKey}
              onOpenScenario={handleOpenScenario}
              onSpeak={handleSpeak}
              onRemoveSavedChunk={handleRemoveSavedChunk}
              onRemoveMistake={handleRemoveMistake}
              onStartMistakeQuiz={handleStartMistakeQuiz}
              onResetProgress={handleResetProgress}
            />
          )}
        </main>

        <BottomNav activeTab={activeTab} onChangeTab={handleChangeTab} />

        <SosModal
          isOpen={isSosOpen}
          dormAddress={transitionSettings.dorm_address}
          onOpen={() => setIsSosOpen(true)}
          onClose={() => setIsSosOpen(false)}
          onUpdateDormAddress={handleUpdateDormAddress}
        />

        <ChunkSheet
          chunk={selectedChunk}
          scenarioId={activeScenario.id}
          isSaved={isSelectedChunkSaved}
          speakingKey={speakingKey}
          onClose={() => setSelectedChunkId(null)}
          onSpeak={handleSpeak}
          onSelectSlotOption={handleSelectSlotOption}
          onToggleSaveChunk={handleToggleSaveChunk}
        />
      </div>
    </div>
  );
}
