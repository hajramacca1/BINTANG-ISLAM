export type AppScreen =
  | 'title'
  | 'map'
  | 'level-story'
  | 'level-play'
  | 'simulasi'
  | 'galeri'
  | 'dunia3d';

export type BodyGameState = 'title' | 'playing' | 'paused' | 'gameover';

export interface McqQuestion {
  id: string;
  kind: 'mcq';
  tag: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  hint: string;
  explanation: string;
  dalil?: string;
  pahala: number;
}

export interface OrderQuestion {
  id: string;
  kind: 'order';
  tag: string;
  prompt: string;
  /** Correct order from first to last */
  correctItems: string[];
  /** Shuffled display order (deterministic so tests and UI match cleanly) */
  initialItems: string[];
  hint: string;
  explanation: string;
  dalil?: string;
  pahala: number;
}

export type LevelQuestion = McqQuestion | OrderQuestion;

export interface LevelStoryFact {
  title: string;
  body: string;
}

export type LevelArtKey =
  | 'title'
  | 'iman'
  | 'shalat'
  | 'jannah'
  | 'scholars'
  | 'superhero';

export type LevelEmblemKey =
  | 'heart'
  | 'star'
  | 'mosque'
  | 'garden'
  | 'shield'
  | 'astrolabe'
  | 'cape';

export interface GameLevel {
  id: number;
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  accentColor: string;
  softBg: string;
  artKey: LevelArtKey;
  emblemKey: LevelEmblemKey;
  badgeName: string;
  badgeDesc: string;
  storyTitle: string;
  storyIntro: string;
  storyFacts: LevelStoryFact[];
  questions: LevelQuestion[];
}

export interface SimChoice {
  id: string;
  label: string;
  detail: string;
  pahala: number;
  tier: 'utama' | 'biasa' | 'keliru';
  feedbackTitle: string;
  feedbackBody: string;
  hikmah: string;
}

export interface DailyScenario {
  id: string;
  timeLabel: string;
  period: string;
  title: string;
  situation: string;
  challengeNote: string;
  artKey: LevelArtKey;
  choices: [SimChoice, SimChoice, SimChoice];
}

export type HeroCategory = 'superhero' | 'raja_pahlawan' | 'cendekiawan';

export interface HeroEntry {
  id: string;
  name: string;
  epithet: string;
  era: string;
  category: HeroCategory;
  superpower: string;
  summary: string;
  achievement: string;
  childLesson: string;
  artKey: LevelArtKey;
  accentColor: string;
}

export interface SuperheroPowerOption {
  id: string;
  name: string;
  description: string;
  motto: string;
}

export interface LevelProgressRecord {
  stars: number;
  bestScore: number;
  completedCount: number;
}

export interface WorldState {
  spendablePahala: number;
  completedStoryIds: string[];
  sedekahCount: number;
  ibadahCount: number;
  palaceLevel: number;
  palaceStyleId: 'alhambra' | 'modern' | 'klasik';
  ownedDecorIds: string[];
  ownedCityIds: string[];
  isCityLeader: boolean;
  gardenTier: number;
  plantedPlots: Record<number, string>;
  selectedSeedId: string;
  orbsCollected: number;
}

export interface PlayerProgress {
  playerName: string;
  superpowerId: string;
  totalPahala: number;
  streakBest: number;
  highestUnlockedLevel: number;
  levels: Record<number, LevelProgressRecord>;
  earnedBadges: string[];
  simBestPahala: number;
  simCompletions: number;
  challengeMode: boolean;
  muted: boolean;
  world: WorldState;
}

export interface LevelRunResult {
  levelId: number;
  score: number;
  correctCount: number;
  totalQuestions: number;
  stars: number;
  pahalaEarned: number;
  heartsLeft: number;
  passed: boolean;
  newlyUnlockedLevel: number | null;
  newBadgeEarned: string | null;
  isNewBest: boolean;
}
