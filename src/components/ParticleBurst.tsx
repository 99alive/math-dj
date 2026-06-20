import { motion, AnimatePresence } from 'framer-motion';

interface ParticleBurstProps {
  active: boolean;
  colors?: string[];
  count?: number;
}

export default function ParticleBurst({ active, colors = ['#FF3D8A', '#3DEFFF', '#FFB23D', '#A78BFA'], count = 24 }: ParticleBurstProps) {
  return (
    <AnimatePresence>
      {active && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          {Array.from({ length: count }).map((_, i) => {
            const angle = (i / count) * Math.PI * 2;
            const dist = 90 + Math.random() * 90;
            const x = Math.cos(angle) * dist;
            const y = Math.sin(angle) * dist;
            const color = colors[i % colors.length];
            const size = 6 + Math.random() * 6;
            return (
              <motion.span
                key={i}
                className="absolute rounded-sm"
                style={{ width: size, height: size, background: color }}
                initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
                animate={{ x, y, opacity: 0, rotate: 270, scale: 0.4 }}
                transition={{ duration: 0.8 + Math.random() * 0.4, ease: 'easeOut' }}
              />
            );
          })}
        </div>
      )}
    </AnimatePresence>
  );
}
