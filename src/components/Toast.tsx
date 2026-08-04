import React from 'react';
import { useWeb3 } from '../context/Web3Context';
import { CheckCircle2, AlertTriangle, XCircle, Info, X, ExternalLink } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useWeb3();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => {
        const getIcon = () => {
          switch (toast.type) {
            case 'success':
              return <CheckCircle2 className="toast-icon success" size={20} />;
            case 'error':
              return <XCircle className="toast-icon error" size={20} />;
            case 'warning':
              return <AlertTriangle className="toast-icon warning" size={20} />;
            case 'info':
            default:
              return <Info className="toast-icon info" size={20} />;
          }
        };

        return (
          <div key={toast.id} className={`toast-card toast-${toast.type}`}>
            <div className="toast-header">
              <div className="toast-title-wrapper">
                {getIcon()}
                <span className="toast-title">{toast.title}</span>
              </div>
              <button className="toast-close" onClick={() => removeToast(toast.id)}>
                <X size={16} />
              </button>
            </div>

            {toast.description && <p className="toast-desc">{toast.description}</p>}

            {toast.txHash && (
              <a
                href={`https://sepolia.etherscan.io/tx/${toast.txHash}`}
                target="_blank"
                rel="noreferrer"
                className="toast-tx-link"
              >
                View on Etherscan <ExternalLink size={12} />
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
};
