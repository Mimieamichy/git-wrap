import type { WrapTheme } from "@/types/github-wrap";

/**
 * Lightweight Web Audio synthesizer with two distinct sound profiles:
 * - "arcade": crisp 8-bit chiptune square/triangle waves
 * - "diary": soft music-box / celesta sine chimes
 *
 * Muted by default; only produces sound when explicitly enabled by the user.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume();
  }
  return sharedCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  delaySec = 0,
  type: OscillatorType = "square",
  gainPeak = 0.05,
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + durationSec + 0.02);
}

function playMusicBoxNote(freq: number, durationSec = 0.28, delaySec = 0) {
  // Soft fundamental sine + gentle octave harmonic for celesta/music-box shimmer
  playTone(freq, durationSec, delaySec, "sine", 0.055);
  playTone(freq * 2, durationSec * 0.6, delaySec, "sine", 0.015);
}

export const retroSfx = {
  select(muted: boolean, theme: WrapTheme = "arcade") {
    if (muted) return;
    if (theme === "diary") {
      playMusicBoxNote(1046.5, 0.22, 0); // C6 soft chime
      return;
    }
    playTone(587.33, 0.07, 0, "square", 0.045);
  },

  stageAdvance(muted: boolean, theme: WrapTheme = "arcade") {
    if (muted) return;
    if (theme === "diary") {
      playMusicBoxNote(783.99, 0.22, 0); // G5
      playMusicBoxNote(987.77, 0.28, 0.07); // B5
      return;
    }
    playTone(440, 0.06, 0, "square", 0.04);
    playTone(659.25, 0.08, 0.06, "square", 0.04);
  },

  achievement(muted: boolean, theme: WrapTheme = "arcade") {
    if (muted) return;
    if (theme === "diary") {
      playMusicBoxNote(523.25, 0.24, 0); // C5
      playMusicBoxNote(659.25, 0.24, 0.08); // E5
      playMusicBoxNote(783.99, 0.26, 0.16); // G5
      playMusicBoxNote(987.77, 0.38, 0.24); // B5
      return;
    }
    playTone(523.25, 0.07, 0, "square", 0.045);
    playTone(659.25, 0.07, 0.07, "square", 0.045);
    playTone(783.99, 0.12, 0.14, "square", 0.05);
  },

  gameOver(muted: boolean, theme: WrapTheme = "arcade") {
    if (muted) return;
    if (theme === "diary") {
      playMusicBoxNote(698.46, 0.28, 0); // F5
      playMusicBoxNote(880.0, 0.28, 0.09); // A5
      playMusicBoxNote(1046.5, 0.32, 0.18); // C6
      playMusicBoxNote(1318.51, 0.45, 0.27); // E6
      return;
    }
    playTone(523.25, 0.09, 0, "triangle", 0.05);
    playTone(392.0, 0.09, 0.1, "triangle", 0.05);
    playTone(523.25, 0.16, 0.2, "square", 0.045);
  },
};
