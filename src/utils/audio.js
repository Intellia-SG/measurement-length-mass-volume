// src/utils/audio.js
// Unified audio engine: pre-generated .mp3 assets via audioMap -> ElevenLabs API -> Web Audio tactile sounds.
import { audioMap } from './audioMap.js';
import { VOICE_ID, VOICE_MODEL, VOICE_SETTINGS } from '../config/audio.config.js';

const BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';

let _isMuted = false;
let _currentAudio = null;
let _audioQueue = [];
let _isPlayingQueue = false;
let _playbackSession = 0;
const _dynamicAudioCache = new Map();

// Web Audio API context for tactile UI sound effects
let _audioCtx = null;

function getAudioContext() {
  if (!_audioCtx && typeof window !== 'undefined') {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) _audioCtx = new AudioContext();
  }
  if (_audioCtx && _audioCtx.state === 'suspended') {
    _audioCtx.resume().catch(() => {});
  }
  return _audioCtx;
}

function tone(freq, dur, type = 'sine', vol = 0.16) {
  if (_isMuted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {
    // Ignore audio context restrictions
  }
}

export function playClickSound() {
  if (_isMuted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.04);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  } catch {
    // Ignore
  }
}

export function playCorrectChime() {
  if (_isMuted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.12, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.25);
    });
  } catch {
    // Ignore
  }
}

export const sounds = {
  click:   () => playClickSound(),
  correct: () => playCorrectChime(),
  wrong:   () => tone(190, 0.22, 'sawtooth', 0.14),
  streak:  () => { tone(659, 0.1); setTimeout(() => tone(880, 0.18), 80); },
  badge:   () => { tone(523, 0.12); setTimeout(() => tone(659, 0.12), 100); setTimeout(() => tone(880, 0.2), 200); },
};

export function setMuted(muted) {
  _isMuted = Boolean(muted);
  if (_isMuted) stopNarration();
}

export function isMuted() {
  return _isMuted;
}

export function stopNarration() {
  _playbackSession++;
  if (_currentAudio) {
    _currentAudio.pause();
    _currentAudio.onended = null;
    _currentAudio.onerror = null;
    _currentAudio.src = '';
    _currentAudio = null;
  }
  _audioQueue = [];
  _isPlayingQueue = false;
}

export const stopAudio = stopNarration;

async function resolveSegmentUrl(item) {
  const text = typeof item === 'string' ? item : item?.text;
  const style = (typeof item === 'object' && item?.style) || 'statement';
  if (!text) return null;

  if (audioMap?.[text]) {
    const p = audioMap[text];
    return p.startsWith('http') ? p : `${BASE_URL}${p.replace(/^\//, '')}`;
  }

  const cacheKey = `${style}::${text}`;
  if (_dynamicAudioCache.has(cacheKey)) {
    return _dynamicAudioCache.get(cacheKey);
  }

  const apiKey = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_ELEVENLABS_API_KEY : null;
  if (!apiKey) return null;

  try {
    const settings = VOICE_SETTINGS[style] || VOICE_SETTINGS.statement;
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': apiKey,
      },
      body: JSON.stringify({
        text,
        model_id: VOICE_MODEL,
        voice_settings: settings,
      }),
    });
    if (!res.ok) return null;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    _dynamicAudioCache.set(cacheKey, url);
    return url;
  } catch {
    return null;
  }
}

export function narrate(segments, restart = true) {
  if (_isMuted) return;
  if (restart) stopNarration();
  if (!segments || segments.length === 0) return;

  _audioQueue = Array.isArray(segments) ? [...segments] : [segments];
  if (!_isPlayingQueue) {
    playNextInQueue();
  }
}

async function playNextInQueue() {
  if (_isMuted || _audioQueue.length === 0) {
    _isPlayingQueue = false;
    _currentAudio = null;
    return;
  }

  const sessionId = _playbackSession;
  _isPlayingQueue = true;

  const item = _audioQueue.shift();
  const url = await resolveSegmentUrl(item);

  if (sessionId !== _playbackSession) return;
  if (!url) {
    playNextInQueue();
    return;
  }

  if (_currentAudio) {
    _currentAudio.pause();
    _currentAudio.onended = null;
    _currentAudio.onerror = null;
    _currentAudio = null;
  }

  try {
    const audio = new Audio(url);
    _currentAudio = audio;
    audio.onended = () => {
      if (sessionId === _playbackSession) {
        _currentAudio = null;
        playNextInQueue();
      }
    };
    audio.onerror = () => {
      if (sessionId === _playbackSession) {
        _currentAudio = null;
        playNextInQueue();
      }
    };
    audio.play().catch(() => {
      if (sessionId === _playbackSession) playNextInQueue();
    });
  } catch {
    if (sessionId === _playbackSession) playNextInQueue();
  }
}
