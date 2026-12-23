import type {
  ScenarioItem,
  SentenceChunk,
  StageFilter,
  UserLearningState,
} from '../types/curriculum';

export interface ResolvedChunk extends SentenceChunk {
  displayText: string;
  displayThai: string;
  displayPinyin: string;
  displayAudioUrl?: string;
}

export function resolveScenarioChunks(
  scenario: ScenarioItem,
  selections?: Record<string, string>
): ResolvedChunk[] {
  return scenario.chunks.map((chunk) => {
    const selectedLabel = selections?.[chunk.id];
    const matchedOpt =
      chunk.is_slot && selectedLabel
        ? chunk.slot_options?.find((o) => o.label === selectedLabel)
        : undefined;
    return {
      ...chunk,
      displayText: matchedOpt?.label ?? chunk.text,
      displayThai: matchedOpt?.thai ?? chunk.thai,
      displayPinyin: matchedOpt?.pinyin ?? chunk.pinyin,
      displayAudioUrl: matchedOpt?.audio_url ?? chunk.audio_url,
    };
  });
}

export function buildResolvedSentence(chunks: ResolvedChunk[]): string {
  return chunks.map((c) => c.displayText).join('');
}

export function filterScenarios(
  scenarios: ScenarioItem[],
  stage: StageFilter,
  rawQuery: string
): ScenarioItem[] {
  const q = rawQuery.trim().toLowerCase();
  return scenarios.filter((item) => {
    if (stage !== 'all' && item.stage !== stage) return false;
    if (!q) return true;
    const haystack = [
      item.scene,
      item.title_th,
      item.lesson,
      item.standard_text,
      item.taiwan_spoken,
      ...item.tocfl_a2_tags,
      ...item.chunks.map((c) => `${c.text} ${c.thai}`),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function computeProgressStats(scenarios: ScenarioItem[], state: UserLearningState) {
  const totalScenarios = scenarios.length;
  const preTotal = scenarios.filter((s) => s.stage === 'pre').length;
  const postTotal = scenarios.filter((s) => s.stage === 'post').length;
  const practicedCount = scenarios.filter((s) => state.progressByScenario[s.id]?.practiced).length;
  const masteredCount = scenarios.filter((s) => state.progressByScenario[s.id]?.mastered).length;
  return {
    totalScenarios,
    preTotal,
    postTotal,
    practicedCount,
    masteredCount,
    savedChunksCount: state.savedChunks.length,
    mistakesCount: state.mistakes.length,
  };
}
