import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_LEVELS } from './levelsData';
import { DAILY_SCENARIOS } from './simulationData';
import { HERO_ENTRIES, SUPERHERO_POWERS } from './heroesData';
import {
  applyLevelResult,
  applySimResult,
  checkOrderMatch,
  computeQuestionPahala,
  computeStars,
  createInitialProgress,
  getMaxTotalStars,
  getMuslimRank,
  getSimTreeStage,
  getTotalStars,
  moveOrderItem,
} from './rules';

test('curriculum contains 7 complete levels with valid questions', () => {
  assert.equal(GAME_LEVELS.length, 7);
  GAME_LEVELS.forEach((level, index) => {
    assert.equal(level.id, index + 1);
    assert.equal(level.questions.length, 5);
    assert.ok(level.storyFacts.length >= 3);
    for (const q of level.questions) {
      if (q.kind === 'mcq') {
        assert.equal(q.options.length, 4);
        assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
      } else {
        assert.equal(q.correctItems.length, q.initialItems.length);
        assert.deepEqual(
          [...q.correctItems].sort(),
          [...q.initialItems].sort(),
        );
        // Should start shuffled, not already solved
        assert.equal(checkOrderMatch(q.initialItems, q.correctItems), false);
      }
    }
  });
});

test('daily simulation contains 8 realistic scenarios with 3 tiered choices', () => {
  assert.equal(DAILY_SCENARIOS.length, 8);
  for (const s of DAILY_SCENARIOS) {
    assert.equal(s.choices.length, 3);
    const tiers = s.choices.map((c) => c.tier).sort();
    assert.deepEqual(tiers, ['biasa', 'keliru', 'utama']);
  }
});

test('hero gallery covers all three categories and superpower options', () => {
  const categories = new Set(HERO_ENTRIES.map((h) => h.category));
  assert.ok(categories.has('superhero'));
  assert.ok(categories.has('raja_pahlawan'));
  assert.ok(categories.has('cendekiawan'));
  assert.ok(SUPERHERO_POWERS.length >= 4);
});

test('computeQuestionPahala applies streak, hint, and challenge mode multipliers', () => {
  assert.equal(computeQuestionPahala(20, 1, false, false), 20);
  assert.equal(computeQuestionPahala(20, 2, false, false), 25);
  assert.equal(computeQuestionPahala(20, 3, false, false), 30);
  assert.equal(computeQuestionPahala(20, 1, false, true), 15);
  assert.equal(computeQuestionPahala(20, 3, true, false), 45);
});

test('computeStars maps ratios accurately', () => {
  assert.equal(computeStars(5, 5), 3);
  assert.equal(computeStars(4, 5), 2);
  assert.equal(computeStars(3, 5), 2);
  assert.equal(computeStars(2, 5), 1);
  assert.equal(computeStars(1, 5), 0);
  assert.equal(computeStars(0, 5), 0);
});

test('moveOrderItem and checkOrderMatch work without mutating input', () => {
  const items = ['Subuh', 'Ashar', 'Dzuhur'];
  const moved = moveOrderItem(items, 2, 1);
  assert.deepEqual(moved, ['Subuh', 'Dzuhur', 'Ashar']);
  assert.deepEqual(items, ['Subuh', 'Ashar', 'Dzuhur']);
  assert.equal(checkOrderMatch(moved, ['Subuh', 'Dzuhur', 'Ashar']), true);
  assert.equal(checkOrderMatch(items, ['Subuh', 'Dzuhur', 'Ashar']), false);
});

test('applyLevelResult unlocks next level and awards badge once', () => {
  const initial = createInitialProgress();
  const { nextProgress: afterPass, result } = applyLevelResult(initial, {
    levelId: 1,
    score: 120,
    correctCount: 5,
    totalQuestions: 5,
    pahalaEarned: 120,
    heartsLeft: 3,
    bestRunStreak: 5,
    badgeName: 'Pecinta Rasul',
  });

  assert.equal(result.stars, 3);
  assert.equal(result.passed, true);
  assert.equal(result.newlyUnlockedLevel, 2);
  assert.equal(result.newBadgeEarned, 'Pecinta Rasul');
  assert.equal(afterPass.highestUnlockedLevel, 2);
  assert.equal(getTotalStars(afterPass), 3);
  assert.equal(getMaxTotalStars(), 21);

  // Replaying with worse score keeps best stars and does not duplicate badge
  const { nextProgress: afterReplay, result: replayResult } = applyLevelResult(afterPass, {
    levelId: 1,
    score: 50,
    correctCount: 2,
    totalQuestions: 5,
    pahalaEarned: 40,
    heartsLeft: 1,
    bestRunStreak: 1,
    badgeName: 'Pecinta Rasul',
  });

  assert.equal(replayResult.newBadgeEarned, null);
  assert.equal(replayResult.isNewBest, false);
  assert.equal(afterReplay.levels[1].stars, 3);
  assert.equal(afterReplay.levels[1].bestScore, 120);
  assert.equal(afterReplay.earnedBadges.length, 1);
  assert.equal(afterReplay.totalPahala, 160);
});

test('failed level does not unlock the next stage', () => {
  const initial = createInitialProgress();
  const { nextProgress, result } = applyLevelResult(initial, {
    levelId: 1,
    score: 20,
    correctCount: 1,
    totalQuestions: 5,
    pahalaEarned: 20,
    heartsLeft: 0,
    bestRunStreak: 1,
    badgeName: 'Pecinta Rasul',
  });

  assert.equal(result.passed, false);
  assert.equal(result.newlyUnlockedLevel, null);
  assert.equal(nextProgress.highestUnlockedLevel, 1);
});

test('simulation tree stages and rank progression advance monotonically', () => {
  assert.equal(getSimTreeStage(0).stage, 0);
  assert.equal(getSimTreeStage(40).stage, 1);
  assert.equal(getSimTreeStage(120).stage, 2);
  assert.equal(getSimTreeStage(220).stage, 3);
  assert.equal(getSimTreeStage(320).stage, 4);

  const p1 = applySimResult(createInitialProgress(), 250);
  assert.equal(p1.totalPahala, 250);
  assert.equal(p1.simBestPahala, 250);
  assert.equal(p1.simCompletions, 1);

  assert.equal(getMuslimRank(0).title, 'Penjelajah Cilik');
  assert.equal(getMuslimRank(300).title, 'Penjaga Shalat Tangguh');
  assert.equal(getMuslimRank(1300).title, 'Super Hero Islam Teladan');
});
