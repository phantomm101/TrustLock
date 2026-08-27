import { useState } from 'react';
import type { ConfirmAction } from './ConfirmModal';

/**
 * Manages a confirmation modal for an on-chain action.
 * `confirm(...)` opens the dialog; `handleConfirm` runs the action once the
 * user approves and closes the dialog when it settles.
 */
export function useConfirm() {
  const [action, setAction] = useState<ConfirmAction | null>(null);
  const [confirming, setConfirming] = useState(false);

  const confirm = (a: ConfirmAction) => setAction(a);
  const cancel = () => setAction(null);

  const handleConfirm = async () => {
    if (!action) return;
    setConfirming(true);
    try {
      await action.run();
    } finally {
      setConfirming(false);
      setAction(null);
    }
  };

  return { action, confirming, confirm, cancel, handleConfirm };
}
