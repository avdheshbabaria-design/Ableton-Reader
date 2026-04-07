import './Controls.css';

function Controls({ isRecording, hasExport, error, onStart, onStop, onDownload }) {
  return (
    <div className="controls-container">
      {/* Recording Button */}
      {!isRecording && !hasExport && (
        <button 
          className="record-button"
          onMouseDown={onStart}
          onTouchStart={onStart}
        >
          <div className="mic-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="23"/>
              <line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
          </div>
          <span>Hold to Speak</span>
        </button>
      )}

      {/* Stop Button */}
      {isRecording && (
        <button 
          className="stop-button"
          onClick={onStop}
        >
          <div className="stop-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="6" width="12" height="12"/>
            </svg>
          </div>
          <span>Stop Recording</span>
        </button>
      )}

      {/* Export Section */}
      {hasExport && (
        <div className="export-section">
          <h2>Your Kinetic Typography</h2>
          <button 
            className="download-button"
            onClick={onDownload}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            <span>Download Video</span>
          </button>
          <button 
            className="new-recording-button"
            onClick={() => window.location.reload()}
          >
            Create New
          </button>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="error-message">
          <p>{error}</p>
        </div>
      )}

      {/* Instructions */}
      {!isRecording && !hasExport && !error && (
        <div className="instructions">
          <p>Click and hold to start speaking. Release to stop.</p>
          <p>Your words will appear as kinetic typography in real-time.</p>
        </div>
      )}
    </div>
  );
}

export default Controls;
