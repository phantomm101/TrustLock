import React from 'react';
import { getInitials, getAvatarColor } from '../../utils/crypto';

interface AvatarProps {
  seed: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  title?: string;
}

/** Deterministic initials avatar derived from wallet address or username. */
export const Avatar: React.FC<AvatarProps> = ({ seed, name, size = 'md', title }) => {
  const color = getAvatarColor(seed);
  const initials = getInitials(name || seed);
  return (
    <span
      className={`avatar avatar--${size}`}
      style={{ backgroundColor: color }}
      title={title}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
};
