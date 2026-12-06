import React, { useState } from 'react';
import './LoginForm.css';

// Add a small helper to check authentication status via sessionStorage
export function isAuthenticated(): boolean {
  return sessionStorage.getItem('auth') === '1';
}

// Export a small logout helper
export function logout() {
  sessionStorage.removeItem('auth');
  sessionStorage.removeItem('accessToken'); // renamed
  sessionStorage.removeItem('refreshToken'); // renamed
}

// RequireAuth: shows LoginForm until authenticated, then renders children
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const [version, setVersion] = useState(0);
  // Re-render on successful login
  if (!isAuthenticated()) {
    return <LoginForm onSuccess={() => setVersion((v) => v + 1)} />;
  }
  return <>{children}</>;
}

type Props = {
  onSuccess?: () => void;
};

export default function LoginForm({ onSuccess }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!username || !password) {
      setError('Please enter username and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`https://192.168.1.100:8081/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          username: username.trim(),
          password, // do not log or store
        }),
      });
	  console.log('Login response status:', res.status);
      if (!res.ok) {
		res.statusText
        const msg = res.status === 401 ? 'Invalid credentials. ' + res.statusText : 'Login failed. ' + res.statusText;
        throw new Error(msg);
      }

      // Parse JSON to get tokens (expecting { accessToken, refreshToken, ... })
      const data = await res.json().catch(() => ({} as any));
      if (data?.accessToken) {
        sessionStorage.setItem('accessToken', data.accessToken);
      }
      if (data?.refreshToken) {
        sessionStorage.setItem('refreshToken', data.refreshToken);
      }

      sessionStorage.setItem('auth', '1');
      setPassword('');
      onSuccess?.();
    } catch (err: any) {
      setError(err.message || 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-center">
      <form onSubmit={handleSubmit} className="login-form" autoComplete="off">
        <div className="field">
          <label htmlFor="login-username">Username</label>
          <input
            id="login-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Login'}
        </button>
        {error && <p className="status" role="alert">{error}</p>}
      </form>
    </div>
  );
}