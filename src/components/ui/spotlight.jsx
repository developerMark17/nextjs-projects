'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export function Spotlight({ className, fill = '#ffffff' }) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0.45, scale: 0.92 }}
      animate={{ opacity: [0.4, 0.62, 0.4], scale: [0.96, 1.05, 0.96] }}
      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      className={cn('pointer-events-none absolute', className)}
    >
      <svg width="720" height="720" viewBox="0 0 720 720" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g filter="url(#spotlight-filter)">
          <ellipse cx="360" cy="320" rx="220" ry="170" fill={fill} fillOpacity="0.22" />
        </g>
        <defs>
          <filter id="spotlight-filter" x="0" y="0" width="720" height="720" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
            <feGaussianBlur stdDeviation="90" result="effect1_foregroundBlur" />
          </filter>
        </defs>
      </svg>
    </motion.div>
  );
}
