/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { GaleriPahlawanView } from './components/GaleriPahlawanView';
import { GameHud } from './components/GameHud';
import { LevelMapView } from './components/LevelMapView';
import { LevelQuizView } from './components/LevelQuizView';
import { LevelStoryView } from './components/LevelStoryView';
import { LevelResultModal, PauseModal } from './components/ResultAndPauseModals';
import { SimulasiPahalaView } from './components/SimulasiPahalaView';
import { TitleScreen } from './components/TitleScreen';
import { World3DView } from './components/World3DView';
import { GAME_LEVELS } from './game/levelsData';
import {
  applyLevelResult,
  applySimResult,
  createInitialProgress,
  getMaxTotalStars,
  getTotalStars,
  loadProgress,
  saveProgress,
} from './game/rules';
import {
  applyCollectOrb,
  applyWorldStoryChoice,
  buyCityFacility,
  buyDecorItem,
  buyGardenExpansion,
  buyPalaceUpgrade,
  claimCityLeader,
  harvestGardenPlots,
  plantSeedOnPlot,
  setPalaceStyle,
} from './game/worldRules';
import type { PalaceStyleId } from './game/assets';
import { playTapSound, playVictoryFanfare } from './game/sound';
import type {
  AppScreen,
  BodyGameState,
  GameLevel,
  LevelRunResult,
  PlayerProgress,
} from './game/types';

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [screen, setScreen] = useState<AppScreen>(() =>
    shouldAutostart() ? 'map' : 'title',
  );
  const [activeLevel, setActiveLevel] = useState<GameLevel>(GAME_LEVELS[0]);
  const [quizSessionKey, setQuizSessionKey] = useState(0);
  const [paused, setPaused] = useState(false);
  const [levelResult, setLevelResult] = useState<LevelRunResult | null>(null);

  const totalStars = getTotalStars(progress);
  const maxStars = getMaxTotalStars();

  // Persist progress whenever it changes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Mirror state machine to document.body.dataset.state
  useEffect(() => {
    let bodyState: BodyGameState = 'playing';
    if (screen === 'title') {
      bodyState = 'title';
    } else if (paused) {
      bodyState = 'paused';
    } else if (levelResult) {
      bodyState = 'gameover';
    }
    document.body.dataset.state = bodyState;
  }, [screen, paused, levelResult]);

  // Scroll to top when screen changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [screen]);

  const handleStartFromTitle = useCallback(() => {
    playTapSound(progress.muted);
    setPaused(false);
    setLevelResult(null);
    setScreen('map');
  }, [progress.muted]);

  const handleOpenDunia3D = useCallback(() => {
    playTapSound(progress.muted);
    setPaused(false);
    setLevelResult(null);
    setScreen('dunia3d');
  }, [progress.muted]);

  const handleOpenSimulasi = useCallback(() => {
    playTapSound(progress.muted);
    setPaused(false);
    setLevelResult(null);
    setScreen('simulasi');
  }, [progress.muted]);

  const handleOpenGaleri = useCallback(() => {
    playTapSound(progress.muted);
    setPaused(false);
    setLevelResult(null);
    setScreen('galeri');
  }, [progress.muted]);

  const handleToggleMute = useCallback(() => {
    setProgress((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const handleToggleChallengeMode = useCallback(() => {
    playTapSound(progress.muted);
    setProgress((prev) => ({ ...prev, challengeMode: !prev.challengeMode }));
  }, [progress.muted]);

  const handleSelectLevel = useCallback(
    (level: GameLevel) => {
      playTapSound(progress.muted);
      setActiveLevel(level);
      setLevelResult(null);
      setPaused(false);
      setScreen('level-story');
    },
    [progress.muted],
  );

  const handleStartQuiz = useCallback(() => {
    playTapSound(progress.muted);
    setLevelResult(null);
    setQuizSessionKey((k) => k + 1);
    setScreen('level-play');
  }, [progress.muted]);

  const handleLevelComplete = useCallback(
    (summary: {
      score: number;
      correctCount: number;
      totalQuestions: number;
      pahalaEarned: number;
      heartsLeft: number;
      bestRunStreak: number;
    }) => {
      setProgress((prev) => {
        const { nextProgress, result } = applyLevelResult(prev, {
          levelId: activeLevel.id,
          ...summary,
          badgeName: activeLevel.badgeName,
        });
        setLevelResult(result);
        if (result.passed) {
          playVictoryFanfare(prev.muted);
        }
        return nextProgress;
      });
    },
    [activeLevel],
  );

  const handleFinishSimulation = useCallback((dailyPahala: number) => {
    setProgress((prev) => applySimResult(prev, dailyPahala));
  }, []);

  const handleUpdateHeroProfile = useCallback(
    (name: string, superpowerId: string) => {
      playTapSound(progress.muted);
      setProgress((prev) => ({
        ...prev,
        playerName: name,
        superpowerId,
      }));
    },
    [progress.muted],
  );

  const handleResetAllProgress = useCallback(() => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    setPaused(false);
    setLevelResult(null);
    setScreen('map');
  }, []);

  // World 3D state mutators (sync return for instant feedback toasts)
  const progressRef = { current: progress };
  const handleCompleteWorldStory = useCallback(
    (params: {
      storyId: string;
      basePoints: number;
      tier: 'utama' | 'biasa' | 'keliru';
      isSedekah?: boolean;
      isIbadah?: boolean;
    }) => {
      const outcome = applyWorldStoryChoice(progressRef.current, params);
      setProgress(outcome.nextProgress);
      return { earnedPoints: outcome.earnedPoints, newMultiplier: outcome.newMultiplier };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [progress],
  );

  const handleCollectWorldOrb = useCallback(() => {
    setProgress((prev) => applyCollectOrb(prev, 15));
  }, []);

  const handleBuyPalace = useCallback(() => {
    const res = buyPalaceUpgrade(progress);
    if (res.ok) setProgress(res.nextProgress);
    return { ok: res.ok, reason: res.reason };
  }, [progress]);

  const handleBuyDecor = useCallback(
    (itemId: string) => {
      const res = buyDecorItem(progress, itemId);
      if (res.ok) setProgress(res.nextProgress);
      return { ok: res.ok, reason: res.reason };
    },
    [progress],
  );

  const handleBuyGarden = useCallback(() => {
    const res = buyGardenExpansion(progress);
    if (res.ok) setProgress(res.nextProgress);
    return { ok: res.ok, reason: res.reason };
  }, [progress]);

  const handlePlantSeed = useCallback(
    (plotIndex: number, seedId: string) => {
      const res = plantSeedOnPlot(progress, plotIndex, seedId);
      if (res.ok) setProgress(res.nextProgress);
      return { ok: res.ok, reason: res.reason };
    },
    [progress],
  );

  const handleSelectSeed = useCallback((seedId: string) => {
    setProgress((prev) => ({
      ...prev,
      world: { ...prev.world, selectedSeedId: seedId },
    }));
  }, []);

  const handleHarvestGarden = useCallback(() => {
    const res = harvestGardenPlots(progress);
    if (res.ok) setProgress(res.nextProgress);
    return { ok: res.ok, harvestedPoints: res.harvestedPoints };
  }, [progress]);

  const handleSetPalaceStyle = useCallback((styleId: PalaceStyleId) => {
    setProgress((prev) => setPalaceStyle(prev, styleId));
  }, []);

  const handleBuyCityFacility = useCallback(
    (facilityId: string) => {
      const res = buyCityFacility(progress, facilityId);
      if (res.ok) setProgress(res.nextProgress);
      return { ok: res.ok, reason: res.reason };
    },
    [progress],
  );

  const handleClaimCityLeader = useCallback(() => {
    const res = claimCityLeader(progress);
    if (res.ok) setProgress(res.nextProgress);
    return { ok: res.ok, reason: res.reason };
  }, [progress]);

  const handleBackFromHud = useCallback(() => {
    playTapSound(progress.muted);
    setLevelResult(null);
    if (screen === 'map') {
      setScreen('title');
    } else {
      setScreen('map');
    }
  }, [screen, progress.muted]);

  // Global keyboard shortcuts
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (isTyping) return;

      if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleStartFromTitle();
        return;
      }

      if (e.key.toLowerCase() === 'm') {
        handleToggleMute();
        return;
      }

      if (screen !== 'title' && screen !== 'dunia3d' && (e.key === 'Escape' || e.key.toLowerCase() === 'p')) {
        if (levelResult) return;
        e.preventDefault();
        setPaused((p) => !p);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, levelResult, handleStartFromTitle, handleToggleMute]);

  if (screen === 'title') {
    return (
      <TitleScreen
        totalStars={totalStars}
        maxStars={maxStars}
        totalPahala={progress.totalPahala}
        onStart={handleStartFromTitle}
        onOpenDunia3D={handleOpenDunia3D}
        onOpenGaleri={handleOpenGaleri}
      />
    );
  }

  if (screen === 'dunia3d') {
    return (
      <World3DView
        progress={progress}
        onBackToMap={() => {
          playTapSound(progress.muted);
          setScreen('map');
        }}
        onToggleMute={handleToggleMute}
        onCompleteStoryChoice={handleCompleteWorldStory}
        onCollectOrb={handleCollectWorldOrb}
        onBuyPalace={handleBuyPalace}
        onSetPalaceStyle={handleSetPalaceStyle}
        onBuyDecor={handleBuyDecor}
        onBuyCityFacility={handleBuyCityFacility}
        onClaimCityLeader={handleClaimCityLeader}
        onBuyGarden={handleBuyGarden}
        onPlantSeed={handlePlantSeed}
        onSelectSeed={handleSelectSeed}
        onHarvestGarden={handleHarvestGarden}
      />
    );
  }

  return (
    <div className="min-h-screen pattern-oasis flex flex-col">
      <GameHud
        totalPahala={progress.totalPahala}
        totalStars={totalStars}
        maxStars={maxStars}
        muted={progress.muted}
        canGoBack={screen !== 'map'}
        backLabel={screen === 'level-play' ? 'Peta Level' : 'Peta Level'}
        onBack={handleBackFromHud}
        onToggleMute={handleToggleMute}
        onPause={() => {
          playTapSound(progress.muted);
          setPaused(true);
        }}
      />

      <main className="flex-1 pb-12">
        {screen === 'map' && (
          <LevelMapView
            progress={progress}
            onSelectLevel={handleSelectLevel}
            onOpenDunia3D={handleOpenDunia3D}
            onOpenSimulasi={handleOpenSimulasi}
            onOpenGaleri={handleOpenGaleri}
            onToggleChallengeMode={handleToggleChallengeMode}
          />
        )}

        {screen === 'level-story' && (
          <LevelStoryView
            level={activeLevel}
            challengeMode={progress.challengeMode}
            onStartQuiz={handleStartQuiz}
          />
        )}

        {screen === 'level-play' && (
          <LevelQuizView
            key={quizSessionKey}
            level={activeLevel}
            challengeMode={progress.challengeMode}
            muted={progress.muted}
            onReviewStory={() => {
              playTapSound(progress.muted);
              setScreen('level-story');
            }}
            onComplete={handleLevelComplete}
          />
        )}

        {screen === 'simulasi' && (
          <SimulasiPahalaView
            muted={progress.muted}
            bestDailyPahala={progress.simBestPahala}
            onFinishDay={handleFinishSimulation}
            onBackToMap={() => {
              playTapSound(progress.muted);
              setScreen('map');
            }}
          />
        )}

        {screen === 'galeri' && (
          <GaleriPahlawanView
            playerName={progress.playerName}
            superpowerId={progress.superpowerId}
            onUpdateProfile={handleUpdateHeroProfile}
          />
        )}
      </main>

      {paused && (
        <PauseModal
          onResume={() => {
            playTapSound(progress.muted);
            setPaused(false);
          }}
          onGoMap={() => {
            playTapSound(progress.muted);
            setPaused(false);
            setLevelResult(null);
            setScreen('map');
          }}
          onGoTitle={() => {
            playTapSound(progress.muted);
            setPaused(false);
            setLevelResult(null);
            setScreen('title');
          }}
          onResetAllProgress={handleResetAllProgress}
        />
      )}

      {levelResult && (
        <LevelResultModal
          level={activeLevel}
          result={levelResult}
          onNextLevel={(next) => {
            playTapSound(progress.muted);
            setLevelResult(null);
            setActiveLevel(next);
            setScreen('level-story');
          }}
          onRetry={() => {
            playTapSound(progress.muted);
            setLevelResult(null);
            setQuizSessionKey((k) => k + 1);
            setScreen('level-play');
          }}
          onBackToMap={() => {
            playTapSound(progress.muted);
            setLevelResult(null);
            setScreen('map');
          }}
        />
      )}
    </div>
  );
}
