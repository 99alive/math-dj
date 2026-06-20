import { motion } from 'framer-motion';

interface PremiumProgressProps {
  value: number; // 0-100
  label?: string;
  color?: string;
}

export default function PremiumProgress({ value, label, color = '#FF3D8A' }: PremiumProgressProps) {
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between mb-1.5 font-display text-sm text-cream/80">
          <span>{label}</span>
          <span className="font-mono">{Math.round(value)}%</span>
        </div>
      )}
      <div className="relative h-4 rounded-full bg-midnight-700/80 overflow-hidden ring-1 ring-white/10">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            background: `linear-gradient(90deg, ${color}, #FFB23D)`,
            boxShadow: `0 0 18px ${color}AA`,
          }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ type: 'spring', stiffness: 80, damping: 16 }}
        />
        <motion.div
          className="absolute inset-y-0 left-0 w-8 bg-white/30 blur-sm"
          animate={{ left: ['0%', '100%'] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
        />
      </div>
    </div>
  );
}
