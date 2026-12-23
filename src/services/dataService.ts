import { MOCK_SCENARIOS } from '../data/mockSentences';
import type {
  CoachResponse,
  ColorLens,
  MistakeItem,
  MistakeType,
  SavedChunk,
  ScenarioItem,
  ScenarioProgress,
  SpeechSpeed,
  StepCompletion,
  UserLearningState,
} from '../types/curriculum';

const STORAGE_KEY = 'survival_mandarin_state_v1';
const USER_ID_KEY = 'survival_mandarin_user_id_v1';

function createUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

const DEFAULT_STATE: UserLearningState = {
  progressByScenario: {},
  slotSelections: {},
  bookmarkedScenarioIds: [],
  savedChunks: [],
  mistakes: [],
  streakDays: 1,
  lastActiveDate: new Date().toISOString().slice(0, 10),
  preferredLens: 'role',
  preferredSpeed: 1.0,
};

function readState(): UserLearningState {
  const storage = getStorage();
  if (!storage) return { ...DEFAULT_STATE };
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<UserLearningState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      progressByScenario: parsed.progressByScenario ?? {},
      slotSelections: parsed.slotSelections ?? {},
      bookmarkedScenarioIds: Array.isArray(parsed.bookmarkedScenarioIds) ? parsed.bookmarkedScenarioIds : [],
      savedChunks: Array.isArray(parsed.savedChunks) ? parsed.savedChunks : [],
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function writeState(state: UserLearningState): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

function touchStreak(state: UserLearningState): UserLearningState {
  const today = new Date().toISOString().slice(0, 10);
  if (state.lastActiveDate === today) return state;
  return { ...state, lastActiveDate: today, streakDays: Math.max(1, state.streakDays + 1) };
}

function pushProgressRemote(scenarioId: string, prog: ScenarioProgress, slots: Record<string, string>): void {
  if (typeof fetch !== 'function') return;
  void fetch('/api/progress', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'X-User-Id': dataService.getUserId() },
    body: JSON.stringify({ scenario_id: scenarioId, ...prog, slot_selections: slots }),
  }).catch(() => {});
}

export const dataService = {
  getUserId(): string {
    const storage = getStorage();
    if (!storage) return '00000000-0000-4000-8000-000000000000';
    let id = storage.getItem(USER_ID_KEY);
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      id = createUuid();
      try {
        storage.setItem(USER_ID_KEY, id);
      } catch {
        // Ignore
      }
    }
    return id;
  },

  getScenarios(): ScenarioItem[] {
    return MOCK_SCENARIOS;
  },

  async fetchScenariosRemote(): Promise<{ scenarios: ScenarioItem[]; source: 'api' | 'mock' }> {
    try {
      const res = await fetch('/api/scenarios');
      if (!res.ok) return { scenarios: MOCK_SCENARIOS, source: 'mock' };
      const ct = res.headers.get('content-type') ?? '';
      if (!ct.includes('application/json')) return { scenarios: MOCK_SCENARIOS, source: 'mock' };
      const data = (await res.json()) as { scenarios?: ScenarioItem[] };
      if (!Array.isArray(data.scenarios) || data.scenarios.length === 0) {
        return { scenarios: MOCK_SCENARIOS, source: 'mock' };
      }
      return { scenarios: data.scenarios, source: 'api' };
    } catch {
      return { scenarios: MOCK_SCENARIOS, source: 'mock' };
    }
  },

  getLearningState(): UserLearningState {
    return readState();
  },

  async syncFromRemote(): Promise<UserLearningState> {
    const local = readState();
    try {
      const res = await fetch('/api/progress', {
        headers: { 'X-User-Id': this.getUserId() },
      });
      if (!res.ok) return local;
      const ct = res.headers.get('content-type') ?? '';
      if (!ct.includes('application/json')) return local;
      const data = (await res.json()) as { progress?: Record<string, ScenarioProgress> };
      if (!data.progress) return local;
      const merged: UserLearningState = {
        ...local,
        progressByScenario: { ...data.progress, ...local.progressByScenario },
      };
      writeState(merged);
      return merged;
    } catch {
      return local;
    }
  },

  recordScenarioPracticed(scenarioId: string): UserLearningState {
    const state = touchStreak(readState());
    const prev = state.progressByScenario[scenarioId] ?? {
      practiced: false,
      mastered: false,
      quizAttempts: 0,
      quizCorrect: 0,
      steps: {},
    };
    const nextProg: ScenarioProgress = {
      ...prev,
      practiced: true,
      steps: { ...prev.steps, step1_listen: true },
    };
    const next: UserLearningState = {
      ...state,
      progressByScenario: { ...state.progressByScenario, [scenarioId]: nextProg },
    };
    writeState(next);
    pushProgressRemote(scenarioId, nextProg, next.slotSelections[scenarioId] ?? {});
    return next;
  },

  recordStepComplete(scenarioId: string, step: keyof StepCompletion): UserLearningState {
    const state = touchStreak(readState());
    const prev = state.progressByScenario[scenarioId] ?? {
      practiced: true,
      mastered: false,
      quizAttempts: 0,
      quizCorrect: 0,
      steps: {},
    };
    const nextProg: ScenarioProgress = {
      ...prev,
      practiced: true,
      steps: { ...prev.steps, [step]: true },
    };
    const next: UserLearningState = {
      ...state,
      progressByScenario: { ...state.progressByScenario, [scenarioId]: nextProg },
    };
    writeState(next);
    pushProgressRemote(scenarioId, nextProg, next.slotSelections[scenarioId] ?? {});
    return next;
  },

  recordQuizResult(scenarioId: string, isCorrect: boolean): UserLearningState {
    const state = touchStreak(readState());
    const prev = state.progressByScenario[scenarioId] ?? {
      practiced: true,
      mastered: false,
      quizAttempts: 0,
      quizCorrect: 0,
      steps: {},
    };
    const nextProg: ScenarioProgress = {
      ...prev,
      practiced: true,
      mastered: prev.mastered || isCorrect,
      quizAttempts: prev.quizAttempts + 1,
      quizCorrect: prev.quizCorrect + (isCorrect ? 1 : 0),
      steps: { ...prev.steps, step3_fade: prev.steps?.step3_fade || isCorrect },
    };
    const next: UserLearningState = {
      ...state,
      progressByScenario: { ...state.progressByScenario, [scenarioId]: nextProg },
    };
    writeState(next);
    pushProgressRemote(scenarioId, nextProg, next.slotSelections[scenarioId] ?? {});
    return next;
  },

  saveSlotSelection(scenarioId: string, chunkId: string, label: string): UserLearningState {
    const state = readState();
    const scenarioSlots = { ...(state.slotSelections[scenarioId] ?? {}), [chunkId]: label };
    const prev = state.progressByScenario[scenarioId] ?? {
      practiced: true,
      mastered: false,
      quizAttempts: 0,
      quizCorrect: 0,
      steps: {},
    };
    const nextProg: ScenarioProgress = {
      ...prev,
      practiced: true,
      steps: { ...prev.steps, step2_slots: true },
    };
    const next: UserLearningState = {
      ...state,
      slotSelections: { ...state.slotSelections, [scenarioId]: scenarioSlots },
      progressByScenario: { ...state.progressByScenario, [scenarioId]: nextProg },
    };
    writeState(next);
    pushProgressRemote(scenarioId, nextProg, scenarioSlots);
    return next;
  },

  toggleBookmark(scenarioId: string): UserLearningState {
    const state = readState();
    const exists = state.bookmarkedScenarioIds.includes(scenarioId);
    const next: UserLearningState = {
      ...state,
      bookmarkedScenarioIds: exists
        ? state.bookmarkedScenarioIds.filter((id) => id !== scenarioId)
        : [...state.bookmarkedScenarioIds, scenarioId],
    };
    writeState(next);
    return next;
  },

  toggleSavedChunk(chunk: SavedChunk): UserLearningState {
    const state = readState();
    const exists = state.savedChunks.some(
      (c) => c.scenarioId === chunk.scenarioId && c.chunkId === chunk.chunkId
    );
    const next: UserLearningState = {
      ...state,
      savedChunks: exists
        ? state.savedChunks.filter(
            (c) => !(c.scenarioId === chunk.scenarioId && c.chunkId === chunk.chunkId)
          )
        : [...state.savedChunks, chunk],
    };
    writeState(next);
    return next;
  },

  recordMistake(input: {
    scenario_id: string;
    vocab: string;
    mistake_type: MistakeType;
    note: string;
    tocfl_a2_tags: string[];
  }): UserLearningState {
    const state = readState();
    const existingIdx = state.mistakes.findIndex(
      (m) => m.scenario_id === input.scenario_id && m.vocab === input.vocab
    );
    const now = new Date().toISOString();
    let mistakes: MistakeItem[];
    if (existingIdx >= 0) {
      mistakes = [...state.mistakes];
      mistakes[existingIdx] = {
        ...mistakes[existingIdx],
        count: mistakes[existingIdx].count + 1,
        note: input.note || mistakes[existingIdx].note,
        updated_at: now,
      };
    } else {
      mistakes = [
        {
          id: createUuid(),
          scenario_id: input.scenario_id,
          vocab: input.vocab,
          mistake_type: input.mistake_type,
          note: input.note,
          count: 1,
          tocfl_a2_tags: input.tocfl_a2_tags,
          updated_at: now,
        },
        ...state.mistakes,
      ].slice(0, 60);
    }
    const next: UserLearningState = { ...state, mistakes };
    writeState(next);
    void fetch('/api/mistakes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-User-Id': this.getUserId() },
      body: JSON.stringify(input),
    }).catch(() => {});
    return next;
  },

  removeMistake(mistakeId: string): UserLearningState {
    const state = readState();
    const next: UserLearningState = {
      ...state,
      mistakes: state.mistakes.filter((m) => m.id !== mistakeId),
    };
    writeState(next);
    void fetch(`/api/mistakes/${encodeURIComponent(mistakeId)}`, {
      method: 'DELETE',
      headers: { 'X-User-Id': this.getUserId() },
    }).catch(() => {});
    return next;
  },

  setPreferences(prefs: { preferredLens?: ColorLens; preferredSpeed?: SpeechSpeed }): UserLearningState {
    const state = readState();
    const next: UserLearningState = { ...state, ...prefs };
    writeState(next);
    return next;
  },

  resetAllProgress(): UserLearningState {
    const fresh: UserLearningState = {
      ...DEFAULT_STATE,
      lastActiveDate: new Date().toISOString().slice(0, 10),
    };
    writeState(fresh);
    return fresh;
  },

  async requestCoachFeedback(payload: {
    scenarioId: string;
    scene?: string;
    studentText?: string;
    audioBase64?: string;
    mimeType?: string;
    taiwanSpoken: string;
    standardText: string;
  }): Promise<CoachResponse> {
    let res: Response;
    try {
      res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-User-Id': this.getUserId() },
        body: JSON.stringify(payload),
      });
    } catch {
      throw new Error('無法連線至 /api/coach 伺服器，請確認網路連線或稍後再試。');
    }

    const rawText = await res.text();
    let parsed: Record<string, unknown> | null = null;
    if (rawText) {
      try {
        parsed = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        parsed = null;
      }
    }

    if (!res.ok) {
      const serverMsg =
        (parsed && typeof parsed.error === 'string' && parsed.error) ||
        (parsed && typeof parsed.message === 'string' && parsed.message) ||
        rawText.slice(0, 300) ||
        '呼叫 /api/coach 失敗';
      throw new Error(`HTTP ${res.status}：${serverMsg}`);
    }

    const candidate =
      parsed && parsed.feedback && typeof parsed.feedback === 'object'
        ? (parsed.feedback as Record<string, unknown>)
        : parsed;

    if (!candidate || typeof candidate.roleplay_reply_zh !== 'string') {
      throw new Error('伺服器回傳格式不符合預期（缺少 roleplay_reply_zh）。');
    }

    return candidate as unknown as CoachResponse;
  },
};
