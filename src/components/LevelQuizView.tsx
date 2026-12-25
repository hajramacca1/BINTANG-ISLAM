import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Heart,
  Lightbulb,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  checkOrderMatch,
  computeQuestionPahala,
  MAX_HEARTS,
  moveOrderItem,
} from '../game/rules';
import { deterministicShuffle } from '../game/shuffle';
import {
  playCorrectSound,
  playGentleWrongSound,
  playTapSound,
} from '../game/sound';
import type { GameLevel, LevelQuestion } from '../game/types';
import { LevelEmblem } from './IslamicIcons';

interface LevelQuizViewProps {
  level: GameLevel;
  challengeMode: boolean;
  muted: boolean;
  onReviewStory: () => void;
  onComplete: (summary: {
    score: number;
    correctCount: number;
    totalQuestions: number;
    pahalaEarned: number;
    heartsLeft: number;
    bestRunStreak: number;
  }) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function LevelQuizView({
  level,
  challengeMode,
  muted,
  onReviewStory,
  onComplete,
}: LevelQuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [score, setScore] = useState(0);
  const [pahalaEarned, setPahalaEarned] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  // Per-question state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [orderItems, setOrderItems] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [eliminatedOption, setEliminatedOption] = useState<number | null>(null);
  const [hintsUsedInRun, setHintsUsedInRun] = useState(0);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    gainedPahala: number;
    message: string;
    dalil?: string;
  } | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  const question: LevelQuestion = level.questions[currentIndex];
  const isLast = currentIndex === level.questions.length - 1;

  // Deterministically shuffle MCQ options so correct answer isn't dominated by A
  const shuffledMcq = useMemo(() => {
    if (question.kind !== 'mcq') return [];
    const mapped = question.options.map((text, origIdx) => ({ text, origIdx }));
    return deterministicShuffle(mapped, `${question.id}:${question.prompt}`);
  }, [question]);

  // Initialize order mini-game items whenever question changes
  useEffect(() => {
    setSelectedOption(null);
    setShowHint(false);
    setEliminatedOption(null);
    setFeedback(null);
    if (question.kind === 'order') {
      setOrderItems(question.initialItems.slice());
    } else {
      setOrderItems([]);
    }
  }, [question]);

  function handleUseHint() {
    if (feedback || showHint) return;
    playTapSound(muted);
    setShowHint(true);
    setHintsUsedInRun((c) => c + 1);
    if (question.kind === 'mcq') {
      // Gently remove 1 wrong option as "Petunjuk Ustaz"
      const wrongIndex = [0, 1, 2, 3].find((i) => i !== question.correctIndex);
      if (wrongIndex !== undefined) {
        setEliminatedOption(wrongIndex);
      }
    }
  }

  function handleAnswerMcq(optionIdx: number) {
    if (feedback || question.kind !== 'mcq' || optionIdx === eliminatedOption) return;
    setSelectedOption(optionIdx);
    const isCorrect = optionIdx === question.correctIndex;

    if (isCorrect) {
      playCorrectSound(muted);
      const nextStreak = streak + 1;
      const gained = computeQuestionPahala(
        question.pahala,
        nextStreak,
        challengeMode,
        showHint,
      );
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setCorrectCount((c) => c + 1);
      setScore((s) => s + gained);
      setPahalaEarned((p) => p + gained);
      setFeedback({
        correct: true,
        gainedPahala: gained,
        message: question.explanation,
        dalil: question.dalil,
      });
    } else {
      playGentleWrongSound(muted);
      setStreak(0);
      setHearts((h) => Math.max(0, h - 1));
      setShakeKey((k) => k + 1);
      setFeedback({
        correct: false,
        gainedPahala: 0,
        message: `Belum tepat, tidak apa-apa! Jawaban yang benar: "${question.options[question.correctIndex]}". ${question.explanation}`,
        dalil: question.dalil,
      });
    }
  }

  function handleMoveItem(fromIdx: number, toIdx: number) {
    if (feedback) return;
    playTapSound(muted);
    setOrderItems((prev) => moveOrderItem(prev, fromIdx, toIdx));
  }

  function handleSubmitOrder() {
    if (feedback || question.kind !== 'order') return;
    const isCorrect = checkOrderMatch(orderItems, question.correctItems);

    if (isCorrect) {
      playCorrectSound(muted);
      const nextStreak = streak + 1;
      const gained = computeQuestionPahala(
        question.pahala,
        nextStreak,
        challengeMode,
        showHint,
      );
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setCorrectCount((c) => c + 1);
      setScore((s) => s + gained);
      setPahalaEarned((p) => p + gained);
      setFeedback({
        correct: true,
        gainedPahala: gained,
        message: question.explanation,
        dalil: question.dalil,
      });
    } else {
      playGentleWrongSound(muted);
      setStreak(0);
      setHearts((h) => Math.max(0, h - 1));
      setShakeKey((k) => k + 1);
      setFeedback({
        correct: false,
        gainedPahala: 0,
        message: `Urutannya hampir tepat! Urutan yang benar adalah: ${question.correctItems.join(' → ')}.`,
        dalil: question.dalil,
      });
    }
  }

  function handleNext() {
    playTapSound(muted);
    // Out of hearts or reached final question -> end level gracefully
    if (isLast || hearts === 0) {
      onComplete({
        score,
        correctCount,
        totalQuestions: level.questions.length,
        pahalaEarned,
        heartsLeft: hearts,
        bestRunStreak: bestStreak,
      });
      return;
    }
    setCurrentIndex((i) => i + 1);
  }

  const progressPct = ((currentIndex + (feedback ? 1 : 0)) / level.questions.length) * 100;

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 md:py-8">
      {/* Compact level progress bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ backgroundColor: level.softBg }}
          >
            <LevelEmblem emblem={level.emblemKey} color={level.accentColor} className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-[#172a3a] leading-tight">
              Level {level.id}: {level.shortTitle}
            </p>
            <p className="text-xs font-medium text-[#516170] tabular-nums">
              Soal {currentIndex + 1} dari {level.questions.length}
              {streak >= 2 ? ` · Beruntun ${streak}×` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* 3 discrete hearts */}
          <div
            className="flex items-center gap-1"
            role="img"
            aria-label={`${hearts} dari ${MAX_HEARTS} hati semangat tersisa`}
          >
            {[0, 1, 2].map((idx) => (
              <Heart
                key={idx}
                className={`h-5 w-5 transition-transform duration-200 ${
                  idx < hearts
                    ? 'fill-[#c84b31] text-[#8d2d19] scale-100'
                    : 'fill-[#e8dfd0] text-[#c2b59e] scale-90'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onReviewStory}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#dfd3bd] bg-white px-3 text-xs font-semibold text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Baca Kisah</span>
          </button>
        </div>
      </div>

      {/* Smooth progress track */}
      <div className="mb-6 h-2.5 w-full overflow-hidden rounded-full bg-[#e8dfd0]">
        <div
          className="h-full rounded-full transition-transform duration-300 origin-left"
          style={{
            backgroundColor: level.accentColor,
            transform: `scaleX(${Math.max(0.06, progressPct / 100)})`,
          }}
        />
      </div>

      {/* Main Question Card */}
      <div
        key={`${question.id}-${shakeKey}`}
        className={`rounded-3xl border border-[#dfd3bd] bg-white p-5 sm:p-7 shadow-[0_5px_0_#e5dccb] ${
          feedback && !feedback.correct ? 'animate-gentle-shake' : 'animate-pop-in'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#516170]">
          <span>
            {question.tag}
            {feedback
              ? ` · +${feedback.gainedPahala} pahala`
              : challengeMode
                ? ' · Mode Tantangan Aktif'
                : ''}
          </span>
          {!feedback && (
            <button
              type="button"
              onClick={handleUseHint}
              disabled={showHint}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                showHint
                  ? 'border-[#e6d5af] bg-[#fbf1dc] text-[#8a5607] cursor-default'
                  : 'border-[#dfd3bd] bg-[#faf6ee] text-[#172a3a] hover:bg-[#fbf1dc] hover:border-[#c98216]'
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5 text-[#c98216]" aria-hidden="true" />
              <span>{showHint ? 'Petunjuk Aktif' : 'Petunjuk Ustaz'}</span>
            </button>
          )}
        </div>

        <h1 className="mt-3 font-display text-xl font-bold leading-snug text-[#172a3a] sm:text-2xl [text-wrap:balance]">
          {question.prompt}
        </h1>

        {showHint && (
          <div className="mt-4 rounded-2xl border border-[#ead4a1] bg-[#fbf1dc] px-4 py-3 text-sm text-[#6d4506]">
            <strong className="font-display">Petunjuk: </strong>
            {question.hint}
          </div>
        )}

        {/* MCQ Options (deterministically shuffled across A/B/C/D) */}
        {question.kind === 'mcq' && (
          <div className="mt-6 grid grid-cols-1 gap-3">
            {shuffledMcq.map((entry, displayIdx) => {
              const idx = entry.origIdx;
              const opt = entry.text;
              const isSelected = selectedOption === idx;
              const isCorrectOpt = idx === question.correctIndex;
              const isEliminated = idx === eliminatedOption && !feedback;

              let stateStyle =
                'border-[#dfd3bd] bg-[#faf6ee] text-[#172a3a] hover:border-[#0d7a67] hover:bg-[#e2f3ef]/60';
              if (feedback) {
                if (isCorrectOpt) {
                  stateStyle = 'border-[#0e7c5b] bg-[#e1f4EC] text-[#094e39]';
                } else if (isSelected && !isCorrectOpt) {
                  stateStyle = 'border-[#c84b31] bg-[#fcebe7] text-[#8a2b17]';
                } else {
                  stateStyle = 'border-[#ebe3d4] bg-[#f8f4ec] text-[#7a8691] opacity-70';
                }
              } else if (isEliminated) {
                stateStyle =
                  'border-[#ebe3d4] bg-[#f4efe6] text-[#9aa4ad] line-through opacity-50 cursor-not-allowed';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(feedback) || isEliminated}
                  onClick={() => handleAnswerMcq(idx)}
                  className={`flex min-h-[54px] w-full items-center gap-3.5 rounded-2xl border-2 px-4 py-3 text-left text-sm sm:text-base font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d7a67] ${
                    !feedback && !isEliminated ? 'cursor-pointer' : ''
                  } ${stateStyle}`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white border border-black/10 font-display text-sm font-bold text-[#172a3a]">
                    {OPTION_LETTERS[displayIdx]}
                  </span>
                  <span className="flex-1 leading-snug">{opt}</span>
                  {feedback && isCorrectOpt && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0e7c5b]" aria-hidden="true" />
                  )}
                  {feedback && isSelected && !isCorrectOpt && (
                    <XCircle className="h-5 w-5 shrink-0 text-[#c84b31]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Ordering Mini-Game */}
        {question.kind === 'order' && (
          <div className="mt-6">
            <p className="mb-3 text-xs font-medium text-[#516170]">
              Gunakan tombol panah atas atau bawah untuk menyusun urutan yang benar:
            </p>
            <ol className="space-y-2.5">
              {orderItems.map((item, idx) => (
                <li
                  key={item}
                  className={`flex items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5 transition-colors ${
                    feedback
                      ? item === question.correctItems[idx]
                        ? 'border-[#0e7c5b] bg-[#e1f4ec]'
                        : 'border-[#c84b31] bg-[#fcebe7]'
                      : 'border-[#dfd3bd] bg-[#faf6ee]'
                  }`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white border border-[#dfd3bd] font-display text-sm font-bold text-[#172a3a] tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="flex-1 text-sm sm:text-base font-semibold text-[#172a3a] leading-snug">
                    {item}
                  </span>
                  {!feedback && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label={`Geser "${item}" ke atas`}
                        disabled={idx === 0}
                        onClick={() => handleMoveItem(idx, idx - 1)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#dfd3bd] bg-white text-[#172a3a] hover:bg-[#e2f3ef] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Geser "${item}" ke bawah`}
                        disabled={idx === orderItems.length - 1}
                        onClick={() => handleMoveItem(idx, idx + 1)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#dfd3bd] bg-white text-[#172a3a] hover:bg-[#e2f3ef] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ol>

            {!feedback && (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSubmitOrder}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#0d7a67] px-6 py-3 font-display text-base font-semibold text-white shadow-[0_3px_0_#095b4d] hover:bg-[#0b6c5b] cursor-pointer"
                >
                  <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>Periksa Urutanku</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTapSound(muted);
                    setOrderItems(question.initialItems.slice());
                  }}
                  className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl border border-[#dfd3bd] bg-white px-4 text-sm font-semibold text-[#516170] hover:bg-[#f1e9da] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Acak Ulang</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Positive Psychology Feedback Banner */}
        {feedback && (
          <div
            className={`mt-6 rounded-2xl border-2 p-4 sm:p-5 animate-pop-in ${
              feedback.correct
                ? 'border-[#0e7c5b]/40 bg-[#e1f4ec] text-[#094e39]'
                : 'border-[#c84b31]/35 bg-[#fcebe7] text-[#7c2918]'
            }`}
            role="status"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="font-display text-lg font-bold flex items-center gap-2">
                  {feedback.correct ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0e7c5b]" aria-hidden="true" />
                      <span>Jawaban Benar · +{feedback.gainedPahala} Pahala!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 shrink-0 text-[#c84b31]" aria-hidden="true" />
                      <span>Tetap Semangat, Yuk Belajar Bersama!</span>
                    </>
                  )}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed">{feedback.message}</p>
                {feedback.dalil && (
                  <p className="mt-2 text-xs font-semibold opacity-85">
                    Pesan mulia: {feedback.dalil}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#172a3a] px-5 py-2.5 font-display text-sm font-semibold text-white hover:bg-[#0d7a67] transition-colors cursor-pointer whitespace-nowrap self-end sm:self-center"
              >
                <span>
                  {hearts === 0
                    ? 'Lihat Hasil'
                    : isLast
                      ? 'Selesai Level'
                      : 'Soal Berikutnya'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Subtle run stats readout below card */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-medium text-[#516170] tabular-nums">
        <span>Pahala ronde ini: +{pahalaEarned}</span>
        <span>
          Benar: {correctCount}/{currentIndex + (feedback ? 1 : 0)}
          {hintsUsedInRun > 0 ? ` · Petunjuk dipakai: ${hintsUsedInRun}` : ''}
        </span>
      </div>
    </section>
  );
}
