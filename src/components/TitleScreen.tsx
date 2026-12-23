import React, { useState } from 'react';
import { BookOpen, Calendar, Flame, Play, Sparkles } from 'lucide-react';
import type { PlayerStats, PuzzleDefinition, PuzzleRunState } from '../game/types';
import { LinkfoldLogo, WaxSealIcon } from './GameIcons';

const BACKDROP_URL = '/src/assets/images/title_baize_table_1798046134507.jpg';

interface TitleScreenProps {
  dailyPuzzle: PuzzleDefinition;
  savedDailyRun: PuzzleRunState | null;
  stats: PlayerStats;
  onStartDaily: () => void;
  onOpenArchive: () => void;
  onOpenHowToPlay: () => void;
}

const DEMO_TILES = [
  { text: 'LI', len: 2 },
  { text: 'GH', len: 2 },
  { text: 'T', len: 1 },
];

export function TitleScreen({
  dailyPuzzle,
  savedDailyRun,
  stats,
  onStartDaily,
  onOpenArchive,
  onOpenHowToPlay,
}: TitleScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [demoLocked, setDemoLocked] = useState(false);

  const ctaLabel =
    savedDailyRun?.status === 'won' || savedDailyRun?.status === 'lost'
      ? "View Today's Chain"
      : savedDailyRun && savedDailyRun.elapsedSeconds > 0
      ? "Resume Today's Chain"
      : "Play Today's Chain";

  return (
    <div className="relative min-h-dvh w-full overflow-hidden flex flex-col justify-between bg-[#0E1E1B]">
      {/* Generated tabletop key-art backdrop with graceful CSS fallback */}
      {!imgFailed ? (
        <img
          src={BACKDROP_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-85"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#1A3D34_0%,#0E1E1B_68%,#081210_100%)]"
        />
      )}

      {/* Measured contrast scrim ensuring calm negative space on left & crisp legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#091513]/92 via-[#0C1C19]/75 to-[#0A1714]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081311]/90 via-transparent to-[#081311]/45"
      />

      {/* Top safe spacer */}
      <div className="relative z-10 h-6 sm:h-10 shrink-0" />

      {/* Main asymmetric two-column stage */}
      <main className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-10 py-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left column: Title lockup + Primary CTA over 35-40% calm negative space */}
        <div className="lg:col-span-7 flex flex-col items-start max-w-xl">
          <LinkfoldLogo />

          <h1 className="mt-6 font-display text-2xl sm:text-3xl font-semibold text-[#F4EFE4] leading-snug [text-wrap:balance]">
            Bridge two anchors through four hidden compound words using ten letterpress tiles.
          </h1>

          {/* Clean unboxed metadata with typographic separators (zero pills) */}
          <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#B8CEC5]">
            <span className="font-mono tabular-nums text-[#E9C476]">
              Daily #{String(dailyPuzzle.number).padStart(2, '0')}
            </span>
            <span aria-hidden="true" className="text-[#5E7C73]">
              ·
            </span>
            <span>{dailyPuzzle.title}</span>
            <span aria-hidden="true" className="text-[#5E7C73]">
              ·
            </span>
            <span className="tabular-nums">10 Tiles · 5 Seals</span>
            {stats.currentStreak > 0 && (
              <>
                <span aria-hidden="true" className="text-[#5E7C73]">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-[#F0C975] font-medium tabular-nums">
                  <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  {stats.currentStreak} day streak
                </span>
              </>
            )}
          </div>

          {/* Primary & secondary menu actions (<= 3 total) */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              data-start="true"
              onClick={onStartDaily}
              className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3 rounded-lg bg-[#D99B26] hover:bg-[#E4A935] active:translate-y-[1px] text-[#141A18] font-semibold text-base shadow-[0_3px_0_#8C610F,0_10px_24px_rgba(0,0,0,0.4)] transition-[transform,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6D58B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>{ctaLabel}</span>
            </button>

            <button
              type="button"
              onClick={onOpenArchive}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-lg bg-[#162C27]/90 hover:bg-[#1E3B34] border border-[#34544C] text-[#E6ECE8] font-medium text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-[#D99B26]" aria-hidden="true" />
              <span>Puzzle Archive</span>
            </button>

            <button
              type="button"
              onClick={onOpenHowToPlay}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 text-sm font-medium text-[#B8CEC5] hover:text-[#F7F4EB] underline-offset-4 hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>How to Play</span>
            </button>
          </div>
        </div>

        {/* Right column: Interactive Tabletop Chain Centerpiece */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="w-full max-w-sm rounded-2xl bg-[#112420]/92 border border-[#2C4A42] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between text-xs text-[#9BB5AC] mb-4">
              <span className="font-medium tracking-wide">Interactive Preview</span>
              <span className="flex items-center gap-1.5">
                <WaxSealIcon state="full" size={16} />
                <span className="font-mono tabular-nums text-[#E9C476]">5/5</span>
              </span>
            </div>

            {/* Start anchor */}
            <div className="tile-anchor rounded-lg px-4 py-2.5 text-center font-mono text-sm tracking-[0.22em] font-semibold border border-[#3A5A51]">
              SUN
            </div>

            {/* Connector 1 */}
            <div className="flex items-center justify-center gap-2 py-2 text-xs">
              <span className="h-3.5 w-[2px] bg-[#D99B26]/70 rounded-full" />
              <span className={demoLocked ? 'text-[#8EE0BC] font-medium' : 'text-[#89A59B]'}>
                {demoLocked ? 'Sunlight' : 'forms a compound'}
              </span>
            </div>

            {/* Interactive 3-tile demo rung */}
            <button
              type="button"
              onClick={() => setDemoLocked((v) => !v)}
              aria-label={demoLocked ? 'Reset preview tiles' : 'Lock preview word LIGHT'}
              className="w-full grid grid-cols-3 gap-2.5 p-2.5 rounded-xl bg-[#0B1916] border border-[#2C4A42] hover:border-[#D99B26]/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
            >
              {DEMO_TILES.map((t, idx) => (
                <div
                  key={t.text}
                  style={{ animationDelay: `${idx * 70}ms` }}
                  className={`relative h-14 rounded-lg flex items-center justify-center font-sans text-xl font-bold tracking-wider transition-transform duration-150 ${
                    demoLocked ? 'tile-locked anim-flip' : 'tile-ivory'
                  }`}
                >
                  <span>{t.text}</span>
                  <span
                    className={`absolute bottom-1 right-1.5 font-mono text-[10px] ${
                      demoLocked ? 'text-[#B4ECD3]' : 'text-[#7A7567]'
                    }`}
                  >
                    {t.len}
                  </span>
                </div>
              ))}
            </button>

            {/* Connector 2 */}
            <div className="flex items-center justify-center gap-2 py-2 text-xs">
              <span className="h-3.5 w-[2px] bg-[#D99B26]/70 rounded-full" />
              <span className={demoLocked ? 'text-[#8EE0BC] font-medium' : 'text-[#89A59B]'}>
                {demoLocked ? 'Lighthouse' : 'links down to next word'}
              </span>
            </div>

            {/* Bottom anchor */}
            <div className="tile-anchor rounded-lg px-4 py-2.5 text-center font-mono text-sm tracking-[0.22em] font-semibold border border-[#3A5A51]">
              HOUSE
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-[#9BB5AC]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#D99B26]" aria-hidden="true" />
                <span>3-tier hints & spoiler-free grid</span>
              </span>
              <span className="text-[#E9C476] font-medium">
                {demoLocked ? 'Locked!' : 'Tap tiles'}
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom safe margin: Single flat borderless control-hint line */}
      <footer className="relative z-10 w-full px-6 py-5 text-center">
        <p className="text-xs sm:text-sm text-[#A5BEB5] tracking-wide">
          Click or Drag Tiles · Enter Check Rung · H Hint · Esc Pause
        </p>
      </footer>
    </div>
  );
}
