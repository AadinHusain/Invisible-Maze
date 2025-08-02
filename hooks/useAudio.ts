import { useCallback, useRef } from 'react';

/**
 * Creates a pleasant, synthetic click sound.
 * This is used for all UI interactions to provide auditory feedback.
 * @param audioContext The global AudioContext.
 * @param masterGain The master gain node to connect the sound to.
 */
const createClickSound = (audioContext: AudioContext, masterGain: GainNode) => {
    if (!audioContext || !masterGain) return;
    
    const now = audioContext.currentTime;
    // Create a gain node for the click's volume envelope
    const clickGain = audioContext.createGain();
    clickGain.connect(masterGain);
    
    // Create an oscillator for the sound source
    const oscillator = audioContext.createOscillator();
    oscillator.type = 'triangle'; // A softer, more pleasant tone than a sine wave for clicks
    oscillator.frequency.setValueAtTime(1200, now); // A high-pitched click
    oscillator.connect(clickGain);
    
    // Shape the volume to be a short, percussive click
    clickGain.gain.setValueAtTime(0.3, now); // Start with some volume
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1); // Quick decay
    
    oscillator.start(now);
    oscillator.stop(now + 0.1); // Stop the oscillator shortly after the sound fades
};

/**
 * Plays an audio file with the given path
 */
const playAudioFile = (path: string, volume: number = 0.5, loop: boolean = false) => {
  try {
    const audio = new Audio(path);
    audio.volume = volume;
    audio.loop = loop;
    audio.play().catch(e => console.warn('Audio play failed:', e));
    return audio;
  } catch (e) {
    console.warn('Failed to load audio:', path, e);
    return null;
  }
};

/**
 * Custom hook to manage all audio.
 * This version implements a UI click sound and master volume control.
 * Other game sounds are still no-ops.
 */
export const useAudio = () => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const isInitialized = useRef(false);
  const backgroundMusicRef = useRef<HTMLAudioElement | null>(null);

  const initializeAudio = useCallback(() => {
    if (isInitialized.current || typeof window === 'undefined') return;

    try {
      const context = new (window.AudioContext || (window as any).webkitAudioContext)();
      const gain = context.createGain();
      gain.connect(context.destination);
      
      audioContextRef.current = context;
      masterGainRef.current = gain;
      isInitialized.current = true;
      
      // If context starts in suspended state, resume it. This is required by some browsers.
      if (context.state === 'suspended') {
        context.resume();
      }

      // Background music is now controlled externally
    } catch (e) {
      console.error("Web Audio API is not supported in this browser.", e);
    }
  }, []);

  const playBackgroundMusic = useCallback(() => {
    if (!backgroundMusicRef.current) {
      backgroundMusicRef.current = playAudioFile("/sounds/lost-in-the-maze-63079.mp3", 0.1, true); // Lower volume
    } else if (backgroundMusicRef.current.paused) {
      backgroundMusicRef.current.play().catch(e => console.warn('Background music resume failed:', e));
    }
  }, []);

  const stopBackgroundMusic = useCallback(() => {
    if (backgroundMusicRef.current) {
      backgroundMusicRef.current.pause();
      backgroundMusicRef.current.currentTime = 0; // Reset to start
    }
  }, []);

  const setMasterVolume = useCallback((volume: number) => {
    if (masterGainRef.current && audioContextRef.current) {
      masterGainRef.current.gain.setValueAtTime(volume, audioContextRef.current.currentTime);
    }
    if (backgroundMusicRef.current) {
      backgroundMusicRef.current.volume = volume * 0.1; // Keep background music low
    }
  }, []);

  const playClick = useCallback(() => {
    if (audioContextRef.current && masterGainRef.current) {
      // Ensure context is running before playing a sound
      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
      }
      createClickSound(audioContextRef.current, masterGainRef.current);
    }
    // Also play button click sound file
    playAudioFile('/sounds/button-click.mp3', 0.4);
  }, []);

  const playFootstep = useCallback(() => {
    playAudioFile('/sounds/move.mp3', 0.3);
  }, []);

  const playWin = useCallback(() => {
    playAudioFile('/sounds/level-complete.mp3', 0.6);
  }, []);

  const playThud = useCallback(() => {
    // Play a thud sound when hitting a wall
    if (audioContextRef.current && masterGainRef.current) {
      const now = audioContextRef.current.currentTime;
      const thudGain = audioContextRef.current.createGain();
      thudGain.connect(masterGainRef.current);
      
      const oscillator = audioContextRef.current.createOscillator();
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(80, now);
      oscillator.connect(thudGain);
      
      thudGain.gain.setValueAtTime(0.4, now);
      thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      
      oscillator.start(now);
      oscillator.stop(now + 0.3);
    }
  }, []);

  const playPeekSound = useCallback(() => {
    // Play a magical peek sound
    if (audioContextRef.current && masterGainRef.current) {
      const now = audioContextRef.current.currentTime;
      const peekGain = audioContextRef.current.createGain();
      peekGain.connect(masterGainRef.current);
      
      const oscillator = audioContextRef.current.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, now);
      oscillator.frequency.exponentialRampToValueAtTime(1200, now + 0.2);
      oscillator.connect(peekGain);
      
      peekGain.gain.setValueAtTime(0.2, now);
      peekGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      
      oscillator.start(now);
      oscillator.stop(now + 0.2);
    }
  }, []);
  
  const doNothing = useCallback(() => {}, []);

  const pauseAudioContext = useCallback(() => {
    if (audioContextRef.current && audioContextRef.current.state === 'running') {
      audioContextRef.current.suspend();
    }
    if (backgroundMusicRef.current) {
      backgroundMusicRef.current.pause();
    }
  }, []);

  const resumeAudioContext = useCallback(() => {
    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    // Background music is now controlled externally
  }, []);

  return {
    initializeAudio,
    setMasterVolume,
    playClick,
    playBackgroundMusic,
    stopBackgroundMusic,
    // Keep other game sounds as no-ops
    setupNightAmbience: doNothing,
    setupMagicChimeAmbience: doNothing,
    setupKeyAmbience: doNothing,
    setupDoorAmbience: doNothing,
    updateSpatialSound: doNothing,
    exitAudioSource: null,
    keyAudioSource: null,
    doorAudioSource: null,
    playThud,
    playFootstep,
    playWin,
    playPeekSound,
    playMagicShoesSound: doNothing,
    playTeleport: doNothing,
    playBeaconFound: doNothing,
    playKeyPickup: doNothing,
    playDoorOpen: doNothing,
    playDoorLocked: doNothing,
    resetAudio: doNothing,
    pauseAudioContext,
    resumeAudioContext,
  };
};