import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export type LeoState = 'sleeping' | 'waking' | 'idle' | 'headphones' | 'happy' | 'sad' | 'dancing';

interface DjLeoProps {
  state: LeoState;
  size?: number;
  className?: string;
}

/**
 * DJ Leo - the Math DJ mascot. Built as layered SVG groups so each
 * part (ears, eyes, headphones, mouth) can animate independently
 * depending on state, rather than swapping flat images.
 */
export default function DjLeo({ state, size = 220, className = '' }: DjLeoProps) {
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    if (state === 'sleeping') return;
    const id = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 140);
    }, 3200 + Math.random() * 1800);
    return () => clearInterval(id);
  }, [state]);

  const eyesClosed = state === 'sleeping' || blink;
  const wearingHeadphones = state === 'headphones' || state === 'happy' || state === 'dancing' || state === 'idle';
  const isDancing = state === 'dancing';
  const isSad = state === 'sad';
  const isHappy = state === 'happy';

  return (
    <motion.svg
      viewBox="0 0 320 320"
      width={size}
      height={size}
      className={className}
      initial={false}
      animate={
        isDancing
          ? { rotate: [-6, 6, -6], y: [0, -10, 0] }
          : state === 'waking'
          ? { rotate: [0, -3, 3, 0] }
          : { rotate: 0, y: 0 }
      }
      transition={
        isDancing
          ? { duration: 0.6, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.5 }
      }
    >
      {/* Mane glow */}
      <motion.circle
        cx="160" cy="170" r="118"
        fill="#C97A1F"
        animate={isDancing ? { r: [118, 124, 118] } : {}}
        transition={{ duration: 0.6, repeat: Infinity }}
      />
      {/* Mane tufts */}
      {Array.from({ length: 14 }).map((_, i) => {
        const angle = (i / 14) * Math.PI * 2;
        const cx = 160 + Math.cos(angle) * 108;
        const cy = 170 + Math.sin(angle) * 108;
        return (
          <motion.circle
            key={i}
            cx={cx}
            cy={cy}
            r={20}
            fill="#C97A1F"
            animate={isDancing ? { r: [20, 24, 20] } : { r: 20 }}
            transition={{ duration: 0.5, repeat: isDancing ? Infinity : 0, delay: i * 0.03 }}
          />
        );
      })}

      {/* Face */}
      <circle cx="160" cy="168" r="92" fill="#F4A93B" />

      {/* Ears */}
      <motion.g
        animate={state === 'waking' ? { rotate: [0, -10, 10, 0] } : {}}
        transition={{ duration: 0.8 }}
        style={{ originX: '105px', originY: '95px' }}
      >
        <circle cx="100" cy="95" r="26" fill="#F4A93B" />
        <circle cx="100" cy="95" r="13" fill="#7A4A12" />
      </motion.g>
      <motion.g
        animate={state === 'waking' ? { rotate: [0, 10, -10, 0] } : {}}
        transition={{ duration: 0.8 }}
        style={{ originX: '220px', originY: '95px' }}
      >
        <circle cx="220" cy="95" r="26" fill="#F4A93B" />
        <circle cx="220" cy="95" r="13" fill="#7A4A12" />
      </motion.g>

      {/* Snout */}
      <ellipse cx="160" cy="200" rx="46" ry="34" fill="#FFE3B0" />

      {/* Eyes */}
      <g>
        {eyesClosed ? (
          <>
            <path d="M122 150 Q134 158 146 150" stroke="#3A2410" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M174 150 Q186 158 198 150" stroke="#3A2410" strokeWidth="5" fill="none" strokeLinecap="round" />
          </>
        ) : isSad ? (
          <>
            <ellipse cx="134" cy="152" rx="9" ry="11" fill="#3A2410" />
            <ellipse cx="186" cy="152" rx="9" ry="11" fill="#3A2410" />
            <path d="M118 138 Q134 130 146 140" stroke="#3A2410" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M174 140 Q186 130 202 138" stroke="#3A2410" strokeWidth="4" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="134" cy="150" rx="10" ry="12" fill="#3A2410" />
            <ellipse cx="186" cy="150" rx="10" ry="12" fill="#3A2410" />
            <circle cx="131" cy="146" r="3" fill="#FFF8F0" />
            <circle cx="183" cy="146" r="3" fill="#FFF8F0" />
          </>
        )}
      </g>

      {/* Nose + mouth */}
      <ellipse cx="160" cy="192" rx="11" ry="8" fill="#3A2410" />
      {isHappy ? (
        <path d="M132 210 Q160 236 188 210" stroke="#3A2410" strokeWidth="5" fill="none" strokeLinecap="round" />
      ) : isSad ? (
        <path d="M138 222 Q160 206 182 222" stroke="#3A2410" strokeWidth="5" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M138 208 Q160 222 182 208" stroke="#3A2410" strokeWidth="4" fill="none" strokeLinecap="round" />
      )}

      {/* Whiskers */}
      <g stroke="#7A4A12" strokeWidth="2.5" strokeLinecap="round">
        <path d="M96 196 L60 188" />
        <path d="M96 206 L58 206" />
        <path d="M224 196 L260 188" />
        <path d="M224 206 L262 206" />
      </g>

      {/* Headphones */}
      {wearingHeadphones && (
        <motion.g
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 14 }}
        >
          <path d="M70 130 Q160 18 250 130" stroke="#FF3D8A" strokeWidth="14" fill="none" strokeLinecap="round" />
          <motion.circle
            cx="68" cy="142" r="26" fill="#3DEFFF"
            animate={isDancing ? { scale: [1, 1.12, 1] } : {}}
            transition={{ duration: 0.5, repeat: Infinity }}
          />
          <motion.circle
            cx="252" cy="142" r="26" fill="#3DEFFF"
            animate={isDancing ? { scale: [1, 1.12, 1] } : {}}
            transition={{ duration: 0.5, repeat: Infinity, delay: 0.1 }}
          />
          <circle cx="68" cy="142" r="13" fill="#1A1230" />
          <circle cx="252" cy="142" r="13" fill="#1A1230" />
        </motion.g>
      )}
    </motion.svg>
  );
}
