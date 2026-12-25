import { ArrowLeft, Pause, Volume2, VolumeX } from 'lucide-react';
import { getMuslimRank } from '../game/rules';
import { StarIcon } from './IslamicIcons';

interface GameHudProps {
  totalPahala: number;
  totalStars: number;
  maxStars: number;
  muted: boolean;
  canGoBack: boolean;
  backLabel?: string;
  onBack: () => void;
  onToggleMute: () => void;
  onPause: () => void;
}

export function GameHud({
  totalPahala,
  totalStars,
  maxStars,
  muted,
  canGoBack,
  backLabel = 'Peta Level',
  onBack,
  onToggleMute,
  onPause,
}: GameHudProps) {
  const rank = getMuslimRank(totalPahala);

  return (
    <div className="sticky top-0 z-30 border-b border-[#dfd3bd] bg-[#faf6ee]/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Left: Back / Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onBack();
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#dfd3bd] bg-white px-3 py-1.5 text-sm font-semibold text-[#172a3a] transition-colors hover:bg-[#f1e9da] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d7a67] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{canGoBack ? backLabel : 'Beranda'}</span>
          </button>
          <div className="hidden md:block min-w-0">
            <p className="font-display text-sm font-bold text-[#172a3a] leading-tight truncate">
              Jejak Bintang Islam
            </p>
            <p className="text-[11px] font-medium text-[#516170] truncate">{rank.title}</p>
          </div>
        </div>

        {/* Center/Right: Live HUD Counters */}
        <div className="flex items-center gap-4 sm:gap-6 shrink-0">
          <div className="flex flex-col items-end leading-none">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#516170]">
              Pahala
            </span>
            <span className="font-display text-xl font-bold text-[#0d7a67] tabular-nums">
              {totalPahala}
            </span>
          </div>

          <div className="h-7 w-px bg-[#dfd3bd]" aria-hidden="true" />

          <div className="flex items-center gap-1.5 leading-none">
            <StarIcon filled className="h-5 w-5" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#516170]">
                Bintang
              </span>
              <span className="font-display text-xl font-bold text-[#9e640b] tabular-nums">
                {totalStars}/{maxStars}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
              title={muted ? 'Nyalakan suara [M]' : 'Matikan suara [M]'}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#dfd3bd] bg-white text-[#172a3a] transition-colors hover:bg-[#f1e9da] cursor-pointer"
            >
              {muted ? (
                <VolumeX className="h-4.5 w-4.5 text-[#516170]" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4.5 w-4.5 text-[#0d7a67]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Jeda permainan"
              title="Jeda [P]"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#dfd3bd] bg-white text-[#172a3a] transition-colors hover:bg-[#f1e9da] cursor-pointer"
            >
              <Pause className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
