import React from 'react';
import { motion, type Variants } from 'framer-motion';

interface StaggerContainerProps {
  children: React.ReactNode;
  className?: string;
  /** Delay before the first child starts animating */
  delay?: number;
  /** Delay between each child */
  stagger?: number;
  /** Direction to stagger from */
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
}

const getVariants = (direction: string): Variants => {
  const offsets: Record<string, { x: number; y: number }> = {
    up: { x: 0, y: 30 },
    down: { x: 0, y: -30 },
    left: { x: -30, y: 0 },
    right: { x: 30, y: 0 },
    none: { x: 0, y: 0 },
  };
  const offset = offsets[direction] || offsets.up;

  return {
    hidden: { opacity: 0, ...offset },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
    },
  };
};

/**
 * Wraps a list of children and staggers their entrance animation.
 * Each child must be a direct motion child or wrapped in motion.div.
 */
export const StaggerContainer: React.FC<StaggerContainerProps> = ({
  children,
  className = '',
  delay = 0,
  stagger = 0.1,
  direction = 'up',
}) => {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            delayChildren: delay,
            staggerChildren: stagger,
          },
        },
      }}
    >
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child;
        // Only wrap if not already a motion element
        if (child.type && typeof child.type === 'object' && 'displayName' in child.type) {
          return child;
        }
        return (
          <motion.div variants={getVariants(direction)}>
            {child}
          </motion.div>
        );
      })}
    </motion.div>
  );
};

/**
 * Simple stagger item — wraps a single child with entrance animation.
 * Use inside StaggerContainer.
 */
export const StaggerItem: React.FC<{
  children: React.ReactNode;
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
}> = ({ children, className = '', direction = 'up' }) => {
  return (
    <motion.div
      className={className}
      variants={getVariants(direction)}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};
