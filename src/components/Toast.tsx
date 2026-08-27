import React from 'react';
import { useWeb3 } from '../context/Web3Context';
import { CheckCircle2, AlertTriangle, XCircle, Info, X, ExternalLink } from 'lucide-react';

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useWeb3();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" role="region" aria-label="Notifications">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.type];
        return (
          <div key={toast.id} className={`toast toast--${toast.type}`} role="status">
            <Icon size={18} className="toast__icon" aria-hidden="true" />
            <div className="toast__content">
              <p className="toast__title">{toast.title}</p>
              {toast.description && <p className="toast__desc">{toast.description}</p>}
              {toast.txHash && (
                <a
                  href={`https://sepolia.etherscan.io/tx/${toast.txHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="toast__link"
                >
                  View on Etherscan <ExternalLink size={12} />
                </a>
              )}
            </div>
            <button className="toast__close" onClick={() => removeToast(toast.id)} aria-label="Dismiss notification">
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
