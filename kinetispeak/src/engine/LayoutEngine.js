/**
 * LayoutEngine - Manages word layout, timing, and visual styling
 * Implements the Apple Business Essentials kinetic typography style
 */
export default class LayoutEngine {
  constructor() {
    this.words = []; // All words with timing data
    this.visibleWords = []; // Currently visible words on screen
    this.lastPauseTime = null;
    this.pauseThreshold = 800; // ms - pause duration to trigger screen clear
    this.maxWordsPerScreen = 8;
    
    // Style constants matching the reference video
    this.styles = {
      normalSize: 48,
      emphasisSize: 120,
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, SF Pro, Helvetica Neue, sans-serif',
      normalColor: '#FFFFFF',
      emphasisGradient: ['#A855F7', '#F97316'], // Purple to orange
      backgroundColor: '#000000'
    };
  }

  processWord(wordData) {
    const now = Date.now();
    
    // Check for pause - clear screen if needed
    if (this.lastPauseTime && (now - this.lastPauseTime > this.pauseThreshold)) {
      this.clearScreen();
    }
    
    // Add word to collection
    this.words.push(wordData);
    
    // Determine if this word should replace or append
    const shouldReplace = wordData.isEmphasis || this.visibleWords.length >= this.maxWordsPerScreen;
    
    if (shouldReplace) {
      // Clear previous words for emphasis or overflow
      this.visibleWords = [wordData];
    } else {
      // Append to current sentence
      this.visibleWords.push(wordData);
    }
    
    this.lastPauseTime = now;
  }

  clearScreen() {
    this.visibleWords = [];
  }

  getVisibleWords() {
    return this.visibleWords;
  }

  render(ctx, canvasWidth, canvasHeight) {
    if (this.visibleWords.length === 0) {
      return;
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Check if we have an emphasis word
    const emphasisWord = this.visibleWords.find(w => w.isEmphasis);
    
    if (emphasisWord) {
      // Render emphasis word full screen
      this.renderEmphasisWord(ctx, canvasWidth, canvasHeight, emphasisWord);
    } else {
      // Render normal sentence
      this.renderSentence(ctx, canvasWidth, canvasHeight, this.visibleWords);
    }
  }

  renderEmphasisWord(ctx, canvasWidth, canvasHeight, wordData) {
    const text = wordData.text;
    
    // Calculate font size to fill frame dramatically
    ctx.font = `bold ${this.styles.emphasisSize}px ${this.styles.fontFamily}`;
    
    // Measure text
    const metrics = ctx.measureText(text);
    const textWidth = metrics.width;
    const textHeight = this.styles.emphasisSize;
    
    // Scale to fit
    const scaleX = canvasWidth * 0.9 / textWidth;
    const scaleY = canvasHeight * 0.7 / textHeight;
    const scale = Math.min(scaleX, scaleY);
    
    const fontSize = this.styles.emphasisSize * scale;
    ctx.font = `bold ${fontSize}px ${this.styles.fontFamily}`;
    
    // Create gradient for emphasis
    const gradient = ctx.createLinearGradient(
      canvasWidth / 2 - 200,
      canvasHeight / 2 - 100,
      canvasWidth / 2 + 200,
      canvasHeight / 2 + 100
    );
    gradient.addColorStop(0, this.styles.emphasisGradient[0]);
    gradient.addColorStop(1, this.styles.emphasisGradient[1]);
    
    ctx.fillStyle = gradient;
    ctx.fillText(text, canvasWidth / 2, canvasHeight / 2);
  }

  renderSentence(ctx, canvasWidth, canvasHeight, words) {
    const text = words.map(w => w.text).join(' ');
    
    ctx.font = `${this.styles.normalSize}px ${this.styles.fontFamily}`;
    
    // Measure text
    const metrics = ctx.measureText(text);
    const textWidth = metrics.width;
    
    // Scale if necessary
    let fontSize = this.styles.normalSize;
    if (textWidth > canvasWidth * 0.9) {
      const scale = (canvasWidth * 0.9) / textWidth;
      fontSize = fontSize * scale;
      ctx.font = `${fontSize}px ${this.styles.fontFamily}`;
    }
    
    ctx.fillStyle = this.styles.normalColor;
    ctx.fillText(text, canvasWidth / 2, canvasHeight / 2);
  }

  // Detect pauses in speech for screen clearing
  detectPause(audioData) {
    // Analyze audio data for silence detection
    // This would be called from the audio analyser
  }
}
