import React from 'react';
import {
  CheckCircle2,
  Eye,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { getPlacedTileIds, isRungFull } from '../game/engine';
import type { PuzzleDefinition, PuzzleRunState } from '../game/types';

interface TileDeckPanelProps {
  puzzle: PuzzleDefinition;
  run: PuzzleRunState;
  onTileClick: (tileId: string) => void;
  onCheckRung: () => void;
  onClearRung: () => void;
  onShuffleRack: () => void;
  onRequestHint: () => void;
}

export function TileDeckPanel({
  puzzle,
  run,
  onTileClick,
  onCheckRung,
  onClearRung,
  onShuffleRack,
  onRequestHint,
}: TileDeckPanelProps) {
  const placedIds = getPlacedTileIds(run);
  const activeRung = run.rungs[run.activeRungIndex];
  const activeDef = puzzle.rungs[run.activeRungIndex];
  const canCheck = run.status === 'active' && isRungFull(run, run.activeRungIndex);
  const hasUnlockedInActive =
    run.status === 'active' &&
    Boolean(activeRung?.slots.some((s) => s.tileId !== null && !s.locked));

  const spotlightSet = new Set(activeRung?.spotlightTileIds ?? []);
  const hintTier = activeRung?.hintTier ?? 0;
  const canUseHint = run.status === 'active' && Boolean(activeRung && !activeRung.solved && hintTier < 3);

  const hintTiers = [
    {
      tier: 1 as const,
      title: 'Link Clue',
      detail: 'Reveal semantic bridge clue',
      icon: Lightbulb,
    },
    {
      tier: 2 as const,
      title: 'Tile Spotlight',
      detail: 'Reveal 1st letter & highlight tiles',
      icon: Eye,
    },
    {
      tier: 3 as const,
      title: 'Lock Tile',
      detail: 'Place & lock next open socket',
      icon: Sparkles,
    },
  ];

  return (
    <aside
      aria-label="Letterpress Tile Rack and Controls"
      className="flex flex-col gap-4 w-full"
    >
      {/* 10-Tile Letterpress Rack */}
      <div className="rounded-xl bg-[#0F221E]/95 border border-[#26423A] p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-baseline gap-2">
            <h2 className="font-display text-base font-semibold text-[#F4EFE4]">
              Letterpress Rack
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#8EA9A0]">
              {10 - placedIds.size} left
            </span>
          </div>
          <span className="text-xs text-[#9BB5AC]">
            Active: Rung 0{run.activeRungIndex + 1}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
          {run.rackOrder.map((tileId, idx) => {
            const tile = run.tiles[tileId];
            const isPlaced = placedIds.has(tileId);
            const isSelected = run.selectedTileId === tileId;
            const isSpotlighted = !isPlaced && spotlightSet.has(tileId);
            const isEliminatedForActive =
              !isPlaced && tile.eliminatedRungs.includes(run.activeRungIndex);

            if (isPlaced) {
              return (
                <div
                  key={tileId}
                  aria-hidden="true"
                  className="h-[54px] sm:h-[58px] rounded-lg bg-[#091513] border border-[#1E352F] flex items-center justify-center font-mono text-xs text-[#38534B]"
                >
                  ·
                </div>
              );
            }

            return (
              <button
                key={tileId}
                type="button"
                disabled={run.status !== 'active'}
                draggable={run.status === 'active'}
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', tileId);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onClick={() => onTileClick(tileId)}
                style={{ animationDelay: `${idx * 25}ms` }}
                aria-label={`Tile ${tile.text}, ${tile.length} letters${
                  isSpotlighted ? `, spotlighted for Rung ${run.activeRungIndex + 1}` : ''
                }${
                  tile.eliminatedRungs.length > 0
                    ? `, not in rung ${tile.eliminatedRungs.map((r) => r + 1).join(', ')}`
                    : ''
                }`}
                className={`relative h-[54px] sm:h-[58px] rounded-lg flex flex-col items-center justify-center font-sans text-lg sm:text-xl font-bold tracking-wider select-none anim-deal transition-[transform,box-shadow,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] cursor-pointer disabled:opacity-50 ${
                  isSelected
                    ? 'tile-ivory ring-2 ring-[#D99B26] -translate-y-0.5'
                    : isSpotlighted
                    ? 'bg-[#FCECB8] text-[#17211E] ring-2 ring-[#D99B26] shadow-[0_3px_0_#A67716,0_0_18px_rgba(217,155,38,0.42)] hover:-translate-y-0.5'
                    : isEliminatedForActive
                    ? 'bg-[#D6D2C5] text-[#4A5552] shadow-[0_3px_0_#A29D8D] hover:-translate-y-0.5'
                    : 'tile-ivory'
                }`}
              >
                <span>{tile.text}</span>

                {/* Subtle letter-length pip */}
                <span
                  className="absolute bottom-1 right-1.5 font-mono text-[10px] font-medium text-[#7A7465]"
                  aria-hidden="true"
                >
                  {tile.length}
                </span>

                {/* Spotlight brass marker for Hint Tier 2 */}
                {isSpotlighted && (
                  <span
                    className="absolute top-1 right-1.5 font-mono text-[9px] font-semibold text-[#9C6908]"
                    aria-hidden="true"
                  >
                    R{run.activeRungIndex + 1}
                  </span>
                )}

                {/* Elimination deduction mark from prior wrong-rung checks */}
                {tile.eliminatedRungs.length > 0 && !isSpotlighted && (
                  <span
                    className="absolute top-0.5 left-1 font-mono text-[9px] font-semibold text-[#A23B2B]"
                    aria-hidden="true"
                    title={`Not in Rung ${tile.eliminatedRungs.map((r) => r + 1).join(', ')}`}
                  >
                    ≠{tile.eliminatedRungs.map((r) => r + 1).join(',')}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Action Strip */}
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            disabled={!canCheck}
            onClick={onCheckRung}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg font-semibold text-sm inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6D58B] whitespace-nowrap cursor-pointer disabled:cursor-not-allowed bg-[#D99B26] hover:bg-[#E4A935] text-[#141A18] shadow-[0_2px_0_#8C610F] disabled:bg-[#1E3630] disabled:text-[#6B877E] disabled:shadow-none"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Check Rung 0{run.activeRungIndex + 1}</span>
          </button>

          <button
            type="button"
            disabled={!hasUnlockedInActive}
            onClick={onClearRung}
            aria-label="Clear unlocked tiles from active rung"
            title="Clear rung (Backspace)"
            className="min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#2C4B43] bg-[#142A25] hover:bg-[#1D3932] text-[#D7E4DF] text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Clear</span>
          </button>

          <button
            type="button"
            disabled={run.status !== 'active'}
            onClick={onShuffleRack}
            aria-label="Shuffle tile rack"
            title="Shuffle rack (S)"
            className="min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#2C4B43] bg-[#142A25] hover:bg-[#1D3932] text-[#D7E4DF] text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <Shuffle className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Shuffle</span>
          </button>
        </div>

        {/* Live Feedback Line (clean unboxed text, zero pill wrappers) */}
        <div
          role="status"
          aria-live="polite"
          className="mt-3 min-h-[20px] text-xs text-[#C5D8D1] leading-snug"
        >
          {run.feedbackNote ? (
            <span className="text-[#F1D28E]">{run.feedbackNote}</span>
          ) : (
            <span className="text-[#86A298]">
              Match each tile’s length ({activeDef?.chunks.map((c) => c.length).join(' · ')}) into Rung 0{run.activeRungIndex + 1}, then press Check.
            </span>
          )}
        </div>
      </div>

      {/* Three-Tier Hint Deck */}
      <div className="rounded-xl bg-[#0F221E]/95 border border-[#26423A] p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-base font-semibold text-[#F4EFE4]">
            Three-Tier Hints
          </h2>
          <span className="font-mono text-xs tabular-nums text-[#9BB5AC]">
            Rung 0{run.activeRungIndex + 1} · {hintTier}/3 used
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
          {hintTiers.map(({ tier, title, detail, icon: Icon }) => {
            const isUnlocked = hintTier >= tier;
            const isNext = canUseHint && hintTier + 1 === tier;
            const isLockedAhead = !isUnlocked && !isNext;

            return (
              <button
                key={tier}
                type="button"
                disabled={!isNext}
                onClick={onRequestHint}
                aria-label={`Tier ${tier} Hint: ${title} — ${
                  isUnlocked ? 'already unlocked' : isNext ? detail : `unlock Tier ${tier - 1} first`
                }`}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg border flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] ${
                  isUnlocked
                    ? 'bg-[#152E28] border-[#2C5A4C] text-[#A8D6C3] cursor-default'
                    : isNext
                    ? 'bg-[#19332D] hover:bg-[#21423A] border-[#D99B26]/80 text-[#F7F4EB] cursor-pointer'
                    : 'bg-[#0C1B18] border-[#1F352F] text-[#668279] cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isUnlocked
                        ? 'text-[#34B382]'
                        : isNext
                        ? 'text-[#D99B26]'
                        : 'text-[#506B62]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold leading-tight truncate">
                      Tier {tier} · {title}
                    </div>
                    <div className="text-[11px] opacity-80 truncate">
                      {detail}
                    </div>
                  </div>
                </div>

                <span
                  className={`font-mono text-[11px] font-semibold shrink-0 ${
                    isUnlocked
                      ? 'text-[#8EE0BC]'
                      : isNext
                      ? 'text-[#E9C476]'
                      : 'text-[#506B62]'
                  }`}
                >
                  {isUnlocked ? 'Done' : isNext ? 'Reveal' : isLockedAhead ? 'Locked' : ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
