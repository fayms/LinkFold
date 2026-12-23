import type {
  HintTier,
  PlacedSlot,
  PlayerStats,
  PuzzleDefinition,
  PuzzleRunState,
  RungState,
  TileCard,
  TileFeedbackKind,
} from './types';

export const MAX_SEALS = 5;

/** Deterministic Mulberry32 PRNG for reproducible initial tile deals */
function createSeededRng(seedStr: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleList<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createDefaultStats(): PlayerStats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    bestStreak: 0,
    cleanSolves: 0,
    sealsDistribution: { 1: 0, 2: 3 - 3, 3: 0, 4: 0, 5: 0 },
    lastDailyCompletedDate: null,
    lastDailyWinDate: null,
    completedPuzzleIds: [],
  };
}

export function createInitialRun(
  puzzle: PuzzleDefinition,
  isDaily: boolean,
  dateKey: string
): PuzzleRunState {
  const tiles: Record<string, TileCard> = {};
  const tileIds: string[] = [];

  puzzle.rungs.forEach((rung, rungIdx) => {
    rung.chunks.forEach((chunk, slotIdx) => {
      const id = `t_${rungIdx}_${slotIdx}`;
      tiles[id] = {
        id,
        text: chunk,
        length: chunk.length,
        originRung: rungIdx,
        originSlot: slotIdx,
        eliminatedRungs: [],
      };
      tileIds.push(id);
    });
  });

  const rng = createSeededRng(`${puzzle.id}:${dateKey}:deal`);
  let shuffled = shuffleList(tileIds, rng);
  // Ensure the initial deal never accidentally leaves an entire rung contiguous in order
  if (shuffled[0] === 't_0_0' && shuffled[1] === 't_0_1') {
    shuffled = [...shuffled.slice(2), shuffled[0], shuffled[1]];
  }

  const rungs = puzzle.rungs.map((rung): RungState => ({
    slots: rung.chunks.map<PlacedSlot>(() => ({
      tileId: null,
      locked: false,
      placedByHint: false,
      status: 'empty',
    })),
    solved: false,
    hintTier: 0 as HintTier,
    spotlightTileIds: [],
    history: [],
  })) as unknown as [RungState, RungState, RungState, RungState];

  return {
    puzzleId: puzzle.id,
    puzzleNumber: puzzle.number,
    isDaily,
    dateKey,
    status: 'active',
    sealsRemaining: MAX_SEALS,
    maxSeals: MAX_SEALS,
    hintsUsed: 0,
    elapsedSeconds: 0,
    activeRungIndex: 0,
    selectedSlotIndex: null,
    selectedTileId: null,
    rackOrder: shuffled,
    tiles,
    rungs,
    lastCheck: null,
    feedbackNote: null,
  };
}

/** Returns a Set of all tileIds currently placed on any rung */
export function getPlacedTileIds(run: PuzzleRunState): Set<string> {
  const placed = new Set<string>();
  for (const rung of run.rungs) {
    for (const slot of rung.slots) {
      if (slot.tileId) placed.add(slot.tileId);
    }
  }
  return placed;
}

/** Find the location of a placed tile if it is currently on the board */
export function findTileLocation(
  run: PuzzleRunState,
  tileId: string
): { rungIndex: number; slotIndex: number; locked: boolean } | null {
  for (let r = 0; r < run.rungs.length; r++) {
    const slots = run.rungs[r].slots;
    for (let s = 0; s < slots.length; s++) {
      if (slots[s].tileId === tileId) {
        return { rungIndex: r, slotIndex: s, locked: slots[s].locked };
      }
    }
  }
  return null;
}

/** Select active rung (and optional targeted slot) */
export function selectRung(
  run: PuzzleRunState,
  rungIndex: number,
  slotIndex: number | null = null
): PuzzleRunState {
  if (run.status !== 'active') return run;
  if (rungIndex < 0 || rungIndex >= run.rungs.length) return run;
  return {
    ...run,
    activeRungIndex: rungIndex,
    selectedSlotIndex: slotIndex,
    feedbackNote: null,
  };
}

/**
 * Place a tile into a specific rung & slot (enforcing letter-length logic).
 * Supports moving an unlocked tile from another slot or swapping with an unlocked tile of equal length.
 */
export function placeTileInSlot(
  run: PuzzleRunState,
  puzzle: PuzzleDefinition,
  tileId: string,
  rungIndex: number,
  slotIndex: number
): PuzzleRunState {
  if (run.status !== 'active') return run;
  const tile = run.tiles[tileId];
  if (!tile) return run;
  const targetRung = run.rungs[rungIndex];
  if (!targetRung || targetRung.solved) return run;
  const targetSlot = targetRung.slots[slotIndex];
  if (!targetSlot || targetSlot.locked) return run;

  const expectedLength = puzzle.rungs[rungIndex].chunks[slotIndex].length;
  if (tile.length !== expectedLength) {
    return {
      ...run,
      feedbackNote: `Tile "${tile.text}" (${tile.length} letters) needs a ${tile.length}-letter socket.`,
    };
  }

  const existingLoc = findTileLocation(run, tileId);
  if (existingLoc?.locked) return run;

  // Clone rungs shallowly
  const nextRungs = run.rungs.map((r) => ({
    ...r,
    slots: r.slots.map((s) => ({ ...s })),
  })) as unknown as [RungState, RungState, RungState, RungState];

  const displacedTileId = nextRungs[rungIndex].slots[slotIndex].tileId;

  // If moving from another slot on the board
  if (existingLoc) {
    if (existingLoc.rungIndex === rungIndex && existingLoc.slotIndex === slotIndex) {
      return { ...run, selectedTileId: null, selectedSlotIndex: null, feedbackNote: null };
    }
    const sourceExpectedLen =
      puzzle.rungs[existingLoc.rungIndex].chunks[existingLoc.slotIndex].length;
    if (displacedTileId && run.tiles[displacedTileId].length === sourceExpectedLen) {
      // Clean swap between two unlocked board slots
      nextRungs[existingLoc.rungIndex].slots[existingLoc.slotIndex] = {
        tileId: displacedTileId,
        locked: false,
        placedByHint: false,
        status: 'placed',
      };
    } else {
      nextRungs[existingLoc.rungIndex].slots[existingLoc.slotIndex] = {
        tileId: null,
        locked: false,
        placedByHint: false,
        status: 'empty',
      };
    }
  }

  nextRungs[rungIndex].slots[slotIndex] = {
    tileId,
    locked: false,
    placedByHint: false,
    status: 'placed',
  };

  return {
    ...run,
    activeRungIndex: rungIndex,
    selectedSlotIndex: null,
    selectedTileId: null,
    rungs: nextRungs,
    feedbackNote: null,
  };
}

/**
 * Smart quick-place when clicking a tile from the rack:
 * 1. If a specific unlocked slot is selected and matches length, place there.
 * 2. Otherwise find the first empty slot in activeRungIndex matching tile.length.
 * 3. If none in activeRungIndex, inform the player clearly (preserving tile-logic agency).
 */
export function quickPlaceTile(
  run: PuzzleRunState,
  puzzle: PuzzleDefinition,
  tileId: string
): PuzzleRunState {
  if (run.status !== 'active') return run;
  const tile = run.tiles[tileId];
  if (!tile) return run;

  const rungIdx = run.activeRungIndex;
  const rung = run.rungs[rungIdx];
  const def = puzzle.rungs[rungIdx];

  if (!rung || rung.solved) {
    const nextUnsolved = run.rungs.findIndex((r) => !r.solved);
    if (nextUnsolved === -1) return run;
    return quickPlaceTile({ ...run, activeRungIndex: nextUnsolved, selectedSlotIndex: null }, puzzle, tileId);
  }

  // Try targeted slot first if selected
  if (run.selectedSlotIndex !== null) {
    const targetedSlot = rung.slots[run.selectedSlotIndex];
    if (targetedSlot && !targetedSlot.locked) {
      if (def.chunks[run.selectedSlotIndex].length === tile.length) {
        return placeTileInSlot(run, puzzle, tileId, rungIdx, run.selectedSlotIndex);
      }
      return {
        ...run,
        feedbackNote: `Socket ${run.selectedSlotIndex + 1} holds ${def.chunks[run.selectedSlotIndex].length} letters — "${tile.text}" has ${tile.length}.`,
      };
    }
  }

  // Otherwise first empty compatible slot in the active rung
  const openCompatibleSlot = rung.slots.findIndex(
    (s, idx) => s.tileId === null && !s.locked && def.chunks[idx].length === tile.length
  );

  if (openCompatibleSlot !== -1) {
    return placeTileInSlot(run, puzzle, tileId, rungIdx, openCompatibleSlot);
  }

  // Check if any OTHER unsolved rung has an open compatible slot
  const otherCompatibleRung = run.rungs.findIndex(
    (r, rIdx) =>
      !r.solved &&
      rIdx !== rungIdx &&
      r.slots.some(
        (s, sIdx) =>
          s.tileId === null && !s.locked && puzzle.rungs[rIdx].chunks[sIdx].length === tile.length
      )
  );

  if (otherCompatibleRung !== -1) {
    return {
      ...run,
      selectedTileId: tileId,
      feedbackNote: `No open ${tile.length}-letter socket in Rung ${rungIdx + 1}. Try Rung ${otherCompatibleRung + 1} or click a socket directly.`,
    };
  }

  return {
    ...run,
    selectedTileId: tileId,
    feedbackNote: `All ${tile.length}-letter sockets on Rung ${rungIdx + 1} are full. Click a placed tile to clear it.`,
  };
}

/** Remove an unlocked tile from a slot back to the rack */
export function removeTileFromSlot(
  run: PuzzleRunState,
  rungIndex: number,
  slotIndex: number
): PuzzleRunState {
  if (run.status !== 'active') return run;
  const rung = run.rungs[rungIndex];
  if (!rung || rung.solved) return run;
  const slot = rung.slots[slotIndex];
  if (!slot || slot.locked || !slot.tileId) return run;

  const nextRungs = run.rungs.map((r) => ({
    ...r,
    slots: r.slots.map((s) => ({ ...s })),
  })) as unknown as [RungState, RungState, RungState, RungState];

  nextRungs[rungIndex].slots[slotIndex] = {
    tileId: null,
    locked: false,
    placedByHint: false,
    status: 'empty',
  };

  return {
    ...run,
    activeRungIndex: rungIndex,
    selectedSlotIndex: null,
    rungs: nextRungs,
    feedbackNote: null,
  };
}

/** Clear all unlocked tiles in a rung */
export function clearRungSlots(run: PuzzleRunState, rungIndex: number): PuzzleRunState {
  if (run.status !== 'active') return run;
  const rung = run.rungs[rungIndex];
  if (!rung || rung.solved) return run;

  const nextRungs = run.rungs.map((r, rIdx) => {
    if (rIdx !== rungIndex) return r;
    return {
      ...r,
      slots: r.slots.map((s) =>
        s.locked
          ? { ...s }
          : { tileId: null, locked: false, placedByHint: false, status: 'empty' as const }
      ),
    };
  }) as unknown as [RungState, RungState, RungState, RungState];

  return {
    ...run,
    selectedSlotIndex: null,
    rungs: nextRungs,
    feedbackNote: null,
  };
}

/** Check whether every slot in a rung currently holds a tile */
export function isRungFull(run: PuzzleRunState, rungIndex: number): boolean {
  const rung = run.rungs[rungIndex];
  if (!rung || rung.solved) return false;
  return rung.slots.every((s) => s.tileId !== null);
}

/**
 * Evaluate a completely filled rung:
 * - Compares by tile text (so duplicate chunks across rungs like "SH" or "HO" never cause false misses).
 * - Exact matches lock immediately.
 * - Remaining tiles whose text matches another unmatched slot in THIS rung stay on board marked 'misplaced'.
 * - Tiles that do not belong in this rung return to the rack with rungIndex recorded in eliminatedRungs.
 */
export function evaluateRung(
  run: PuzzleRunState,
  puzzle: PuzzleDefinition,
  rungIndex: number
): PuzzleRunState {
  if (run.status !== 'active') return run;
  const rung = run.rungs[rungIndex];
  const def = puzzle.rungs[rungIndex];
  if (!rung || !def || rung.solved) return run;
  if (!isRungFull(run, rungIndex)) {
    return {
      ...run,
      feedbackNote: `Fill all ${def.chunks.length} sockets in Rung ${rungIndex + 1} before checking.`,
    };
  }

  const slotCount = def.chunks.length;
  const outcomes: TileFeedbackKind[] = new Array(slotCount).fill('wrong');
  const unmatchedExpectedCounts = new Map<string, number>();

  // Pass 1: exact matches (and already-locked hint/exact tiles)
  for (let i = 0; i < slotCount; i++) {
    const slot = rung.slots[i];
    const tile = slot.tileId ? run.tiles[slot.tileId] : null;
    if (tile && tile.text === def.chunks[i]) {
      outcomes[i] = slot.placedByHint ? 'hint' : 'exact';
    } else {
      const expectedText = def.chunks[i];
      unmatchedExpectedCounts.set(
        expectedText,
        (unmatchedExpectedCounts.get(expectedText) ?? 0) + 1
      );
    }
  }

  // Pass 2: misplaced within this rung vs wrong rung
  const returnedTileIds: string[] = [];
  for (let i = 0; i < slotCount; i++) {
    if (outcomes[i] === 'exact' || outcomes[i] === 'hint') continue;
    const slot = rung.slots[i];
    const tile = slot.tileId ? run.tiles[slot.tileId] : null;
    if (!tile) continue;
    const remaining = unmatchedExpectedCounts.get(tile.text) ?? 0;
    if (remaining > 0) {
      outcomes[i] = 'misplaced';
      unmatchedExpectedCounts.set(tile.text, remaining - 1);
    } else {
      outcomes[i] = 'wrong';
      returnedTileIds.push(tile.id);
    }
  }

  const allExact = outcomes.every((o) => o === 'exact' || o === 'hint');

  const nextTiles: Record<string, TileCard> = { ...run.tiles };
  for (const tileId of returnedTileIds) {
    const existing = nextTiles[tileId];
    if (existing && !existing.eliminatedRungs.includes(rungIndex)) {
      nextTiles[tileId] = {
        ...existing,
        eliminatedRungs: [...existing.eliminatedRungs, rungIndex].sort((a, b) => a - b),
      };
    }
  }

  const nextRungs = run.rungs.map((r, rIdx) => {
    if (rIdx !== rungIndex) return r;
    const nextSlots: PlacedSlot[] = r.slots.map((slot, sIdx) => {
      const outcome = outcomes[sIdx];
      if (outcome === 'exact' || outcome === 'hint') {
        return {
          tileId: slot.tileId,
          locked: true,
          placedByHint: slot.placedByHint,
          status: slot.placedByHint ? 'hint' : 'exact',
        };
      }
      if (outcome === 'misplaced') {
        return {
          tileId: slot.tileId,
          locked: false,
          placedByHint: false,
          status: 'misplaced',
        };
      }
      // 'wrong' tile returns to rack
      return {
        tileId: null,
        locked: false,
        placedByHint: false,
        status: 'empty',
      };
    });

    return {
      ...r,
      slots: nextSlots,
      solved: allExact,
      history: [...r.history, { outcomes }],
    };
  }) as unknown as [RungState, RungState, RungState, RungState];

  const nextSeals = allExact ? run.sealsRemaining : Math.max(0, run.sealsRemaining - 1);
  const allSolved = nextRungs.every((r) => r.solved);

  let nextStatus: 'active' | 'won' | 'lost' = 'active';
  if (allSolved) {
    nextStatus = 'won';
  } else if (nextSeals === 0) {
    nextStatus = 'lost';
  }

  // Advance active rung to the next unsolved rung if this one solved
  let nextActiveRung = rungIndex;
  if (allExact && !allSolved) {
    const after = nextRungs.findIndex((r, idx) => idx > rungIndex && !r.solved);
    nextActiveRung = after !== -1 ? after : nextRungs.findIndex((r) => !r.solved);
  }

  const exactCount = outcomes.filter((o) => o === 'exact' || o === 'hint').length;
  const misplacedCount = outcomes.filter((o) => o === 'misplaced').length;

  let message: string;
  if (allExact) {
    message = `${def.compoundWithPrev} locked!`;
  } else if (nextStatus === 'lost') {
    message = 'Out of seals — chain revealed.';
  } else {
    const parts: string[] = [];
    if (exactCount > 0) parts.push(`${exactCount} locked`);
    if (misplacedCount > 0) parts.push(`${misplacedCount} swap needed`);
    if (returnedTileIds.length > 0) parts.push(`${returnedTileIds.length} returned to rack`);
    message = parts.join(' · ');
  }

  return {
    ...run,
    status: nextStatus,
    sealsRemaining: nextSeals,
    activeRungIndex: nextActiveRung,
    selectedSlotIndex: null,
    selectedTileId: null,
    tiles: nextTiles,
    rungs: nextRungs,
    lastCheck: {
      nonce: (run.lastCheck?.nonce ?? 0) + 1,
      rungIndex,
      solved: allExact,
      slotOutcomes: outcomes,
      returnedTileIds,
      message,
    },
    feedbackNote: message,
  };
}

/**
 * Three-Tier Hint System for a selected rung:
 * - Tier 1: Reveals curated semantic bridge clue.
 * - Tier 2: Reveals initial letter & spotlights the exact rack/board tile IDs belonging to this rung.
 * - Tier 3: Automatically places and locks the next unplaced/unlocked slot in this rung.
 */
export function applyHintToRung(
  run: PuzzleRunState,
  puzzle: PuzzleDefinition,
  rungIndex: number
): PuzzleRunState {
  if (run.status !== 'active') return run;
  const rung = run.rungs[rungIndex];
  const def = puzzle.rungs[rungIndex];
  if (!rung || !def || rung.solved) return run;
  if (rung.hintTier >= 3) {
    return {
      ...run,
      feedbackNote: `All 3 hint tiers already used on Rung ${rungIndex + 1}.`,
    };
  }

  const nextTier = (rung.hintTier + 1) as HintTier;
  const nextRungs = run.rungs.map((r) => ({
    ...r,
    slots: r.slots.map((s) => ({ ...s })),
  })) as unknown as [RungState, RungState, RungState, RungState];

  nextRungs[rungIndex].hintTier = nextTier;

  // Tier 1: Link Clue only
  if (nextTier === 1) {
    return {
      ...run,
      hintsUsed: run.hintsUsed + 1,
      rungs: nextRungs,
      feedbackNote: `Tier 1 Link Clue unlocked for Rung ${rungIndex + 1}.`,
    };
  }

  // Compute spotlight tile IDs for Tier 2 (respecting already-locked slots in this rung and avoiding locked tiles in other rungs)
  const computeSpotlightIds = (): string[] => {
    const lockedOtherIds = new Set<string>();
    for (let r = 0; r < nextRungs.length; r++) {
      if (r === rungIndex) continue;
      for (const s of nextRungs[r].slots) {
        if (s.locked && s.tileId) lockedOtherIds.add(s.tileId);
      }
    }

    const chosen: string[] = [];
    const used = new Set<string>();

    // Keep already-locked slots in this rung
    for (let i = 0; i < def.chunks.length; i++) {
      const slot = nextRungs[rungIndex].slots[i];
      if (slot.locked && slot.tileId) {
        chosen.push(slot.tileId);
        used.add(slot.tileId);
      }
    }

    // Match remaining needed chunks
    for (let i = 0; i < def.chunks.length; i++) {
      const slot = nextRungs[rungIndex].slots[i];
      if (slot.locked && slot.tileId) continue;
      const neededText = def.chunks[i];
      // Prefer original tile for this rung if available, else any unlocked tile with matching text
      const candidates = Object.values(run.tiles).filter(
        (t) => t.text === neededText && !used.has(t.id) && !lockedOtherIds.has(t.id)
      );
      candidates.sort((a, b) => {
        const aExactOrigin = a.originRung === rungIndex ? 0 : 1;
        const bExactOrigin = b.originRung === rungIndex ? 0 : 1;
        return aExactOrigin - bExactOrigin;
      });
      if (candidates[0]) {
        chosen.push(candidates[0].id);
        used.add(candidates[0].id);
      }
    }
    return chosen;
  };

  if (nextTier === 2) {
    nextRungs[rungIndex].spotlightTileIds = computeSpotlightIds();
    return {
      ...run,
      hintsUsed: run.hintsUsed + 1,
      rungs: nextRungs,
      feedbackNote: `Tier 2: Rung ${rungIndex + 1} starts with "${def.word[0]}" — its tiles are spotlighted in brass.`,
    };
  }

  // Tier 3: Automatically place & lock the first non-locked slot in this rung
  const targetSlotIdx = nextRungs[rungIndex].slots.findIndex((s) => !s.locked);
  if (targetSlotIdx === -1) return run;

  const neededText = def.chunks[targetSlotIdx];
  const lockedIds = new Set<string>();
  for (const r of nextRungs) {
    for (const s of r.slots) {
      if (s.locked && s.tileId) lockedIds.add(s.tileId);
    }
  }

  // Prefer the tile already sitting in targetSlotIdx if it matches, else unplaced tile in rack, else unlocked tile elsewhere
  const placedIds = getPlacedTileIds(run);
  const currentInSlot = nextRungs[rungIndex].slots[targetSlotIdx].tileId;
  let chosenTileId: string | null = null;

  if (currentInSlot && run.tiles[currentInSlot]?.text === neededText) {
    chosenTileId = currentInSlot;
  } else {
    const candidates = Object.values(run.tiles).filter(
      (t) => t.text === neededText && !lockedIds.has(t.id)
    );
    candidates.sort((a, b) => {
      const aPlaced = placedIds.has(a.id) ? 1 : 0;
      const bPlaced = placedIds.has(b.id) ? 1 : 0;
      if (aPlaced !== bPlaced) return aPlaced - bPlaced;
      const aOrigin = a.originRung === rungIndex ? 0 : 1;
      const bOrigin = b.originRung === rungIndex ? 0 : 1;
      return aOrigin - bOrigin;
    });
    chosenTileId = candidates[0]?.id ?? null;
  }

  if (!chosenTileId) return run;

  // Clear chosenTileId from wherever it was unlocked on the board
  for (let r = 0; r < nextRungs.length; r++) {
    for (let s = 0; s < nextRungs[r].slots.length; s++) {
      if (nextRungs[r].slots[s].tileId === chosenTileId && !nextRungs[r].slots[s].locked) {
        nextRungs[r].slots[s] = {
          tileId: null,
          locked: false,
          placedByHint: false,
          status: 'empty',
        };
      }
    }
  }

  nextRungs[rungIndex].slots[targetSlotIdx] = {
    tileId: chosenTileId,
    locked: true,
    placedByHint: true,
    status: 'hint',
  };

  // Refresh spotlight list
  nextRungs[rungIndex].spotlightTileIds = computeSpotlightIds();

  // Check if all slots in this rung are now locked (e.g. last slot placed by hint)
  const rungNowComplete = nextRungs[rungIndex].slots.every(
    (slot, idx) => slot.locked && slot.tileId !== null && run.tiles[slot.tileId]?.text === def.chunks[idx]
  );

  let nextStatus: 'active' | 'won' | 'lost' = run.status;
  let nextActiveRung = run.activeRungIndex;

  if (rungNowComplete) {
    nextRungs[rungIndex].solved = true;
    nextRungs[rungIndex].history = [
      ...nextRungs[rungIndex].history,
      {
        outcomes: nextRungs[rungIndex].slots.map((s) => (s.placedByHint ? 'hint' : 'exact')),
      },
    ];
    const allSolved = nextRungs.every((r) => r.solved);
    if (allSolved) {
      nextStatus = 'won';
    } else {
      const after = nextRungs.findIndex((r, idx) => idx > rungIndex && !r.solved);
      nextActiveRung = after !== -1 ? after : nextRungs.findIndex((r) => !r.solved);
    }
  }

  return {
    ...run,
    status: nextStatus,
    activeRungIndex: nextActiveRung,
    hintsUsed: run.hintsUsed + 1,
    selectedSlotIndex: null,
    selectedTileId: null,
    rungs: nextRungs,
    feedbackNote: `Tier 3: Locked "${neededText}" into socket ${targetSlotIdx + 1} of Rung ${rungIndex + 1}.`,
  };
}

/** Shuffle only the rack display order (does not disturb placed tiles) */
export function shuffleRackOrder(
  run: PuzzleRunState,
  rng: () => number = Math.random
): PuzzleRunState {
  return {
    ...run,
    rackOrder: shuffleList(run.rackOrder, rng),
  };
}

export function formatElapsedTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/** Compute difference in whole calendar days between two YYYY-MM-DD strings */
export function diffDateKeys(prevDateKey: string, nextDateKey: string): number {
  const [y1, m1, d1] = prevDateKey.split('-').map(Number);
  const [y2, m2, d2] = nextDateKey.split('-').map(Number);
  const t1 = Date.UTC(y1, (m1 || 1) - 1, d1 || 1);
  const t2 = Date.UTC(y2, (m2 || 1) - 1, d2 || 1);
  return Math.round((t2 - t1) / 86_400_000);
}

/** Update persistent player statistics cleanly upon winning or losing a run */
export function updateStatsAfterRun(
  stats: PlayerStats,
  run: PuzzleRunState
): PlayerStats {
  if (run.status === 'active') return stats;

  // Prevent double-counting the same daily puzzle completion on replay/reload
  if (run.isDaily && stats.lastDailyCompletedDate === run.dateKey) {
    return stats;
  }

  const won = run.status === 'won';
  const nextCompletedIds = stats.completedPuzzleIds.includes(run.puzzleId)
    ? stats.completedPuzzleIds
    : [...stats.completedPuzzleIds, run.puzzleId];

  const nextDist = { ...stats.sealsDistribution };
  if (won && run.sealsRemaining >= 1 && run.sealsRemaining <= 5) {
    const key = run.sealsRemaining as 1 | 2 | 3 | 4 | 5;
    nextDist[key] = (nextDist[key] ?? 0) + 1;
  }

  let nextStreak = stats.currentStreak;
  let nextBestStreak = stats.bestStreak;
  let nextLastDailyCompleted = stats.lastDailyCompletedDate;
  let nextLastDailyWin = stats.lastDailyWinDate;

  if (run.isDaily) {
    nextLastDailyCompleted = run.dateKey;
    if (won) {
      if (stats.lastDailyWinDate && diffDateKeys(stats.lastDailyWinDate, run.dateKey) === 1) {
        nextStreak = stats.currentStreak + 1;
      } else if (stats.lastDailyWinDate === run.dateKey) {
        nextStreak = Math.max(1, stats.currentStreak);
      } else {
        nextStreak = 1;
      }
      nextBestStreak = Math.max(stats.bestStreak, nextStreak);
      nextLastDailyWin = run.dateKey;
    } else {
      nextStreak = 0;
    }
  }

  return {
    gamesPlayed: stats.gamesPlayed + 1,
    gamesWon: stats.gamesWon + (won ? 1 : 0),
    currentStreak: nextStreak,
    bestStreak: nextBestStreak,
    cleanSolves: stats.cleanSolves + (won && run.hintsUsed === 0 ? 1 : 0),
    sealsDistribution: nextDist,
    lastDailyCompletedDate: nextLastDailyCompleted,
    lastDailyWinDate: nextLastDailyWin,
    completedPuzzleIds: nextCompletedIds,
  };
}

/**
 * Build a spoiler-free shareable result grid.
 * Strictly omits all hidden words and letter chunks so players can share safely.
 */
export function buildShareGrid(
  run: PuzzleRunState,
  puzzle: PuzzleDefinition,
  currentStreak: number
): string {
  const num = String(puzzle.number).padStart(2, '0');
  const outcomeTag = run.status === 'won' ? `Seals ${run.sealsRemaining}/${run.maxSeals}` : 'Chain Broken';
  const modeTag = run.isDaily ? `Daily #${num}` : `Archive #${num}`;

  const symbolFor = (kind: TileFeedbackKind): string => {
    switch (kind) {
      case 'exact':
        return '🟩';
      case 'hint':
        return '🟦';
      case 'misplaced':
        return '🟨';
      case 'wrong':
        return '⬛';
    }
  };

  const rungLines = run.rungs.map((rung, idx) => {
    const label = `R${idx + 1}`;
    let sequence = '';
    if (rung.history.length > 0) {
      // Show up to the last 2 attempts (or first + final) to stay concise
      const shown =
        rung.history.length <= 2
          ? rung.history
          : [rung.history[0], rung.history[rung.history.length - 1]];
      sequence = shown.map((rec) => rec.outcomes.map(symbolFor).join('')).join(' → ');
    } else if (rung.solved) {
      sequence = rung.slots.map((s) => (s.placedByHint ? '🟦' : '🟩')).join('');
    } else {
      sequence = rung.slots
        .map((s) => (s.locked ? (s.placedByHint ? '🟦' : '🟩') : '⬜'))
        .join('');
    }
    const tierNote = rung.hintTier === 0 ? 'Clean' : `T${rung.hintTier}`;
    return `${label} ${sequence} · ${tierNote}`;
  });

  const footerParts = [
    `Hints ${run.hintsUsed}`,
    formatElapsedTime(run.elapsedSeconds),
  ];
  if (run.isDaily && currentStreak > 0) {
    footerParts.push(`Streak ${currentStreak}`);
  }

  return [
    `LINKFOLD ${modeTag} · ${puzzle.title}`,
    `${outcomeTag} · ${footerParts.join(' · ')}`,
    ...rungLines,
  ].join('\n');
}
