import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChainBoard } from './components/ChainBoard';
import { GameHud } from './components/GameHud';
import {
  ArchiveModal,
  HowToPlayModal,
  OutcomeModal,
  PauseModal,
  StatsModal,
} from './components/Modals';
import { TileDeckPanel } from './components/TileDeckPanel';
import { TitleScreen } from './components/TitleScreen';
import {
  applyHintToRung,
  clearRungSlots,
  createInitialRun,
  evaluateRung,
  isRungFull,
  placeTileInSlot,
  quickPlaceTile,
  removeTileFromSlot,
  selectRung,
  shuffleRackOrder,
  updateStatsAfterRun,
} from './game/engine';
import {
  PUZZLES,
  formatLocalDateKey,
  getDailyPuzzleForDate,
  getPuzzleById,
} from './game/puzzles';
import { soundEngine } from './game/sound';
import {
  loadMutedPreference,
  loadSavedRun,
  loadStats,
  saveMutedPreference,
  saveRun,
  saveStats,
} from './game/storage';
import type {
  GameScreenState,
  PlayerStats,
  PuzzleDefinition,
  PuzzleRunState,
} from './game/types';

type UtilityModal = 'none' | 'stats' | 'archive' | 'howto';

export default function App() {
  const todayKey = useMemo(() => formatLocalDateKey(new Date()), []);
  const dailyPuzzle = useMemo(() => getDailyPuzzleForDate(todayKey), [todayKey]);

  const initialAutostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [muted, setMuted] = useState<boolean>(() => {
    const m = loadMutedPreference();
    soundEngine.setMuted(m);
    return m;
  });

  const [activePuzzle, setActivePuzzle] = useState<PuzzleDefinition>(dailyPuzzle);
  const [run, setRun] = useState<PuzzleRunState>(() => {
    const saved = loadSavedRun(dailyPuzzle.id, true, todayKey);
    return saved ?? createInitialRun(dailyPuzzle, true, todayKey);
  });

  const [screen, setScreen] = useState<GameScreenState>(() => {
    if (initialAutostart) {
      return run.status === 'active' ? 'playing' : 'gameover';
    }
    return 'title';
  });

  const [utilityModal, setUtilityModal] = useState<UtilityModal>('none');
  const [showOutcomeModal, setShowOutcomeModal] = useState<boolean>(
    () => initialAutostart && run.status !== 'active'
  );

  // Sync document.body.dataset.state for testability and shell state machine parity
  useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  // Persist run changes to localStorage
  useEffect(() => {
    saveRun(run);
  }, [run]);

  // Track elapsed time only while actively playing and no modal is open
  useEffect(() => {
    if (screen !== 'playing' || run.status !== 'active' || utilityModal !== 'none') {
      return;
    }
    const id = window.setInterval(() => {
      setRun((prev) =>
        prev.status === 'active'
          ? { ...prev, elapsedSeconds: prev.elapsedSeconds + 1 }
          : prev
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, run.status, utilityModal]);

  // Trigger outcome stats + victory/defeat audio once when transitioning out of active
  const prevStatusRef = useRef(run.status);
  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = run.status;
    if (prev === 'active' && run.status !== 'active') {
      setStats((currentStats) => {
        const next = updateStatsAfterRun(currentStats, run);
        saveStats(next);
        return next;
      });
      if (run.status === 'won') {
        soundEngine.playVictory();
      } else {
        soundEngine.playDefeat();
      }
      const delay = run.status === 'won' ? 480 : 520;
      const timer = window.setTimeout(() => {
        setScreen('gameover');
        setShowOutcomeModal(true);
      }, delay);
      return () => window.clearTimeout(timer);
    }
  }, [run]);

  const startDaily = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const saved = loadSavedRun(dailyPuzzle.id, true, todayKey);
    const nextRun = saved ?? createInitialRun(dailyPuzzle, true, todayKey);
    prevStatusRef.current = nextRun.status;
    setActivePuzzle(dailyPuzzle);
    setRun(nextRun);
    setUtilityModal('none');
    if (nextRun.status !== 'active') {
      setScreen('gameover');
      setShowOutcomeModal(true);
    } else {
      setScreen('playing');
      setShowOutcomeModal(false);
    }
  }, [dailyPuzzle, todayKey]);

  const launchPuzzle = useCallback(
    (puzzle: PuzzleDefinition, isDaily: boolean, forceFresh = false) => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      const saved = forceFresh ? null : loadSavedRun(puzzle.id, isDaily, todayKey);
      const nextRun = saved ?? createInitialRun(puzzle, isDaily, todayKey);
      prevStatusRef.current = nextRun.status;
      setActivePuzzle(puzzle);
      setRun(nextRun);
      setUtilityModal('none');
      if (nextRun.status !== 'active') {
        setScreen('gameover');
        setShowOutcomeModal(true);
      } else {
        setScreen('playing');
        setShowOutcomeModal(false);
      }
    },
    [todayKey]
  );

  const handleNextPuzzle = useCallback(() => {
    const idx = PUZZLES.findIndex((p) => p.id === activePuzzle.id);
    const nextPuzzle = PUZZLES[(idx + 1) % PUZZLES.length];
    launchPuzzle(nextPuzzle, nextPuzzle.id === dailyPuzzle.id, false);
  }, [activePuzzle.id, dailyPuzzle.id, launchPuzzle]);

  const handleRestartCurrent = useCallback(() => {
    launchPuzzle(activePuzzle, run.isDaily, true);
  }, [activePuzzle, run.isDaily, launchPuzzle]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      saveMutedPreference(next);
      return next;
    });
  }, []);

  const handleTileClick = useCallback(
    (tileId: string) => {
      setRun((prev) => {
        const next = quickPlaceTile(prev, activePuzzle, tileId);
        if (next !== prev && next.rungs !== prev.rungs) {
          soundEngine.playPlace();
        }
        return next;
      });
    },
    [activePuzzle]
  );

  const handleSlotClick = useCallback(
    (rungIndex: number, slotIndex: number) => {
      setRun((prev) => {
        if (prev.status !== 'active') return prev;
        const rung = prev.rungs[rungIndex];
        if (!rung || rung.solved) return prev;
        const slot = rung.slots[slotIndex];
        if (slot.locked) return prev;

        // If a rack tile was explicitly selected, try placing it into this slot
        if (prev.selectedTileId) {
          const next = placeTileInSlot(prev, activePuzzle, prev.selectedTileId, rungIndex, slotIndex);
          if (next.rungs !== prev.rungs) soundEngine.playPlace();
          return next;
        }

        // If the slot holds an unlocked tile, return it to rack
        if (slot.tileId) {
          soundEngine.playRemove();
          return removeTileFromSlot(prev, rungIndex, slotIndex);
        }

        // Otherwise target this specific empty socket
        return selectRung(prev, rungIndex, slotIndex);
      });
    },
    [activePuzzle]
  );

  const handleDropTile = useCallback(
    (tileId: string, rungIndex: number, slotIndex: number) => {
      setRun((prev) => {
        const next = placeTileInSlot(prev, activePuzzle, tileId, rungIndex, slotIndex);
        if (next.rungs !== prev.rungs) {
          soundEngine.playPlace();
        }
        return next;
      });
    },
    [activePuzzle]
  );

  const handleCheckRung = useCallback(() => {
    setRun((prev) => {
      if (prev.status !== 'active' || !isRungFull(prev, prev.activeRungIndex)) return prev;
      const next = evaluateRung(prev, activePuzzle, prev.activeRungIndex);
      if (next.lastCheck?.solved) {
        soundEngine.playRungLock();
      } else {
        soundEngine.playMistake();
      }
      return next;
    });
  }, [activePuzzle]);

  const handleClearRung = useCallback(() => {
    setRun((prev) => {
      soundEngine.playRemove();
      return clearRungSlots(prev, prev.activeRungIndex);
    });
  }, []);

  const handleShuffleRack = useCallback(() => {
    soundEngine.playShuffle();
    setRun((prev) => shuffleRackOrder(prev));
  }, []);

  const handleRequestHint = useCallback(() => {
    setRun((prev) => {
      const currentTier = prev.rungs[prev.activeRungIndex]?.hintTier ?? 0;
      const next = applyHintToRung(prev, activePuzzle, prev.activeRungIndex);
      if (next.hintsUsed > prev.hintsUsed) {
        soundEngine.playHint(currentTier + 1);
      }
      return next;
    });
  }, [activePuzzle]);

  // Unified keyboard shortcuts (Title Enter/Space start, Playing navigation/check/hint/pause)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      // Close utility modals on Escape first
      if (e.key === 'Escape') {
        if (utilityModal !== 'none') {
          e.preventDefault();
          setUtilityModal('none');
          return;
        }
        if (screen === 'playing') {
          e.preventDefault();
          setScreen('paused');
          return;
        }
        if (screen === 'paused') {
          e.preventDefault();
          setScreen('playing');
          return;
        }
        if (screen === 'gameover' && showOutcomeModal) {
          e.preventDefault();
          setShowOutcomeModal(false);
          return;
        }
      }

      // Title screen start handshake: Enter or Space starts immediately
      if (screen === 'title' && utilityModal === 'none') {
        if (e.key === 'Enter' || e.key === ' ') {
          const target = e.target as HTMLElement | null;
          if (target && target.tagName === 'BUTTON' && !target.hasAttribute('data-start')) {
            return;
          }
          e.preventDefault();
          startDaily();
        }
        return;
      }

      if (screen !== 'playing' || utilityModal !== 'none') return;

      const keyLower = e.key.toLowerCase();
      if (keyLower === 'p') {
        e.preventDefault();
        setScreen('paused');
      } else if (keyLower === 'm') {
        e.preventDefault();
        toggleMute();
      } else if (keyLower === 's') {
        e.preventDefault();
        handleShuffleRack();
      } else if (keyLower === 'h') {
        e.preventDefault();
        handleRequestHint();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleCheckRung();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleClearRung();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const dir = e.key === 'ArrowDown' ? 1 : -1;
        setRun((prev) => {
          for (let step = 1; step <= 4; step++) {
            const candidate = (prev.activeRungIndex + dir * step + 4) % 4;
            if (!prev.rungs[candidate].solved) {
              return selectRung(prev, candidate);
            }
          }
          return prev;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    utilityModal,
    showOutcomeModal,
    startDaily,
    toggleMute,
    handleShuffleRack,
    handleRequestHint,
    handleCheckRung,
    handleClearRung,
  ]);

  // Keep daily saved snapshot fresh for Title Screen CTA label
  const savedDailyForTitle = useMemo(() => {
    if (activePuzzle.id === dailyPuzzle.id && run.isDaily) return run;
    return loadSavedRun(dailyPuzzle.id, true, todayKey);
  }, [activePuzzle.id, dailyPuzzle.id, run, todayKey]);

  const currentPuzzle = getPuzzleById(activePuzzle.id) ?? dailyPuzzle;

  if (screen === 'title') {
    return (
      <>
        <TitleScreen
          dailyPuzzle={dailyPuzzle}
          savedDailyRun={savedDailyForTitle}
          stats={stats}
          onStartDaily={startDaily}
          onOpenArchive={() => setUtilityModal('archive')}
          onOpenHowToPlay={() => setUtilityModal('howto')}
        />

        {utilityModal === 'archive' && (
          <ArchiveModal
            dailyPuzzleId={dailyPuzzle.id}
            activePuzzleId={activePuzzle.id}
            completedIds={stats.completedPuzzleIds}
            onSelectPuzzle={(p, isDaily) => launchPuzzle(p, isDaily)}
            onClose={() => setUtilityModal('none')}
          />
        )}

        {utilityModal === 'howto' && (
          <HowToPlayModal onClose={() => setUtilityModal('none')} />
        )}
      </>
    );
  }

  return (
    <div className="min-h-dvh w-full flex flex-col bg-[radial-gradient(ellipse_at_top,#16312B_0%,#0E1E1B_60%,#091412_100%)] text-[#F4F0E6]">
      <GameHud
        puzzle={currentPuzzle}
        run={run}
        muted={muted}
        onToggleMute={toggleMute}
        onOpenPause={() => setScreen('paused')}
        onOpenStats={() => setUtilityModal('stats')}
        onOpenArchive={() => setUtilityModal('archive')}
        onOpenHowToPlay={() => setUtilityModal('howto')}
        onReturnTitle={() => {
          setShowOutcomeModal(false);
          setUtilityModal('none');
          setScreen('title');
        }}
      />

      {/* Main Playfield: >= 85% clear tabletop board */}
      <main className="flex-1 w-full mx-auto max-w-6xl px-4 sm:px-6 py-4 sm:py-6 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start lg:items-center">
          {/* Left / Main Stage: Word Chain Column */}
          <div className="lg:col-span-7">
            <ChainBoard
              puzzle={currentPuzzle}
              run={run}
              onSelectRung={(rIdx) => setRun((prev) => selectRung(prev, rIdx))}
              onSlotClick={handleSlotClick}
              onDropTile={handleDropTile}
            />
          </div>

          {/* Right Desk: 10-Tile Rack, Actions & Three-Tier Hints */}
          <div className="lg:col-span-5">
            <TileDeckPanel
              puzzle={currentPuzzle}
              run={run}
              onTileClick={handleTileClick}
              onCheckRung={handleCheckRung}
              onClearRung={handleClearRung}
              onShuffleRack={handleShuffleRack}
              onRequestHint={handleRequestHint}
            />

            {/* Subtle reopen result CTA when inspecting a finished board */}
            {run.status !== 'active' && !showOutcomeModal && (
              <div className="mt-4 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowOutcomeModal(true)}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#D99B26] hover:bg-[#E4A935] text-[#141A18] font-semibold text-sm transition-colors cursor-pointer"
                >
                  View Result & Share Grid
                </button>
                <button
                  type="button"
                  onClick={handleNextPuzzle}
                  className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#196B4D] hover:bg-[#1F805C] text-[#F7F5EE] font-semibold text-sm transition-colors cursor-pointer"
                >
                  Next Chain
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modals */}
      {screen === 'paused' && (
        <PauseModal
          puzzle={currentPuzzle}
          run={run}
          onResume={() => setScreen(run.status === 'active' ? 'playing' : 'gameover')}
          onRestart={handleRestartCurrent}
          onReturnTitle={() => setScreen('title')}
        />
      )}

      {showOutcomeModal && run.status !== 'active' && utilityModal === 'none' && screen !== 'paused' && (
        <OutcomeModal
          puzzle={currentPuzzle}
          run={run}
          stats={stats}
          onNextPuzzle={handleNextPuzzle}
          onReplay={handleRestartCurrent}
          onOpenStats={() => setUtilityModal('stats')}
          onCloseReview={() => setShowOutcomeModal(false)}
        />
      )}

      {utilityModal === 'stats' && (
        <StatsModal stats={stats} onClose={() => setUtilityModal('none')} />
      )}

      {utilityModal === 'archive' && (
        <ArchiveModal
          dailyPuzzleId={dailyPuzzle.id}
          activePuzzleId={currentPuzzle.id}
          completedIds={stats.completedPuzzleIds}
          onSelectPuzzle={(p, isDaily) => launchPuzzle(p, isDaily)}
          onClose={() => setUtilityModal('none')}
        />
      )}

      {utilityModal === 'howto' && (
        <HowToPlayModal onClose={() => setUtilityModal('none')} />
      )}
    </div>
  );
}
