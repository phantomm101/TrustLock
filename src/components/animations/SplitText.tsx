import React from 'react';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

interface SplitTextProps {
  text: string;
  className?: string;
  id?: string;
  delay?: number;
  /** Delay between each word in seconds */
  wordDelay?: number;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
  /** Extra margin for the motion wrapper */
  style?: React.CSSProperties;
}

/**
 * Words slide up and fade in sequentially — more readable than character-by-character
 * for longer sentences. Great for headlines and descriptions.
 */
export const SplitText: React.FC<SplitTextProps> = ({
  text,
  className = '',
  id,
  delay = 0,
  wordDelay = 0.08,
  as: Tag = 'p',
  style,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const words = text.split(' ');

  return (
    <Tag className={className} id={id} ref={ref} style={style} aria-label={text}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} style={{ display: 'inline-block', overflow: 'hidden', marginRight: '0.3em' }}>
          <motion.span
            style={{ display: 'inline-block' }}
            initial={{ y: 40, opacity: 0 }}
            animate={inView ? { y: 0, opacity: 1 } : {}}
            transition={{
              delay: delay + i * wordDelay,
              duration: 0.5,
              ease: [0.22, 1, 0.36, 1],
            }}
            aria-hidden="true"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};
