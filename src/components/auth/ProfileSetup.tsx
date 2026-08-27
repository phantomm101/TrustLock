import React, { useState } from 'react';
import { useWeb3 } from '../../context/Web3Context';
import { isValidUsername } from '../../utils/crypto';
import { Button } from '../shared/Button';
import { Info } from 'lucide-react';

export const ProfileSetup: React.FC = () => {
  const { completeProfile } = useWeb3();
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = username.trim();
    if (!isValidUsername(value)) {
      setError('Usernames are 3–20 characters: letters, numbers, or underscores.');
      return;
    }
    setError('');
    setSaving(true);
    await completeProfile(value);
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="conn-step__body">
      <div className="field">
        <label className="field__label" htmlFor="username">
          Choose a username
        </label>
        <div className="input-group">
          <span style={{ position: 'absolute', left: 12, color: 'var(--text-muted)', fontSize: 14 }} aria-hidden="true">
            @
          </span>
          <input
            id="username"
            className="field__input"
            style={{ paddingLeft: 30 }}
            placeholder="satoshi"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            maxLength={20}
            autoComplete="off"
            aria-describedby="username-hint username-error"
          />
        </div>
        {error ? (
          <span className="field__error" id="username-error" role="alert">
            {error}
          </span>
        ) : (
          <span className="field__hint" id="username-hint">
            Your wallet address is your identity — this name is just a display label.
          </span>
        )}
      </div>

      <Button type="submit" loading={saving} block style={{ marginTop: 16 }}>
        Continue to dashboard
      </Button>

      <div className="signature-note">
        <Info size={15} aria-hidden="true" />
        <span>
          Your username is stored locally for now. In production it would live in a profile registry tied to your
          wallet — never to a password.
        </span>
      </div>
    </form>
  );
};
