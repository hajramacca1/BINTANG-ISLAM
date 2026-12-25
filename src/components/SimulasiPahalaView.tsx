import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
  Sun,
} from 'lucide-react';
import { getSimTreeStage } from '../game/rules';
import { deterministicShuffle } from '../game/shuffle';
import { DAILY_SCENARIOS } from '../game/simulationData';
import {
  playGentleWrongSound,
  playPahalaSpark,
  playTapSound,
  playVictoryFanfare,
} from '../game/sound';
import type { SimChoice } from '../game/types';
import { ArtImage } from './ArtImage';
import { GoodDeedTreeSvg, StarIcon } from './IslamicIcons';

interface SimulasiPahalaViewProps {
  muted: boolean;
  bestDailyPahala: number;
  onFinishDay: (dailyPahala: number) => void;
  onBackToMap: () => void;
}

interface ChoiceLogItem {
  period: string;
  title: string;
  choiceLabel: string;
  pahala: number;
  tier: SimChoice['tier'];
}

export function SimulasiPahalaView({
  muted,
  bestDailyPahala,
  onFinishDay,
  onBackToMap,
}: SimulasiPahalaViewProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [dailyPahala, setDailyPahala] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<SimChoice | null>(null);
  const [logs, setLogs] = useState<ChoiceLogItem[]>([]);
  const [finished, setFinished] = useState(false);

  const scenario = DAILY_SCENARIOS[stepIndex];
  const shuffledChoices = useMemo(
    () => deterministicShuffle(scenario.choices, `${scenario.id}:${scenario.title}`),
    [scenario],
  );
  const treeInfo = getSimTreeStage(dailyPahala);
  const utamaCount = logs.filter((l) => l.tier === 'utama').length;

  function handleSelectChoice(choice: SimChoice) {
    if (selectedChoice) return;
    setSelectedChoice(choice);
    const nextTotal = dailyPahala + choice.pahala;
    setDailyPahala(nextTotal);
    setLogs((prev) => [
      ...prev,
      {
        period: scenario.period,
        title: scenario.title,
        choiceLabel: choice.label,
        pahala: choice.pahala,
        tier: choice.tier,
      },
    ]);

    if (choice.tier === 'utama' || choice.tier === 'biasa') {
      playPahalaSpark(muted);
    } else {
      playGentleWrongSound(muted);
    }
  }

  function handleNext() {
    playTapSound(muted);
    if (stepIndex === DAILY_SCENARIOS.length - 1) {
      setFinished(true);
      playVictoryFanfare(muted);
      onFinishDay(dailyPahala);
      return;
    }
    setSelectedChoice(null);
    setStepIndex((i) => i + 1);
  }

  function handleRestart() {
    playTapSound(muted);
    setStepIndex(0);
    setDailyPahala(0);
    setSelectedChoice(null);
    setLogs([]);
    setFinished(false);
  }

  if (finished) {
    const stars = dailyPahala >= 300 ? 3 : dailyPahala >= 180 ? 2 : 1;
    return (
      <section className="mx-auto w-full max-w-4xl px-4 py-7 sm:px-6 md:py-9 animate-pop-in">
        <div className="rounded-3xl border border-[#dfd3bd] bg-white p-6 sm:p-8 shadow-[0_6px_0_#e5dccb]">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5 text-center rounded-2xl bg-[#faf6ee] border border-[#e5dccb] p-5">
              <GoodDeedTreeSvg stage={treeInfo.stage} />
              <div className="mt-3 flex items-center justify-center gap-1.5">
                {[1, 2, 3].map((n) => (
                  <StarIcon key={n} filled={n <= stars} className="h-7 w-7" />
                ))}
              </div>
              <p className="mt-2 font-display text-lg font-bold text-[#172a3a]">
                {treeInfo.label}
              </p>
              <p className="mt-1 text-xs text-[#516170] leading-relaxed">
                {treeInfo.description}
              </p>
            </div>

            <div className="md:col-span-7">
              <p className="text-sm font-semibold text-[#9e640b] flex items-center gap-1.5">
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span>Rapor Kebaikan Harian Selesai</span>
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold text-[#172a3a]">
                Total +{dailyPahala} Pahala Hari Ini!
              </h1>
              <p className="mt-2 text-sm text-[#516170] leading-relaxed">
                Kamu berhasil memilih <strong className="text-[#172a3a]">{utamaCount} dari {DAILY_SCENARIOS.length}</strong> pilihan utama yang menantang. Semua pahala telah ditambahkan ke catatan progresmu!
                {bestDailyPahala > 0 && ` Rekor harian terbaikmu: ${Math.max(bestDailyPahala, dailyPahala)} pahala.`}
              </p>

              <div className="mt-5 max-h-60 overflow-y-auto pr-1 space-y-2 border-y border-[#efe7d8] py-3">
                {logs.map((log, i) => (
                  <div
                    key={i}
                    className="flex items-start justify-between gap-3 rounded-xl bg-[#faf6ee] px-3 py-2 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#172a3a] leading-snug">
                        {log.period}: {log.title}
                      </p>
                      <p className="text-xs text-[#516170] truncate">{log.choiceLabel}</p>
                    </div>
                    <span
                      className={`shrink-0 font-display text-sm font-bold tabular-nums ${
                        log.tier === 'utama'
                          ? 'text-[#0d7a67]'
                          : log.tier === 'biasa'
                            ? 'text-[#9e640b]'
                            : 'text-[#8d2d19]'
                      }`}
                    >
                      +{log.pahala}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#0d7a67] px-6 py-3 font-display text-base font-semibold text-white shadow-[0_3px_0_#095b4d] hover:bg-[#0b6c5b] cursor-pointer"
                >
                  <RotateCcw className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>Ulangi Simulasi</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToMap}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-[#dfd3bd] bg-white px-5 py-3 text-sm font-semibold text-[#172a3a] hover:bg-[#f1e9da] cursor-pointer"
                >
                  <span>Kembali ke Peta Level</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 md:py-8">
      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#9e640b]">
            Simulasi Pahala Sehari-hari
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#172a3a]">
            Tumbuhkan Pohon Kebaikanmu
          </h1>
        </div>
        <p className="text-sm font-medium text-[#516170] tabular-nums">
          Misi {stepIndex + 1} dari {DAILY_SCENARIOS.length} · Pahala hari ini: <strong className="text-[#0d7a67]">+{dailyPahala}</strong>
        </p>
      </div>

      {/* Two-zone Educational Sandbox Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Main interactive scenario card */}
        <div className="lg:col-span-8 overflow-hidden rounded-3xl border border-[#dfd3bd] bg-white shadow-[0_5px_0_#e5dccb] animate-pop-in" key={scenario.id}>
          <div className="relative h-52 sm:h-60 w-full">
            <ArtImage
              artKey={scenario.artKey}
              className="h-full w-full"
              imgClassName={`h-full w-full object-cover ${
                scenario.artKey === 'shalat' || scenario.artKey === 'jannah'
                  ? 'object-[center_78%]'
                  : scenario.artKey === 'superhero'
                    ? 'object-top'
                    : 'object-center'
              }`}
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#172a3a]/82 via-[#172a3a]/22 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <p className="flex items-center gap-1.5 text-xs font-semibold opacity-95">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pukul {scenario.timeLabel} · {scenario.period}</span>
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold leading-tight drop-shadow">
                {scenario.title}
              </h2>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            <p className="text-base leading-relaxed text-[#223444]">
              {scenario.situation}
            </p>
            <p className="mt-2.5 text-sm font-semibold text-[#9e640b]">
              {scenario.challengeNote}
            </p>

            {/* 3 Shuffled Choices (points hidden until after choosing!) */}
            <div className="mt-5 space-y-3">
              {shuffledChoices.map((choice, cIdx) => {
                const isPicked = selectedChoice?.id === choice.id;
                const letter = ['A', 'B', 'C'][cIdx] ?? '';
                let style =
                  'border-[#dfd3bd] bg-[#faf6ee] hover:border-[#0d7a67] hover:bg-[#e2f3ef]/60 text-[#172a3a]';
                if (selectedChoice) {
                  if (isPicked) {
                    if (choice.tier === 'utama') {
                      style = 'border-[#0e7c5b] bg-[#e1f4ec] text-[#094e39]';
                    } else if (choice.tier === 'biasa') {
                      style = 'border-[#c98216] bg-[#fbf1dc] text-[#6d4506]';
                    } else {
                      style = 'border-[#c84b31] bg-[#fcebe7] text-[#7c2918]';
                    }
                  } else {
                    style = 'border-[#ebe3d4] bg-[#f7f3eb] text-[#7a8691] opacity-65';
                  }
                }

                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={Boolean(selectedChoice)}
                    onClick={() => handleSelectChoice(choice)}
                    className={`w-full rounded-2xl border-2 px-4 py-3.5 text-left transition-colors ${
                      !selectedChoice ? 'cursor-pointer' : ''
                    } ${style}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm sm:text-base font-bold leading-snug">
                        <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-white border border-black/10 font-display text-xs font-bold text-[#172a3a]">
                          {letter}
                        </span>
                        {choice.label}
                      </p>
                      {selectedChoice && isPicked && (
                        <span className="shrink-0 font-display text-sm font-bold tabular-nums">
                          +{choice.pahala}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs sm:text-sm opacity-80">{choice.detail}</p>
                  </button>
                );
              })}
            </div>

            {/* Reflection / Hikmah panel */}
            {selectedChoice && (
              <div
                className={`mt-6 rounded-2xl border-2 p-4 sm:p-5 animate-pop-in ${
                  selectedChoice.tier === 'utama'
                    ? 'border-[#0e7c5b]/40 bg-[#e1f4ec] text-[#094e39]'
                    : selectedChoice.tier === 'biasa'
                      ? 'border-[#c98216]/40 bg-[#fbf1dc] text-[#6d4506]'
                      : 'border-[#c84b31]/35 bg-[#fcebe7] text-[#7c2918]'
                }`}
                role="status"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-display text-lg font-bold flex items-center gap-2">
                      {selectedChoice.tier === 'utama' ? (
                        <Sparkles className="h-5 w-5 shrink-0" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {selectedChoice.feedbackTitle} (+{selectedChoice.pahala} Pahala)
                      </span>
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed">
                      {selectedChoice.feedbackBody}
                    </p>
                    <p className="mt-2 text-xs font-semibold opacity-90">
                      Hikmah: {selectedChoice.hikmah}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#172a3a] px-5 py-2.5 font-display text-sm font-semibold text-white hover:bg-[#0d7a67] transition-colors cursor-pointer whitespace-nowrap self-end sm:self-center"
                  >
                    <span>
                      {stepIndex === DAILY_SCENARIOS.length - 1
                        ? 'Lihat Rapor Hari Ini'
                        : 'Lanjut Waktu Berikutnya'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right living Pohon Kebaikan panel */}
        <aside className="lg:col-span-4 rounded-3xl border border-[#dfd3bd] bg-white p-5 sm:p-6 shadow-[0_5px_0_#e5dccb] lg:sticky lg:top-20">
          <p className="text-xs font-bold uppercase tracking-wider text-[#516170] text-center">
            Pohon Kebaikanmu
          </p>
          <div className="mt-2">
            <GoodDeedTreeSvg stage={treeInfo.stage} />
          </div>
          <h2 className="mt-2 font-display text-lg font-bold text-[#172a3a] text-center">
            {treeInfo.label}
          </h2>
          <p className="mt-1 text-center text-xs leading-relaxed text-[#516170]">
            {treeInfo.description}
          </p>

          <div className="mt-5 border-t border-[#efe7d8] pt-4">
            <div className="flex items-center justify-between text-xs font-semibold text-[#516170] mb-1.5 tabular-nums">
              <span>Target Buah Emas</span>
              <span>{Math.min(dailyPahala, 300)} / 300</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#e8dfd0]">
              <div
                className="h-full rounded-full bg-[#c98216] transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${Math.min(1, dailyPahala / 300)})` }}
              />
            </div>

            {/* Daily timeline dots */}
            <div className="mt-5 flex items-center justify-between gap-1">
              {DAILY_SCENARIOS.map((s, idx) => {
                const done = idx < logs.length;
                const current = idx === stepIndex && !finished;
                return (
                  <span
                    key={s.id}
                    title={`${s.timeLabel} ${s.period}`}
                    className={`h-2.5 flex-1 rounded-full transition-colors ${
                      done
                        ? logs[idx].tier === 'utama'
                          ? 'bg-[#0d7a67]'
                          : logs[idx].tier === 'biasa'
                            ? 'bg-[#c98216]'
                            : 'bg-[#c84b31]'
                        : current
                          ? 'bg-[#172a3a]/40'
                          : 'bg-[#e8dfd0]'
                    }`}
                  />
                );
              })}
            </div>
            <p className="mt-2 text-center text-[11px] font-medium text-[#516170]">
              {logs.length} dari {DAILY_SCENARIOS.length} waktu selesai
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
