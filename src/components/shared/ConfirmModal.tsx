import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { AlertTriangle } from 'lucide-react';

/** Describes a confirmation request for an on-chain action. */
export interface ConfirmAction {
  title: string;
  /** Overrides the default "You're about to send an on-chain transaction" subtitle. */
  subtitle?: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  /** Renders the danger treatment + irreversible banner (disputes, resolutions). */
  danger?: boolean;
  /** Overrides the default "This action is final and cannot be undone." banner text. */
  dangerNote?: string;
  run: () => Promise<unknown>;
}

interface ConfirmModalProps {
  open: boolean;
  action: ConfirmAction | null;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Confirmation dialog shown before any on-chain transaction is sent. */
export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  action,
  loading = false,
  onCancel,
  onConfirm,
}) => {
  // Stable identity so Modal's focus/keydown effect doesn't re-run on every render.
  const handleClose = React.useCallback(() => {
    if (!loading) onCancel();
  }, [loading, onCancel]);

  return (
  <Modal
    open={open}
    onClose={handleClose}
    title={action?.title || ''}
    subtitle={action?.subtitle || "You're about to send an on-chain transaction"}
    size="sm"
  >
    {action?.danger && (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'var(--danger-bg)',
          border: '1px solid var(--danger-border)',
          color: 'var(--danger)',
          borderRadius: 10,
          padding: '10px 12px',
          fontSize: 13,
          fontWeight: 600,
          marginBottom: 12,
        }}
      >
        <AlertTriangle size={15} style={{ flex: 'none' }} />
        {action?.dangerNote || 'This action is final and cannot be undone.'}
      </div>
    )}

    {action?.description && (
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.65 }}>{action.description}</p>
    )}

    <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
      <Button variant="secondary" block onClick={onCancel} disabled={loading}>
        Cancel
      </Button>
      <Button variant={action?.danger ? 'danger' : 'primary'} block onClick={onConfirm} loading={loading}>
        {action?.confirmLabel || 'Confirm'}
      </Button>
    </div>
  </Modal>
  );
};
