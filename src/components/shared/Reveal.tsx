import React, { useEffect, useRef } from 'react';

interface RevealProps {
  /** Extra classes merged onto the wrapper (e.g. a card or grid class). */
  className?: string;
  /** Stagger delay in ms before the reveal transition starts. */
  delay?: number;
  children?: React.ReactNode;
}

/**
 * Fades and slides content in the first time it scrolls into view.
 * Degrades to fully visible when the API is missing; prefers-reduced-motion
 * disables the animation purely via CSS.
 */
export const Reveal: React.FC<RevealProps> = ({ className = '', delay = 0, children }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('tl-reveal--in');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add('tl-reveal--in');
            io.disconnect();
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`tl-reveal ${className}`.trim()}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
};
