import { motion } from 'framer-motion';
import type { Grid, HydrogenState } from '../types/game';
import type { SlideAnimation } from '../types/animation';
import { MazeScene3D } from './three/MazeScene3D';

interface GameBoard3DProps {
  grid: Grid;
  hydrogens: HydrogenState[];
  activeHydrogenIndex: number;
  slideAnimation: SlideAnimation | null;
  onSlideComplete: () => void;
}

export function GameBoard3D({
  grid,
  hydrogens,
  activeHydrogenIndex,
  slideAnimation,
  onSlideComplete,
}: GameBoard3DProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative h-[min(68vh,580px)] w-full max-w-3xl overflow-hidden rounded-2xl border border-maze-border bg-maze-bg shadow-md"
    >
      <MazeScene3D
        grid={grid}
        hydrogens={hydrogens}
        activeHydrogenIndex={activeHydrogenIndex}
        slideAnimation={slideAnimation}
        onSlideComplete={onSlideComplete}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-maze-bg/90 to-transparent" />
    </motion.div>
  );
}
