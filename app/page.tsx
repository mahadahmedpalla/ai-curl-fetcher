'use client';

import { useState } from 'react';

export default function Home() {
  const [username, setUsername] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, apiKey }),
      });

      if (response.ok) {
        setStatus({ type: 'success', message: 'API Key saved successfully! You can now use the CLI.' });
      } else {
        const error = await response.json();
        setStatus({ type: 'error', message: error.error || 'Failed to save API Key.' });
      }
    } catch (err) {
      setStatus({ type: 'error', message: 'Network error occurred.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-gradient"></div>
      <div className="container">
        <h1>
          Terminal <span className="text-gradient">AI Buddy</span>
        </h1>
        <p>
          Execute AI queries directly from your terminal using curl. 
          Save your OpenRouter API key here, and fetch responses safely without exposing your key in your bash history.
        </p>

        <div className="glass-card">
          <h2>Configure Your CLI</h2>
          
          {status && (
            <div className={`notification ${status.type}`}>
              {status.message}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                className="form-control"
                placeholder="Choose a unique username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="apiKey">OpenRouter API Key</label>
              <input
                id="apiKey"
                type="password"
                className="form-control"
                placeholder="sk-or-v1-..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Saving...' : 'Save Configuration'}
            </button>
          </form>
        </div>

        {status?.type === 'success' && username && (
          <div className="code-block">
            curl -d "write bubble sort code for python" https://your-domain.vercel.app/api/ask/{username}
          </div>
        )}
      </div>
    </>
  );
}
