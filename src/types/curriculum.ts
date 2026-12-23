export type Stage = 'pre' | 'post';
export type StageFilter = 'all' | Stage;
export type RoleColor = 'polite' | 'target' | 'alert';
export type ColorLens = 'role' | 'difficulty' | 'clean';
export type DifficultyTag = 'teochew_bonus' | 'radical_clue' | 'taiwan_trap' | 'normal';
export type FadeLevel = 0 | 1 | 2 | 3;
export type SpeechSpeed = 0.75 | 1.0;

export interface SlotOption {
  label: string;
  thai: string;
  pinyin: string;
  audio_url?: string;
}

export interface SentenceChunk {
  id: string;
  text: string;
  thai: string;
  pinyin: string;
  role: RoleColor;
  difficulty_tag: DifficultyTag;
  is_slot?: boolean;
  slot_options?: SlotOption[];
  note_zh?: string;
  note_th?: string;
  audio_url?: string;
}

export interface ScenarioItem {
  id: string;
  stage: Stage;
  scene: string;
  title_th: string;
  lesson: string;
  standard_text: string;
  taiwan_spoken: string;
  chunks: SentenceChunk[];
  quiz_distractors_th: string[];
  tocfl_a2_tags: string[];
  grammar_note_th?: string;
  teochew_note?: string;
  audio_url?: string;
}

export interface SavedChunk {
  scenarioId: string;
  chunkId: string;
  text: string;
  thai: string;
  pinyin: string;
  difficulty_tag: DifficultyTag;
}

export interface StepCompletion {
  step1_listen?: boolean;
  step2_slots?: boolean;
  step3_fade?: boolean;
  step4_coach?: boolean;
  step5_compare?: boolean;
}

export interface ScenarioProgress {
  practiced: boolean;
  mastered: boolean;
  quizAttempts: number;
  quizCorrect: number;
  steps?: StepCompletion;
}

export type MistakeType = '倒裝' | '禮貌詞' | '捲舌音或 ü' | '詞彙聽不懂';

export interface MistakeItem {
  id: string;
  scenario_id: string;
  vocab: string;
  mistake_type: MistakeType;
  note: string;
  count: number;
  tocfl_a2_tags: string[];
  updated_at: string;
}

export interface CoachIssue {
  category: MistakeType;
  excerpt: string;
  suggestion_zh: string;
  explanation_th: string;
}

export interface CoachResponse {
  roleplay_reply_zh: string;
  traffic_light: 'green' | 'yellow' | 'red';
  feedback_th: string;
  detected_issues: CoachIssue[];
  pronunciation_tip: string;
  corrected_sentence?: string;
  summary_zh?: string;
  summary_th?: string;
  next_prompt_zh?: string;
}

export interface UserLearningState {
  progressByScenario: Record<string, ScenarioProgress>;
  slotSelections: Record<string, Record<string, string>>;
  bookmarkedScenarioIds: string[];
  savedChunks: SavedChunk[];
  mistakes: MistakeItem[];
  streakDays: number;
  lastActiveDate: string;
  preferredLens: ColorLens;
  preferredSpeed: SpeechSpeed;
}
