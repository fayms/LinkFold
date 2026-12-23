export type GameScreenState = 'title' | 'playing' | 'paused' | 'gameover';

export type HintTier = 0 | 1 | 2 | 3;

export type TileFeedbackKind = 'exact' | 'misplaced' | 'wrong' | 'hint';

export interface RungDefinition {
  word: string;
  chunks: string[];
  /** Curated bridge/definition clue revealed at Hint Tier 1 */
  clue: string;
  /** Compound phrase formed with the word directly above it (for post-lock display) */
  compoundWithPrev: string;
}

export interface PuzzleDefinition {
  id: string;
  number: number;
  title: string;
  startAnchor: string;
  endAnchor: string;
  /** Compound phrase formed between Rung 4 and endAnchor */
  finalCompound: string;
  rungs: [RungDefinition, RungDefinition, RungDefinition, RungDefinition];
}

export interface TileCard {
  id: string;
  text: string;
  length: number;
  /** Which rung (0..3) this card originally came from in the puzzle definition */
  originRung: number;
  /** Which slot (0..chunks.length-1) this card originally came from */
  originSlot: number;
  /** Rung indices where this tile was verified NOT to belong */
  eliminatedRungs: number[];
}

export interface PlacedSlot {
  tileId: string | null;
  locked: boolean;
  placedByHint: boolean;
  /** Feedback from the most recent check on this slot */
  status: 'empty' | 'placed' | 'exact' | 'misplaced' | 'hint';
}

export interface RungCheckRecord {
  /** One entry per slot in the rung */
  outcomes: TileFeedbackKind[];
}

export interface RungState {
  slots: PlacedSlot[];
  solved: boolean;
  hintTier: HintTier;
  /** Tile IDs spotlighted by Hint Tier 2 */
  spotlightTileIds: string[];
  history: RungCheckRecord[];
}

export interface LastCheckEvent {
  nonce: number;
  rungIndex: number;
  solved: boolean;
  slotOutcomes: TileFeedbackKind[];
  returnedTileIds: string[];
  message: string;
}

export interface PuzzleRunState {
  puzzleId: string;
  puzzleNumber: number;
  isDaily: boolean;
  dateKey: string;
  status: 'active' | 'won' | 'lost';
  sealsRemaining: number;
  maxSeals: number;
  hintsUsed: number;
  elapsedSeconds: number;
  activeRungIndex: number;
  /** Optional targeted slot within activeRungIndex */
  selectedSlotIndex: number | null;
  /** Optional selected tile in rack (for click-tile then click-slot workflow) */
  selectedTileId: string | null;
  rackOrder: string[];
  tiles: Record<string, TileCard>;
  rungs: [RungState, RungState, RungState, RungState];
  lastCheck: LastCheckEvent | null;
  feedbackNote: string | null;
}

export interface PlayerStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  bestStreak: number;
  cleanSolves: number;
  /** Histogram keyed by sealsRemaining on victory: 1..5 */
  sealsDistribution: Record<1 | 2 | 3 | 4 | 5, number>;
  /** Local date string YYYY-MM-DD of the most recent daily completion */
  lastDailyCompletedDate: string | null;
  /** Local date string YYYY-MM-DD of the most recent daily win */
  lastDailyWinDate: string | null;
  /** Puzzle IDs completed (daily or archive) */
  completedPuzzleIds: string[];
}
