import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  type Direction,
  type Grid,
  type HydrogenState,
  type Phase,
  TILE,
} from '../types/game';
import type { SlideAnimation } from '../types/animation';
import { generateSolvableMaze } from '../lib/mazeGenerator';
import {
  buildHydrogenStates,
  extractHydrogenStarts,
  findNitrogenPosition,
  getActiveHydrogenIndex,
  getLockedPositions,
  getSlidePath,
} from '../lib/movement';
import { sq } from '../locales/sq';
import { useTimer } from '../hooks/useTimer';
import { GameBoard3D } from './GameBoard3D';
import { FinaleSequence } from './finale/FinaleSequence';

type GameScreen =
  | 'menu'
  | 'playing'
  | 'phaseComplete'
  | 'finale'
  | 'error';

interface GameEngineProps {
  onPhaseChange?: (phase: Phase) => void;
}

export function GameEngine({ onPhaseChange }: GameEngineProps) {
  const [phase, setPhase] = useState<Phase>(1);
  const [grid, setGrid] = useState<Grid | null>(null);
  const [hydrogens, setHydrogens] = useState<HydrogenState[]>([]);
  const [screen, setScreen] = useState<GameScreen>('menu');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSliding, setIsSliding] = useState(false);
  const [slideAnimation, setSlideAnimation] = useState<SlideAnimation | null>(
    null,
  );

  const timer = useTimer();

  const activeHydrogenIndex = useMemo(
    () => getActiveHydrogenIndex(hydrogens),
    [hydrogens],
  );

  const loadPhase = useCallback((nextPhase: Phase) => {
    setIsGenerating(true);
    setSlideAnimation(null);
    setIsSliding(false);
    try {
      const newGrid = generateSolvableMaze(15, 15, nextPhase);
      const starts = extractHydrogenStarts(newGrid);
      if (starts.length < 3) {
        throw new Error('Invalid hydrogen placement');
      }
      const cleanGrid = newGrid.map((row) =>
        row.map((cell) => (cell === TILE.HYDROGEN ? TILE.PATH : cell)),
      ) as Grid;
      setGrid(cleanGrid);
      setHydrogens(buildHydrogenStates(starts));
      setPhase(nextPhase);
      setScreen('playing');
      onPhaseChange?.(nextPhase);
    } catch {
      setScreen('error');
    } finally {
      setIsGenerating(false);
    }
  }, [onPhaseChange]);

  const handleStart = useCallback(() => {
    timer.reset();
    timer.start();
    loadPhase(1);
  }, [loadPhase, timer]);

  const handleRestart = useCallback(() => {
    timer.reset();
    setPhase(1);
    setGrid(null);
    setHydrogens([]);
    setSlideAnimation(null);
    setIsSliding(false);
    setScreen('menu');
  }, [timer]);

  const handleNextPhase = useCallback(() => {
    if (phase >= 3) return;
    loadPhase((phase + 1) as Phase);
  }, [loadPhase, phase]);

  const slideCompleteGuard = useRef(false);

  const handleSlideComplete = useCallback(() => {
    if (!slideAnimation || !grid || slideCompleteGuard.current) return;
    slideCompleteGuard.current = true;

    const endPosition =
      slideAnimation.path[slideAnimation.path.length - 1];
    const nitrogen = findNitrogenPosition(grid);
    const reachedNitrogen =
      nitrogen &&
      endPosition.x === nitrogen.x &&
      endPosition.y === nitrogen.y;

    setHydrogens((prev) => {
      const updated = prev.map((hydrogen) => {
        if (hydrogen.id !== slideAnimation.hydrogenId) return hydrogen;
        return {
          ...hydrogen,
          position: { ...endPosition },
          isDocked: reachedNitrogen ? true : hydrogen.isDocked,
        };
      });

      const allDocked = updated.every((h) => h.isDocked);
      if (allDocked) {
        if (phase < 3) {
          setScreen('phaseComplete');
        } else {
          timer.stop();
          setScreen('finale');
        }
      }

      return updated;
    });

    setSlideAnimation(null);
    setIsSliding(false);
    slideCompleteGuard.current = false;
  }, [grid, phase, slideAnimation, timer]);

  const tryMove = useCallback(
    (direction: Direction) => {
      if (
        screen !== 'playing' ||
        !grid ||
        activeHydrogenIndex < 0 ||
        isSliding
      ) {
        return;
      }

      try {
        const lockedHydrogenPositions = getLockedPositions(
          hydrogens,
          activeHydrogenIndex,
        );

        const active = hydrogens[activeHydrogenIndex];
        const path = getSlidePath(
          grid,
          active.position,
          direction,
          lockedHydrogenPositions,
        );

        if (path.length < 2) return;

        setIsSliding(true);
        setSlideAnimation({
          hydrogenId: activeHydrogenIndex,
          path,
        });
      } catch {
        setScreen('error');
      }
    },
    [activeHydrogenIndex, grid, hydrogens, isSliding, screen],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const map: Record<string, Direction> = {
        w: 'up',
        arrowup: 'up',
        s: 'down',
        arrowdown: 'down',
        a: 'left',
        arrowleft: 'left',
        d: 'right',
        arrowright: 'right',
      };
      const direction = map[key];
      if (direction) {
        event.preventDefault();
        tryMove(direction);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tryMove]);

  const [swipeOrigin, setSwipeOrigin] = useState<{ x: number; y: number } | null>(
    null,
  );

  const onTouchStart = (event: React.TouchEvent) => {
    const t = event.touches[0];
    setSwipeOrigin({ x: t.clientX, y: t.clientY });
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    if (!swipeOrigin) return;
    const t = event.changedTouches[0];
    const dx = t.clientX - swipeOrigin.x;
    const dy = t.clientY - swipeOrigin.y;
    const threshold = 28;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) {
      setSwipeOrigin(null);
      return;
    }
    if (Math.abs(dx) > Math.abs(dy)) {
      tryMove(dx > 0 ? 'right' : 'left');
    } else {
      tryMove(dy > 0 ? 'down' : 'up');
    }
    setSwipeOrigin(null);
  };

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-maze-bg px-4 py-6 text-maze-text"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4 text-center"
      >
        <h1 className="text-2xl font-bold tracking-widest text-maze-text uppercase sm:text-3xl">
          {sq.title}
        </h1>
        <p className="mt-1 text-sm text-maze-text-muted">{sq.subtitle}</p>
      </motion.header>

      {screen !== 'menu' && screen !== 'error' && screen !== 'finale' && (
        <div className="mb-3 flex gap-6 text-sm">
          <span className="rounded-full border border-maze-border bg-maze-bg px-3 py-1 text-maze-text">
            {sq.phase} {phase} {sq.of} 3
          </span>
          <span className="rounded-full border border-maze-border bg-maze-bg px-3 py-1 text-maze-text-muted">
            {sq.timer}: {timer.formattedTime}
          </span>
        </div>
      )}

      <AnimatePresence mode="wait">
        {screen === 'menu' && (
          <motion.div
            key="menu"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-4"
          >
            <p className="max-w-sm text-center text-xs text-maze-text-muted">
              {sq.controls}
            </p>
            <button
              type="button"
              onClick={handleStart}
              disabled={isGenerating}
              className="rounded-lg bg-maze-hydrogen px-8 py-3 font-semibold text-white shadow-sm transition hover:opacity-90"
            >
              {isGenerating ? sq.generating : sq.start}
            </button>
          </motion.div>
        )}

        {screen === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-4"
          >
            <p className="text-lg text-red-400">{sq.systemError}</p>
            <button
              type="button"
              onClick={handleRestart}
              className="rounded-lg border border-red-400/60 px-6 py-2 text-red-200 hover:bg-red-500/10"
            >
              {sq.restart}
            </button>
          </motion.div>
        )}

        {(screen === 'playing' || screen === 'phaseComplete') && grid && (
          <motion.div
            key="board"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex w-full max-w-3xl flex-col items-center gap-3"
          >
            <GameBoard3D
              grid={grid}
              hydrogens={hydrogens}
              activeHydrogenIndex={activeHydrogenIndex}
              slideAnimation={slideAnimation}
              onSlideComplete={handleSlideComplete}
            />
            <div className="flex gap-2 text-xs">
              {hydrogens.map((h) => (
                <span
                  key={h.id}
                  className={
                    h.isDocked
                      ? 'text-maze-hydrogen'
                      : h.id === activeHydrogenIndex
                        ? 'text-maze-text font-medium'
                        : 'text-maze-wall'
                  }
                >
                  H{h.id + 1}:{' '}
                  {h.isDocked
                    ? sq.docked
                    : h.id === activeHydrogenIndex
                      ? sq.active
                      : '—'}
                </span>
              ))}
            </div>
            {screen === 'phaseComplete' && (
              <button
                type="button"
                onClick={handleNextPhase}
                className="rounded-lg border border-maze-border bg-maze-bg px-6 py-2 text-maze-text hover:bg-maze-surface"
              >
                {sq.nextPhase}
              </button>
            )}
          </motion.div>
        )}

        {screen === 'finale' && (
          <FinaleSequence
            key="finale"
            formattedTime={timer.formattedTime}
            onRestart={handleRestart}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
