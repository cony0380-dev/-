import type { ScenarioItem } from '../types/curriculum';

export interface QuizOption {
  id: string;
  labelTh: string;
  isCorrect: boolean;
}

export function buildQuizOptions(scenario: ScenarioItem, seed = 0): QuizOption[] {
  const options: QuizOption[] = [
    { id: 'correct', labelTh: scenario.title_th, isCorrect: true },
    ...scenario.quiz_distractors_th.slice(0, 3).map((d, i) => ({
      id: `d-${i}`,
      labelTh: d,
      isCorrect: false,
    })),
  ];

  // Deterministic shuffle based on scenario id + seed
  const hash = (s: string) =>
    Array.from(s).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, seed + 7);
  return [...options].sort((a, b) => hash(scenario.id + a.id) - hash(scenario.id + b.id));
}
