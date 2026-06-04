import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { sq } from '../../locales/sq';
import { ReactionFinale3D } from './ReactionFinale3D';
import { LewisFinale3D } from './LewisFinale3D';

type FinaleStep = 'reaction' | 'lewis' | 'results';

const REACTION_HOLD_MS = 3000;

interface FinaleSequenceProps {
  formattedTime: string;
  onRestart: () => void;
}

export function FinaleSequence({ formattedTime, onRestart }: FinaleSequenceProps) {
  const [step, setStep] = useState<FinaleStep>('reaction');
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    if (step !== 'reaction') return;
    let innerTimer: number | undefined;
    const outerTimer = window.setTimeout(() => {
      setIsClearing(true);
      innerTimer = window.setTimeout(() => {
        setIsClearing(false);
        setStep('lewis');
      }, 450);
    }, REACTION_HOLD_MS);
    return () => {
      window.clearTimeout(outerTimer);
      if (innerTimer !== undefined) window.clearTimeout(innerTimer);
    };
  }, [step]);

  return (
    <div className="relative flex w-full max-w-4xl flex-col items-center gap-4">
      <AnimatePresence>
        {isClearing && (
          <motion.div
            key="clear-flash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="pointer-events-none absolute inset-0 z-20 rounded-2xl bg-maze-bg"
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {step === 'reaction' && (
          <ReactionFinale3D key="reaction-finale" />
        )}

        {step === 'lewis' && (
          <LewisFinale3D
            key="lewis-finale"
            onComplete={() => setStep('results')}
          />
        )}

        {step === 'results' && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-4 py-8 text-center"
          >
            <h2 className="text-2xl font-bold text-maze-text">
              {sq.victoryTitle}
            </h2>
            <p className="text-lg text-maze-text-muted">
              {sq.victoryTime(formattedTime)}
            </p>
            <p className="max-w-md text-sm text-maze-text-muted">{sq.ammoniaFormed}</p>
            <button
              type="button"
              onClick={onRestart}
              className="mt-2 rounded-lg bg-maze-hydrogen px-8 py-3 font-semibold text-white shadow-sm transition hover:opacity-90"
            >
              {sq.reset}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {step === 'lewis' && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          type="button"
          onClick={() => setStep('results')}
          className="text-xs text-maze-text-muted underline-offset-2 hover:text-maze-text hover:underline"
        >
          {sq.skipToResults}
        </motion.button>
      )}
    </div>
  );
}
