import React, { useState } from 'react';
import axios from 'axios';
import './App.css';
import ReelApprovalWorkflow from './ReelApproval';

const App = () => {
  const [message, setMessage] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('text');

  const characterLimit = 20000;
  const remainingChars = characterLimit - message.length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!message.trim()) {
      setError('Please enter a message');
      return;
    }

    if (message.length > characterLimit) {
      setError(`Message exceeds ${characterLimit} character limit`);
      return;
    }

    setIsPosting(true);
    setError('');
    setResult(null);

    try {
      const response = await axios.post('http://localhost:5000/api/post', {
        message: message.trim()
      });

      setResult(response.data);
      setMessage(''); // Clear the form on success
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to post message');
      console.error('Posting error:', err);
    } finally {
      setIsPosting(false);
    }
  };

  const handleClear = () => {
    setMessage('');
    setResult(null);
    setError('');
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>Social Media Poster</h1>
          <p>Post your message to all your social media accounts at once</p>
          <div className="tab-navigation">
            <button
              className={`btn tab-btn ${activeTab === 'text' ? 'active' : ''}`}
              onClick={() => setActiveTab('text')}
            >
              📝 Text Posts
            </button>
            <button
              className={`btn tab-btn ${activeTab === 'reel' ? 'active' : ''}`}
              onClick={() => setActiveTab('reel')}
            >
              🎬 Job Reels
            </button>
          </div>
        </header>

        <main className="main-content">
          {activeTab === 'text' && (
            <form onSubmit={handleSubmit} className="post-form">
              <div className="textarea-container">
                <label htmlFor="message" className="textarea-label">
                  Your Message
                </label>
                <textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="What's on your mind? Share your thoughts, job updates, achievements, or anything you'd like to post across all your social media accounts..."
                  className={`message-textarea ${remainingChars < 0 ? 'error' : ''}`}
                  rows={8}
                  disabled={isPosting}
                />
                <div className="character-counter">
                  <span className={remainingChars < 0 ? 'over-limit' : remainingChars < 100 ? 'warning' : ''}>
                    {remainingChars.toLocaleString()} characters remaining
                  </span>
                </div>
              </div>

              {error && (
                <div className="error-message">
                  <strong>Error:</strong> {error}
                </div>
              )}

              <div className="form-actions">
                <button
                  type="button"
                  onClick={handleClear}
                  className="btn btn-secondary"
                  disabled={isPosting || !message}
                >
                  Clear
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isPosting || !message.trim() || remainingChars < 0}
                >
                  {isPosting ? (
                    <>
                      <span className="spinner"></span>
                      Posting...
                    </>
                  ) : (
                    'Post to All Platforms'
                  )}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'reel' && (
            <ReelApprovalWorkflow />
          )}

          {result && (
            <div className="result-container">
              <div className={`result-card ${result.success ? 'success' : 'partial-success'}`}>
                <div className="result-header">
                  <h3>
                    {result.success ? '✅ Posted Successfully!' : '⚠️ Partial Success'}
                  </h3>
                  <p>{result.message}</p>
                  <small>Posted at: {new Date(result.posted_at).toLocaleString()}</small>
                </div>

                <div className="platform-results">
                  <h4>Platform Status:</h4>
                  <div className="platforms-grid">
                    {Object.entries(result.results).map(([platform, status]) => (
                      <div key={platform} className={`platform-status ${status.success ? 'success' : 'failed'}`}>
                        <div className="platform-name">
                          {platform.charAt(0).toUpperCase() + platform.slice(1)}
                        </div>
                        <div className="platform-result">
                          {status.success ? '✅ Success' : `❌ ${status.error}`}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="info-section">
            <h3>Supported Platforms</h3>
            <div className="platforms-info">
              <div className="platform-info">
                <strong>🐦 Twitter:</strong> Messages will be truncated to 280 characters if needed
              </div>
              <div className="platform-info">
                <strong>💼 LinkedIn:</strong> Full message posted (up to 3,000 characters)
              </div>
              <div className="platform-info">
                <strong>📘 Facebook:</strong> Full message posted (up to 63,206 characters)
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;