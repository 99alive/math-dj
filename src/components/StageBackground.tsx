import { motion } from 'framer-motion';

const NOTES = ['♪', '♫', '♬', '♩'];

function FloatingNote({ delay, left, size, note }: { delay: number; left: string; size: number; note: string }) {
  return (
    <motion.span
      className="absolute text-cyan-300/30 select-none"
      style={{ left, fontSize: size, bottom: '-10%' }}
      initial={{ y: 0, opacity: 0 }}
      animate={{ y: '-120vh', opacity: [0, 0.8, 0.8, 0] }}
      transition={{ duration: 14 + delay, repeat: Infinity, delay, ease: 'linear' }}
    >
      {note}
    </motion.span>
  );
}

function EqualizerBar({ delay }: { delay: number }) {
  return (
    <motion.div
      className="w-1.5 rounded-full bg-magenta-500/40"
      animate={{ height: ['20%', '90%', '35%', '70%', '20%'] }}
      transition={{ duration: 1.6 + Math.random(), repeat: Infinity, delay, ease: 'easeInOut' }}
    />
  );
}

export default function StageBackground({ variant = 'default' }: { variant?: 'default' | 'concert' }) {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-stage">
      {/* faint radial spotlight sweep */}
      <motion.div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            'conic-gradient(from 0deg at 50% 20%, transparent 0deg, rgba(255,61,138,0.12) 40deg, transparent 90deg, rgba(61,239,255,0.1) 160deg, transparent 220deg)',
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
      />

      {/* floating notes */}
      {Array.from({ length: 10 }).map((_, i) => (
        <FloatingNote
          key={i}
          delay={i * 1.3}
          left={`${5 + i * 9}%`}
          size={18 + (i % 3) * 10}
          note={NOTES[i % NOTES.length]}
        />
      ))}

      {/* equalizer strip near bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-24 flex items-end justify-center gap-2 px-6 opacity-60">
        {Array.from({ length: 28 }).map((_, i) => (
          <EqualizerBar key={i} delay={i * 0.05} />
        ))}
      </div>

      {variant === 'concert' && (
        <>
          <motion.div
            className="absolute top-0 left-1/4 w-40 h-[60vh] origin-top"
            style={{ background: 'linear-gradient(180deg, rgba(255,61,138,0.35), transparent)' }}
            animate={{ rotate: [-15, 15, -15] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute top-0 right-1/4 w-40 h-[60vh] origin-top"
            style={{ background: 'linear-gradient(180deg, rgba(61,239,255,0.35), transparent)' }}
            animate={{ rotate: [15, -15, 15] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
        </>
      )}
    </div>
  );
}
