import React, { useEffect, useState } from 'react';

interface ScrollProgressBarProps {
  /**
   * The horizontally scrollable element this bar describes (e.g. a tab row).
   * The bar renders beneath it, showing that more content exists off-screen and
   * where the current scroll position is. It hides itself automatically when
   * the row fits without scrolling.
   */
  targetRef: React.RefObject<HTMLElement | null>;
}

/**
 * Thin progress bar placed under a horizontally scrollable row (dashboard
 * category tabs, the create-page type picker, ...). On mobile these rows hide
 * their native scrollbar, so without the bar there is no hint that more options
 * are available — this restores that affordance. Hidden on desktop via CSS.
 */
export const ScrollProgressBar: React.FC<ScrollProgressBarProps> = ({ targetRef }) => {
  const [progress, setProgress] = useState({ width: 0, left: 0, visible: false });

  useEffect(() => {
    let detach: (() => void) | null = null;
    let retryId = 0;

    const attach = () => {
      const el = targetRef.current;
      if (!el) return false;

      const update = () => {
        const overflow = el.scrollWidth - el.clientWidth;
        if (overflow <= 0) {
          // Nothing to scroll — fade the whole bar out.
          setProgress((p) => (p.visible ? { width: 0, left: 0, visible: false } : p));
          return;
        }
        // Fill width = fraction of the row currently visible;
        // fill position = how far along the remaining content we've scrolled.
        const width = (el.clientWidth / el.scrollWidth) * 100;
        const left = (el.scrollLeft / overflow) * (100 - width);
        setProgress({ width, left, visible: true });
      };

      update();
      // Re-measure once layout/fonts have settled (late-loading webfonts shift widths).
      const raf = requestAnimationFrame(update);

      el.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      // Content can change after mount (label counts, font loads) — keep the bar honest.
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
      ro?.observe(el);

      detach = () => {
        cancelAnimationFrame(raf);
        el.removeEventListener('scroll', update);
        window.removeEventListener('resize', update);
        ro?.disconnect();
      };
      return true;
    };

    // The target may mount a tick after this bar (conditional siblings) — retry
    // once on the next frame instead of silently giving up.
    if (!attach()) retryId = requestAnimationFrame(attach);

    return () => {
      cancelAnimationFrame(retryId);
      detach?.();
    };
  }, [targetRef]);

  return (
    <div className="scroll-progress" aria-hidden="true" style={{ opacity: progress.visible ? 1 : 0 }}>
      <div
        className="scroll-progress__fill"
        style={{ width: `${progress.width}%`, left: `${progress.left}%` }}
      />
    </div>
  );
};
