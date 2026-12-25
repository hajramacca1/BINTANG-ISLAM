import { ArrowRight, BookOpen } from 'lucide-react';
import type { GameLevel } from '../game/types';
import { ArtImage } from './ArtImage';
import { LevelEmblem } from './IslamicIcons';

interface LevelStoryViewProps {
  level: GameLevel;
  challengeMode: boolean;
  onStartQuiz: () => void;
}

export function LevelStoryView({
  level,
  challengeMode,
  onStartQuiz,
}: LevelStoryViewProps) {
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-7 sm:px-6 md:py-10 animate-pop-in">
      <div className="overflow-hidden rounded-3xl border border-[#dfd3bd] bg-white shadow-[0_6px_0_#e5dccb]">
        {/* Balanced 2-column hero split */}
        <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
          <div className="relative h-56 md:col-span-5 md:h-auto">
            <ArtImage
              artKey={level.artKey}
              className="h-full w-full"
              imgClassName="h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#172a3a]/65 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#172a3a]/20"
              aria-hidden="true"
            />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <p className="font-display text-sm font-bold opacity-95 drop-shadow">
                Level {level.id} dari 7
              </p>
              <p className="font-display text-xl font-bold leading-tight drop-shadow">
                {level.title}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
            <div>
              <div className="flex items-center gap-2.5 text-sm font-semibold" style={{ color: level.accentColor }}>
                <LevelEmblem emblem={level.emblemKey} color={level.accentColor} className="h-5 w-5" />
                <span>Kisah Pembuka · Bekal Ilmu</span>
              </div>

              <h1 className="mt-2 font-display text-2xl font-bold text-[#172a3a] sm:text-3xl [text-wrap:balance]">
                {level.storyTitle}
              </h1>

              <p className="mt-3 text-base leading-relaxed text-[#334657]">
                {level.storyIntro}
              </p>

              {/* 3 bite-sized facts */}
              <div className="mt-6 space-y-3 border-t border-[#efe7d8] pt-5">
                {level.storyFacts.map((fact, idx) => (
                  <div key={fact.title} className="flex items-start gap-3">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-display text-sm font-bold tabular-nums"
                      style={{ backgroundColor: level.softBg, color: level.accentColor }}
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <h2 className="font-display text-base font-bold text-[#172a3a] leading-snug">
                        {fact.title}
                      </h2>
                      <p className="mt-0.5 text-sm leading-relaxed text-[#516170]">
                        {fact.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-[#efe7d8] pt-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#516170]">
                <BookOpen className="h-4 w-4 shrink-0 text-[#0d7a67]" aria-hidden="true" />
                <span>
                  {level.questions.length} pertanyaan seru · {challengeMode ? 'Mode Tantangan 1,5× Pahala' : 'Lencana: ' + level.badgeName}
                </span>
              </div>

              <button
                type="button"
                data-start="true"
                onClick={onStartQuiz}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-6 py-3 font-display text-base font-semibold text-white shadow-[0_3px_0_rgba(23,42,58,0.28)] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: level.accentColor }}
              >
                <span>Mulai Tantangan</span>
                <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
