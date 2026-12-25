import { useState } from 'react';
import { Award, ArrowRight, RotateCcw, Map as MapIcon, Play, Trash2 } from 'lucide-react';
import { GAME_LEVELS } from '../game/levelsData';
import type { GameLevel, LevelRunResult } from '../game/types';
import { LevelEmblem, StarIcon } from './IslamicIcons';

interface PauseModalProps {
  onResume: () => void;
  onGoMap: () => void;
  onGoTitle: () => void;
  onResetAllProgress: () => void;
}

export function PauseModal({
  onResume,
  onGoMap,
  onGoTitle,
  onResetAllProgress,
}: PauseModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#172a3a]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div className="w-full max-w-sm rounded-3xl border border-[#dfd3bd] bg-[#faf6ee] p-6 shadow-xl animate-pop-in">
        <h2 id="pause-title" className="font-display text-2xl font-bold text-[#172a3a] text-center">
          Permainan Dijeda
        </h2>
        <p className="mt-1 text-center text-sm text-[#516170]">
          Ambil napas sejenak. Progresmu selalu tersimpan rapi.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#0d7a67] px-5 py-3 font-display text-base font-semibold text-white hover:bg-[#0b6c5b] cursor-pointer"
          >
            <Play className="h-4.5 w-4.5 fill-current" aria-hidden="true" />
            <span>Lanjutkan</span>
          </button>

          <button
            type="button"
            onClick={onGoMap}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#dfd3bd] bg-white px-5 py-2.5 text-sm font-semibold text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer"
          >
            <MapIcon className="h-4 w-4" aria-hidden="true" />
            <span>Peta 7 Level</span>
          </button>

          <button
            type="button"
            onClick={onGoTitle}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#dfd3bd] bg-white px-5 py-2.5 text-sm font-semibold text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer"
          >
            <span>Kembali ke Beranda</span>
          </button>
        </div>

        <div className="mt-5 border-t border-[#e5dccb] pt-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="mx-auto flex items-center gap-1.5 text-xs font-semibold text-[#8d2d19] hover:underline cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ulang dari awal (hapus progres)</span>
            </button>
          ) : (
            <div className="rounded-2xl bg-[#fcebe7] p-3 text-center">
              <p className="text-xs font-semibold text-[#7c2918]">
                Yakin hapus semua bintang dan pahala?
              </p>
              <div className="mt-2.5 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-xl border border-[#dfd3bd] bg-white px-3 py-1.5 text-xs font-semibold text-[#172a3a] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetAllProgress();
                  }}
                  className="rounded-xl bg-[#c84b31] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  Ya, Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface LevelResultModalProps {
  level: GameLevel;
  result: LevelRunResult;
  onNextLevel: (nextLevel: GameLevel) => void;
  onRetry: () => void;
  onBackToMap: () => void;
}

export function LevelResultModal({
  level,
  result,
  onNextLevel,
  onRetry,
  onBackToMap,
}: LevelResultModalProps) {
  const nextLevel =
    result.passed && level.id < GAME_LEVELS.length
      ? GAME_LEVELS.find((l) => l.id === level.id + 1) ?? null
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#172a3a]/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-title"
    >
      <div className="w-full max-w-md rounded-3xl border border-[#dfd3bd] bg-[#faf6ee] p-6 sm:p-7 text-center shadow-2xl animate-pop-in">
        {/* Stars */}
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={n <= result.stars ? 'animate-bounce-star' : ''}
              style={{ animationDelay: `${n * 110}ms` }}
            >
              <StarIcon
                filled={n <= result.stars}
                className={n === 2 ? 'h-14 w-14 -mt-3' : 'h-11 w-11'}
              />
            </div>
          ))}
        </div>

        <h2
          id="result-title"
          className="mt-4 font-display text-2xl sm:text-3xl font-bold text-[#172a3a]"
        >
          {result.stars === 3
            ? 'MasyaAllah, Sempurna!'
            : result.passed
              ? 'Alhamdulillah, Hebat!'
              : 'Tetap Semangat, Coba Lagi!'}
        </h2>
        <p className="mt-1.5 text-sm text-[#516170]">
          Level {level.id}: {level.title}
        </p>

        {/* 3 tabular stat readouts */}
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-[#e5dccb] bg-white px-2 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516170]">
              Benar
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-[#172a3a] tabular-nums">
              {result.correctCount}/{result.totalQuestions}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e5dccb] bg-white px-2 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516170]">
              Pahala
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-[#0d7a67] tabular-nums">
              +{result.pahalaEarned}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e5dccb] bg-white px-2 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516170]">
              Bintang
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-[#9e640b] tabular-nums">
              {result.stars}/3
            </p>
          </div>
        </div>

        {/* Newly earned badge highlight */}
        {result.newBadgeEarned && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#e6c67f] bg-[#fbf1dc] px-4 py-3 text-left">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: level.softBg }}
            >
              <LevelEmblem emblem={level.emblemKey} color={level.accentColor} className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#8a5607] flex items-center gap-1">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                Lencana Baru Terbuka
              </p>
              <p className="font-display text-base font-bold text-[#172a3a]">
                {result.newBadgeEarned}
              </p>
            </div>
          </div>
        )}

        {result.passed && level.id === GAME_LEVELS.length && (
          <p className="mt-4 text-sm font-semibold text-[#0d7a67]">
            Selamat! Kamu menuntaskan semua 7 level dan resmi menjadi Super Hero Islam!
          </p>
        )}

        {/* Primary & Secondary CTAs */}
        <div className="mt-6 flex flex-col gap-2.5">
          {nextLevel ? (
            <button
              type="button"
              data-start="true"
              onClick={() => onNextLevel(nextLevel)}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-[#0d7a67] px-6 py-3 font-display text-base font-semibold text-white shadow-[0_3px_0_#095b4d] hover:bg-[#0b6c5b] cursor-pointer"
            >
              <span>Lanjut ke Level {nextLevel.id}</span>
              <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onRetry}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-[#0d7a67] px-6 py-3 font-display text-base font-semibold text-white shadow-[0_3px_0_#095b4d] hover:bg-[#0b6c5b] cursor-pointer"
            >
              <RotateCcw className="h-4.5 w-4.5" aria-hidden="true" />
              <span>{result.passed ? 'Main Lagi' : 'Coba Lagi'}</span>
            </button>
          )}

          <div className="flex gap-2.5">
            {nextLevel && (
              <button
                type="button"
                onClick={onRetry}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#dfd3bd] bg-white px-4 py-2 text-sm font-semibold text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Ulangi</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBackToMap}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#dfd3bd] bg-white px-4 py-2 text-sm font-semibold text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer"
            >
              <MapIcon className="h-4 w-4" aria-hidden="true" />
              <span>Peta Level</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
