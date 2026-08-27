import React from 'react';
import { Status, STATUS_LABELS, STATUS_COLORS } from '../../config/contract';
import { AlertTriangle } from 'lucide-react';

interface StatusBadgeProps {
  status: Status;
  disputed?: boolean;
  label?: string;
}

/** Status chip — color is reserved for state, neutral elsewhere. */
export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, disputed, label }) => {
  const tone = STATUS_COLORS[status] || STATUS_COLORS[Status.CREATED];
  return (
    <span
      className="badge"
      style={{ backgroundColor: tone.bg, color: tone.text, borderColor: tone.border }}
      role="status"
    >
      {disputed && <AlertTriangle size={12} aria-hidden="true" />}
      <span className="badge__dot" style={{ backgroundColor: tone.dot }} aria-hidden="true" />
      <span>{label || STATUS_LABELS[status]}</span>
    </span>
  );
};
