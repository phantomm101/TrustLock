import React from 'react';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

interface BlurTextProps {
  text: string;
  className?: string;
  id?: string;
  delay?: number;
  /** Delay between each character in seconds */
  charDelay?: number;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
}

/**
 * Characters blur in one by one with a subtle scale effect.
 * Extremely performant — uses transform + opacity only.
 */
export const BlurText: React.FC<BlurTextProps> = ({
  text,
  className = '',
  id,
  delay = 0,
  charDelay = 0.025,
  as: Tag = 'span',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const chars = text.split('');

  return (
    <Tag className={className} id={id} ref={ref} aria-label={text}>
      {chars.map((char, i) => (
        <motion.span
          key={`${char}-${i}`}
          style={{ display: 'inline-block', whiteSpace: char === ' ' ? 'pre' : undefined }}
          initial={{ opacity: 0, filter: 'blur(8px)', scale: 0.95 }}
          animate={inView ? { opacity: 1, filter: 'blur(0px)', scale: 1 } : {}}
          transition={{
            delay: delay + i * charDelay,
            duration: 0.4,
            ease: [0.22, 1, 0.36, 1],
          }}
          aria-hidden="true"
        >
          {char}
        </motion.span>
      ))}
    </Tag>
  );
};
