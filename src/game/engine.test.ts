import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyHintToRung,
  buildShareGrid,
  clearRungSlots,
  createDefaultStats,
  createInitialRun,
  evaluateRung,
  placeTileInSlot,
  quickPlaceTile,
  removeTileFromSlot,
  updateStatsAfterRun,
} from './engine';
import { PUZZLES, getDailyPuzzleForDate } from './puzzles';

test('all 12 puzzles have exactly 10 tiles and valid chunk reconstructions', () => {
  assert.equal(PUZZLES.length, 12);
  for (const puzzle of PUZZLES) {
    let totalTiles = 0;
    assert.equal(puzzle.rungs.length, 4);
    for (const rung of puzzle.rungs) {
      assert.equal(rung.chunks.join(''), rung.word, `Chunks mismatch for ${puzzle.id}:${rung.word}`);
      totalTiles += rung.chunks.length;
    }
    assert.equal(totalTiles, 10, `Expected 10 tiles for ${puzzle.id}, got ${totalTiles}`);
  }
});

test('daily puzzle lookup rotates deterministically across dates', () => {
  const p1 = getDailyPuzzleForDate('2026-12-23');
  const p2 = getDailyPuzzleForDate('2026-12-24');
  assert.equal(p1.id, 'harbor-signal');
  assert.equal(p2.id, 'winter-park');
});

test('slot length logic rejects mismatched lengths and allows exact placements', () => {
  const puzzle = PUZZLES[0]; // Harbor Signal: Rung 0 = LI(2), GH(2), T(1)
  let run = createInitialRun(puzzle, true, '2026-12-23');

  // Trying to place 1-letter tile 'T' (t_0_2) into 2-letter slot 0 should be rejected
  const rejected = placeTileInSlot(run, puzzle, 't_0_2', 0, 0);
  assert.equal(rejected.rungs[0].slots[0].tileId, null);
  assert.ok(rejected.feedbackNote?.includes('1-letter'));

  // Quick-placing 'T' should automatically target socket 2 (the 1-letter socket)
  run = quickPlaceTile(run, puzzle, 't_0_2');
  assert.equal(run.rungs[0].slots[2].tileId, 't_0_2');

  // Remove returns unlocked tile cleanly
  run = removeTileFromSlot(run, 0, 2);
  assert.equal(run.rungs[0].slots[2].tileId, null);
});

test('evaluateRung handles exact locks, misplaced swaps, wrong-rung elimination, and duplicate tile texts', () => {
  // Puzzle #11 High Tide has duplicate 'SH' in Rung 0 (SH-EL-L) and Rung 1 (SH-OC-K)
  const puzzle = PUZZLES[10];
  let run = createInitialRun(puzzle, false, '2026-12-23');

  // Place Rung 1's 'SH' (t_1_0) into Rung 0 slot 0, 'EL' (t_0_1) in slot 1, and wrong 1-letter 'K' (t_1_2) in slot 2
  run = placeTileInSlot(run, puzzle, 't_1_0', 0, 0);
  run = placeTileInSlot(run, puzzle, 't_0_1', 0, 1);
  run = placeTileInSlot(run, puzzle, 't_1_2', 0, 2);

  run = evaluateRung(run, puzzle, 0);
  // Duplicate text 'SH' should be accepted as EXACT!
  assert.equal(run.rungs[0].slots[0].locked, true);
  assert.equal(run.rungs[0].slots[0].status, 'exact');
  assert.equal(run.rungs[0].slots[1].locked, true);
  // Wrong tile 'K' should return to rack and record elimination on Rung 0
  assert.equal(run.rungs[0].slots[2].tileId, null);
  assert.deepEqual(run.tiles['t_1_2'].eliminatedRungs, [0]);
  assert.equal(run.sealsRemaining, 4);

  // Now place correct 'L' (t_0_2) and lock Rung 0 without losing another seal
  run = placeTileInSlot(run, puzzle, 't_0_2', 0, 2);
  run = evaluateRung(run, puzzle, 0);
  assert.equal(run.rungs[0].solved, true);
  assert.equal(run.sealsRemaining, 4);
  assert.equal(run.activeRungIndex, 1);

  // Test misplaced feedback on Rung 2 (WA-VE): place VE then WA
  run = placeTileInSlot(run, puzzle, 't_2_1', 2, 0);
  run = placeTileInSlot(run, puzzle, 't_2_0', 2, 1);
  run = evaluateRung(run, puzzle, 2);
  assert.equal(run.rungs[2].solved, false);
  assert.equal(run.rungs[2].slots[0].status, 'misplaced');
  assert.equal(run.rungs[2].slots[1].status, 'misplaced');
  assert.equal(run.sealsRemaining, 3);

  // Clearing rung clears unlocked misplaced tiles
  run = clearRungSlots(run, 2);
  assert.equal(run.rungs[2].slots[0].tileId, null);
});

test('three-tier hint system progresses 1 -> 2 -> 3 and locks a tile on Tier 3', () => {
  const puzzle = PUZZLES[0];
  let run = createInitialRun(puzzle, true, '2026-12-23');

  // Tier 1: Link clue
  run = applyHintToRung(run, puzzle, 0);
  assert.equal(run.rungs[0].hintTier, 1);
  assert.equal(run.hintsUsed, 1);

  // Tier 2: Tile spotlight (3 tiles for LIGHT)
  run = applyHintToRung(run, puzzle, 0);
  assert.equal(run.rungs[0].hintTier, 2);
  assert.equal(run.rungs[0].spotlightTileIds.length, 3);
  assert.equal(run.hintsUsed, 2);

  // Tier 3: Locks first unplaced tile ('LI') into slot 0
  run = applyHintToRung(run, puzzle, 0);
  assert.equal(run.rungs[0].hintTier, 3);
  assert.equal(run.rungs[0].slots[0].locked, true);
  assert.equal(run.rungs[0].slots[0].placedByHint, true);
  assert.equal(run.tiles[run.rungs[0].slots[0].tileId!].text, 'LI');
  assert.equal(run.hintsUsed, 3);
});

test('full victory, streak tracking, and spoiler-free share grid contain zero answer words', () => {
  const puzzle = PUZZLES[0]; // LIGHT, HOUSE, BOAT, YARD
  let run = createInitialRun(puzzle, true, '2026-12-23');

  // Solve all 4 rungs cleanly
  for (let r = 0; r < 4; r++) {
    puzzle.rungs[r].chunks.forEach((_, s) => {
      run = placeTileInSlot(run, puzzle, `t_${r}_${s}`, r, s);
    });
    run = evaluateRung(run, puzzle, r);
  }

  assert.equal(run.status, 'won');
  assert.equal(run.sealsRemaining, 5);

  // Update stats for Day 1 win
  let stats = createDefaultStats();
  stats = updateStatsAfterRun(stats, run);
  assert.equal(stats.currentStreak, 1);
  assert.equal(stats.bestStreak, 1);
  assert.equal(stats.cleanSolves, 1);
  assert.equal(stats.sealsDistribution[5], 1);

  // Idempotent on same-day replay
  const statsSameDay = updateStatsAfterRun(stats, run);
  assert.equal(statsSameDay.gamesPlayed, 1);

  // Consecutive Day 2 win increments streak to 2
  const day2Run = { ...run, puzzleId: 'winter-park', dateKey: '2026-12-24' };
  stats = updateStatsAfterRun(stats, day2Run);
  assert.equal(stats.currentStreak, 2);
  assert.equal(stats.bestStreak, 2);

  // Missed day resets streak to 1 on Day 4 win
  const day4Run = { ...run, puzzleId: 'midnight-express', dateKey: '2026-12-26' };
  stats = updateStatsAfterRun(stats, day4Run);
  assert.equal(stats.currentStreak, 1);
  assert.equal(stats.bestStreak, 2);

  // Share grid must be completely spoiler-free
  const shareText = buildShareGrid(run, puzzle, stats.currentStreak);
  for (const rung of puzzle.rungs) {
    assert.equal(
      shareText.toUpperCase().includes(rung.word),
      false,
      `Share grid leaked answer word: ${rung.word}`
    );
  }
  assert.ok(shareText.includes('LINKFOLD Daily #01'));
  assert.ok(shareText.includes('🟩🟩🟩'));
});
