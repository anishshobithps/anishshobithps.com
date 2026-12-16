import type { CueName } from "@repo/sounds/sound-cues";
import {
  decodeAudioData,
  getAudioContext,
  playSound,
} from "@repo/sounds/sound-engine";
import { getSoundPreferences, setSoundEnabled } from "@repo/sounds/sound-preferences";
import type { Palette } from "@repo/sounds/sounds/palette";

const MAX_VOICES = 6;

let context: AudioContext | null = null;
let voices = 0;
let paletteRequest: Promise<Palette | null> | null = null;
let warmRequest: Promise<void> | null = null;
let unlockRequest: Promise<boolean> | null = null;
const lastPlayed = new Map<CueName, number>();

export function volumeToGain(volume: number) {
  return volume * volume;
}

function isRunning(audioContext: AudioContext | null) {
  return audioContext?.state === "running";
}

function loadPalette() {
  paletteRequest ??= import("@repo/sounds/sounds/palette").then(
    (module) => module.palette,
    () => {
      paletteRequest = null;
      return null;
    },
  );
  return paletteRequest;
}

function warm() {
  warmRequest ??= loadPalette().then(async (palette) => {
    if (!palette) {
      warmRequest = null;
      return;
    }
    const sources = new Set(
      Object.values(palette).map((cue) => cue.sound.dataUri),
    );
    await Promise.allSettled([...sources].map(decodeAudioData));
  });
  return warmRequest;
}

export function preloadSounds() {
  void loadPalette();
}

async function resumeContext(audioContext: AudioContext) {
  try {
    await audioContext.resume();
  } catch {
    return false;
  }
  const running = isRunning(audioContext);
  if (running) void warm();
  return running;
}

export function unlockAudio(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  context ??= getAudioContext();
  if (isRunning(context)) return Promise.resolve(true);
  unlockRequest ??= resumeContext(context).finally(() => {
    unlockRequest = null;
  });
  return unlockRequest;
}

export function playCue(name: CueName) {
  if (typeof document === "undefined" || document.hidden) return;
  const { enabled } = getSoundPreferences();
  if (!enabled) return;
  if (isRunning(context)) {
    play(name);
    return;
  }
  void unlockRequest?.then((running) => {
    if (running) play(name);
  });
}

function play(name: CueName) {
  const { volume } = getSoundPreferences();
  void loadPalette().then((palette) => {
    const cue = palette?.[name];
    if (!cue || voices >= MAX_VOICES) return;

    const now = performance.now();
    const last = lastPlayed.get(name);
    if (last !== undefined && now - last < cue.cooldownMs) return;
    lastPlayed.set(name, now);

    voices += 1;
    playSound(cue.sound.dataUri, {
      volume: volumeToGain(volume) * cue.gain,
      onEnd: () => {
        voices -= 1;
      },
    }).catch(() => {
      voices -= 1;
    });
  });
}

export async function enableSound() {
  setSoundEnabled(true);
  preloadSounds();
  if (await unlockAudio()) playCue("toggleOn");
}

export function disableSound() {
  playCue("toggleOff");
  setSoundEnabled(false);
}
