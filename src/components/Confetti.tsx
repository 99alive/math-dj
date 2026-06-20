import { motion } from 'framer-motion';
import { useMemo } from 'react';

const COLORS = ['#FF3D8A', '#3DEFFF', '#FFB23D', '#A78BFA', '#4ADE80', '#FFF8F0'];

export default function Confetti({ pieces = 80 }: { pieces?: number }) {
  const items = useMemo(
    () =>
      Array.from({ length: pieces }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2,
        duration: 3 + Math.random() * 2.5,
        size: 6 + Math.random() * 8,
        color: COLORS[i % COLORS.length],
        rotateStart: Math.random() * 360,
        drift: (Math.random() - 0.5) * 200,
      })),
    [pieces]
  );

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {items.map((p) => (
        <motion.span
          key={p.id}
          className="absolute top-[-5%] block"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.4,
            background: p.color,
            borderRadius: 2,
          }}
          initial={{ y: 0, opacity: 0, rotate: p.rotateStart }}
          animate={{ y: '110vh', opacity: [0, 1, 1, 0], rotate: p.rotateStart + 540, x: p.drift }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}
