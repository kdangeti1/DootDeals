import React, { useState } from 'react';

export default function ApiKeyModal({ apiKey, onSaveKey, isProxyActive, onClose, isOpen }) {
  const [keyInput, setKeyInput] = useState(apiKey || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveKey(keyInput.trim());
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-container" 
        style={{ maxWidth: '450px' }} 
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close-btn" onClick={onClose} aria-label="Close settings">
          ✕
        </button>
        <div className="settings-modal">
          <h3 className="modal-title">API Configuration</h3>
          <p className="modal-subtitle">
            Configure how the Woot Deal Portal connects to the developer API.
          </p>

          <form onSubmit={handleSubmit} className="form-group" style={{ gap: '18px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="apiKeyInput">
                Woot! Developer API Key
              </label>
              <input
                id="apiKeyInput"
                type="text"
                className="form-input"
                placeholder="Enter your x-api-key..."
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                disabled={isProxyActive}
              />
              {isProxyActive ? (
                <p className="helper-text" style={{ color: 'var(--woot-green)', fontWeight: '500' }}>
                  ✓ Connected securely via local environment variable (.env)
                </p>
              ) : (
                <p className="helper-text">
                  Your key is saved locally in your browser's <code>localStorage</code> and never shared.
                </p>
              )}
            </div>

            <div className="connection-info" style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              <strong>API key is required:</strong> If you don't have a key, you can register for one at the{' '}
              <a 
                href="https://developer.woot.com/#developer-portal" 
                target="_blank" 
                rel="noopener noreferrer" 
                style={{ color: 'var(--woot-green)', fontWeight: '600', textDecoration: 'none' }}
              >
                Woot Developer Portal
              </a>.
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button 
                type="button" 
                className="nav-item" 
                style={{ padding: '10px 20px', cursor: 'pointer' }} 
                onClick={onClose}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn-primary" 
                disabled={isProxyActive && !keyInput}
                style={isProxyActive ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
              >
                Save Connection
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
