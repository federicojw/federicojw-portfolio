'use client';

/**
 * Toggle to false if you ever want to silence the katana transition sound globally.
 */
export const KATANA_SOUND_ENABLED = true;

const KATANA_AUDIO_SRC = '/assets/audio/katana-slash.mp3';
let cachedAudio: HTMLAudioElement | null = null;
let audioUnlocked = false;

function getKatanaAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!cachedAudio) {
    cachedAudio = new Audio(KATANA_AUDIO_SRC);
    cachedAudio.preload = 'auto';
    cachedAudio.volume = 0.5;
    cachedAudio.load();
  }
  return cachedAudio;
}

// Preload and unlock audio element on earliest browser interaction
if (typeof window !== 'undefined') {
  getKatanaAudio();
  const unlock = () => {
    if (audioUnlocked) return;
    audioUnlocked = true;
    const audio = getKatanaAudio();
    if (!audio) return;
    const prevVol = audio.volume;
    audio.volume = 0;
    audio
      .play()
      .then(() => {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = prevVol;
      })
      .catch(() => {
        audio.volume = prevVol;
      });
  };
  window.addEventListener('pointerdown', unlock, { once: true, passive: true });
  window.addEventListener('keydown', unlock, { once: true, passive: true });
}

/**
 * Plays the custom katana slash MP3 (/assets/audio/katana-slash.mp3) in sync with visual slash.
 * Clones cached buffer when overlapping so rapid slashes never clip each other.
 */
export function playKatanaSring(): void {
  if (!KATANA_SOUND_ENABLED) return;
  try {
    const base = getKatanaAudio();
    if (!base) return;
    const instance = base.paused ? base : (base.cloneNode(true) as HTMLAudioElement);
    instance.volume = 0.5;
    instance.currentTime = 0;
    const promise = instance.play();
    if (promise) {
      promise.catch(() => {
        // Blocked by browser autoplay policy on cold un-interacted tab — stays silent gracefully
      });
    }
  } catch {
    // Audio unsupported — silently continue
  }
}
