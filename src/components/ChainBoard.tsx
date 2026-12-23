import React, { useState } from 'react';
import { ArrowLeftRight, Check, Lock, Sparkles } from 'lucide-react';
import type { PuzzleDefinition, PuzzleRunState } from '../game/types';
import { ChainLinkConnector } from './GameIcons';

interface ChainBoardProps {
  puzzle: PuzzleDefinition;
  run: PuzzleRunState;
  onSelectRung: (rungIndex: number) => void;
  onSlotClick: (rungIndex: number, slotIndex: number) => void;
  onDropTile: (tileId: string, rungIndex: number, slotIndex: number) => void;
}

export function ChainBoard({
  puzzle,
  run,
  onSelectRung,
  onSlotClick,
  onDropTile,
}: ChainBoardProps) {
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const selectedTile = run.selectedTileId ? run.tiles[run.selectedTileId] : null;

  const handleDragStartPlaced = (
    e: React.DragEvent,
    tileId: string,
    locked: boolean
  ) => {
    if (locked || run.status !== 'active') {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('text/plain', tileId);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <section
      aria-label="Word Chain Board"
      className="flex flex-col justify-center w-full"
    >
      {/* Top Anchor Card */}
      <div className="mx-auto w-full max-w-xl">
        <div className="tile-anchor rounded-xl px-5 py-3 border border-[#3B5C53] flex items-center justify-between">
          <span className="text-xs font-medium text-[#A4BEB4]">
            Start Anchor
          </span>
          <span className="font-mono text-lg sm:text-xl font-semibold tracking-[0.22em] text-[#F8E9C8]">
            {puzzle.startAnchor}
          </span>
          <span className="text-xs text-[#7C9B91]">Fixed</span>
        </div>

        {/* Four Interactive Rungs */}
        {puzzle.rungs.map((def, rungIdx) => {
          const rung = run.rungs[rungIdx];
          const isActive = run.activeRungIndex === rungIdx && run.status === 'active' && !rung.solved;
          const isRecentCheck = run.lastCheck?.rungIndex === rungIdx;
          const checkNonce = isRecentCheck ? run.lastCheck?.nonce ?? 0 : 0;
          const hadWrongOnLastCheck =
            isRecentCheck && run.lastCheck !== null && !run.lastCheck.solved;

          return (
            <React.Fragment key={def.word}>
              <ChainLinkConnector
                locked={rung.solved}
                label={rung.solved ? def.compoundWithPrev : undefined}
              />

              <div
                onClick={() => {
                  if (!rung.solved && run.status === 'active') {
                    onSelectRung(rungIdx);
                  }
                }}
                style={
                  run.status === 'won'
                    ? { animationDelay: `${rungIdx * 80}ms` }
                    : undefined
                }
                className={`rounded-xl px-3.5 sm:px-4 py-3 border transition-[border-color,background-color] duration-150 ${
                  rung.solved
                    ? 'bg-[#122A24]/95 border-[#296E54]'
                    : isActive
                    ? 'bg-[#152D27]/95 border-[#D99B26]/85 shadow-[0_0_0_1px_rgba(217,155,38,0.22)]'
                    : 'bg-[#0F221E]/85 border-[#233E37] hover:border-[#3A5C53]'
                } ${run.status === 'won' ? 'anim-victory' : ''} ${
                  hadWrongOnLastCheck ? 'anim-shake' : ''
                }`}
                key={`${def.word}-${hadWrongOnLastCheck ? checkNonce : 'steady'}`}
              >
                <div className="flex items-center gap-3">
                  {/* Rung index selector button */}
                  <button
                    type="button"
                    disabled={rung.solved || run.status !== 'active'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectRung(rungIdx);
                    }}
                    aria-label={`Select Rung ${rungIdx + 1}${rung.solved ? ', locked' : ''}`}
                    className={`w-9 h-9 rounded-lg font-mono text-xs font-semibold tabular-nums flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:cursor-default ${
                      rung.solved
                        ? 'bg-[#196B4D] text-[#E6FAF0]'
                        : isActive
                        ? 'bg-[#D99B26] text-[#141A18]'
                        : 'bg-[#17302A] text-[#9BB5AC] hover:text-[#F4EFE4]'
                    }`}
                  >
                    {rung.solved ? (
                      <Check className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      `0${rungIdx + 1}`
                    )}
                  </button>

                  {/* Tile Sockets Row */}
                  <div className="flex-1 flex items-center gap-2 sm:gap-2.5">
                    {rung.slots.map((slot, slotIdx) => {
                      const expectedLen = def.chunks[slotIdx].length;
                      const tile = slot.tileId ? run.tiles[slot.tileId] : null;
                      const slotKey = `${rungIdx}-${slotIdx}`;
                      const isSelectedSlot =
                        isActive && run.selectedSlotIndex === slotIdx && !slot.locked;
                      const isCompatibleHighlight =
                        !slot.locked &&
                        !rung.solved &&
                        selectedTile !== null &&
                        selectedTile.length === expectedLen;
                      const isDragOver = dragOverKey === slotKey;

                      // Flex grow proportional to expected letter length (1 -> 0.72, 2 -> 1, 3 -> 1.28)
                      const flexWeight =
                        expectedLen === 1 ? 'flex-[0.72]' : expectedLen === 3 ? 'flex-[1.28]' : 'flex-1';

                      const shouldFlip =
                        isRecentCheck &&
                        (slot.status === 'exact' ||
                          slot.status === 'misplaced' ||
                          slot.status === 'hint');

                      // When game is lost, reveal the true word chunks subtly in unsolved slots
                      const revealOnLoss = run.status === 'lost' && !slot.locked;

                      return (
                        <button
                          key={`${slotKey}-${shouldFlip ? checkNonce : 'idle'}`}
                          type="button"
                          draggable={Boolean(tile && !slot.locked && run.status === 'active')}
                          onDragStart={(e) =>
                            tile && handleDragStartPlaced(e, tile.id, slot.locked)
                          }
                          onDragOver={(e) => {
                            if (slot.locked || rung.solved || run.status !== 'active') return;
                            e.preventDefault();
                            e.dataTransfer.dropEffect = 'move';
                            if (dragOverKey !== slotKey) setDragOverKey(slotKey);
                          }}
                          onDragLeave={() => {
                            if (dragOverKey === slotKey) setDragOverKey(null);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            setDragOverKey(null);
                            const draggedId = e.dataTransfer.getData('text/plain');
                            if (draggedId) {
                              onDropTile(draggedId, rungIdx, slotIdx);
                            }
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSlotClick(rungIdx, slotIdx);
                          }}
                          style={
                            shouldFlip
                              ? { animationDelay: `${slotIdx * 75}ms` }
                              : undefined
                          }
                          aria-label={
                            tile
                              ? `Rung ${rungIdx + 1}, Socket ${slotIdx + 1}: tile ${tile.text}${
                                  slot.locked
                                    ? ', locked'
                                    : slot.status === 'misplaced'
                                    ? ', wrong slot in this rung, click to remove'
                                    : ', click to remove'
                                }`
                              : `Rung ${rungIdx + 1}, Socket ${slotIdx + 1}: empty ${expectedLen}-letter socket`
                          }
                          className={`${flexWeight} relative min-h-[50px] sm:min-h-[54px] rounded-lg flex items-center justify-center font-sans text-lg sm:text-xl font-bold tracking-wider select-none transition-[transform,border-color,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] ${
                            slot.locked && slot.placedByHint
                              ? 'tile-hint-locked cursor-default'
                              : slot.locked
                              ? 'tile-locked cursor-default'
                              : slot.status === 'misplaced'
                              ? 'tile-misplaced cursor-pointer'
                              : tile
                              ? 'tile-ivory anim-snap cursor-pointer'
                              : revealOnLoss
                              ? 'bg-[#2C1A19] border border-[#8D3E34] text-[#F2B5AC] cursor-default'
                              : isDragOver
                              ? 'bg-[#23473D] border-2 border-[#D99B26] text-[#F6D58B] cursor-pointer'
                              : isSelectedSlot
                              ? 'bg-[#1D3C34] border-2 border-[#D99B26] text-[#E9C476] cursor-pointer'
                              : isCompatibleHighlight
                              ? 'bg-[#17332C] border border-dashed border-[#D99B26]/80 text-[#E9C476] cursor-pointer'
                              : 'bg-[#0A1714] border border-dashed border-[#34544B] text-[#6E8E84] hover:border-[#557B70] cursor-pointer'
                          } ${shouldFlip ? 'anim-flip' : ''}`}
                        >
                          {tile ? (
                            <>
                              <span>{tile.text}</span>
                              {slot.locked && (
                                <span
                                  className="absolute top-1 right-1.5 opacity-85"
                                  aria-hidden="true"
                                >
                                  {slot.placedByHint ? (
                                    <Sparkles className="w-3 h-3 text-[#F6D58B]" />
                                  ) : (
                                    <Lock className="w-3 h-3 text-[#B6F0D6]" />
                                  )}
                                </span>
                              )}
                              {slot.status === 'misplaced' && !slot.locked && (
                                <span
                                  className="absolute top-1 right-1.5 text-[#3B2605]"
                                  aria-hidden="true"
                                  title="Belongs in another socket on this rung"
                                >
                                  <ArrowLeftRight className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </>
                          ) : revealOnLoss ? (
                            <span className="tracking-wider">{def.chunks[slotIdx]}</span>
                          ) : (
                            <span className="font-mono text-xs font-medium tabular-nums opacity-80">
                              {expectedLen}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Right compact state indicator (non-hue-only text cue) */}
                  <div className="w-16 sm:w-20 text-right shrink-0">
                    {rung.solved ? (
                      <span className="font-mono text-xs font-semibold text-[#8EE0BC]">
                        LOCKED
                      </span>
                    ) : rung.hintTier >= 2 ? (
                      <span className="font-mono text-xs font-medium text-[#E9C476]">
                        Starts {def.word[0]}
                      </span>
                    ) : (
                      <span className="font-mono text-xs tabular-nums text-[#84A198]">
                        {def.word.length} ltrs
                      </span>
                    )}
                  </div>
                </div>

                {/* Inline Tier-1 Semantic Link Clue when revealed */}
                {rung.hintTier >= 1 && !rung.solved && (
                  <div className="mt-2.5 pt-2 border-t border-[#27443C] flex items-baseline gap-2 text-xs sm:text-sm text-[#E9DFC9]">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#D99B26] shrink-0">
                      Clue
                    </span>
                    <span className="leading-snug">{def.clue}</span>
                  </div>
                )}
              </div>
            </React.Fragment>
          );
        })}

        {/* Final Connector & Bottom Anchor */}
        <ChainLinkConnector
          locked={run.rungs[3].solved}
          label={run.rungs[3].solved ? puzzle.finalCompound : undefined}
        />

        <div className="tile-anchor rounded-xl px-5 py-3 border border-[#3B5C53] flex items-center justify-between">
          <span className="text-xs font-medium text-[#A4BEB4]">
            End Anchor
          </span>
          <span className="font-mono text-lg sm:text-xl font-semibold tracking-[0.22em] text-[#F8E9C8]">
            {puzzle.endAnchor}
          </span>
          <span className="text-xs text-[#7C9B91]">Fixed</span>
        </div>
      </div>
    </section>
  );
}
