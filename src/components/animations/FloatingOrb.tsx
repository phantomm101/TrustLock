import React from 'react';
import { motion } from 'framer-motion';

interface FloatingOrbProps {
  /** Orb size in pixels */
  size?: number;
  /** Orb color as CSS color string */
  color?: string;
  /** Horizontal position as CSS (e.g. '10%', '50%') */
  left?: string;
  /** Vertical position as CSS */
  top?: string;
  /** Blur amount */
  blur?: number;
  /** Opacity */
  opacity?: number;
  /** Animation duration in seconds */
  duration?: number;
  /** Z-index */
  zIndex?: number;
}

/**
 * Subtle floating orb — a blurred circle that drifts slowly.
 * Used for atmospheric lighting effects in dark sections.
 * Very performant: single element, CSS transform only.
 */
export const FloatingOrb: React.FC<FloatingOrbProps> = ({
  size = 400,
  color = 'rgba(91, 26, 225, 0.15)',
  left = '50%',
  top = '50%',
  blur = 60,
  opacity = 1,
  duration = 20,
  zIndex = 0,
}) => {
  return (
    <motion.div
      aria-hidden="true"
      style={{
        position: 'absolute',
        left,
        top,
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        filter: `blur(${blur}px)`,
        opacity,
        zIndex,
        pointerEvents: 'none',
        transform: 'translate(-50%, -50%)',
      }}
      animate={{
        x: [0, 30, -20, 15, 0],
        y: [0, -25, 15, -10, 0],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: 'linear',
      }}
    />
  );
};
