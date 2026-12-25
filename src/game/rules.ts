import { GAME_LEVELS } from './levelsData';
import type { LevelRunResult, PlayerProgress } from './types';
import { createInitialWorldState } from './worldRules';

export const STORAGE_KEY = 'jejak-bintang-islam:v1';

export const TOTAL_LEVELS = GAME_LEVELS.length;
export const MAX_HEARTS = 3;

export function createInitialProgress(): PlayerProgress {
  return {
    playerName: '',
    superpowerId: 'jujur',
    totalPahala: 0,
    streakBest: 0,
    highestUnlockedLevel: 1,
    levels: {},
    earnedBadges: [],
    simBestPahala: 0,
    simCompletions: 0,
    challengeMode: false,
    muted: false,
    world: createInitialWorldState(),
  };
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const defaults = createInitialProgress();
    return {
      ...defaults,
      ...parsed,
      levels: parsed.levels ?? {},
      earnedBadges: Array.isArray(parsed.earnedBadges) ? parsed.earnedBadges : [],
      world: {
        ...defaults.world,
        ...(parsed.world ?? {}),
        completedStoryIds: Array.isArray(parsed.world?.completedStoryIds)
          ? parsed.world.completedStoryIds
          : [],
        ownedDecorIds: Array.isArray(parsed.world?.ownedDecorIds)
          ? parsed.world.ownedDecorIds
          : [],
        ownedCityIds: Array.isArray(parsed.world?.ownedCityIds)
          ? parsed.world.ownedCityIds
          : [],
        palaceStyleId:
          parsed.world?.palaceStyleId === 'alhambra' ||
          parsed.world?.palaceStyleId === 'modern' ||
          parsed.world?.palaceStyleId === 'klasik'
            ? parsed.world.palaceStyleId
            : 'klasik',
        isCityLeader: Boolean(parsed.world?.isCityLeader),
        plantedPlots: parsed.world?.plantedPlots ?? {},
      },
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private mode failures gracefully
  }
}

export function computeQuestionPahala(
  basePahala: number,
  streakCount: number,
  challengeMode: boolean,
  usedHint: boolean,
): number {
  const streakBonus = streakCount >= 3 ? 10 : streakCount === 2 ? 5 : 0;
  const hintAdjusted = usedHint ? Math.max(10, Math.round(basePahala * 0.75)) : basePahala;
  const subtotal = hintAdjusted + streakBonus;
  return challengeMode ? Math.round(subtotal * 1.5) : subtotal;
}

export function computeStars(correctCount: number, totalQuestions: number): number {
  if (totalQuestions <= 0) return 0;
  const ratio = correctCount / totalQuestions;
  if (ratio >= 0.99) return 3;
  if (ratio >= 0.6) return 2;
  if (ratio >= 0.4) return 1;
  return 0;
}

export function checkOrderMatch(currentItems: string[], correctItems: string[]): boolean {
  if (currentItems.length !== correctItems.length) return false;
  return currentItems.every((item, idx) => item === correctItems[idx]);
}

export function moveOrderItem(items: string[], fromIndex: number, toIndex: number): string[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return items.slice();
  }
  const next = items.slice();
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function getTotalStars(progress: PlayerProgress): number {
  return Object.values(progress.levels).reduce((sum, rec) => sum + (rec.stars || 0), 0);
}

export function getMaxTotalStars(): number {
  return TOTAL_LEVELS * 3;
}

export function getMuslimRank(totalPahala: number): { title: string; nextThreshold: number | null } {
  if (totalPahala >= 1200) {
    return { title: 'Super Hero Islam Teladan', nextThreshold: null };
  }
  if (totalPahala >= 850) {
    return { title: 'Ilmuwan & Ksatria Muda', nextThreshold: 1200 };
  }
  if (totalPahala >= 500) {
    return { title: 'Pemburu Surga Ceria', nextThreshold: 850 };
  }
  if (totalPahala >= 250) {
    return { title: 'Penjaga Shalat Tangguh', nextThreshold: 500 };
  }
  if (totalPahala >= 100) {
    return { title: 'Bintang Kebaikan', nextThreshold: 250 };
  }
  return { title: 'Penjelajah Cilik', nextThreshold: 100 };
}

export function applyLevelResult(
  progress: PlayerProgress,
  params: {
    levelId: number;
    score: number;
    correctCount: number;
    totalQuestions: number;
    pahalaEarned: number;
    heartsLeft: number;
    bestRunStreak: number;
    badgeName: string;
  },
): { nextProgress: PlayerProgress; result: LevelRunResult } {
  const stars = computeStars(params.correctCount, params.totalQuestions);
  const passed = stars >= 1;
  const prevRecord = progress.levels[params.levelId];
  const isNewBest = !prevRecord || params.score > prevRecord.bestScore;

  const nextLevels = {
    ...progress.levels,
    [params.levelId]: {
      stars: Math.max(prevRecord?.stars ?? 0, stars),
      bestScore: Math.max(prevRecord?.bestScore ?? 0, params.score),
      completedCount: (prevRecord?.completedCount ?? 0) + (passed ? 1 : 0),
    },
  };

  let newlyUnlockedLevel: number | null = null;
  let highestUnlockedLevel = progress.highestUnlockedLevel;
  if (passed && params.levelId < TOTAL_LEVELS && params.levelId + 1 > highestUnlockedLevel) {
    highestUnlockedLevel = params.levelId + 1;
    newlyUnlockedLevel = params.levelId + 1;
  }

  let newBadgeEarned: string | null = null;
  const earnedBadges = progress.earnedBadges.slice();
  if (passed && !earnedBadges.includes(params.badgeName)) {
    earnedBadges.push(params.badgeName);
    newBadgeEarned = params.badgeName;
  }

  const nextProgress: PlayerProgress = {
    ...progress,
    totalPahala: progress.totalPahala + params.pahalaEarned,
    streakBest: Math.max(progress.streakBest, params.bestRunStreak),
    highestUnlockedLevel,
    levels: nextLevels,
    earnedBadges,
    world: {
      ...progress.world,
      spendablePahala: progress.world.spendablePahala + params.pahalaEarned,
    },
  };

  return {
    nextProgress,
    result: {
      levelId: params.levelId,
      score: params.score,
      correctCount: params.correctCount,
      totalQuestions: params.totalQuestions,
      stars,
      pahalaEarned: params.pahalaEarned,
      heartsLeft: params.heartsLeft,
      passed,
      newlyUnlockedLevel,
      newBadgeEarned,
      isNewBest,
    },
  };
}

export function getSimTreeStage(dailyPahala: number): {
  stage: number;
  label: string;
  description: string;
} {
  if (dailyPahala >= 300) {
    return {
      stage: 4,
      label: 'Pohon Kebaikan Berbuah Emas',
      description: 'MasyaAllah! Hari ini dipenuhi amal istimewa dan keberkahan melimpah.',
    };
  }
  if (dailyPahala >= 200) {
    return {
      stage: 3,
      label: 'Pohon Kebaikan Berbunga Lebat',
      description: 'Hebat! Banyak pilihan menantang yang kamu menangkan hari ini.',
    };
  }
  if (dailyPahala >= 100) {
    return {
      stage: 2,
      label: 'Pohon Kebaikan Tumbuh Rindang',
      description: 'Bagus sekali! Kebaikan kecilmu membuat hari semakin sejuk.',
    };
  }
  if (dailyPahala >= 35) {
    return {
      stage: 1,
      label: 'Tunas Kebaikan Mulai Mekar',
      description: 'Awal yang indah! Terus pilih perbuatan mulia berikutnya.',
    };
  }
  return {
    stage: 0,
    label: 'Benih Kebaikan Siap Tumbuh',
    description: 'Ambil keputusan terbaik hari ini untuk menyiram pohon kebaikanmu!',
  };
}

export function applySimResult(
  progress: PlayerProgress,
  dailyPahala: number,
): PlayerProgress {
  return {
    ...progress,
    totalPahala: progress.totalPahala + dailyPahala,
    simBestPahala: Math.max(progress.simBestPahala, dailyPahala),
    simCompletions: progress.simCompletions + 1,
    world: {
      ...progress.world,
      spendablePahala: progress.world.spendablePahala + dailyPahala,
    },
  };
}
