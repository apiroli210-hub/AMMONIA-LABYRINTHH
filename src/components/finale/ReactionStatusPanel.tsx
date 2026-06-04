import { motion } from 'framer-motion';
import { sq } from '../../locales/sq';
import { theme } from '../../lib/theme';

export type HydrogenLinkState = 'waiting' | 'approaching' | 'bonded';

interface ReactionStatusPanelProps {
  states: [HydrogenLinkState, HydrogenLinkState, HydrogenLinkState];
  progresses: [number, number, number];
}

const LABELS = ['H₁', 'H₂', 'H₃'] as const;

function describeState(state: HydrogenLinkState, index: number): string {
  if (state === 'bonded') return sq.reactionHBonded(index);
  if (state === 'approaching') return sq.reactionHConnecting(index);
  return sq.reactionHWaiting(index);
}

export function ReactionStatusPanel({ states, progresses }: ReactionStatusPanelProps) {
  return (
    <div className="grid w-full gap-3 px-2 pb-2 sm:grid-cols-1">
      {LABELS.map((label, index) => {
        const state = states[index];
        const progress = progresses[index];
        const isBonded = state === 'bonded';

        return (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            className="rounded-lg border border-maze-border bg-maze-bg px-4 py-3 shadow-sm"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-semibold text-maze-text">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ backgroundColor: theme.hydrogen }}
                >
                  H
                </span>
                {label}
              </span>
              <span
                className={`text-xs font-medium ${
                  isBonded ? 'text-maze-hydrogen' : 'text-maze-text-muted'
                }`}
              >
                {describeState(state, index)}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-maze-surface">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: theme.hydrogen }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.round(progress * 100)}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              />
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-maze-text-muted">
              {sq.reactionHDetail(index, state)}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
