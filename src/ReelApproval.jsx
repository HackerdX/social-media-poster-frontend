import React, { useState } from 'react';
import axios from 'axios';
import './ReelApproval.css';

const ReelApprovalWorkflow = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [jobUpdate, setJobUpdate] = useState('');
  const [platforms, setPlatforms] = useState(['instagram', 'youtube']);
  const [style, setStyle] = useState('professional');
  const [uploadedVideo, setUploadedVideo] = useState(null);
  const [draftId, setDraftId] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [customChanges, setCustomChanges] = useState({});

  // Step 1: Generate Preview
  const generatePreview = async () => {
    if (!jobUpdate.trim()) {
      alert('Please enter job update content');
      return;
    }

    setIsGenerating(true);
    try {
      const formData = new FormData();
      formData.append('jobUpdate', jobUpdate);
      formData.append('platforms', platforms.join(','));
      formData.append('style', style);
      
      if (uploadedVideo) {
        formData.append('video', uploadedVideo);
      }

      const response = await axios.post('/api/generate-reel-preview', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setDraftId(response.data.draftId);
      setPreview(response.data.preview);
      setCurrentStep(2);
    } catch (error) {
      console.error('Error generating preview:', error);
      alert('Failed to generate preview. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Step 2: Save Edits
  const saveEdits = async () => {
    if (!draftId) return;

    try {
      const response = await axios.put(`/api/edit-reel-draft/${draftId}`, customChanges);
      setPreview(response.data.updatedPreview);
      setEditMode(false);
      alert('Changes saved successfully!');
    } catch (error) {
      console.error('Error saving edits:', error);
      alert('Failed to save changes. Please try again.');
    }
  };

  // Step 3: Approve and Post
  const approveAndPost = async (isScheduled = false, scheduledTime = null) => {
    if (!draftId) return;

    setIsPosting(true);
    try {
      const response = await axios.post(`/api/approve-and-post-reel/${draftId}`, {
        finalApproval: true,
        ...(isScheduled && { scheduledTime })
      });

      if (isScheduled) {
        alert(`Reel scheduled for ${new Date(scheduledTime).toLocaleString()}`);
      } else {
        setCurrentStep(3);
        alert(`Posted to ${response.data.summary.successCount}/${response.data.summary.totalPlatforms} platforms!`);
      }
    } catch (error) {
      console.error('Error posting reel:', error);
      alert('Failed to post reel. Please try again.');
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="reel-approval-workflow">
      <div className="workflow-header">
        <h1>🎬 Job Reel Creator</h1>
        <div className="progress-bar">
          <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>1. Create</div>
          <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>2. Review</div>
          <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>3. Post</div>
        </div>
      </div>

      {/* Step 1: Create Reel */}
      {currentStep === 1 && (
        <div className="step-content">
          <h2>Create Your Job Update Reel</h2>
          
          <div className="input-section">
            <label>Job Update Content *</label>
            <textarea
              value={jobUpdate}
              onChange={(e) => setJobUpdate(e.target.value)}
              placeholder="Enter your job update details (e.g., Software Engineer at Google - Remote, $150k, React/Node.js required)"
              rows={4}
              maxLength={2000}
            />
            <div className="char-counter">{jobUpdate.length}/2000 characters</div>
          </div>

          <div className="input-section">
            <label>Upload Video (Optional)</label>
            <input
              type="file"
              accept="video/*"
              onChange={(e) => setUploadedVideo(e.target.files[0])}
            />
            <small>Leave empty to auto-generate AI-powered reel</small>
          </div>

          <div className="input-section">
            <label>Platforms to Post</label>
            <div className="platform-checkboxes">
              {[
                { id: 'instagram', name: 'Instagram Reels', icon: '📸' },
                { id: 'youtube', name: 'YouTube Shorts', icon: '📺' },
                { id: 'facebook', name: 'Facebook Video', icon: '📘' },
                { id: 'telegram', name: 'Telegram Channel', icon: '💬' }
              ].map(platform => (
                <label key={platform.id} className="platform-checkbox">
                  <input
                    type="checkbox"
                    checked={platforms.includes(platform.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setPlatforms([...platforms, platform.id]);
                      } else {
                        setPlatforms(platforms.filter(p => p !== platform.id));
                      }
                    }}
                  />
                  <span>{platform.icon} {platform.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="input-section">
            <label>Reel Style</label>
            <select value={style} onChange={(e) => setStyle(e.target.value)}>
              <option value="professional">Professional</option>
              <option value="modern">Modern</option>
              <option value="creative">Creative</option>
              <option value="minimal">Minimal</option>
            </select>
          </div>

          <button 
            className="btn btn-primary"
            onClick={generatePreview}
            disabled={isGenerating || !jobUpdate.trim()}
          >
            {isGenerating ? '🎬 Generating Preview...' : '🎬 Generate Preview'}
          </button>
        </div>
      )}

      {/* Step 2: Review and Edit */}
      {currentStep === 2 && preview && (
        <div className="step-content">
          <h2>Review Your Reel</h2>
          
          <div className="preview-section">
            <div className="video-preview">
              <img src={preview.thumbnailUrl} alt="Reel Thumbnail" className="thumbnail" />
              <div className="video-info">
                <h3>{preview.content.title}</h3>
                <p><strong>Hook:</strong> {preview.content.hook}</p>
                <p><strong>Duration:</strong> {preview.duration} seconds</p>
                <p><strong>Style:</strong> {preview.style}</p>
              </div>
            </div>

            <div className="content-preview">
              <h4>Generated Content:</h4>
              <div className="content-item">
                <strong>Original Job Update:</strong> {preview.originalText}
              </div>

              <div className="content-item">
                <strong>Title:</strong> {preview.content.title}
              </div>
              <div className="content-item">
                <strong>Hook:</strong> {preview.content.hook}
              </div>
              <div className="content-item">
                <strong>Key Points:</strong>
                <ul>
                  {preview.content.points?.map((point, index) => (
                    <li key={index}>{point}</li>
                  ))}
                </ul>
              </div>
              <div className="content-item">
                <strong>Call-to-Action:</strong> {preview.content.cta}
              </div>
              <div className="content-item">
                <strong>Hashtags:</strong> {preview.content.hashtags}
              </div>
            </div>
          </div>

          {/* Platform Previews */}
          <div className="platform-previews">
            <h4>How it will appear on each platform:</h4>
            {platforms.map(platform => (
              <div key={platform} className="platform-preview">
                <h5>{platform.charAt(0).toUpperCase() + platform.slice(1)}</h5>
                <div className="preview-content">
                  <p><strong>Caption:</strong> {preview.content.title}</p>
                  <p><strong>Hashtags:</strong> {preview.content.hashtags}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Edit Mode */}
          {editMode && (
            <div className="edit-section">
              <h4>Edit Content:</h4>
              <div className="edit-inputs">
                <input
                  type="text"
                  placeholder="Title"
                  value={customChanges.title || preview.content.title}
                  onChange={(e) => setCustomChanges({...customChanges, title: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Hook"
                  value={customChanges.hook || preview.content.hook}
                  onChange={(e) => setCustomChanges({...customChanges, hook: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Call-to-Action"
                  value={customChanges.cta || preview.content.cta}
                  onChange={(e) => setCustomChanges({...customChanges, cta: e.target.value})}
                />
                <textarea
                  placeholder="Hashtags"
                  value={customChanges.hashtags || preview.content.hashtags}
                  onChange={(e) => setCustomChanges({...customChanges, hashtags: e.target.value})}
                  rows={3}
                />
              </div>
              <div className="edit-actions">
                <button className="btn btn-secondary" onClick={() => setEditMode(false)}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={saveEdits}>
                  Save Changes
                </button>
              </div>
            </div>
          )}

          <div className="review-actions">
            <button className="btn btn-secondary" onClick={() => setEditMode(!editMode)}>
              ✏️ Edit Content
            </button>
            <button className="btn btn-secondary" onClick={() => setCurrentStep(1)}>
              ← Back to Create
            </button>
            <button 
              className="btn btn-success"
              onClick={() => approveAndPost(false)}
              disabled={isPosting}
            >
              {isPosting ? '📤 Posting...' : '✅ Approve & Post Now'}
            </button>
            <button 
              className="btn btn-outline"
              onClick={() => {
                const scheduledTime = prompt('Enter scheduled time (YYYY-MM-DD HH:MM):');
                if (scheduledTime) {
                  approveAndPost(true, new Date(scheduledTime));
                }
              }}
            >
              ⏰ Schedule for Later
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Success */}
      {currentStep === 3 && (
        <div className="step-content success-step">
          <h2>🎉 Reel Posted Successfully!</h2>
          <p>Your job update reel has been posted to the selected platforms.</p>
          <button className="btn btn-primary" onClick={() => {
            setCurrentStep(1);
            setJobUpdate('');
            setPreview(null);
            setDraftId(null);
            setUploadedVideo(null);
            setCustomChanges({});
          }}>
            Create Another Reel
          </button>
        </div>
      )}
    </div>
  );
};

export default ReelApprovalWorkflow;