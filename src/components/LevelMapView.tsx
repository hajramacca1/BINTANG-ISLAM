import { Award, BookOpen, Castle, Flame, HeartHandshake, Lock, Play } from 'lucide-react';
import { GAME_LEVELS } from '../game/levelsData';
import { getMaxTotalStars, getMuslimRank, getTotalStars } from '../game/rules';
import { getBerkahMultiplier } from '../game/worldRules';
import { PALACE_STAGES } from '../game/worldShopData';
import type { GameLevel, PlayerProgress } from '../game/types';
import { ArtImage } from './ArtImage';
import { LevelEmblem, StarIcon } from './IslamicIcons';

interface LevelMapViewProps {
  progress: PlayerProgress;
  onSelectLevel: (level: GameLevel) => void;
  onOpenDunia3D: () => void;
  onOpenSimulasi: () => void;
  onOpenGaleri: () => void;
  onToggleChallengeMode: () => void;
}

export function LevelMapView({
  progress,
  onSelectLevel,
  onOpenDunia3D,
  onOpenSimulasi,
  onOpenGaleri,
  onToggleChallengeMode,
}: LevelMapViewProps) {
  const totalStars = getTotalStars(progress);
  const maxStars = getMaxTotalStars();
  const rank = getMuslimRank(progress.totalPahala);
  const greetingName = progress.playerName.trim() || 'Pahlawan Cilik';
  const w = progress.world;
  const palaceStage = PALACE_STAGES.find((p) => p.level === w.palaceLevel) ?? PALACE_STAGES[0];
  const berkahMult = getBerkahMultiplier(w.sedekahCount, w.ibadahCount);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 md:py-9">
      {/* Top welcome & mode controls */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#0d7a67]">
            Assalamu’alaikum, {greetingName}!
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#172a3a] sm:text-4xl [text-wrap:balance]">
            Peta Petualangan 7 Level
          </h1>
          <p className="mt-1.5 text-sm text-[#516170] sm:text-base">
            Peringkat saat ini: <strong className="text-[#172a3a]">{rank.title}</strong>
            {rank.nextThreshold !== null && (
              <>
                {' '}
                · {Math.max(0, rank.nextThreshold - progress.totalPahala)} pahala lagi menuju tingkat berikutnya
              </>
            )}
          </p>
        </div>

        {/* Interactive Mode Tantangan toggle */}
        <button
          type="button"
          onClick={onToggleChallengeMode}
          aria-pressed={progress.challengeMode}
          className={`inline-flex min-h-[46px] items-center gap-2.5 self-start rounded-2xl border-2 px-4 py-2 text-sm font-semibold transition-colors cursor-pointer lg:self-auto ${
            progress.challengeMode
              ? 'border-[#c84b31] bg-[#fcebe7] text-[#96331e]'
              : 'border-[#dfd3bd] bg-white text-[#172a3a] hover:bg-[#f1e9da]'
          }`}
        >
          <Flame className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">
            Mode Tantangan: {progress.challengeMode ? 'Aktif (1,5× Pahala)' : 'Mati'}
          </span>
        </button>
      </div>

      {/* Featured Interactive 3D World Banner */}
      <button
        type="button"
        onClick={onOpenDunia3D}
        className="mt-6 group flex w-full flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border-2 border-[#0d7a67]/50 bg-gradient-to-r from-[#e2f3ef] via-[#fbf7ee] to-[#fbf1dc] p-4 sm:p-5 text-left shadow-[0_4px_0_#c6dfd9] transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#0d7a67] cursor-pointer"
      >
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#0d7a67] text-white shadow-sm">
          <Castle className="h-8 w-8" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-[#0d7a67]">
            Dunia 3D Interaktif Baru
          </p>
          <h2 className="font-display text-xl font-bold text-[#172a3a] group-hover:text-[#0d7a67] transition-colors">
            Kampung Kebaikan & Istana Pahala 3D
          </h2>
          <p className="mt-0.5 text-sm text-[#3c4f60]">
            Jelajahi 200 cerita kebaikan, pilih 3 gaya istana (Al-Hamra, Modern, Klasik),
            bangun kompleks pasar, kolam renang, restoran, lalu jadilah Pemimpin Kota!
          </p>
          <p className="mt-2 text-xs font-bold text-[#8a5607] tabular-nums">
            {palaceStage.name} · {w.spendablePahala} pahala belanja · {w.completedStoryIds.length}/200 cerita · Berkah {berkahMult.toFixed(berkahMult % 1 === 0 ? 1 : 2)}×
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#0d7a67] px-5 py-2.5 font-display text-sm font-bold text-white self-start sm:self-center whitespace-nowrap">
          Masuk Dunia 3D →
        </span>
      </button>

      {/* Two Featured Side Quests: Simulasi Pahala & Kisah Super Hero */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={onOpenSimulasi}
          className="group flex items-stretch gap-4 rounded-2xl border border-[#dfd3bd] bg-white p-4 text-left shadow-[0_3px_0_#e5dccb] transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#c98216] cursor-pointer"
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#fbf1dc] text-[#9e640b] self-center">
            <HeartHandshake className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold text-[#172a3a] group-hover:text-[#9e640b] transition-colors">
              Simulasi Pahala Sehari-hari
            </h2>
            <p className="mt-0.5 text-sm text-[#516170] leading-snug">
              8 pilihan menantang dari Subuh sampai tidur untuk menumbuhkan Pohon Kebaikan!
            </p>
            <p className="mt-2 text-xs font-semibold text-[#9e640b] tabular-nums">
              {progress.simCompletions > 0
                ? `Rekor terbaik: ${progress.simBestPahala} pahala · ${progress.simCompletions}× selesai`
                : 'Buka misi harian sekarang →'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenGaleri}
          className="group flex items-stretch gap-4 rounded-2xl border border-[#dfd3bd] bg-white p-4 text-left shadow-[0_3px_0_#e5dccb] transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#0d7a67] cursor-pointer"
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#e2f3ef] text-[#0d7a67] self-center">
            <BookOpen className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold text-[#172a3a] group-hover:text-[#0d7a67] transition-colors">
              Kisah Super Hero & Cendekiawan
            </h2>
            <p className="mt-0.5 text-sm text-[#516170] leading-snug">
              Kenali raja adil, pahlawan Nusantara, penemu Muslim, dan buat kartu Super Hero-mu!
            </p>
            <p className="mt-2 text-xs font-semibold text-[#0d7a67]">
              14 tokoh inspiratif menunggumu →
            </p>
          </div>
        </button>
      </div>

      {/* 7-Level Winding Adventure Grid */}
      <div className="mt-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between mb-4">
          <h2 className="font-display text-xl font-bold text-[#172a3a]">
            Jelajahi 7 Level Ilmu & Iman
          </h2>
          <span className="text-sm font-medium text-[#516170] tabular-nums whitespace-nowrap">
            {totalStars}/{maxStars} bintang terkumpul
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {GAME_LEVELS.map((level) => {
            const unlocked = level.id <= progress.highestUnlockedLevel;
            const record = progress.levels[level.id];
            const earnedStars = record?.stars ?? 0;
            const isFinal = level.id === GAME_LEVELS.length;

            return (
              <button
                key={level.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectLevel(level)}
                className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-150 ${
                  isFinal ? 'sm:col-span-2 lg:col-span-3 lg:flex-row' : ''
                } ${
                  unlocked
                    ? 'border-[#dfd3bd] bg-white shadow-[0_4px_0_#e5dccb] hover:-translate-y-0.5 hover:border-[#0d7a67] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d7a67]'
                    : 'border-[#e6decf] bg-[#f5efe4] opacity-75 cursor-not-allowed'
                }`}
              >
                {/* Illustrated header */}
                <div
                  className={`relative shrink-0 overflow-hidden ${
                    isFinal ? 'h-44 lg:h-auto lg:w-72' : 'h-36 w-full'
                  }`}
                >
                  <ArtImage
                    artKey={level.artKey}
                    className="h-full w-full"
                    imgClassName={`h-full w-full object-cover ${
                      level.artKey === 'superhero' ? 'object-top' : 'object-center'
                    } transition-transform duration-300 ${
                      unlocked ? 'group-hover:scale-105' : 'grayscale-[55%]'
                    }`}
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#172a3a]/82 via-[#172a3a]/28 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white">
                    <span className="font-display text-sm font-bold drop-shadow">
                      Level {level.id}
                    </span>
                    {!unlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold drop-shadow">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        Terkunci
                      </span>
                    ) : (
                      <div className="flex items-center gap-0.5" aria-label={`${earnedStars} dari 3 bintang`}>
                        {[1, 2, 3].map((n) => (
                          <StarIcon key={n} filled={n <= earnedStars} className="h-4.5 w-4.5" />
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Body copy */}
                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                        style={{ backgroundColor: level.softBg }}
                      >
                        <LevelEmblem emblem={level.emblemKey} color={level.accentColor} className="h-5 w-5" />
                      </div>
                      <h3 className="font-display text-lg font-bold leading-tight text-[#172a3a]">
                        {level.title}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#516170]">
                      {level.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#efe7d8] pt-3 text-xs font-semibold">
                    <span className="text-[#516170]">
                      Lencana: {level.badgeName}
                    </span>
                    {unlocked ? (
                      <span
                        className="inline-flex items-center gap-1 whitespace-nowrap"
                        style={{ color: level.accentColor }}
                      >
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        {earnedStars > 0 ? 'Main Lagi' : 'Mulai'}
                      </span>
                    ) : (
                      <span className="text-[#7b8894] whitespace-nowrap">
                        Buka Level {level.id - 1}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Earned Badges Shelf */}
      <div className="mt-8 rounded-2xl border border-[#dfd3bd] bg-white p-5">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-[#c98216]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[#172a3a]">
            Koleksi Lencana Kebanggaan ({progress.earnedBadges.length}/{GAME_LEVELS.length})
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {GAME_LEVELS.map((level) => {
            const hasBadge = progress.earnedBadges.includes(level.badgeName);
            return (
              <div
                key={level.id}
                className={`flex flex-col items-center rounded-xl border p-3 text-center transition-colors ${
                  hasBadge
                    ? 'border-[#e8c67e] bg-[#fbf1dc]/70'
                    : 'border-[#ebe3d4] bg-[#faf6ee] opacity-55'
                }`}
              >
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full"
                  style={{ backgroundColor: hasBadge ? level.softBg : '#ece5d6' }}
                >
                  <LevelEmblem
                    emblem={level.emblemKey}
                    color={hasBadge ? level.accentColor : '#999284'}
                    className="h-5 w-5"
                  />
                </div>
                <p className="mt-2 font-display text-xs font-bold leading-tight text-[#172a3a]">
                  {level.badgeName}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
