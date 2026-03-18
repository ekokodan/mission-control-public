/**
 * OrbButton.tsx
 *
 * Floating trigger button for Mission Control's Classroom Orb.
 * Styled to match the MC theme: #E8440A accent, dark surface, DM Sans / JetBrains Mono.
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export interface OrbButtonProps {
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

function OrbButton({ onClick, disabled = false, className = '' }: OrbButtonProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {/* Tooltip */}
      <AnimatePresence>
        {hovered && !disabled && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className={[
              'absolute -top-10 left-1/2 -translate-x-1/2',
              'whitespace-nowrap px-3 py-1 rounded-full text-xs font-learn-body',
              'bg-[#111111]/95 text-white/80 border border-white/[0.08]',
              'backdrop-blur-sm pointer-events-none shadow-lg',
            ].join(' ')}
          >
            ✦ Ask AI Tutor
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hover pulse ring */}
      <AnimatePresence>
        {hovered && !disabled && (
          <motion.span
            key="pulse"
            initial={{ opacity: 0.5, scale: 1 }}
            animate={{ opacity: 0, scale: 1.7 }}
            exit={{}}
            transition={{ duration: 0.7, ease: 'easeOut', repeat: Infinity }}
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{ background: 'rgba(232, 68, 10, 0.3)' }}
          />
        )}
      </AnimatePresence>

      {/* Main button */}
      <motion.button
        type="button"
        onClick={onClick}
        disabled={disabled}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        whileHover={{ scale: disabled ? 1 : 1.08 }}
        whileTap={{ scale: disabled ? 1 : 0.93 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        aria-label="Ask AI Tutor"
        className={[
          'relative w-12 h-12 rounded-full overflow-hidden',
          'border border-white/[0.08]',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8440A]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent',
          disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
        ].join(' ')}
        style={{
          background: 'radial-gradient(circle at 35% 35%, #E8440A 0%, #c73a08 55%, #8a2906 100%)',
          boxShadow: hovered && !disabled
            ? '0 0 24px rgba(232,68,10,0.6), 0 0 48px rgba(232,68,10,0.2)'
            : '0 0 16px rgba(232,68,10,0.35)',
        }}
      >
        <Sparkles className="w-5 h-5 text-white/90 mx-auto" />

        {/* Shimmer sweep */}
        <motion.span
          className="absolute inset-0 rounded-full pointer-events-none"
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 2.4, ease: 'linear', repeat: Infinity, repeatDelay: 1.2 }}
          style={{
            background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.25) 50%, transparent 60%)',
          }}
        />
      </motion.button>
    </div>
  );
}

export default OrbButton;
