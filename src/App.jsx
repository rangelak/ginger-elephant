import { useState, useEffect, useRef, useCallback } from 'react';

// Pixel art elephant grid
const elephantBody = [
  [0,0,0,0,2,2,0,0,0,0,0,0,0,0,2,2,0,0,0,0],
  [0,0,0,2,3,3,2,0,0,0,0,0,0,2,3,3,2,0,0,0],
  [0,0,2,3,4,4,3,2,0,0,0,0,2,3,4,4,3,2,0,0],
  [0,0,2,3,4,4,3,2,2,2,2,2,2,3,4,4,3,2,0,0],
  [0,0,0,2,3,3,2,3,3,3,3,3,3,2,3,3,2,0,0,0],
  [0,0,0,0,2,2,3,3,4,4,4,4,3,3,2,2,0,0,0,0],
  [0,0,0,0,0,2,3,4,4,4,4,4,4,3,2,0,0,0,0,0],
  [0,0,0,0,0,2,3,5,4,4,4,4,5,3,2,0,0,0,0,0],
  [0,0,0,0,0,2,3,3,4,4,4,4,3,3,2,0,0,0,0,0],
  [0,0,0,0,0,0,2,3,3,4,4,3,3,2,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,2,3,3,3,3,2,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,2,3,4,4,3,2,0,0,0,0,0,0,0],
  [0,0,0,0,2,2,2,2,3,3,3,3,2,2,2,2,0,0,0,0],
  [0,0,0,2,3,3,3,3,4,4,4,4,3,3,3,3,2,0,0,0],
  [0,0,2,3,3,4,4,4,4,4,4,4,4,4,4,3,3,2,0,0],
  [0,0,2,3,4,4,4,4,4,4,4,4,4,4,4,4,3,2,0,0],
  [0,0,2,3,4,4,4,4,4,4,4,4,4,4,4,4,3,2,0,0],
  [0,0,2,3,3,4,4,4,4,4,4,4,4,4,4,3,3,2,0,0],
  [0,0,0,2,3,3,3,2,0,0,0,0,2,3,3,3,2,0,0,0],
  [0,0,0,2,3,3,3,2,0,0,0,0,2,3,3,3,2,0,0,0],
  [0,0,0,1,2,2,2,1,0,0,0,0,1,2,2,2,1,0,0,0],
];

const trunk = [
  [0,0,2,3,3,2,0,0],
  [0,0,0,2,3,2,0,0],
  [0,0,0,2,3,2,0,0],
  [0,0,0,0,2,3,2,0],
  [0,0,0,0,2,3,2,0],
  [0,0,0,2,3,2,0,0],
  [0,0,2,3,2,0,0,0],
];

const tail = [
  [2,0,0],
  [0,2,0],
  [0,0,2],
  [0,0,3],
  [0,3,3],
];

const colorMap = {
  1: 'ginger-dark',
  2: 'ginger-mid',
  3: 'ginger-light',
  4: 'ginger-highlight',
  5: 'eye',
};

const BASE_PIXEL_SIZE = 8;
const ELEPHANT_WIDTH = 20 * BASE_PIXEL_SIZE;

// Simple music generator using Web Audio API
class MusicPlayer {
  constructor() {
    this.audioContext = null;
    this.isPlaying = false;
    this.intervalId = null;
    this.beatIndex = 0;
  }

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  playNote(frequency, duration, type = 'square', volume = 0.15) {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

    gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.start();
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  playBeat() {
    // Fun dance beat pattern
    const bassNotes = [110, 110, 146.83, 110, 110, 146.83, 130.81, 146.83];
    const melodyNotes = [440, 0, 523.25, 0, 440, 587.33, 523.25, 440];

    // Bass
    this.playNote(bassNotes[this.beatIndex], 0.15, 'square', 0.12);

    // Melody (only on some beats)
    if (melodyNotes[this.beatIndex] > 0) {
      this.playNote(melodyNotes[this.beatIndex], 0.1, 'sine', 0.08);
    }

    // Hi-hat sound (noise-like)
    if (this.beatIndex % 2 === 0) {
      this.playNote(800 + Math.random() * 400, 0.05, 'triangle', 0.05);
    }

    this.beatIndex = (this.beatIndex + 1) % 8;
  }

  start() {
    this.init();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.intervalId = setInterval(() => this.playBeat(), 250); // 120 BPM
  }

  stop() {
    this.isPlaying = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
    return this.isPlaying;
  }

  playBoop() {
    this.init();
    // Fun boop sound when touched
    this.playNote(600, 0.1, 'sine', 0.2);
    setTimeout(() => this.playNote(800, 0.15, 'sine', 0.15), 50);
  }
}

const musicPlayer = new MusicPlayer();

function PixelGrid({ grid, offsetX = 0, offsetY = 0, pixelSize = 8 }) {
  const pixels = [];

  grid.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (cell !== 0 && colorMap[cell]) {
        pixels.push(
          <div
            key={`${x}-${y}`}
            className={`pixel ${colorMap[cell]}`}
            style={{
              left: `${(x + offsetX) * pixelSize}px`,
              top: `${(y + offsetY) * pixelSize}px`,
              width: `${pixelSize}px`,
              height: `${pixelSize}px`,
            }}
          />
        );
      }
    });
  });

  return <>{pixels}</>;
}

function useResponsiveScale() {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    function calculateScale() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const minDimension = Math.min(vw, vh);
      const targetSize = minDimension * 0.6;
      const newScale = Math.min(targetSize / ELEPHANT_WIDTH, 1.5);
      setScale(Math.max(0.5, newScale));
    }

    calculateScale();
    window.addEventListener('resize', calculateScale);
    window.addEventListener('orientationchange', calculateScale);

    return () => {
      window.removeEventListener('resize', calculateScale);
      window.removeEventListener('orientationchange', calculateScale);
    };
  }, []);

  return scale;
}

export default function App() {
  const scale = useResponsiveScale();
  const pixelSize = BASE_PIXEL_SIZE;
  const [isExcited, setIsExcited] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [sparkles, setSparkles] = useState([]);

  const handleTouch = useCallback(() => {
    // Play boop sound
    musicPlayer.playBoop();

    // Trigger excited animation
    setIsExcited(true);
    setTimeout(() => setIsExcited(false), 500);

    // Add sparkles
    const newSparkles = Array.from({ length: 6 }, (_, i) => ({
      id: Date.now() + i,
      x: Math.random() * 160 - 30,
      y: Math.random() * 168 - 30,
    }));
    setSparkles(prev => [...prev, ...newSparkles]);

    // Remove sparkles after animation
    setTimeout(() => {
      setSparkles(prev => prev.filter(s => !newSparkles.find(ns => ns.id === s.id)));
    }, 600);
  }, []);

  const toggleMusic = useCallback(() => {
    const playing = musicPlayer.toggle();
    setIsMusicPlaying(playing);
  }, []);

  // Cleanup music on unmount
  useEffect(() => {
    return () => musicPlayer.stop();
  }, []);

  return (
    <div className="app">
      <div className="disco"></div>
      <h1>DANCING GINGER ELEPHANT</h1>

      <div className="stage">
        <div className="shadow"></div>
        <div
          className="elephant-container"
          style={{ '--scale': scale }}
          onClick={handleTouch}
          onTouchStart={handleTouch}
        >
          <div className={`elephant ${isExcited ? 'excited' : ''}`}>
            <PixelGrid grid={elephantBody} pixelSize={pixelSize} />

            <div className="trunk" style={{ position: 'absolute', left: `${7 * pixelSize}px`, top: `${10 * pixelSize}px` }}>
              <PixelGrid grid={trunk} pixelSize={pixelSize} />
            </div>

            <div className="tail" style={{ position: 'absolute', left: `${16 * pixelSize}px`, top: `${14 * pixelSize}px` }}>
              <PixelGrid grid={tail} pixelSize={pixelSize} />
            </div>

            {/* Sparkles */}
            {sparkles.map(sparkle => (
              <div
                key={sparkle.id}
                className="sparkle"
                style={{ left: sparkle.x, top: sparkle.y }}
              />
            ))}
          </div>
        </div>
      </div>

      <button className="music-btn" onClick={toggleMusic}>
        {isMusicPlaying ? '🔊 Music ON' : '🔇 Music OFF'}
      </button>

      <p className="hint">Tap the elephant!</p>
    </div>
  );
}
