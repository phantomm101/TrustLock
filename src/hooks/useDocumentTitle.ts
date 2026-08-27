import { useEffect } from 'react';

const DEFAULT_TITLE = 'TrustLock — Escrow secured by code';

/**
 * Sets the browser tab title while the component is mounted and restores the
 * site default on unmount. Passing `undefined` leaves the title untouched.
 */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    if (!title) return;
    document.title = title;
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title]);
}
