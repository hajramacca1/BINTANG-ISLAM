import { useState } from 'react';
import { Check, Shield } from 'lucide-react';
import { HERO_ENTRIES, SUPERHERO_POWERS } from '../game/heroesData';
import type { HeroCategory } from '../game/types';
import { ArtImage } from './ArtImage';
import { StarIcon } from './IslamicIcons';

interface GaleriPahlawanViewProps {
  playerName: string;
  superpowerId: string;
  onUpdateProfile: (name: string, superpowerId: string) => void;
}

const FILTER_TABS: { key: 'semua' | HeroCategory; label: string }[] = [
  { key: 'semua', label: 'Semua Tokoh' },
  { key: 'superhero', label: 'Super Hero Islam' },
  { key: 'raja_pahlawan', label: 'Raja & Pahlawan' },
  { key: 'cendekiawan', label: 'Cendekiawan & Penemu' },
];

export function GaleriPahlawanView({
  playerName,
  superpowerId,
  onUpdateProfile,
}: GaleriPahlawanViewProps) {
  const [filter, setFilter] = useState<'semua' | HeroCategory>('semua');
  const [nameInput, setNameInput] = useState(playerName);
  const [savedToast, setSavedToast] = useState(false);

  const selectedPower =
    SUPERHERO_POWERS.find((p) => p.id === superpowerId) ?? SUPERHERO_POWERS[0];

  const visibleHeroes =
    filter === 'semua'
      ? HERO_ENTRIES
      : HERO_ENTRIES.filter((h) => h.category === filter);

  function handleSaveCard(e: React.FormEvent) {
    e.preventDefault();
    onUpdateProfile(nameInput.trim().slice(0, 28), superpowerId);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2400);
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 md:py-9">
      {/* Header */}
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-[#0d7a67]">
          Kisah Nyata yang Membuat Bangga
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#172a3a] [text-wrap:balance]">
          Super Hero Islam, Raja & Cendekiawan
        </h1>
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#516170]">
          Kenali para pahlawan iman, pemimpin adil, dan ilmuwan hebat yang penemuannya
          masih kita pakai setiap hari—dan siapkan kartu Super Hero Islam versimu sendiri!
        </p>
      </div>

      {/* Personalized "Kamu Adalah Super Hero Islam!" card builder */}
      <div className="mt-7 overflow-hidden rounded-3xl border border-[#dfd3bd] bg-white shadow-[0_5px_0_#e5dccb]">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="relative h-56 lg:col-span-5 lg:h-auto">
            <ArtImage
              artKey="superhero"
              className="h-full w-full"
              imgClassName="h-full w-full object-cover object-top"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#172a3a]/80 via-transparent to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#fde68a]">
                <StarIcon filled className="h-4 w-4" />
                <span>Kartu Super Hero Islam</span>
              </div>
              <p className="mt-0.5 font-display text-2xl font-bold leading-tight drop-shadow">
                {nameInput.trim() || 'Pahlawan Cilik'}
              </p>
              <p className="text-xs opacity-95 drop-shadow">
                Kekuatan: {selectedPower.name} · “{selectedPower.motto}”
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSaveCard}
            className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-7"
          >
            <div>
              <h2 className="font-display text-xl font-bold text-[#172a3a]">
                Kamu Juga Super Hero Islam!
              </h2>
              <p className="mt-1 text-sm text-[#516170]">
                Tulis namamu dan pilih kekuatan akhlak terbaik yang ingin kamu latih setiap hari.
              </p>

              <div className="mt-4">
                <label
                  htmlFor="hero-name-input"
                  className="block text-xs font-bold uppercase tracking-wider text-[#516170]"
                >
                  Nama Panggilanmu
                </label>
                <input
                  id="hero-name-input"
                  type="text"
                  maxLength={28}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Contoh: Aisyah atau Rayyan"
                  className="mt-1.5 w-full max-w-sm rounded-xl border-2 border-[#dfd3bd] bg-[#faf6ee] px-4 py-2.5 text-sm font-semibold text-[#172a3a] placeholder:text-[#8d969f] focus:border-[#0d7a67] focus:outline-none"
                />
              </div>

              <div className="mt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#516170]">
                  Pilih Kekuatan Super Akhlak
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SUPERHERO_POWERS.map((power) => {
                    const active = power.id === superpowerId;
                    return (
                      <button
                        key={power.id}
                        type="button"
                        onClick={() => onUpdateProfile(nameInput.trim().slice(0, 28), power.id)}
                        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-[#0d7a67] bg-[#0d7a67] text-white'
                            : 'border-[#dfd3bd] bg-[#faf6ee] text-[#172a3a] hover:bg-[#e2f3ef]'
                        }`}
                      >
                        <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{power.name}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-[#516170]">
                  {selectedPower.description}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[#c98216] px-5 py-2.5 font-display text-sm font-semibold text-white hover:bg-[#b07010] cursor-pointer"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Simpan Kartuku</span>
              </button>
              {savedToast && (
                <span className="text-sm font-semibold text-[#0d7a67]" role="status">
                  Tersimpan! Halo, Super Hero {nameInput.trim() || 'Cilik'}!
                </span>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="mt-9 flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#efe7d8] p-1.5 w-fit">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(tab.key)}
              className={`min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white text-[#172a3a] shadow-sm'
                  : 'text-[#516170] hover:text-[#172a3a]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Hero Cards Grid */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleHeroes.map((hero) => (
          <article
            key={hero.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-[#dfd3bd] bg-white shadow-[0_4px_0_#e5dccb]"
          >
            <div className="relative h-36 w-full">
              <ArtImage
                artKey={hero.artKey}
                className="h-full w-full"
                imgClassName="h-full w-full object-cover object-top"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#172a3a]/70 via-transparent to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-2.5 left-4 right-4 text-white">
                <p className="text-[11px] font-semibold opacity-90">{hero.era}</p>
                <h3 className="font-display text-lg font-bold leading-tight drop-shadow">
                  {hero.name}
                </h3>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <p className="text-xs font-semibold" style={{ color: hero.accentColor }}>
                {hero.epithet} · {hero.superpower}
              </p>

              <p className="mt-2.5 text-sm leading-relaxed text-[#334657]">
                {hero.summary}
              </p>

              <div className="mt-4 space-y-2 border-t border-[#efe7d8] pt-3 text-xs leading-relaxed text-[#516170]">
                <p>
                  <strong className="text-[#172a3a]">Prestasi:</strong> {hero.achievement}
                </p>
                <p>
                  <strong className="text-[#0d7a67]">Pelajaran untukmu:</strong> {hero.childLesson}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
