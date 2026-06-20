import { motion, AnimatePresence } from 'framer-motion';
import { STEM_META, type StemId } from '../types';

export default function UnlockReveal({ stem }: { stem: StemId | null }) {
  const meta = stem ? STEM_META[stem] : null;
  return (
    <AnimatePresence>
      {stem && meta && (
        <motion.div
          className="fixed inset-0 z-40 flex items-center justify-center bg-midnight-950/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative rounded-3xl px-10 py-10 text-center"
            style={{ background: `linear-gradient(160deg, ${meta.color}33, #1A1230)`, boxShadow: `0 0 60px ${meta.color}66` }}
            initial={{ scale: 0.5, rotate: -8, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 14 }}
          >
            <motion.div
              className="text-7xl mb-4"
              animate={{ rotate: [0, -10, 10, -6, 6, 0], scale: [1, 1.15, 1] }}
              transition={{ duration: 0.8 }}
            >
              {meta.emoji}
            </motion.div>
            <p className="font-display text-amber-300 font-bold uppercase tracking-wide text-sm mb-1">New Stem Unlocked!</p>
            <h3 className="font-display font-extrabold text-3xl text-cream">{meta.label}</h3>
            <p className="text-cream/50 font-body text-sm mt-2">It just dropped into the mix \u2014 listen!</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
