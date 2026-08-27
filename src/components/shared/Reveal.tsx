import React from 'react';
import { motion, type Variants } from 'framer-motion';

interface RevealProps {
  /** Extra classes merged onto the wrapper. */
  className?: string;
  /** Stagger delay in ms before the reveal transition starts. */
  delay?: number;
  children?: React.ReactNode;
  /** Custom variant key. */
  variant?: 'fadeUp' | 'fadeIn' | 'fadeLeft' | 'scaleIn';
  /** Inline styles to pass through */
  style?: React.CSSProperties;
}

const variants: Record<string, Variants> = {
  fadeUp: {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0 },
  },
  fadeIn: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  },
  fadeLeft: {
    hidden: { opacity: 0, x: -30 },
    visible: { opacity: 1, x: 0 },
  },
  scaleIn: {
    hidden: { opacity: 0, scale: 0.92 },
    visible: { opacity: 1, scale: 1 },
  },
};

/**
 * Scrolls into view with a smooth fade+slide animation.
 * Uses framer-motion's InView for reliable, performant triggering.
 */
export const Reveal: React.FC<RevealProps> = ({
  className = '',
  delay = 0,
  children,
  variant = 'fadeUp',
  style,
}) => {
  return (
    <motion.div
      className={className}
      style={style}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-48px' }}
      variants={variants[variant]}
      transition={{
        duration: 0.6,
        delay: delay / 1000,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
};
