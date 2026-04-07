/**
 * SpeechEngine - Handles speech-to-text transcription with word-level timestamps
 * Uses Web Speech API for real-time transcription
 */
export default class SpeechEngine {
  constructor() {
    this.recognition = null;
    this.analyser = null;
    this.audioContext = null;
    this.onWordCallback = null;
    this.isRunning = false;
    this.lastWordIndex = 0;
    this.currentTranscript = '';
    this.wordTimestamps = new Map();
  }

  initialize(analyser, audioContext) {
    this.analyser = analyser;
    this.audioContext = audioContext;
    
    // Initialize Web Speech API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';
      
      this.recognition.onresult = this.handleResult.bind(this);
      this.recognition.onerror = this.handleError.bind(this);
      this.recognition.onend = this.handleEnd.bind(this);
    } else {
      console.warn('Web Speech API not supported in this browser');
    }
  }

  async start() {
    if (!this.recognition) {
      throw new Error('Speech recognition not initialized');
    }
    
    this.isRunning = true;
    this.lastWordIndex = 0;
    this.currentTranscript = '';
    this.wordTimestamps.clear();
    
    this.recognition.start();
  }

  stop() {
    if (this.recognition && this.isRunning) {
      this.isRunning = false;
      this.recognition.stop();
    }
  }

  destroy() {
    this.stop();
    this.recognition = null;
    this.analyser = null;
    this.audioContext = null;
  }

  onWord(callback) {
    this.onWordCallback = callback;
  }

  handleResult(event) {
    const currentTime = Date.now();
    
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const transcript = result[0].transcript;
      const isFinal = result.isFinal;
      
      if (isFinal) {
        // Process final transcript - extract individual words
        const words = transcript.trim().split(/\s+/);
        
        words.forEach((word, idx) => {
          const globalIndex = this.lastWordIndex + idx;
          
          // Estimate timing based on word position
          const estimatedTime = currentTime - (words.length - idx) * 150;
          
          if (this.onWordCallback) {
            this.onWordCallback({
              text: word.replace(/[.,!?]/g, ''),
              startTime: estimatedTime,
              endTime: currentTime,
              confidence: result[0].confidence,
              isEmphasis: this.detectEmphasis(word, transcript),
              isFinal: true
            });
          }
        });
        
        this.lastWordIndex += words.length;
        this.currentTranscript += transcript + ' ';
      } else {
        // Interim results - show words as they're being spoken
        const words = transcript.trim().split(/\s+/);
        
        if (words.length > 0 && this.onWordCallback) {
          const lastWord = words[words.length - 1];
          
          if (lastWord && lastWord.length > 1) {
            this.onWordCallback({
              text: lastWord.replace(/[.,!?]/g, ''),
              startTime: currentTime - 200,
              endTime: currentTime,
              confidence: result[0].confidence,
              isEmphasis: this.detectEmphasis(lastWord, transcript),
              isFinal: false
            });
          }
        }
      }
    }
  }

  detectEmphasis(word, context) {
    // Detect emphasis based on multiple factors:
    // 1. Audio analysis (volume, pitch)
    // 2. Word characteristics (numbers, all-caps, important keywords)
    // 3. Context position
    
    const emphasisKeywords = [
      'important', 'critical', 'essential', 'key', 'main', 'primary',
      'first', 'last', 'next', 'new', 'now', 'today', 'future',
      'big', 'huge', 'massive', 'small', 'tiny', 'little',
      'fast', 'slow', 'quick', 'instant', 'immediate',
      'best', 'worst', 'great', 'amazing', 'incredible', 'perfect'
    ];
    
    // Check if word is a number
    if (/^\d+$/.test(word)) {
      return true;
    }
    
    // Check if word is in emphasis list
    if (emphasisKeywords.includes(word.toLowerCase())) {
      return true;
    }
    
    // Check if word is all caps (user emphasized it)
    if (word === word.toUpperCase() && word.length > 1) {
      return true;
    }
    
    // Analyze audio for volume spikes
    if (this.analyser) {
      const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteFrequencyData(dataArray);
      
      const averageVolume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      
      // Volume threshold for emphasis
      if (averageVolume > 180) {
        return true;
      }
    }
    
    return false;
  }

  handleError(event) {
    console.error('Speech recognition error:', event.error);
    
    if (event.error === 'not-allowed') {
      console.error('Microphone permission denied');
    }
  }

  handleEnd() {
    if (this.isRunning) {
      // Restart if we're still supposed to be recording
      try {
        this.recognition.start();
      } catch (e) {
        console.log('Recognition restart failed:', e);
      }
    }
  }
}
