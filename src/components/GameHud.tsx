import React from 'react';
import { BarChart3, Calendar, HelpCircle, Pause, Volume2, VolumeX } from 'lucide-react';
import { formatElapsedTime } from '../game/engine';
import type { PuzzleDefinition, PuzzleRunState } from '../game/types';
import { LinkfoldMark, WaxSealIcon } from './GameIcons';

interface GameHudProps {
  puzzle: PuzzleDefinition;
  run: PuzzleRunState;
  muted: boolean;
  onToggleMute: () => void;
  onOpenPause: () => void;
  onOpenStats: () => void;
  onOpenArchive: () => void;
  onOpenHowToPlay: () => void;
  onReturnTitle: () => void;
}

export function GameHud({
  puzzle,
  run,
  muted,
  onToggleMute,
  onOpenPause,
  onOpenStats,
  onOpenArchive,
  onOpenHowToPlay,
  onReturnTitle,
}: GameHudProps) {
  const solvedCount = run.rungs.filter((r) => r.solved).length;

  return (
    <header className="w-full shrink-0 border-b border-[#244039] bg-[#0B1916]/95 px-3 sm:px-6 py-2 sm:py-2.5">
      <div className="mx-auto max-w-6xl flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Compact Emblem + Puzzle Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onReturnTitle();
            }}
            aria-label="Return to title screen"
            className="flex items-center gap-2 text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] cursor-pointer shrink-0"
          >
            <LinkfoldMark />
            <span className="font-display text-lg font-bold tracking-tight text-[#F7F4EB] hidden sm:inline">
              Linkfold
            </span>
          </button>

          <span aria-hidden="true" className="text-[#3C5C54] hidden sm:inline">
            /
          </span>

          <div className="flex items-baseline gap-1.5 sm:gap-2 min-w-0">
            <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums text-[#E9C476] shrink-0">
              #{String(puzzle.number).padStart(2, '0')}
            </span>
            <span className="text-sm font-medium text-[#E4EAE6] truncate hidden sm:inline">
              {puzzle.title}
            </span>
            <span className="text-xs text-[#89A59B] hidden md:inline shrink-0">
              · {run.isDaily ? 'Daily' : 'Archive'}
            </span>
          </div>
        </div>

        {/* Center: Live Mechanics Readouts (5 Brass Seals + Chain Count + Timer) */}
        <div className="flex items-center gap-3 sm:gap-6 shrink-0">
          {/* Seals */}
          <div className="flex items-center gap-1.5 sm:gap-2" aria-label={`Seals remaining: ${run.sealsRemaining} of ${run.maxSeals}`}>
            <div className="hidden md:flex items-center gap-1">
              {Array.from({ length: run.maxSeals }).map((_, idx) => {
                const isFull = idx < run.sealsRemaining;
                const justCracked =
                  !isFull &&
                  idx === run.sealsRemaining &&
                  run.lastCheck !== null &&
                  !run.lastCheck.solved;
                return (
                  <WaxSealIcon
                    key={idx}
                    state={isFull ? 'full' : justCracked ? 'cracked' : 'empty'}
                    size={18}
                  />
                );
              })}
            </div>
            <div className="flex items-center gap-1 md:hidden">
              <WaxSealIcon state={run.sealsRemaining > 0 ? 'full' : 'empty'} size={16} />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[10px] tracking-wider uppercase text-[#89A59B] hidden sm:block">
                Seals
              </span>
              <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums text-[#F4EFE4]">
                {run.sealsRemaining}/{run.maxSeals}
              </span>
            </div>
          </div>

          {/* Solved Links */}
          <div className="hidden sm:flex flex-col leading-none" aria-label={`Rungs locked: ${solvedCount} of 4`}>
            <span className="text-[10px] tracking-wider uppercase text-[#89A59B]">
              Chain
            </span>
            <span className="font-mono text-sm font-semibold tabular-nums text-[#8EE0BC]">
              {solvedCount}/4
            </span>
          </div>

          {/* Timer */}
          <div className="flex flex-col leading-none" aria-label={`Elapsed time ${formatElapsedTime(run.elapsedSeconds)}`}>
            <span className="text-[10px] tracking-wider uppercase text-[#89A59B] hidden sm:block">
              Time
            </span>
            <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums text-[#D7E4DF]">
              {formatElapsedTime(run.elapsedSeconds)}
            </span>
          </div>
        </div>

        {/* Right: Utility Square Icon Buttons (tabIndex=-1 + blur on click) */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenHowToPlay();
            }}
            aria-label="How to play"
            title="How to play"
            className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg border border-[#28453E] bg-[#132622] hover:bg-[#1C3630] text-[#C5D8D1] hover:text-[#F7F4EB] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenStats();
            }}
            aria-label="Streak statistics"
            title="Streak statistics"
            className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg border border-[#28453E] bg-[#132622] hover:bg-[#1C3630] text-[#C5D8D1] hover:text-[#F7F4EB] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <BarChart3 className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenArchive();
            }}
            aria-label="Puzzle archive"
            title="Puzzle archive"
            className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg border border-[#28453E] bg-[#132622] hover:bg-[#1C3630] text-[#C5D8D1] hover:text-[#F7F4EB] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <Calendar className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            title={muted ? 'Unmute (M)' : 'Mute (M)'}
            className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg border border-[#28453E] bg-[#132622] hover:bg-[#1C3630] text-[#C5D8D1] hover:text-[#F7F4EB] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#C94A38]" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenPause();
            }}
            aria-label="Pause game"
            title="Pause (Esc)"
            className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg border border-[#28453E] bg-[#132622] hover:bg-[#1C3630] text-[#C5D8D1] hover:text-[#F7F4EB] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <Pause className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
