import { useState, useRef, useEffect, useCallback } from 'react';
import SpeechEngine from './engine/SpeechEngine.js';
import LayoutEngine from './engine/LayoutEngine.js';
import RenderCanvas from './components/RenderCanvas.jsx';
import Controls from './components/Controls.jsx';

function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [words, setWords] = useState([]);
  const [audioContext, setAudioContext] = useState(null);
  const [mediaStream, setMediaStream] = useState(null);
  const [error, setError] = useState(null);
  const [exportUrl, setExportUrl] = useState(null);
  
  const speechEngineRef = useRef(null);
  const layoutEngineRef = useRef(null);
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);
  const startTimeRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const mediaRecorderRef = useRef(null);

  // Initialize engines
  useEffect(() => {
    speechEngineRef.current = new SpeechEngine();
    layoutEngineRef.current = new LayoutEngine();
    
    return () => {
      if (speechEngineRef.current) {
        speechEngineRef.current.destroy();
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Start recording
  const startRecording = useCallback(async () => {
    try {
      setError(null);
      setExportUrl(null);
      setWords([]);
      recordedChunksRef.current = [];
      
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });
      
      setMediaStream(stream);
      
      // Create audio context for analysis
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: 44100
      });
      
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      
      setAudioContext({ ctx: audioCtx, analyser, source });
      
      // Set up media recorder for export
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
        videoBitsPerSecond: 5000000
      });
      
      mediaRecorderRef.current = mediaRecorder;
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.start(100);
      
      // Initialize speech engine with audio analysis
      speechEngineRef.current.initialize(analyser, audioCtx);
      
      // Set up word callback
      speechEngineRef.current.onWord((wordData) => {
        const currentTime = Date.now() - startTimeRef.current;
        
        layoutEngineRef.current.processWord({
          ...wordData,
          relativeTime: currentTime / 1000
        });
        
        setWords([...layoutEngineRef.current.getVisibleWords()]);
      });
      
      // Start speech recognition
      await speechEngineRef.current.start();
      
      startTimeRef.current = Date.now();
      setIsRecording(true);
      
      // Start render loop
      const renderLoop = () => {
        if (canvasRef.current && layoutEngineRef.current) {
          const canvas = canvasRef.current;
          const ctx = canvas.getContext('2d');
          
          // Clear canvas
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          
          // Render words
          layoutEngineRef.current.render(ctx, canvas.width, canvas.height);
        }
        
        animationFrameRef.current = requestAnimationFrame(renderLoop);
      };
      
      renderLoop();
      
    } catch (err) {
      console.error('Failed to start recording:', err);
      setError('Failed to access microphone. Please ensure you have granted permission.');
    }
  }, []);

  // Stop recording
  const stopRecording = useCallback(() => {
    // Stop speech recognition
    if (speechEngineRef.current) {
      speechEngineRef.current.stop();
    }
    
    // Stop media recorder
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    
    // Stop audio tracks
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop());
    }
    
    // Close audio context
    if (audioContext) {
      audioContext.ctx.close();
    }
    
    // Cancel animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    setIsRecording(false);
    
    // Create export URL after a short delay to allow final chunks
    setTimeout(() => {
      if (recordedChunksRef.current.length > 0) {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setExportUrl(url);
      }
    }, 500);
  }, [mediaStream, audioContext]);

  // Download video
  const downloadVideo = useCallback(() => {
    if (!exportUrl) return;
    
    const a = document.createElement('a');
    a.href = exportUrl;
    a.download = `kinetispeak-${Date.now()}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [exportUrl]);

  return (
    <div className="app">
      <RenderCanvas 
        ref={canvasRef}
        words={words}
        isRecording={isRecording}
      />
      
      <Controls
        isRecording={isRecording}
        hasExport={!!exportUrl}
        error={error}
        onStart={startRecording}
        onStop={stopRecording}
        onDownload={downloadVideo}
      />
    </div>
  );
}

export default App;
