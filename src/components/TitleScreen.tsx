import { ArrowRight, BookOpen, Castle } from 'lucide-react';
import { GAME_ART } from '../game/assets';
import { TitleEmblem } from './IslamicIcons';

interface TitleScreenProps {
  totalStars: number;
  maxStars: number;
  totalPahala: number;
  onStart: () => void;
  onOpenDunia3D: () => void;
  onOpenGaleri: () => void;
}

export function TitleScreen({
  totalStars,
  maxStars,
  totalPahala,
  onStart,
  onOpenDunia3D,
  onOpenGaleri,
}: TitleScreenProps) {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#faf6ee] flex flex-col justify-between">
      {/* Full-bleed illustrated key-art backdrop */}
      <img
        src={GAME_ART.title.src}
        alt={GAME_ART.title.alt}
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right select-none"
      />
      {/* Soft warm scrim strictly on left negative space so typography always passes AA contrast */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#faf6ee]/95 via-[#faf6ee]/82 to-transparent md:via-[#faf6ee]/60"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#faf6ee]/90 via-[#faf6ee]/45 to-transparent"
        aria-hidden="true"
      />

      {/* Main focal region anchored to calm left side */}
      <div className="relative z-10 flex flex-1 items-center">
        <div className="mx-auto w-full max-w-6xl px-6 py-12 md:px-12">
          <div className="max-w-lg animate-pop-in">
            <TitleEmblem />

            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight text-[#172a3a] sm:text-5xl [text-wrap:balance]">
              Bangga Menjadi Anak Muslim Hebat
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[#334657] sm:text-lg max-w-[46ch]">
              Jelajahi 7 level seru, 200 cerita kebaikan di Dunia 3D, pilih 3 gaya istana,
              bangun pasar & kota impian, dan jadi Pemimpin Kota yang bijak!
            </p>

            {/* Primary & 2 secondary actions (<= 3 menu actions total) */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                data-start="true"
                onClick={onStart}
                className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl bg-[#0d7a67] px-7 py-3.5 font-display text-lg font-semibold text-white shadow-[0_4px_0_#095b4d] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#0b6c5b] active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d7a67] whitespace-nowrap cursor-pointer"
              >
                <span>{totalStars > 0 ? 'Lanjutkan Petualangan' : 'Mulai Petualangan'}</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  data-open-dunia3d="true"
                  onClick={onOpenDunia3D}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border-2 border-[#c98216]/70 bg-white/95 px-5 py-2.5 font-display text-base font-semibold text-[#7a4b06] transition-colors hover:bg-[#fbf1dc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c98216] whitespace-nowrap cursor-pointer"
                >
                  <Castle className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>Dunia 3D & Istana</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenGaleri}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border-2 border-[#172a3a]/15 bg-white/90 px-5 py-2.5 font-display text-base font-semibold text-[#172a3a] transition-colors hover:bg-[#f1e9da] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d7a67] whitespace-nowrap cursor-pointer"
                >
                  <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>Super Hero Islam</span>
                </button>
              </div>
            </div>

            {/* Quiet unboxed progress readout when returning */}
            {(totalStars > 0 || totalPahala > 0) && (
              <p className="mt-5 text-sm font-medium text-[#4a5d6e] tabular-nums">
                Progres tersimpan · {totalStars}/{maxStars} bintang · {totalPahala} pahala
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Flat borderless bottom control hint */}
      <footer className="relative z-10 px-6 pb-5 pt-2 md:px-12">
        <p className="mx-auto max-w-6xl text-xs font-medium text-[#4a5d6e]">
          Untuk anak SD usia 8–10 tahun · Enter untuk mulai · M untuk suara · Esc untuk jeda
        </p>
      </footer>
    </main>
  );
}
