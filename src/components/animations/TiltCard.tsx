import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  /** Maximum tilt angle in degrees */
  tiltMax?: number;
  /** Show glare/glossy effect */
  glare?: boolean;
  /** Glare color */
  glareColor?: string;
}

/**
 * 3D tilt card that responds to mouse position with a realistic perspective transform.
 * Optional glare/gloss effect sweeps across the surface.
 */
export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  tiltMax = 8,
  glare = true,
  glareColor = 'rgba(142, 166, 255, 0.15)',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);

  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);

  const springConfig = { stiffness: 150, damping: 20, mass: 0.5 };
  const rotateX = useSpring(useTransform(y, [0, 1], [tiltMax, -tiltMax]), springConfig);
  const rotateY = useSpring(useTransform(x, [0, 1], [-tiltMax, tiltMax]), springConfig);

  const glareX = useSpring(useTransform(x, [0, 1], [0, 100]), { stiffness: 150, damping: 20 });
  const glareOpacity = useSpring(hovering ? 0.18 : 0, { stiffness: 200, damping: 25 });

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    x.set(px);
    y.set(py);
  };

  const handleMouseEnter = () => setHovering(true);
  const handleMouseLeave = () => {
    setHovering(false);
    x.set(0.5);
    y.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      className={`tl-tilt-card ${className}`}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
        perspective: 800,
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {glare && (
        <motion.div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: `radial-gradient(circle at ${glareX.get()}% 50%, ${glareColor}, transparent 70%)`,
            opacity: glareOpacity,
            zIndex: 2,
          }}
        />
      )}
    </motion.div>
  );
};
