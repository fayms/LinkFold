import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Check,
  Copy,
  Flame,
  Home,
  Play,
  RotateCcw,
  Trophy,
  X,
} from 'lucide-react';
import { buildShareGrid, formatElapsedTime } from '../game/engine';
import { PUZZLES } from '../game/puzzles';
import type { PlayerStats, PuzzleDefinition, PuzzleRunState } from '../game/types';

function copyTextSafe(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text: string): boolean {
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/* =========================== PAUSE MODAL =========================== */
interface PauseModalProps {
  puzzle: PuzzleDefinition;
  run: PuzzleRunState;
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export function PauseModal({
  puzzle,
  run,
  onResume,
  onRestart,
  onReturnTitle,
}: PauseModalProps) {
  const solvedCount = run.rungs.filter((r) => r.solved).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060F0D]/80 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#112420] border border-[#2F4E46] p-6 shadow-[0_24px_64px_rgba(0,0,0,0.6)] anim-modal">
        <h2
          id="pause-modal-title"
          className="font-display text-2xl font-bold text-[#F7F4EB]"
        >
          Chain Paused
        </h2>
        <p className="mt-1 text-sm text-[#9BB5AC]">
          #{String(puzzle.number).padStart(2, '0')} · {puzzle.title}
        </p>

        <div className="mt-5 grid grid-cols-3 gap-3 border-y border-[#244039] py-4 text-center">
          <div>
            <div className="font-mono text-xl font-semibold tabular-nums text-[#8EE0BC]">
              {solvedCount}/4
            </div>
            <div className="text-xs text-[#8DA89F] mt-0.5">Rungs</div>
          </div>
          <div>
            <div className="font-mono text-xl font-semibold tabular-nums text-[#E9C476]">
              {run.sealsRemaining}/{run.maxSeals}
            </div>
            <div className="text-xs text-[#8DA89F] mt-0.5">Seals</div>
          </div>
          <div>
            <div className="font-mono text-xl font-semibold tabular-nums text-[#F4EFE4]">
              {formatElapsedTime(run.elapsedSeconds)}
            </div>
            <div className="text-xs text-[#8DA89F] mt-0.5">Time</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full min-h-[46px] px-5 py-2.5 rounded-lg bg-[#D99B26] hover:bg-[#E4A935] text-[#141A18] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Resume Puzzle</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="w-full min-h-[44px] px-5 py-2.5 rounded-lg border border-[#2F4E46] bg-[#162E29] hover:bg-[#1E3C35] text-[#E6ECE8] font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Restart This Chain</span>
          </button>

          <button
            type="button"
            onClick={onReturnTitle}
            className="w-full min-h-[44px] px-5 py-2.5 rounded-lg text-[#A5BEB5] hover:text-[#F7F4EB] font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Return to Title</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================== OUTCOME MODAL (VICTORY / GAME OVER) =========================== */
interface OutcomeModalProps {
  puzzle: PuzzleDefinition;
  run: PuzzleRunState;
  stats: PlayerStats;
  onNextPuzzle: () => void;
  onReplay: () => void;
  onOpenStats: () => void;
  onCloseReview: () => void;
}

export function OutcomeModal({
  puzzle,
  run,
  stats,
  onNextPuzzle,
  onReplay,
  onOpenStats,
  onCloseReview,
}: OutcomeModalProps) {
  const [copied, setCopied] = useState(false);
  const won = run.status === 'won';
  const shareText = buildShareGrid(run, puzzle, stats.currentStreak);

  const handleCopy = async () => {
    const ok = await copyTextSafe(shareText);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const fullChain = [
    puzzle.startAnchor,
    ...puzzle.rungs.map((r) => r.word),
    puzzle.endAnchor,
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="outcome-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060F0D]/82 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#112420] border border-[#2F4E46] p-6 shadow-[0_24px_64px_rgba(0,0,0,0.65)] anim-modal my-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="outcome-modal-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#F7F4EB]"
            >
              {won ? 'Chain Complete' : 'Seals Exhausted'}
            </h2>
            <p className="mt-1 text-sm text-[#9BB5AC]">
              #{String(puzzle.number).padStart(2, '0')} · {puzzle.title} ·{' '}
              {run.isDaily ? 'Daily Edition' : 'Archive Edition'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCloseReview}
            aria-label="Inspect board"
            className="h-9 w-9 rounded-lg border border-[#28453E] bg-[#152B26] hover:bg-[#1E3B34] text-[#C5D8D1] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Full Resolved Chain Strip */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs font-mono text-[#D6E6E0]">
          {fullChain.map((word, idx) => (
            <React.Fragment key={`${word}-${idx}`}>
              <span
                className={
                  idx === 0 || idx === fullChain.length - 1
                    ? 'text-[#E9C476] font-semibold'
                    : won
                    ? 'text-[#8EE0BC] font-semibold'
                    : 'text-[#F1B7AE] font-semibold'
                }
              >
                {word}
              </span>
              {idx < fullChain.length - 1 && (
                <span aria-hidden="true" className="text-[#56766D]">
                  →
                </span>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Mastery Metrics */}
        <div className="mt-4 grid grid-cols-4 gap-2 border-y border-[#244039] py-3.5 text-center">
          <div>
            <div className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-[#E9C476]">
              {run.sealsRemaining}/{run.maxSeals}
            </div>
            <div className="text-[11px] text-[#8DA89F]">Seals</div>
          </div>
          <div>
            <div className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-[#F4EFE4]">
              {run.hintsUsed}
            </div>
            <div className="text-[11px] text-[#8DA89F]">Hints</div>
          </div>
          <div>
            <div className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-[#F4EFE4]">
              {formatElapsedTime(run.elapsedSeconds)}
            </div>
            <div className="text-[11px] text-[#8DA89F]">Time</div>
          </div>
          <div>
            <div className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-[#8EE0BC] inline-flex items-center justify-center gap-1">
              <Flame className="w-4 h-4 text-[#D99B26]" aria-hidden="true" />
              {stats.currentStreak}
            </div>
            <div className="text-[11px] text-[#8DA89F]">Streak</div>
          </div>
        </div>

        {/* Spoiler-Free Shareable Result Grid */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-[#9BB5AC] mb-2">
            <span className="font-medium">Spoiler-Free Result Grid</span>
            <span>No words or letters revealed</span>
          </div>
          <pre
            data-testid="share-grid-preview"
            className="rounded-xl bg-[#0A1714] border border-[#244039] p-3.5 font-mono text-xs sm:text-[13px] leading-relaxed text-[#E7EFEA] overflow-x-auto whitespace-pre"
          >
            {shareText}
          </pre>
          <p className="mt-2 text-[11px] text-[#8EA9A0]">
            🟩 Locked · 🟦 Hint · 🟨 Swap · ⬛ Wrong rung
          </p>
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 min-h-[46px] px-4 py-2.5 rounded-lg bg-[#D99B26] hover:bg-[#E4A935] text-[#141A18] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Copied Result</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy Result</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-start="true"
            onClick={onNextPuzzle}
            className="flex-1 min-h-[46px] px-4 py-2.5 rounded-lg bg-[#196B4D] hover:bg-[#1F805C] text-[#F7F5EE] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Play Next Chain</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={onOpenStats}
            className="inline-flex items-center gap-1.5 text-[#A5BEB5] hover:text-[#F7F4EB] py-1.5 cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>View Streak Stats</span>
          </button>

          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-1.5 text-[#A5BEB5] hover:text-[#F7F4EB] py-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Replay This Puzzle</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================== STATS MODAL =========================== */
interface StatsModalProps {
  stats: PlayerStats;
  onClose: () => void;
}

export function StatsModal({ stats, onClose }: StatsModalProps) {
  const winRate =
    stats.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0;
  const maxBar = Math.max(
    1,
    stats.sealsDistribution[5],
    stats.sealsDistribution[4],
    stats.sealsDistribution[3],
    stats.sealsDistribution[2],
    stats.sealsDistribution[1]
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060F0D]/80 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#112420] border border-[#2F4E46] p-6 shadow-[0_24px_64px_rgba(0,0,0,0.6)] anim-modal">
        <div className="flex items-center justify-between">
          <h2
            id="stats-modal-title"
            className="font-display text-2xl font-bold text-[#F7F4EB]"
          >
            Streak & Statistics
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close statistics"
            className="h-9 w-9 rounded-lg border border-[#28453E] bg-[#152B26] hover:bg-[#1E3B34] text-[#C5D8D1] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-2 text-center border-y border-[#244039] py-4">
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums text-[#F7F4EB]">
              {stats.gamesPlayed}
            </div>
            <div className="text-[11px] text-[#8DA89F] mt-0.5">Played</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums text-[#8EE0BC]">
              {winRate}%
            </div>
            <div className="text-[11px] text-[#8DA89F] mt-0.5">Win Rate</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums text-[#E9C476]">
              {stats.currentStreak}
            </div>
            <div className="text-[11px] text-[#8DA89F] mt-0.5">Streak</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums text-[#F4EFE4]">
              {stats.bestStreak}
            </div>
            <div className="text-[11px] text-[#8DA89F] mt-0.5">Best</div>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-[#9BB5AC] mb-3">
            <span className="font-medium">Seals Remaining on Victory</span>
            <span className="font-mono tabular-nums text-[#8EE0BC]">
              {stats.cleanSolves} Clean Solves
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {([5, 4, 3, 2, 1] as const).map((seals) => {
              const count = stats.sealsDistribution[seals] ?? 0;
              const pct = Math.max(8, Math.round((count / maxBar) * 100));
              return (
                <div key={seals} className="flex items-center gap-3 text-xs">
                  <span className="w-14 font-mono tabular-nums text-[#B8CEC5]">
                    {seals} {seals === 1 ? 'seal' : 'seals'}
                  </span>
                  <div className="flex-1 h-6 rounded bg-[#0A1714] overflow-hidden">
                    <div
                      style={{ width: count > 0 ? `${pct}%` : '0%' }}
                      className={`h-full rounded flex items-center justify-end pr-2 font-mono text-[11px] font-semibold tabular-nums transition-all duration-200 ${
                        seals === 5
                          ? 'bg-[#196B4D] text-[#E6FAF0]'
                          : 'bg-[#2C554B] text-[#E4EAE6]'
                      }`}
                    >
                      {count > 0 ? count : ''}
                    </div>
                  </div>
                  {count === 0 && (
                    <span className="font-mono text-[11px] tabular-nums text-[#58756C] w-4 text-right">
                      0
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================== ARCHIVE MODAL =========================== */
interface ArchiveModalProps {
  dailyPuzzleId: string;
  activePuzzleId: string;
  completedIds: string[];
  onSelectPuzzle: (puzzle: PuzzleDefinition, isDaily: boolean) => void;
  onClose: () => void;
}

export function ArchiveModal({
  dailyPuzzleId,
  activePuzzleId,
  completedIds,
  onSelectPuzzle,
  onClose,
}: ArchiveModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060F0D]/80 p-4"
    >
      <div className="w-full max-w-xl max-h-[85dvh] flex flex-col rounded-2xl bg-[#112420] border border-[#2F4E46] p-6 shadow-[0_24px_64px_rgba(0,0,0,0.6)] anim-modal">
        <div className="flex items-center justify-between shrink-0">
          <div>
            <h2
              id="archive-modal-title"
              className="font-display text-2xl font-bold text-[#F7F4EB]"
            >
              Puzzle Archive
            </h2>
            <p className="text-xs text-[#9BB5AC] mt-0.5">
              12 handcrafted word chains · Daily wins advance your official streak
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close puzzle archive"
            className="h-9 w-9 rounded-lg border border-[#28453E] bg-[#152B26] hover:bg-[#1E3B34] text-[#C5D8D1] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 pr-1">
          {PUZZLES.map((p) => {
            const isToday = p.id === dailyPuzzleId;
            const isCurrent = p.id === activePuzzleId;
            const isDone = completedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPuzzle(p, isToday)}
                className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] ${
                  isCurrent
                    ? 'bg-[#19352E] border-[#D99B26]'
                    : 'bg-[#0C1C18] hover:bg-[#142B25] border-[#244039]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#E9C476]">
                    #{String(p.number).padStart(2, '0')}
                    {isToday ? ' · Today' : ''}
                  </span>
                  {isDone && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8EE0BC]">
                      <Trophy className="w-3 h-3" aria-hidden="true" />
                      Solved
                    </span>
                  )}
                </div>
                <div className="mt-1 font-display text-base font-semibold text-[#F4EFE4]">
                  {p.title}
                </div>
                <div className="mt-1 font-mono text-xs text-[#8DA89F]">
                  {p.startAnchor} → {p.endAnchor}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* =========================== HOW TO PLAY MODAL =========================== */
interface HowToPlayModalProps {
  onClose: () => void;
}

export function HowToPlayModal({ onClose }: HowToPlayModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="howto-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060F0D]/80 p-4"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#112420] border border-[#2F4E46] p-6 shadow-[0_24px_64px_rgba(0,0,0,0.6)] anim-modal">
        <div className="flex items-center justify-between">
          <h2
            id="howto-modal-title"
            className="font-display text-2xl font-bold text-[#F7F4EB]"
          >
            How to Play Linkfold
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close instructions"
            className="h-9 w-9 rounded-lg border border-[#28453E] bg-[#152B26] hover:bg-[#1E3B34] text-[#C5D8D1] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <ol className="mt-4 space-y-3.5 text-sm text-[#D6E4DF] leading-relaxed">
          <li>
            <strong className="text-[#F7F4EB]">1. Bridge the anchors.</strong> Every adjacent
            pair in the chain forms a familiar compound word or two-word phrase (for example,{' '}
            <span className="font-mono text-[#E9C476]">SUN → LIGHT → HOUSE</span>).
          </li>
          <li>
            <strong className="text-[#F7F4EB]">2. Match tile lengths.</strong> Each socket
            accepts only tiles of its displayed letter count (1, 2, or 3 letters). Click or drag
            tiles from the 10-tile rack into any unlocked rung, then press{' '}
            <span className="font-mono text-[#E9C476]">Check Rung</span>.
          </li>
          <li>
            <strong className="text-[#F7F4EB]">3. Read tile-logic feedback.</strong> Correct
            tiles lock in emerald. Tiles in the right rung but wrong socket turn amber so you can
            swap them. Tiles from another rung return to the rack marked with{' '}
            <span className="font-mono text-[#E9C476]">≠R</span> so you never guess them there
            again.
          </li>
          <li>
            <strong className="text-[#F7F4EB]">4. Three-tier hints.</strong> Stuck on a link?
            Reveal a Tier 1 bridge clue, a Tier 2 brass tile spotlight, or a Tier 3 automatic
            socket lock.
          </li>
        </ol>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#D99B26] hover:bg-[#E4A935] text-[#141A18] font-semibold text-sm transition-colors cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
