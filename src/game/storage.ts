import { createDefaultStats } from './engine';
import type { PlayerStats, PuzzleRunState } from './types';

const STATS_KEY = 'linkfold_stats_v1';
const RUN_PREFIX = 'linkfold_run_v1_';
const MUTE_KEY = 'linkfold_muted_v1';

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

export function loadStats(): PlayerStats {
  const raw = safeGet(STATS_KEY);
  if (!raw) return createDefaultStats();
  try {
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    const defaults = createDefaultStats();
    return {
      ...defaults,
      ...parsed,
      sealsDistribution: {
        ...defaults.sealsDistribution,
        ...(parsed.sealsDistribution ?? {}),
      },
      completedPuzzleIds: Array.isArray(parsed.completedPuzzleIds)
        ? parsed.completedPuzzleIds
        : [],
    };
  } catch {
    return createDefaultStats();
  }
}

export function saveStats(stats: PlayerStats): void {
  safeSet(STATS_KEY, JSON.stringify(stats));
}

export function runStorageKey(puzzleId: string, isDaily: boolean, dateKey: string): string {
  return isDaily ? `${RUN_PREFIX}daily_${dateKey}_${puzzleId}` : `${RUN_PREFIX}archive_${puzzleId}`;
}

export function loadSavedRun(
  puzzleId: string,
  isDaily: boolean,
  dateKey: string
): PuzzleRunState | null {
  const raw = safeGet(runStorageKey(puzzleId, isDaily, dateKey));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as PuzzleRunState;
    if (parsed && parsed.puzzleId === puzzleId && Array.isArray(parsed.rungs) && parsed.rungs.length === 4) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveRun(run: PuzzleRunState): void {
  safeSet(runStorageKey(run.puzzleId, run.isDaily, run.dateKey), JSON.stringify(run));
}

export function loadMutedPreference(): boolean {
  return safeGet(MUTE_KEY) === '1';
}

export function saveMutedPreference(muted: boolean): void {
  safeSet(MUTE_KEY, muted ? '1' : '0');
}
