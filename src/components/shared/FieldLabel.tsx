import React from 'react';

interface FieldLabelProps {
  children: React.ReactNode;
  htmlFor?: string;
  className?: string;
}

export const FieldLabel: React.FC<FieldLabelProps> = ({
  children,
  htmlFor,
  className = '',
}) => (
  <label
    htmlFor={htmlFor}
    className={`block text-xs font-semibold uppercase tracking-wider mb-2 text-zinc-300 ${className}`}
  >
    {children}
  </label>
);
